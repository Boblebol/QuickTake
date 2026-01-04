// Tauri main entry point - QuickTake Screen Capture Tool
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod commands;
mod media;
mod file;
mod config;

use log::info;
use std::sync::{Arc, Mutex};

/// Main entry point
fn main() {
    // Create shared recording state
    let recording_state = Arc::new(Mutex::new(
        commands::recording::RecordingState::default()
    ));

    tauri::Builder::default()
        .plugin(tauri_plugin_log::Builder::default().build())
        .manage(recording_state)
        .setup(|_app| {
            info!("✅ App initialized");
            Ok(())
        })
        .on_window_event(|window, event| {
            match event {
                tauri::WindowEvent::CloseRequested { api, .. } => {
                    api.prevent_close();
                    let _ = window.hide();
                }
                _ => {}
            }
        })
        .invoke_handler(tauri::generate_handler![
            crate::commands::screenshot::capture_screenshot,
            crate::commands::recording::start_recording,
            crate::commands::recording::stop_recording,
            crate::commands::recording::list_audio_devices,
            crate::commands::recording::get_recording_status
        ])
        .build(tauri::generate_context!())
        .expect("error while running tauri application")
        .run(|_app_handle, event| match event {
            tauri::RunEvent::Exit => {
                info!("👋 Application exiting");
            }
            _ => {}
        });
}
