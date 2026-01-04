// Screenshot command handler - exposed to Tauri frontend

use crate::media::ScreenCapture;
use log::info;
use std::fs;
use chrono::Local;

/// Capture screenshot and save to temporary location
///
/// # Arguments
/// - `x`: X coordinate (0 for full screen)
/// - `y`: Y coordinate
/// - `width`: Width of region (0 means full screen width)
/// - `height`: Height of region (0 means full screen height)
///
/// # Returns
/// - `Ok(String)`: Path to captured PNG file
/// - `Err(String)`: Error message
#[tauri::command]
pub async fn capture_screenshot(
    x: f64,
    y: f64,
    width: f64,
    height: f64,
) -> Result<String, String> {
    info!("Command: capture_screenshot({}, {}, {}, {})", x, y, width, height);

    // Determine if full screen or region
    let png_data = if width <= 0.0 || height <= 0.0 {
        info!("Capturing full screen");
        ScreenCapture::capture_full_screen().await?
    } else {
        info!("Capturing region: {}x{} at ({}, {})", width, height, x, y);
        ScreenCapture::capture_region(x, y, width, height).await?
    };

    // Save to temporary file
    let file_path = save_screenshot_temp(png_data)?;
    info!("Screenshot saved: {}", file_path);

    Ok(file_path)
}

/// Save screenshot PNG data to temporary file
fn save_screenshot_temp(data: Vec<u8>) -> Result<String, String> {
    // Create temp directory in user's temp folder
    let temp_dir = std::env::temp_dir().join("quicktake");
    fs::create_dir_all(&temp_dir)
        .map_err(|e| format!("Failed to create temp dir: {}", e))?;

    // Generate filename with timestamp
    let now = Local::now();
    let filename = format!("screenshot_{}.png", now.format("%Y%m%d_%H%M%S"));
    let file_path = temp_dir.join(&filename);

    // Write file
    fs::write(&file_path, data)
        .map_err(|e| format!("Failed to write screenshot file: {}", e))?;

    // Return as string path
    file_path
        .to_str()
        .ok_or_else(|| "Invalid file path".to_string())
        .map(|s| s.to_string())
}
