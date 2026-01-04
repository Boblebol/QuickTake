// Tauri commands module - exported functions callable from frontend

pub mod screenshot;
pub mod recording;

pub use screenshot::capture_screenshot;
pub use recording::{start_recording, stop_recording, list_audio_devices, get_recording_status};
