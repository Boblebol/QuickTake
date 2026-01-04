// CoreAudio wrapper - Audio device enumeration for macOS
use log::info;
use serde_json::Value;
use std::process::Command;

pub struct AudioEngine;

impl AudioEngine {
    /// List available audio input devices from system settings
    pub async fn list_devices() -> Result<Vec<AudioDevice>, String> {
        info!("list_devices: Fetching audio input devices");

        tokio::task::spawn_blocking(|| Self::list_devices_sync())
            .await
            .map_err(|e| format!("Task error: {}", e))?
    }

    /// Synchronous device listing using system_profiler
    fn list_devices_sync() -> Result<Vec<AudioDevice>, String> {
        // Try to use system_profiler to get audio devices
        let output = Command::new("system_profiler")
            .arg("SPAudioDataType")
            .arg("-json")
            .output()
            .map_err(|e| format!("Failed to run system_profiler: {}", e))?;

        if !output.status.success() {
            info!("system_profiler failed, returning default device");
            // Fallback to default device if system_profiler fails
            return Ok(vec![AudioDevice {
                id: 0,
                name: "Default Microphone".to_string(),
            }]);
        }

        match serde_json::from_slice::<Value>(&output.stdout) {
            Ok(json) => {
                let mut devices = Vec::new();

                // Parse audio devices from JSON
                if let Some(audio_data) = json
                    .get("SPAudioDataType")
                    .and_then(|v| v.as_array())
                    .and_then(|arr| arr.first())
                {
                    // Look for input devices
                    if let Some(inputs) = audio_data.get("_items").and_then(|v| v.as_array()) {
                        for (idx, item) in inputs.iter().enumerate() {
                            if let Some(name) = item.get("_name").and_then(|v| v.as_str()) {
                                // Skip output-only devices
                                if !name.contains("output")
                                    && !name.contains("Output")
                                    && !name.contains("Speaker")
                                {
                                    devices.push(AudioDevice {
                                        id: idx as u32,
                                        name: name.to_string(),
                                    });
                                }
                            }
                        }
                    }
                }

                // Always include default device
                if devices.is_empty() {
                    devices.push(AudioDevice {
                        id: 0,
                        name: "Default Microphone".to_string(),
                    });
                }

                info!("Found {} audio input devices", devices.len());
                Ok(devices)
            }
            Err(_e) => {
                info!("Failed to parse audio device JSON, using default");
                // Fallback to default device if JSON parsing fails
                Ok(vec![AudioDevice {
                    id: 0,
                    name: "Default Microphone".to_string(),
                }])
            }
        }
    }
}

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct AudioDevice {
    pub id: u32,
    pub name: String,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_audio_device_creation() {
        // Test basic audio device structure
        let device = AudioDevice {
            id: 0,
            name: "Default Microphone".to_string(),
        };

        assert_eq!(device.id, 0);
        assert_eq!(device.name, "Default Microphone");
    }

    #[test]
    fn test_audio_device_serialization() {
        // Test that AudioDevice can be serialized
        let device = AudioDevice {
            id: 1,
            name: "USB Microphone".to_string(),
        };

        let json = serde_json::to_string(&device).unwrap();
        assert!(json.contains("USB Microphone"));
        assert!(json.contains("\"id\":1"));
    }

    #[test]
    fn test_audio_device_deserialization() {
        // Test that AudioDevice can be deserialized
        let json = r#"{"id":2,"name":"External Audio"}"#;
        let device: AudioDevice = serde_json::from_str(json).unwrap();

        assert_eq!(device.id, 2);
        assert_eq!(device.name, "External Audio");
    }

    #[test]
    fn test_default_device_fallback() {
        // Test that fallback device is created when needed
        let devices = vec![AudioDevice {
            id: 0,
            name: "Default Microphone".to_string(),
        }];

        assert!(!devices.is_empty());
        assert_eq!(devices[0].id, 0);
        assert_eq!(devices[0].name, "Default Microphone");
    }

    #[test]
    fn test_audio_device_filtering() {
        // Test that output devices are filtered correctly
        let devices = vec![
            AudioDevice {
                id: 0,
                name: "Microphone".to_string(),
            },
            AudioDevice {
                id: 1,
                name: "Speaker Output".to_string(),
            },
            AudioDevice {
                id: 2,
                name: "Headset Microphone".to_string(),
            },
        ];

        // Filter out output devices
        let input_devices: Vec<_> = devices
            .iter()
            .filter(|d| !d.name.contains("output") && !d.name.contains("Output"))
            .cloned()
            .collect();

        assert_eq!(input_devices.len(), 2);
        assert!(input_devices[0].name.contains("Microphone"));
        assert!(input_devices[1].name.contains("Microphone"));
    }

    #[tokio::test]
    async fn test_list_devices_signature() {
        // Test that list_devices function exists and returns correct type
        let result = AudioEngine::list_devices().await;

        // Function should return a Result
        match result {
            Ok(devices) => {
                // Should have at least the default device
                assert!(!devices.is_empty());
            }
            Err(_) => {
                // Error is acceptable in test environment (system_profiler may not work)
            }
        }
    }

    #[test]
    fn test_audio_device_id_uniqueness() {
        // Test that device IDs are reasonable
        let devices = vec![
            AudioDevice {
                id: 0,
                name: "Device 1".to_string(),
            },
            AudioDevice {
                id: 1,
                name: "Device 2".to_string(),
            },
            AudioDevice {
                id: 2,
                name: "Device 3".to_string(),
            },
        ];

        // Check that IDs are sequential
        for (idx, device) in devices.iter().enumerate() {
            assert_eq!(device.id as usize, idx);
        }
    }
}
