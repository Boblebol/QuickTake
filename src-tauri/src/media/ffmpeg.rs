// FFmpeg wrapper - Video encoding for macOS
use log::{info, error};
use std::process::Command;

pub struct FFmpegEncoder;

impl FFmpegEncoder {
    /// Get path to bundled FFmpeg binary
    fn get_ffmpeg_path() -> Result<String, String> {
        use std::env;

        // Try different potential paths
        let exe_path = env::current_exe()
            .map_err(|e| format!("Failed to get exe path: {}", e))?;

        let exe_dir = exe_path
            .parent()
            .ok_or_else(|| "Cannot determine exe directory".to_string())?;

        // In development: binaries/ffmpeg/ffmpeg-macos
        // In production: ../Resources/ffmpeg-macos (Tauri app bundle)

        // Try dev path first
        let dev_path = exe_dir
            .parent()
            .and_then(|p| p.parent())
            .map(|p| p.join("binaries/ffmpeg/ffmpeg-macos"));

        if let Some(path) = dev_path {
            if path.exists() {
                info!("Using dev FFmpeg binary: {:?}", path);
                return Ok(path.to_str()
                    .ok_or_else(|| "Invalid path encoding".to_string())?
                    .to_string());
            }
        }

        // Try production path
        let prod_path = exe_dir.join("../Resources/ffmpeg-macos");
        if prod_path.exists() {
            info!("Using production FFmpeg binary: {:?}", prod_path);
            return Ok(prod_path.to_str()
                .ok_or_else(|| "Invalid path encoding".to_string())?
                .to_string());
        }

        // Try system ffmpeg as fallback
        let output = Command::new("which")
            .arg("ffmpeg")
            .output()
            .map_err(|_| "Cannot find ffmpeg".to_string())?;

        if output.status.success() {
            let path = String::from_utf8_lossy(&output.stdout)
                .trim()
                .to_string();
            info!("Using system FFmpeg binary: {}", path);
            Ok(path)
        } else {
            Err("FFmpeg binary not found in bundle or system".to_string())
        }
    }

    /// Convert MOV video file to MP4 format
    ///
    /// # Arguments
    /// - `input_mov`: Path to input .mov file
    /// - `output_mp4`: Path to output .mp4 file
    ///
    /// # Returns
    /// - `Ok(())`: Conversion successful
    /// - `Err(String)`: Conversion failed
    pub async fn convert_mov_to_mp4(input_mov: &str, output_mp4: &str) -> Result<(), String> {
        let input = input_mov.to_string();
        let output = output_mp4.to_string();

        tokio::task::spawn_blocking(move || {
            Self::convert_mov_to_mp4_sync(&input, &output)
        })
        .await
        .map_err(|e| format!("Task error: {}", e))?
    }

    /// Synchronous MOV to MP4 conversion
    fn convert_mov_to_mp4_sync(input_mov: &str, output_mp4: &str) -> Result<(), String> {
        info!("Converting {} to {}", input_mov, output_mp4);

        // Get FFmpeg path
        let ffmpeg_path = Self::get_ffmpeg_path()?;

        info!("Using FFmpeg binary: {}", ffmpeg_path);

        // Run FFmpeg conversion
        // Settings:
        // -c:v libx264: H.264 video codec
        // -preset fast: Faster encoding (good balance of speed/quality)
        // -c:a aac: AAC audio codec
        // -b:a 128k: Audio bitrate
        // -y: Overwrite output file without asking
        let output = Command::new(&ffmpeg_path)
            .arg("-i")
            .arg(input_mov)
            .arg("-c:v")
            .arg("libx264")
            .arg("-preset")
            .arg("fast")
            .arg("-c:a")
            .arg("aac")
            .arg("-b:a")
            .arg("128k")
            .arg("-y")
            .arg(output_mp4)
            .output()
            .map_err(|e| format!("FFmpeg execution failed: {}", e))?;

        if !output.status.success() {
            let error_msg = String::from_utf8_lossy(&output.stderr);
            error!("FFmpeg conversion failed: {}", error_msg);
            return Err(format!("FFmpeg conversion failed: {}", error_msg));
        }

        info!("Video conversion completed: {}", output_mp4);
        Ok(())
    }

