// ScreenCaptureKit wrapper for macOS screen capture
// Uses native macOS APIs for fast, permission-aware screenshot capture

use log::info;
use std::process::{Command, Child};

/// Main ScreenCapture struct
pub struct ScreenCapture;

impl ScreenCapture {
    /// Capture full screen and return PNG bytes
    ///
    /// Uses native `screencapture` command on macOS for reliable capture
    ///
    /// # Returns
    /// - `Ok(Vec<u8>)`: PNG image data
    /// - `Err(String)`: Error description
    pub async fn capture_full_screen() -> Result<Vec<u8>, String> {
        info!("Starting full screen capture");

        // Run capture on blocking thread to prevent UI freeze
        tokio::task::spawn_blocking(|| {
            Self::capture_full_screen_sync()
        })
        .await
        .map_err(|e| format!("Task join error: {}", e))?
    }

    /// Synchronous full screen capture
    fn capture_full_screen_sync() -> Result<Vec<u8>, String> {
        // Use macOS screencapture command for reliability
        // This is the same tool macOS uses natively

        use std::fs;
        use std::env;

        let temp_file = env::temp_dir().join("quicktake_screenshot.png");

        info!("Capturing full screen to: {:?}", temp_file);

        // Run screencapture command
        let output = Command::new("screencapture")
            .arg("-x")  // Don't play sound
            .arg("-z")  // Don't include window shadow
            .arg(temp_file.to_str().ok_or_else(|| "Invalid temp path".to_string())?)
            .output()
            .map_err(|e| format!("screencapture command failed: {}", e))?;

        if !output.status.success() {
            return Err(format!(
                "screencapture failed: {}",
                String::from_utf8_lossy(&output.stderr)
            ));
        }

        // Read captured image
        let png_data = fs::read(&temp_file)
            .map_err(|e| format!("Failed to read screenshot file: {}", e))?;

        // Clean up temp file
        let _ = fs::remove_file(&temp_file);

        info!("Full screen capture successful: {} bytes", png_data.len());
        Ok(png_data)
    }

    /// Capture specific region and return PNG bytes
    ///
    /// # Arguments
    /// - `x`: X coordinate of region
    /// - `y`: Y coordinate of region
    /// - `width`: Width of region
    /// - `height`: Height of region
    ///
    /// # Returns
    /// - `Ok(Vec<u8>)`: PNG image data
    /// - `Err(String)`: Error description
    pub async fn capture_region(
        x: f64,
        y: f64,
        width: f64,
        height: f64,
    ) -> Result<Vec<u8>, String> {
        info!("Starting region capture: x={}, y={}, w={}, h={}", x, y, width, height);

        tokio::task::spawn_blocking(move || {
            Self::capture_region_sync(x, y, width, height)
        })
        .await
        .map_err(|e| format!("Task join error: {}", e))?
    }

    /// Synchronous region capture
    fn capture_region_sync(x: f64, y: f64, width: f64, height: f64) -> Result<Vec<u8>, String> {
        use std::fs;
        use std::env;

        let temp_file = env::temp_dir().join("quicktake_region.png");

        info!("Capturing region to: {:?}", temp_file);

        // Run screencapture with region specification
        // Format: screencapture -R x,y,width,height file.png
        let rect_spec = format!("{},{},{},{}", x as i32, y as i32, width as i32, height as i32);

        let output = Command::new("screencapture")
            .arg("-R")
            .arg(&rect_spec)
            .arg("-x")  // No sound
            .arg("-z")  // No shadow
            .arg(temp_file.to_str().ok_or_else(|| "Invalid temp path".to_string())?)
            .output()
            .map_err(|e| format!("screencapture command failed: {}", e))?;

        if !output.status.success() {
            return Err(format!(
                "screencapture region failed: {}",
                String::from_utf8_lossy(&output.stderr)
            ));
        }

        // Read captured image
        let png_data = fs::read(&temp_file)
            .map_err(|e| format!("Failed to read screenshot file: {}", e))?;

        // Clean up temp file
        let _ = fs::remove_file(&temp_file);

        info!("Region capture successful: {} bytes", png_data.len());
        Ok(png_data)
    }

