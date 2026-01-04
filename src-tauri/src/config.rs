// Configuration management module
pub struct AppConfig;

impl AppConfig {
    /// Load configuration from file
    pub fn load() -> Result<Config, String> {
        Err("Not implemented yet".to_string())
    }

    /// Save configuration to file
    pub fn save(config: &Config) -> Result<(), String> {
        Err("Not implemented yet".to_string())
    }
}

#[derive(Debug, Clone)]
pub struct Config {
    pub captures_folder: String,
    pub hotkey_screenshot: String,
    pub hotkey_record: String,
}

impl Default for Config {
    fn default() -> Self {
        Self {
            captures_folder: dirs::home_dir()
                .unwrap_or_default()
                .join("Captures")
                .to_string_lossy()
                .to_string(),
            hotkey_screenshot: "Cmd+Shift+1".to_string(),
            hotkey_record: "Cmd+Shift+2".to_string(),
        }
    }
}
