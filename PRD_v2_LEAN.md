# QuickTake — MVP PRD (LASER FOCUSED)

**Version:** 2.0
**Platform:** macOS 13+ ONLY
**Timeline:** 2-3 weeks
**Philosophy:** 20% of features → 80% of value
**Status:** Ready to ship

---

## TL;DR

**QuickTake = Screenshot + Screen Record + Basic Edit + Export. That's it.**

One app. One job. Do it better than everyone else.

---

## 🎯 Product Vision

### One-Liner
*"Capture your screen. Own your file. Share when ready. No cloud, no complexity."*

### Core Promise
1. **Screenshot** → Full screen or region, 1 click
2. **Record** → Video + microphone, super simple
3. **Edit** → Annotate or trim, nothing fancy
4. **Export** → PNG/MP4, save where YOU want

### Who's It For?
- **Developers** who want to share bugs/features without cloud
- **Creators** who want simple capture + mic record
- **Anyone tired of Loom's cloud lock-in or OBS's complexity**

---

## 🧩 The 20% Features (MVP Only)

### 1️⃣ Menubar Always Visible
- **Cmd+Shift+1** → Screenshot (region or full screen)
- **Cmd+Shift+2** → Start/Stop Recording
- Click menubar → Quick menu with recent capture
- Launch at startup (default ON)

**Success:** Menu appears < 50ms, shortcuts always work

---

### 2️⃣ Screenshot (Full Screen + Region)

#### Flow
```
Cmd+Shift+1 pressed
  ↓
Overlay appears (semi-transparent dark)
  ↓
Drag to select region (or SPACE for full screen)
  ↓
ENTER to confirm, ESC to cancel
  ↓
Image Editor opens
```

**Success:** Capture < 300ms, no lag

---

### 3️⃣ Screen Recording (Video + Mic Audio Only)

#### Flow
```
Cmd+Shift+2
  ↓
"Select mic or mute" dialog pops up
  ↓
Click "Record"
  ↓
Indicator at top: ⏹️  00:15:23 [Stop]
  ↓
Click Stop
  ↓
Video Editor opens
```

#### Audio
- **Mic Only** (no system audio loopback complexity)
- Dropdown: "Built-in Mic" or "Mute"
- Gain: -10dB to +10dB
- Test button: 2 sec preview

**Important:** NO pause/resume, NO window tracking, NO multiple screens.

**Success:** Record starts < 500ms, 0 frame drops at 30fps, audio syncs < 50ms

---

### 4️⃣ Image Editor (Super Minimal)

**Tools Available:**
- **Rectangle** → Outline only, pick color, thickness 1-2px
- **Text** → Arial, size 12-24pt, black text
- **Crop** → Resize image
- **Undo/Redo** → Last 5 actions

**NOT included:**
- Blur, pixelate, arrows, circles, multiple fonts, opacity slider

#### UI
```
Toolbar (bottom):
┌─────────────────────────┐
│ [Rect] [Text] [Crop]    │ Color: ● ● ● ● (12 presets)
│ [Undo] [Redo]           │
├─────────────────────────┤
│ [Cancel] [Copy Clipboard] [Export] │
└─────────────────────────┘
```

**Success:** Tools responsive < 100ms, export < 1s

---

### 5️⃣ Video Editor (Trim + Mute Only)

**Features:**
- **Trim** → Slider for IN/OUT points
- **Mute** → Checkbox to mute entire audio
- **Speed** → NONE for MVP (too many bugs, not essential)

**NOT included:**
- Replace audio, effects, filters, complex cuts

#### UI
```
┌─────────────────────────────────┐
│ [Play] ▶━━●━━━━━━ [Duration]   │ (scrubber)
├─────────────────────────────────┤
│ Trim IN: [Slider]  Trim OUT: [Slider] │
│ [ ] Mute audio                  │
├─────────────────────────────────┤
│ [Cancel] [Export]               │
└─────────────────────────────────┘
```

