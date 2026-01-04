// Media module - screen capture, audio, FFmpeg encoding
pub mod screencapture;
pub mod audio;
pub mod ffmpeg;

// Re-export public items
pub use screencapture::ScreenCapture;
pub use audio::{AudioEngine, AudioDevice};
pub use ffmpeg::{FFmpegEncoder, SyncResult};
