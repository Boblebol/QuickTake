# QuickTake — Screen Recording & Screenshot Tool

A lightweight screen capture and recording tool for macOS built with Rust + Tauri.

**Version:** 0.1.0 (MVP Development)
**Platform:** macOS 13+
**Status:** In Development (Week 1/3)

---

## Development Setup

### Prerequisites

- Rust 1.70+ (install via `rustup`)
- Node.js 18+
- macOS 13+ (for ScreenCaptureKit)
- Xcode Command Line Tools

### Quick Start

```bash
# Install dependencies
pnpm install
cargo fetch

# Run in development mode
pnpm run tauri-dev

# Build for production
pnpm run tauri-build
```

---

## Architecture

### Frontend
- **Framework:** React 18 + TypeScript
- **UI:** Vite (dev server)
- **Location:** `src/`

### Backend
- **Framework:** Tauri 2.x
- **Language:** Rust
- **Location:** `src-tauri/`

### Key Modules
- **media/screencapture.rs** — ScreenCaptureKit integration (screenshot)
- **media/audio.rs** — CoreAudio wrapper (microphone capture)
- **media/ffmpeg.rs** — FFmpeg wrapper (video encoding)
- **commands/** — Tauri command handlers
- **file/** — File save/management logic
- **config/** — Settings manager

---

## Project Structure

```
quicktake/
├── src/                    # Frontend (React + TypeScript)
│   ├── components/        # React components
│   ├── hooks/            # Custom React hooks
│   ├── services/         # Tauri API integration
│   ├── App.tsx
│   └── index.tsx
├── src-tauri/            # Backend (Rust)
│   ├── src/
│   │   ├── main.rs      # Entry point (menubar, hotkeys)
│   │   ├── commands/    # Tauri commands
│   │   ├── media/       # Screen, audio, FFmpeg
│   │   ├── file/        # File operations
│   │   └── config/      # Settings
│   ├── Cargo.toml       # Rust dependencies
│   └── binaries/        # Bundled binaries (FFmpeg)
├── index.html           # Main HTML file
├── vite.config.ts       # Vite configuration
├── tsconfig.json        # TypeScript config
├── tauri.conf.json      # Tauri config
├── Cargo.toml           # Workspace root
├── package.json         # Frontend dependencies
└── IMPLEMENTATION_PLAN.md # Detailed timeline & architecture
```

---

## Keyboard Shortcuts

- **Cmd+Shift+1** — Take screenshot (full screen or region)
- **Cmd+Shift+2** — Start/stop screen recording

---

## Development Timeline

**Week 1 (40h):** Foundation - Menubar + Screenshot
**Week 2 (35h):** Editors + Video Recording
**Week 3 (15h):** Testing + Release

See `IMPLEMENTATION_PLAN.md` for detailed day-by-day breakdown.

---

## Key Constraints (MVP)

✅ **macOS only** (Windows/Linux = Phase 2+)
✅ **Microphone audio only** (no system audio loopback in MVP)
✅ **Basic editing** (rect, text, crop for images; trim, mute for video)
✅ **Audio sync < 50ms** (critical requirement)
✅ **3-week timeline** (90 hours)

---

## Roadmap

### Phase 1 (MVP) — Weeks 1-3
- Screenshot + region selection
- Image editor (basic tools)
- PNG export
- Video recording (screen + mic)
- MP4 export
- macOS code signing + notarization

### Phase 2 (Post-MVP)
- System audio loopback
- Advanced video editing
- Windows port
- Cloud integration (optional)
- Audio-only recording

---

## Testing

### Manual Testing
```bash
# Development mode
pnpm run tauri-dev

# Check menubar icon visible
# Press Cmd+Shift+1 → screenshot mode
# Press Cmd+Shift+2 → record mode
```

### Automated Tests
```bash
# Run Rust tests (when available)
cargo test -p quicktake-backend
```

---

## Building & Distribution

### Build
```bash
pnpm run tauri-build
```

Output: `src-tauri/target/release/bundle/dmg/QuickTake_0.1.0_x64.dmg`

### Code Signing & Notarization
- Requires Apple Developer account
- See `IMPLEMENTATION_PLAN.md` Part 8 for detailed steps

---

## Troubleshooting

### Build Errors
- Ensure Rust toolchain is up-to-date: `rustup update`
- Delete `src-tauri/target` and rebuild: `cargo clean && cargo build`

### Hotkey Not Working
- Check System Preferences → Keyboard → Shortcuts
- Ensure QuickTake has Screen Recording permissions

### macOS Permission Prompts
- First screenshot: Allow "Screen Recording" permission
- First audio: Allow "Microphone" permission

---

## Contributing

This is an MVP project. Focus on:
- Audio sync validation (critical)
- FFmpeg integration testing
- Edge case handling (disk full, permissions, etc.)
- Performance profiling (use Instruments.app)

See `IMPLEMENTATION_PLAN.md` for detailed architecture and risk mitigation strategies.

---

## License

MIT (or your choice)

---

**Ready to develop? Start with Week 1, Day 1 in `IMPLEMENTATION_PLAN.md`** 🚀