**Success:** Preview loads < 2s, export runs real-time

---

### 6️⃣ Export Dialog (User Control)

```
┌─────────────────────────────────┐
│ Filename: screenshot_2026-01-02 │
│ Format: [PNG ▼]                 │
│ Save to: ~/Captures/            │
│                                 │
│     [Cancel] [Export]           │
└─────────────────────────────────┘
```

#### Rules
- **Default folders** (configurable):
  - Images → `~/Captures/Images/`
  - Videos → `~/Captures/Videos/`
- **Naming:** `capture_YYYY-MM-DD_HH-MM-SS.{ext}`
- **Formats:**
  - Images: PNG only (no JPG for MVP)
  - Videos: MP4 (H.264 + AAC)
- **Button:** "Open folder" after export

**Success:** Export dialog < 500ms, zero file corruption, 99.9% success rate

---

### 7️⃣ Clipboard Copy

- Screenshot → Copy to clipboard button
- Video → Can't copy (file size), only save
- Toast notification: "✓ Copied to clipboard"

---

## 🏗️ Architecture (Simplified)

### Frontend (Tauri 2.x)
```
Components:
├── Menubar (always visible)
├── Screenshot overlay (canvas-based)
├── Image editor (canvas + toolbar)
├── Video preview (HTML5 video)
├── Export dialog (native file picker)
├── Settings (simple)
```

### Backend (Rust)
```
└── Core Modules:
    ├── Screen Capture
    │   └── macOS: ScreenCaptureKit (native, fast)
    │
    ├── Audio Engine
    │   └── CoreAudio: Mic only (simple)
    │
    ├── Media Processing
    │   └── FFmpeg: H.264 encode + MP4 mux
    │
    ├── File Manager
    │   └── Save to disk, organize by date
    │
    └── Settings Manager
        └── JSON config file
```