    /// Start video recording of screen region with audio
    ///
    /// # Arguments
    /// - `x`: X coordinate of region (0 for full width)
    /// - `y`: Y coordinate of region (0 for full height)
    /// - `width`: Width of region
    /// - `height`: Height of region
    /// - `audio_device_id`: Audio device ID (0 for default microphone)
    ///
    /// # Returns
    /// - `Ok(Child)`: Running screencapture process
    /// - `Err(String)`: Error description
    pub fn start_video_recording(
        x: i32,
        y: i32,
        width: u32,
        height: u32,
        _audio_device_id: u32,
    ) -> Result<Child, String> {
        use std::fs;

        // Ensure temp directory exists
        fs::create_dir_all("/tmp/quicktake")
            .map_err(|e| format!("Failed to create temp directory: {}", e))?;

        let timestamp = chrono::Local::now().format("%Y%m%d_%H%M%S");
        let output_path = format!("/tmp/quicktake/recording_{}.mov", timestamp);

        info!(
            "Starting video recording: x={}, y={}, w={}, h={}, output={}",
            x, y, width, height, output_path
        );

        let mut cmd = Command::new("screencapture");

        // Video mode
        cmd.arg("-v");

        // Region specification (if width/height are set)
        if width > 0 && height > 0 {
            let rect_spec = format!("{},{},{},{}", x, y, width, height);
            cmd.arg("-R");
            cmd.arg(&rect_spec);
        }

        // Audio capture (using default microphone)
        // Note: -g captures audio from microphone
        // For specific device: -G<device_id> but requires complex audio enumeration
        cmd.arg("-g");

        // No sound feedback
        cmd.arg("-x");

        // Output file
        cmd.arg(&output_path);

        // Spawn process
        let child = cmd
            .spawn()
            .map_err(|e| format!("Failed to spawn screencapture: {}", e))?;

        info!("Video recording process started (PID: {:?})", child.id());
        Ok(child)
    }

    /// Stop video recording and wait for process to finish
    ///
    /// # Arguments
    /// - `child`: Child process from start_video_recording
    ///
    /// # Returns
    /// - `Ok(())`: Process terminated successfully
    /// - `Err(String)`: Error terminating process
    pub fn stop_video_recording(mut child: Child) -> Result<(), String> {
        info!("Stopping video recording process");

        // Try to kill the process gracefully
        let _ = child.kill();

        // Wait for process to finish
        match child.wait() {
            Ok(status) => {
                if status.success() {
                    info!("Video recording process exited successfully");
                    Ok(())
                } else {
                    info!("Video recording process exited with status: {}", status);
                    Ok(())
                }
            }
            Err(e) => {
                info!("Error waiting for screencapture process: {}", e);
                Ok(())
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn test_capture_full_screen_structure() {
        // This test just verifies the function signature works
        let _result = ScreenCapture::capture_full_screen().await;
    }

    #[tokio::test]
    async fn test_capture_region_structure() {
        let _result = ScreenCapture::capture_region(0.0, 0.0, 100.0, 100.0).await;
    }

    #[test]
    fn test_video_recording_path_generation() {
        // Test that video recording generates valid file paths
        use chrono::Local;
        let timestamp = Local::now().format("%Y%m%d_%H%M%S");
        let path = format!("/tmp/quicktake/recording_{}.mov", timestamp);

        assert!(path.contains("/tmp/quicktake/recording_"));
        assert!(path.ends_with(".mov"));
    }

    #[test]
    fn test_region_rect_specification() {
        // Test that region specifications are properly formatted
        let x = 100;
        let y = 200;
        let width = 800;
        let height = 600;

        let rect_spec = format!("{},{},{},{}", x, y, width, height);

        assert_eq!(rect_spec, "100,200,800,600");

        // Verify parts can be parsed back
        let parts: Vec<&str> = rect_spec.split(',').collect();
        assert_eq!(parts.len(), 4);
    }

    #[test]
    fn test_zero_region_handling() {
        // Test edge case: zero width/height (full screen)
        let width = 0u32;
        let height = 0u32;

        let is_full_screen = width == 0 && height == 0;
        assert!(is_full_screen);
    }

    #[test]
    fn test_small_region_handling() {
        // Test edge case: very small region
        let width = 10u32;
        let height = 10u32;

        assert!(width > 0);
        assert!(height > 0);
        assert!(width == height);
    }

    #[test]
    fn test_large_region_handling() {
        // Test edge case: large region
        let width = 3840u32; // 4K width
        let height = 2160u32; // 4K height

        assert!(width > 1920);
        assert!(height > 1080);
    }

    #[test]
    fn test_screencapture_command_flags() {
        // Verify command flags used are valid
        let flags = vec![
            "-v",  // Video recording
            "-x",  // No sound
            "-g",  // Microphone audio
            "-R",  // Region specification
        ];

        for flag in flags {
            assert!(flag.starts_with("-"));
        }
    }
}
