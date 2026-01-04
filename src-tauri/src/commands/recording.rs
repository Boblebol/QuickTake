use crate::media::{ScreenCapture, FFmpegEncoder, AudioEngine};
use log::{info, error};
use std::sync::{Arc, Mutex};
use std::process::Child;
use std::time::Instant;
use tauri::State;

/// Represents an active recording process
#[derive(Debug)]
pub struct RecordingProcess {
    pub child: Child,
    pub temp_mov_path: String,
    pub start_time: Instant,
}

/// Shared recording state managed by Tauri
#[derive(Default)]
pub struct RecordingState {
    pub active_recording: Option<RecordingProcess>,
}

pub type SharedRecordingState = Arc<Mutex<RecordingState>>;

/// Start recording a video of the specified region with audio
#[tauri::command]
pub async fn start_recording(
    x: f64,
    y: f64,
    width: f64,
    height: f64,
    audio_device_id: Option<u32>,
    state: State<'_, SharedRecordingState>,
) -> Result<(), String> {
    info!(
        "start_recording: x={}, y={}, width={}, height={}, audio_device={}",
        x, y, width, height,
        audio_device_id.unwrap_or(0)
    );

    // Check if recording already in progress
    {
        let mut rec_state = state
            .lock()
            .map_err(|e| format!("Failed to acquire lock: {}", e))?;

        if rec_state.active_recording.is_some() {
            return Err("Recording already in progress".to_string());
        }
    } // Lock is released here

    // Ensure directory exists
    std::fs::create_dir_all("/tmp/quicktake")
        .map_err(|e| format!("Failed to create temp directory: {}", e))?;

    // Start video recording with audio
    let child = tokio::task::spawn_blocking(move || {
        ScreenCapture::start_video_recording(
            x as i32,
            y as i32,
            width as u32,
            height as u32,
            audio_device_id.unwrap_or(0),
        )
    })
    .await
    .map_err(|e| format!("Task error: {}", e))?
    .map_err(|e| format!("Failed to start recording: {}", e))?;

    // Generate temp file path
    let temp_mov_path = format!(
        "/tmp/quicktake/recording_{}.mov",
        chrono::Local::now().format("%Y%m%d_%H%M%S")
    );

    // Acquire lock to store state
    {
        let mut rec_state = state
            .lock()
            .map_err(|e| format!("Failed to acquire lock: {}", e))?;

        // Store recording state
        rec_state.active_recording = Some(RecordingProcess {
            child,
            temp_mov_path,
            start_time: Instant::now(),
        });
    } // Lock is released here

    info!("Recording started successfully");
    Ok(())
}

/// Stop recording and convert MOV to MP4
#[tauri::command]
pub async fn stop_recording(
    state: State<'_, SharedRecordingState>,
) -> Result<String, String> {
    info!("stop_recording: Stopping active recording");

    // Get and release recording data before any await
    let (mov_path, mp4_path, duration) = {
        let mut rec_state = state
            .lock()
            .map_err(|e| format!("Failed to acquire lock: {}", e))?;

        // Get recording process
        let mut recording = rec_state
            .active_recording
            .take()
            .ok_or("No recording in progress".to_string())?;

        let mov_path = recording.temp_mov_path.clone();
        let mp4_path = mov_path.replace(".mov", ".mp4");

        // Get duration
        let duration = recording.start_time.elapsed();
        info!("Recording duration: {:?}", duration);

        // Terminate screencapture process
        let _ = recording.child.kill();
        let _ = recording.child.wait();

        info!("Screencapture process terminated");

        (mov_path, mp4_path, duration)
    }; // Lock is released here

    // Wait for file to be written
    tokio::time::sleep(tokio::time::Duration::from_millis(500)).await;

    // Check if .mov file was created
    if !std::path::Path::new(&mov_path).exists() {
        return Err(format!(
            "Recording file not created: {}",
            mov_path
        ));
    }

    info!("MOV file confirmed at: {}", mov_path);

    match FFmpegEncoder::convert_mov_to_mp4(&mov_path, &mp4_path).await {
        Ok(_) => {
            info!("Conversion successful: {}", mp4_path);
            // Clean up MOV file
            let _ = std::fs::remove_file(&mov_path);
            Ok(mp4_path)
        }
        Err(e) => {
            error!("Conversion failed: {}", e);
            // Fallback to MOV file
            error!("Returning MOV file as fallback");
            Ok(mov_path)
        }
    }
}

/// List available audio input devices
#[tauri::command]
pub async fn list_audio_devices() -> Result<Vec<crate::media::AudioDevice>, String> {
    info!("list_audio_devices: Fetching audio device list");
    AudioEngine::list_devices().await
}

/// Get current recording status (duration if recording, None if idle)
#[tauri::command]
pub fn get_recording_status(
    state: State<'_, SharedRecordingState>,
) -> Result<Option<u64>, String> {
    let rec_state = state
        .lock()
        .map_err(|e| format!("Failed to acquire lock: {}", e))?;

    Ok(rec_state.active_recording.as_ref().map(|r| {
        r.start_time.elapsed().as_secs()
    }))
}