### Key Constraint
- **FFmpeg:** Bundle it (don't rely on user install)
- **Signing:** macOS notarization (day before launch)

---

## 📊 Success Metrics (Realistic)

| Metric | Target | Why |
|--------|--------|-----|
| **Startup time** | < 1.5s | Users won't wait |
| **Screenshot time** | < 300ms | Needs to feel instant |
| **Record start** | < 500ms | Needs to feel instant |
| **Audio sync** | < 50ms drift | Imperceptible to users |
| **Crash rate (Week 1)** | < 5% | Normal for new software |
| **Export success** | 99.5%+ | User trust |
| **Reported bugs** | < 10/week | Community engagement |

### NOT Tracking (for MVP)
- DAU, NPS, retention (meaningless for this tool)
- Vanity metrics

---

## 📅 Realistic Timeline (Macbook Pro, 1 dev)

### Week 1 (Days 1-5)

**Day 1-2:** Setup + Menubar
- Tauri scaffold (2h)
- Menubar icon + menu (4h)
- Hotkey registration (2h)
- **Total: 8h** → Menubar working

**Day 3-4:** Screenshot
- ScreenCaptureKit integration (4h)
- Region selection overlay (3h)
- ScreenCaptureKit: async handling (2h)
- **Total: 9h** → Screenshot works, overlay smooth

**Day 5:** Image Editor Start
- Canvas setup (2h)
- Rectangle tool (2h)
- **Total: 4h** → Rectangle drawing works

### Week 2 (Days 6-10)

**Day 6:** Image Editor Finish
- Text tool (3h)
- Crop tool (2h)
- Colors + undo (2h)
- **Total: 7h**

**Day 7:** Clipboard + PNG Export
- Canvas to PNG (2h)
- Clipboard copy (1h)
- Save dialog (2h)
- **Total: 5h**

**Day 8-9:** Video Recording
- AVFoundation screen capture (4h)
- CoreAudio mic capture (3h)
- Recording indicator UI (2h)
- **Total: 9h**

**Day 10:** MP4 Export + Audio Sync
- FFmpeg mux video+audio (4h)
- Audio sync testing (3h)
- **Total: 7h**

### Week 3 (Days 11-14)

**Day 11:** Video Editor
- Trim UI + preview (3h)
- Mute checkbox (1h)
- **Total: 4h**

**Day 12-13:** Testing + Edge Cases
- Audio sync validation (3h)
- Large file handling (2h)
- File save edge cases (2h)
- **Total: 7h**

**Day 14:** Signing + Polish
- macOS notarization setup (2h)
- Bug fixes from testing (4h)
- **Total: 6h**

---

### **TOTAL: ~90 hours (3 weeks, 1 person)**

**Reality check:** This is tight but doable. No room for scope creep.

---

## ⚠️ Key Risks (and how to prevent them)

| Risk | Severity | Prevention |
|------|----------|-----------|
| **Audio sync drift** | CRITICAL | Test every day, have sync validator in export |
| **FFmpeg integration bugs** | HIGH | FFmpeg testing separate from UI, start early |
| **File corruption on export** | HIGH | Write validation test (read back, verify file) |
| **macOS code signing nightmare** | MEDIUM | Do it Day 1, not last minute |
| **Memory leaks during record** | MEDIUM | Profile with Instruments after Day 10 |
| **Hotkey conflicts with system** | LOW | Detect conflicts, show warning dialog |

---

## ✂️ Scope Explicitly CUT

**NOT in MVP:**
- ❌ Windows port
- ❌ Linux port
- ❌ System audio loopback (too complex)
- ❌ Audio-only recording
- ❌ Advanced video editing (speed, fade, effects)
- ❌ Blur / pixelate / circles / arrows
- ❌ GIF export
- ❌ Cloud integration
- ❌ Collaborative features
- ❌ Multi-monitor support
- ❌ Window tracking
- ❌ Pause/resume recording
- ❌ Replace audio after recording

**ALL of the above = Phase 2 or later.**

---

## 📋 Definition of Done (MVP Release Criteria)

### Functionality
- [ ] Menubar visible, hotkeys work
- [ ] Screenshot (full + region) captures correctly
- [ ] Image editor: rectangle, text, crop all work
- [ ] Clipboard copy works
- [ ] PNG export works, files playable
- [ ] Video recording starts/stops cleanly
- [ ] Audio recording works, synced to video
- [ ] MP4 export works, files playable
- [ ] Video editor: trim works, mute works
- [ ] Export dialog saves to correct folder

### Quality
- [ ] No crashes during 5+ min recording
- [ ] Audio sync < 50ms drift (validated via tool)
- [ ] Export success rate > 99%
- [ ] All exported files can be reopened
- [ ] No memory leaks (test with Instruments)

### Release
- [ ] macOS notarization complete
- [ ] Binary signed + code-signed
- [ ] Installer ready (.dmg)
- [ ] README with shortcuts
- [ ] GitHub release tagged from the stabilized release version

---

## 🎨 UI/UX Principles

1. **Accessibility First** → 1 keystroke = action
2. **No Configuration Needed** → Works out of the box
3. **Reversible** → Every dialog has Cancel
4. **Transparent** → Status always visible (recording indicator, export progress)
5. **Fast** → All interactions < 500ms

---

## 🚀 Launch Plan

### Beta (Week 3-4)
- 20 beta testers (Twitter, GitHub, friends)
- Collect crash logs + feedback
- Fix critical bugs

### v1.0 Release (Week 4)
- **Channels:**
  - Product Hunt
  - Hacker News
  - Twitter / Indie Hackers
  - Reddit (r/macOS, r/developers)
- **Message:** "OBS without the pain. Loom without the cloud."

### Post-Launch
- Monthly bug fixes
- Community PRs
- GitHub Sponsors optional

---

## 📞 Contact

**GitHub:** https://github.com/Boblebol/QuickTake
**Issues:** Report bugs in GitHub Issues
**Portfolio:** https://alexandre-enouf.fr

---

**This is the real MVP. Ship this. Iterate later.**