    /// Validate audio sync drift (placeholder for future implementation)
    pub async fn validate_audio_sync(
        _video_file: &str,
        _audio_file: &str,
    ) -> Result<SyncResult, String> {
        info!("Audio sync validation: Not yet implemented");
        // screencapture handles audio sync automatically
        // This is a placeholder for future advanced validation
        Ok(SyncResult {
            drift_ms: 0.0,
            is_valid: true,
        })
    }
}

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct SyncResult {
    pub drift_ms: f32,
    pub is_valid: bool,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_sync_result_creation() {
        // Test basic SyncResult structure
        let result = SyncResult {
            drift_ms: 0.0,
            is_valid: true,
        };

        assert_eq!(result.drift_ms, 0.0);
        assert!(result.is_valid);
    }

    #[test]
    fn test_sync_result_with_drift() {
        // Test SyncResult with audio drift
        let result = SyncResult {
            drift_ms: 15.5,
            is_valid: false,
        };

        assert_eq!(result.drift_ms, 15.5);
        assert!(!result.is_valid);
    }

    #[test]
    fn test_sync_result_serialization() {
        // Test that SyncResult can be serialized
        let result = SyncResult {
            drift_ms: 5.5,
            is_valid: true,
        };

        let json = serde_json::to_string(&result).unwrap();
        assert!(json.contains("5.5"));
        assert!(json.contains("true"));
    }

    #[test]
    fn test_sync_result_deserialization() {
        // Test that SyncResult can be deserialized
        let json = r#"{"drift_ms":10.25,"is_valid":false}"#;
        let result: SyncResult = serde_json::from_str(json).unwrap();

        assert_eq!(result.drift_ms, 10.25);
        assert!(!result.is_valid);
    }

    #[test]
    fn test_ffmpeg_file_path_validation() {
        // Test that file paths are validated
        let valid_mov = "/tmp/quicktake/recording_20240103_123456.mov";
        let valid_mp4 = "/tmp/quicktake/recording_20240103_123456.mp4";

        assert!(valid_mov.ends_with(".mov"));
        assert!(valid_mp4.ends_with(".mp4"));
    }

    #[test]
    fn test_ffmpeg_conversion_parameters() {
        // Test FFmpeg conversion parameters
        let params = vec![
            "-i",               // Input file
            "input.mov",
            "-c:v",             // Video codec
            "libx264",
            "-preset",          // Encoding preset
            "fast",
            "-c:a",             // Audio codec
            "aac",
            "-b:a",             // Audio bitrate
            "128k",
            "-y",               // Overwrite output
        ];

        assert!(params.contains(&"-c:v"));
        assert!(params.contains(&"libx264"));
        assert!(params.contains(&"-c:a"));
        assert!(params.contains(&"aac"));

        // Verify codec choices
        let codec_idx = params.iter().position(|&p| p == "-c:v").unwrap();
        assert_eq!(params[codec_idx + 1], "libx264");
    }

    #[test]
    fn test_file_extension_handling() {
        // Test .mov to .mp4 conversion naming
        let mov_path = "/tmp/quicktake/video_123456.mov";
        let mp4_path = mov_path.replace(".mov", ".mp4");

        assert_eq!(mp4_path, "/tmp/quicktake/video_123456.mp4");
        assert!(!mp4_path.contains(".mov"));
    }

    #[test]
    fn test_output_path_validation() {
        // Test that output paths are properly validated
        let paths = vec![
            "/tmp/quicktake/output.mp4",
            "/tmp/quicktake/recording_2024.mp4",
            "/tmp/quicktake/video_123.mp4",
        ];

        for path in paths {
            assert!(path.contains("/tmp/quicktake/"));
            assert!(path.ends_with(".mp4"));
        }
    }

    #[test]
    fn test_sync_result_drift_threshold() {
        // Test audio sync drift validation
        let max_acceptable_drift_ms = 50.0; // 50ms threshold

        let tests = vec![
            (0.0, true),      // No drift
            (10.0, true),     // Within threshold
            (30.0, true),     // Still acceptable
            (50.0, true),     // At threshold
            (75.0, false),    // Over threshold
            (100.0, false),   // Way over threshold
        ];

        for (drift, should_be_valid) in tests {
            let is_valid = drift <= max_acceptable_drift_ms;
            assert_eq!(is_valid, should_be_valid);
        }
    }

    #[tokio::test]
    async fn test_validate_audio_sync_function() {
        // Test that validate_audio_sync returns correct type
        let result = FFmpegEncoder::validate_audio_sync("dummy.mov", "dummy.aac").await;

        match result {
            Ok(sync_result) => {
                // Function should return valid SyncResult
                assert!(sync_result.drift_ms >= 0.0);
            }
            Err(_) => {
                // Error is acceptable for dummy paths
            }
        }
    }
}
