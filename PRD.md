# QuickTake — Product Requirements Document (v2 - MVP Focused)

**Version:** 2.0 (Laser-Focused)
**Date:** January 2026
**Status:** Ready for Development
**Platform:** macOS 13+ ONLY (MVP)
**Timeline:** 2-3 weeks
**Scope:** 20% of features → 80% of value

---

## 📋 Executive Summary

**QuickTake MVP = Screenshot + Screen Record + Minimal Edit + Export. That's it.**

Pas de system audio loopback, pas d'effects complexes, pas de Windows. Juste: je capture mon écran (screenshot ou vidéo), je peux annoter 30 secondes, j'exporte en PNG/MP4, j'envoie le fichier. Done.

**Positionnement:** "Loom without the cloud. OBS without the pain."

**Objectif MVP:** Livrer une app macOS ultra-stable où un développeur peut capturer et partager son écran en < 1 minute, sans friction.

---

## 🎯 Vision & Pitch

### Promesse

- **Capture ou record instantané** — un raccourci, c'est tout
- **Choix clair de la piste audio** — Micro / Système / Combo / Aucun
- **Fonctionne en arrière-plan** — Toujours accessible via menubar
- **Sauvegarde contrôlée** — Tu choisis où, comment, avec quel format

### Pitch One-Liner

*"Capturez, enregistrez, commentez et partagez votre écran en un raccourci — avec le bon son et zéro complexité."*

---

## 🧠 Philosophie Produit

### Principes Fondamentaux

1. **Toujours Accessible** → Tray/menubar, pas d'app window par défaut
2. **Linéaire** → Capture → Édition → Export (pas de timeline complexe)
3. **1 Action = 1 Résultat** → Les fluxes doivent être directs
4. **Offline-First** → Tout se passe localement, zéro cloud obligatoire
5. **Contrôle Total** → L'utilisateur décide où sauvegarder, comment exporter

### Inspirations

| Outil | Aspect Inspirant | Ce qu'on évite |
|-------|-----------------|-----------------|
| **Loom** | Flow UX, fluidité | Dépendance cloud, pricing |
| **CleanShot X** | Menubar toujours visible | Trop de features, trop dense |
| **OBS** | Contrôle audio avancé | Complexité UI, courbe apprentissage |
| **Snagit** | Édition image rapide | Trop lourd, trop cher |

---

## 👥 User Personas

### Persona 1: **Alex (Créateur de Contenu)**

- **Âge:** 28 ans, Designer/Video Editor
- **Besoins:**
  - Capturer des designs rapidement
  - Enregistrer des tutoriels avec voix-over
  - Changer la piste audio après l'enregistrement
  - Exporter en différents formats
- **Pain Points:**
  - OBS = trop complexe pour du quick-record
  - Loom = dépendance cloud
  - CleanShot = pas d'audio avancé
- **Motivation:** Gagner du temps sur la capture/édition vidéo rapide

### Persona 2: **Jordan (Développeur)**

- **Âge:** 32 ans, Full-stack Dev
- **Besoins:**
  - Capturer des bugs/erreurs rapidement
  - Enregistrer des démonstrations de features
  - Partager via lien (clipboard ou file)
  - Offline-first (pas de dépendance cloud)
- **Pain Points:**
  - Besoin de maîtriser où les fichiers sont sauvegardés
  - Raccourcis clavier rapides
  - Pas de cloud tracking
- **Motivation:** Intégrer la capture au workflow dev sans friction

### Persona 3: **Sam (Manager/Communicateur)**

- **Âge:** 35 ans, Product Manager
- **Besoins:**
  - Capture d'écran avec annotations rapides
  - Enregistrer des démos/walkthroughs
  - Synchroniser audio facilement
  - Exporter en MP4 standard
- **Pain Points:**
  - Interfaces trop complexes
  - Trop de paramètres à configurer
  - Besoin de "ça marche par défaut"
- **Motivation:** Communiquer visuellement sans apprendre un nouveau logiciel

---

## 🧩 The 20% - MVP Features Only

### 1. Menubar + Tray (Always Accessible) 🔥

#### Spec
- **Menubar icon** (macOS only, click = instant menu)
  - Cmd+Shift+1 = Screenshot (région ou full screen)
  - Cmd+Shift+2 = Start/Stop Recording
  - Click menubar = quick menu

- **Menu Contexte**
```
┌─ 🖼️  Screenshot (Cmd+Shift+1)
├─ 🎬 Record Screen (Cmd+Shift+2)
├─ 📁 Open Last Capture
├─ ⚙️  Preferences
└─ ❌ Quit
```

- **Comportement**
  - App lancée au démarrage (default ON)
  - Aucune fenêtre visible par défaut
  - Menubar always visible

#### Success Criteria
- Menu affiche < 50ms
- Raccourcis responsive même app hidden
- 1 click = capture possible

---

### 2. Screenshot (Capture d'Écran)

#### Modes
1. **Full Screen** → Capture tout, sauvegarde directe
2. **Selection** → User drag pour sélectionner région

**NO window detection, NO multiple monitors complexity.**

#### UX Flow
```
User presses Cmd+Shift+1
  ↓
Overlay activé (semi-transparent)
  ↓
User drag pour sélection (ou press SPACE pour full screen)
  ↓
ENTER → Capture + Editor window
ESC → Annuler
```

- **Après capture**
  - Editor window s'ouvre (image loaded)
  - Options bottom: [Cancel] [Copy to clipboard] [Export]

#### Success Criteria
- Capture time < 300ms
- Editor launch < 500ms
- Zéro latence perceptible

---

### 3. Screen Recording (Vidéo + Mic Audio)

#### Modes
1. **Full Screen** → Tout enregistrer
2. **Selection** → Région fixe

**NO window tracking, NO pause/resume (complexity + bugs).**

#### Audio
- **Microphone only** (pas de system audio loopback, c'est trop complexe)
- Dropdown: "Mic / Mute"
- Gain slider: -10dB to +10dB
- "Test Mic" button (preview 2s)

#### Recording UI
```
Recording indicator (top-center):
┌──────────────────────┐
│ ⏹️  00:15:23    [Stop]│
└──────────────────────┘
```

- Simple timer
- Stop button only (NO pause)

#### Success Criteria
- Record start < 500ms
- 0 frame drops à 30fps
- Audio sync < 50ms drift
- Stable 5+ min records

---

### 4. Image Editor (Screenshot Annotation)

**MINIMAL TOOLS ONLY:**

| Tool | Spec |
|------|------|
| **Rectangle** | Outline, color picker, thickness 1-3px |
| **Text** | Arial, size 12-24, bold toggle |
| **Crop** | Drag corners to resize image |
| **Undo/Redo** | Last 5 actions |

**NO blur, NO pixelate, NO arrows, NO circles.**

#### UI
- Toolbar bottom, 48px tall
- 12 color presets (click to pick)
- [Cancel] [Copy to Clipboard] [Export] buttons

#### Success Criteria
- Tools responsive < 100ms
- Undo works smoothly
- Export < 2s

---

### 5. Édition Image (Capture Screenshot)

#### Outils Disponibles
| Outil | Spécification |
|-------|---------------|
| **Rectangle** | Remplissage ou outline, épaisseur 1-5px |
| **Flèche** | Straight line avec pointe, couleur ajustable |
| **Cercle** | Outline ou filled |
| **Texte** | Font customizable (size, color, bold/italic) |
| **Blur** | Gaussian blur 5-50px |
| **Pixelate** | Bloc 5-20px |
| **Crop** | Redimensionner l'image |

#### Palette Couleur
- 12 couleurs prédéfinies (presets)
- Color picker (click)
- Opacité slider (0-100%)

#### UX
- Toolbar flottante en bas
- "Undo" max 20 actions
- Export après édition

#### Success Criteria
- Édition tools responsive
- Undo/Redo smooth
- Export < 2s

---

### 6. Édition Vidéo Basique (Recording)

#### Capabilities
| Feature | Spec |
|---------|------|
| **Trim** | Début/fin via slider ou input temps |
| **Cut** | Sélection segment + delete (simple cut, pas multi-cut) |
| **Mute Audio** | Checkbox "Muet" sur toute la vidéo ou segments |
| **Replace Audio** | Upload fichier audio (WAV/MP3), auto-sync |
| **Speed** | x0.5, x1.0, x1.5, x2.0 |

#### Preview
- Timeline simple (barre de scrub)
- Durée totale affichée
- Pas de multi-layer, pas d'effets complexes

#### Success Criteria
- Preview < 3s
- Export temps réaliste (pas plus que temps vidéo)
- Aucun fichier corrompu

---

### 7. Export & Sauvegarde (Contrôle Complet)

#### Dialog Export
```
┌─ Fichier: [screenshot_2026-01-01] ────────────────
├─ Format: [PNG ▼]
├─ Dossier: ~/Captures
├─ [ ] Ouvrir le dossier après
├─ [ ] Copier dans clipboard
└─ [Annuler] [Exporter]
```

#### Règles Sauvegarde
- **Dossier Par Défaut** (configurable dans Préférences)
  - Images → `~/Captures/Images/`
  - Vidéos → `~/Captures/Videos/`
  - Audio → `~/Captures/Audio/`

- **Naming Convention**
  - `capture_{YYYY-MM-DD_HH-MM-SS}.{ext}`
  - Éditable dans dialog export

- **Reveal in Folder**
  - Post-export, option "Ouvrir le dossier"

#### Format Presets
| Type | Formats |
|------|---------|
| **Image** | PNG (lossless), JPG (80% quality) |
| **Vidéo** | MP4 (H.264, AAC audio) |
| **Audio** | WAV (44.1kHz), MP3 (192kbps) |
| **Bonus** | GIF (15fps max, < 30s) — Phase 2 |

#### Success Criteria
- Export dialog < 500ms
- Zéro perte de fichiers
- Fichiers playable sur tout device

---

### 8. Clipboard & Partage Rapide

#### Fonctionnalités
- **Copier Image** → Dans clipboard directement
- **Copier Vidéo** → Fichier référencé (macOS Sequoia+)
- **Save & Copy URL** → Optionnel, via intégration cloud (Phase 2)

#### UX
- Post-capture, toast "✓ Copié dans clipboard"
- Clipboard remains active 5 min
- File-based (pas de compression lossy)

---

## 🏗️ Architecture

### Backend (Rust + Tauri)

```
Tauri App
├── Frontend (UI)
│   ├── Menubar/Tray component
│   ├── Capture overlay (Canvas)
│   ├── Image editor (Canvas + tools)
│   ├── Video preview (HTML5 video)
│   ├── Audio mixer UI
│   └── Export dialog
│
└── Backend (Rust)
    ├── Screen Capture Engine
    │   ├── macOS: ScreenCaptureKit API
    │   ├── Windows: DXGI (DirectX Graphics)
    │   └── Linux: X11/Wayland backend
    │
    ├── Audio Engine
    │   ├── Microphone capture (WASAPI/ALSA/CoreAudio)
    │   ├── System audio loopback
    │   ├── Audio mixing (cpal library)
    │   └── Audio encoding (WAV/MP3)
    │
    ├── Media Processor
    │   ├── FFmpeg wrapper
    │   ├── Video encoding (H.264)
    │   ├── Audio sync
    │   └── Format conversion
    │
    ├── Settings Manager
    │   ├── User preferences (JSON)
    │   ├── Hotkey registration
    │   └── Default save paths
    │
    └── File Manager
        ├── Organize captures by date
        ├── Cleanup old files
        └── Thumbnails cache
```

### Data Flow

```
┌──────────────────┐
│  User Action     │ (Shortcut / Menu)
└────────┬─────────┘
         │
    ┌────▼─────┐
    │ Capture   │ ← Decides mode (screen/window/region)
    │ Overlay   │
    └────┬──────┘
         │
    ┌────▼──────────────┐
    │ Screen Capture    │ ← FFmpeg + OS API
    │ + Audio Capture   │
    └────┬──────────────┘
         │
    ┌────▼─────────┐
    │ Preview      │ ← Show user results
    │ Window       │
    └────┬─────────┘
         │
    ┌────▼──────────┐
    │ Edit (opt)    │ ← Image/Video/Audio tools
    └────┬──────────┘
         │
    ┌────▼──────┐
    │ Export     │ ← FFmpeg encoding + save
    └────────────┘
```

---

## 💻 Technical Stack

### Frontend
- **Framework:** Tauri 2.x
- **UI:** HTML5 + CSS3 + Vanilla JS (lightweight)
- **Canvas:** Image editing with custom canvas API
- **Video:** HTML5 `<video>` element for preview

### Backend
- **Language:** Rust (stable)
- **Screen Capture:**
  - macOS: `ScreenCaptureKit` framework (Sonoma+)
  - Windows: DXGI + Windows.Graphics.Capture
  - Linux: X11/Wayland via XCB/Wayland crates
- **Audio:**
  - macOS: AVAudioEngine + system audio TAP
  - Windows: WASAPI + LOOPBACK_AUDIO
  - Linux: ALSA/PulseAudio
  - Crate: `cpal` for cross-platform abstraction
- **Media Processing:**
  - FFmpeg (system binary or bundled)
  - Encoding: libx264 (H.264), libmp3lame (MP3)
- **Settings:** `serde_json` (local file storage)
- **Hotkeys:** `global-hotkey` crate

### Build & Deploy
- **Build:** Cargo (Rust toolchain)
- **Packaging:**
  - macOS: `.dmg` via `tauri build --target universal-apple-darwin`
  - Windows: `.msi` via WiX
  - Linux: `.AppImage` or `.deb`
- **Code Signing:** macOS notarization via Apple Developer account

---

## 📊 Success Metrics & KPIs

### Adoption
| Metric | Target | Measurement |
|--------|--------|-------------|
| **Downloads** | 5k in Month 1 | GitHub releases / website analytics |
| **Daily Active Users** | 500+ | Telemetry (optional, local tracking) |
| **Retention (30 days)** | 40%+ | Repeat usage patterns |

### Performance
| Metric | Target | How |
|--------|--------|-----|
| **Capture Time** | < 500ms | Internal timer |
| **Record Latency** | < 100ms to start | Systemic measurement |
| **Preview Load** | < 1s | Client-side perf monitoring |
| **Export Speed** | Real-time (1x video duration) | Encode benchmarks |

### Quality
| Metric | Target | How |
|--------|--------|-----|
| **Audio Sync Drift** | < 50ms | Frame-level sync test |
| **Crash Rate** | < 0.1% | Error reporting |
| **File Corruption** | 0% | Spot checks |

### User Satisfaction
| Metric | Target | How |
|--------|--------|-----|
| **NPS (Net Promoter Score)** | 50+ | User survey (quarterly) |
| **Feature Adoption** | Audio features > 30% of users | Usage telemetry |
| **Support Tickets** | < 5/month | GitHub issues |

### Business
| Metric | Target | How |
|--------|--------|-----|
| **GitHub Stars** | 500+ | Community interest |
| **Sponsorship** | 10+ active sponsors | GitHub Sponsors |
| **Freemium Upgrade Rate** | N/A (free forever) | N/A |

---

## 🥊 Competitive Analysis

### vs **Loom**
| Aspect | Loom | QuickTake | Winner |
|--------|------|-----------|--------|
| **Cloud dependency** | Mandatory | Optional | QuickTake |
| **Audio control** | Limited | Full (separate tracks) | QuickTake |
| **Offline usage** | No | Yes | QuickTake |
| **Simplicity** | Good | Excellent | QuickTake |
| **Sharing** | Built-in | Copy file | Loom |
| **Recording quality** | 720p/1080p | 4K+ | QuickTake |
| **Pricing** | $8-20/mo | Free | QuickTake |

### vs **CleanShot X**
| Aspect | CleanShot X | QuickTake | Winner |
|--------|-------------|-----------|--------|
| **Screenshot editing** | Excellent | Good | CleanShot X |
| **Audio recording** | Basic | Advanced | QuickTake |
| **Video editing** | Minimal | Good | QuickTake |
| **macOS only** | Yes | No | QuickTake |
| **Tray accessibility** | Excellent | Excellent | Tie |
| **Learning curve** | Low | Low | Tie |
| **Price** | $29 (one-time) | Free | QuickTake |

### vs **OBS**
| Aspect | OBS | QuickTake | Winner |
|--------|-----|-----------|--------|
| **Audio control** | Advanced | Advanced | Tie |
| **Learning curve** | Steep | Shallow | QuickTake |
| **UI complexity** | High | Low | QuickTake |
| **Flexibility** | Extreme | Good | OBS |
| **Screen capture** | Full-featured | Focused | QuickTake |
| **Free & open** | Yes | Yes | Tie |

### Market Position

**QuickTake Positioning:**
- **NOT** replacing OBS (Pro use)
- **NOT** replacing Loom (Cloud-first teams)
- **IS** the sweet spot between simplicity and power
- **IS** the offline alternative to Loom

**Differentiation:**
1. **Offline-first** by default
2. **Advanced audio** (separate tracks, mixing) without complexity
3. **Local control** over files (no cloud lock-in)
4. **Cross-platform** from day 1 (after macOS)
5. **Free forever** (community-driven)

---

## ⚠️ Risks & Mitigation

### Technical Risks

| Risk | Severity | Mitigation |
|------|----------|-----------|
| **Audio desync during export** | High | Extensive testing with audio-video pipelines, FFmpeg validation |
| **System audio capture (Windows/Linux)** | High | Early prototyping, fallback to mic-only mode |
| **Performance on large captures** | Medium | Streaming encoder (not in-memory), frame skipping at 10+ hour sessions |
| **Cross-platform build complexity** | Medium | CI/CD pipeline (GitHub Actions), test matrix for all platforms |
| **Dependency bloat** | Low | Minimize external crates, prefer OS APIs |

### Product Risks

| Risk | Severity | Mitigation |
|------|----------|-----------|
| **Users expect cloud sharing like Loom** | Medium | Clear positioning: "Offline-first. Share your file." Document workflow |
| **Inferior editing vs CleanShot X** | Low | Scope: "Essential editing only." Phase 2 for advanced features |
| **Market saturation (many capture tools)** | Medium | Focus niche: developers + creators who value offline + audio |
| **Maintenance burden (3 OS)** | High | Start macOS only, expand Phase 2. Community contributions. |

### Market Risks

| Risk | Severity | Mitigation |
|------|----------|-----------|
| **Low awareness vs established tools** | Medium | HN/Reddit launch, Twitter, dev communities. Emphasize audio + offline |
| **Users reluctant to switch** | Low | Free tool = low switching cost. Make import trivial |
| **Competing open-source emerge** | Low | First-mover advantage. Build community. Make extensible. |

---

## 🗓️ Roadmap

### Phase 1: MVP (Weeks 1-2, macOS)

**Semaine 1**
- ✅ Tray/menubar UI + basic menu
- ✅ Full-screen screenshot capture
- ✅ Region selection tool
- ✅ Clipboard copy
- ✅ Basic image editor (rectangle, text, crop)
- ✅ PNG export

**Semaine 2**
- ✅ Screen recording (video only, no audio)
- ✅ Video preview + trim tool
- ✅ Microphone audio capture
- ✅ Audio selection (mic/system/combo)
- ✅ MP4 export (H.264 + AAC)
- ✅ Settings panel (default folders, hotkeys)
- ✅ Keyboard shortcuts (Cmd+Shift+1/2/3)

**Deliverable:** Functional macOS app, ready for beta testing

### Phase 2: Polish & Stabilization (Week 3-4)

- Audio sync validation
- Video editing (speed, fade, mute)
- Advanced image editing (blur, pixelate, arrows)
- Audio-only recording
- Preferences UI (elegant)
- Bug fixes + performance

**Deliverable:** v1.0 macOS release

### Phase 3: Windows Port (Week 5-6)

- DXGI integration for screen capture
- WASAPI integration for audio
- Build system for .msi
- Testing + stabilization
- Documentation

**Deliverable:** Windows parity

### Phase 4: Linux Support (Week 7-8)

- X11/Wayland backend
- ALSA/PulseAudio integration
- AppImage packaging
- Testing

**Deliverable:** Linux MVP

### Phase 5 & Beyond (Roadmap)

- **GIF export** (Phase 2)
- **Cloud upload** (Optional, Phase 3)
- **Plugins/extensions** (Phase 4)
- **Mobile companion** (Phase 5+)
- **Streaming integration** (Phase 5+)

---

## 🎨 UI/UX Guidelines

### Design Principles

1. **Accessibility First**
   - 1 click to capture
   - Keyboard shortcuts always available
   - Discoverability (tooltips on hover)

2. **Minimal by Default**
   - No splash screens
   - No onboarding required
   - Sensible defaults (Home folder for saves)

3. **Reversible**
   - Edit dialog always has "Cancel"
   - No destructive actions without confirmation
   - Undo support where applicable

4. **Consistent**
   - Same interaction patterns across features
   - Standard colors (light/dark mode support)
   - Responsive layouts

### Component Specs

#### Menubar (macOS) / Tray (Windows)
- **Icon:** 16x16 px (template icon for menubar)
- **States:** Normal, recording (animated), error (red)
- **Menu width:** 220px max
- **Font:** System font (SF Pro on macOS)

#### Capture Overlay
- **Color:** Semi-transparent (rgba(0,0,0,0.3))
- **Selection border:** 2px, accent color (#007AFF on macOS)
- **Handles:** 8px squares at corners + midpoints
- **Cursor:** crosshair during selection

#### Image Editor Toolbar
- **Position:** Bottom, fixed
- **Height:** 56px
- **Tools:** Icon + label
- **Color picker:** Integrated, popup on click

#### Video Preview
- **Height:** Aspect ratio maintained
- **Timeline:** Simple scrubber, 60px tall
- **Play button:** Large, center
- **Duration:** Right-aligned text

#### Export Dialog
- **Modal:** Centered, 400x300px
- **Inputs:** Text field (filename), dropdown (format), file picker (path)
- **Buttons:** [Cancel] [Export] (blue accent)
- **Toast on success:** "Exported to ~/Captures/..."

### Color Palette

| Role | macOS Light | macOS Dark | Hex |
|------|-------------|-----------|-----|
| Primary | System Blue | System Blue | #007AFF |
| Success | System Green | System Green | #34C759 |
| Error | System Red | System Red | #FF3B30 |
| Text | Black | White | #000000 / #FFFFFF |
| BG | White | #1c1c1e | #FFFFFF / #1c1c1e |

### Accessibility

- **Contrast Ratio:** WCAG AA (4.5:1 for text)
- **Keyboard Navigation:** Tab through all controls
- **Screen Reader:** VoiceOver support (ARIA labels)
- **Motion:** Respect `prefers-reduced-motion`

---

## 🚀 Launch & Go-to-Market

### Beta Phase
- **Timeline:** Week 2-3
- **Users:** 100 early adopters (friends, Twitter, dev communities)
- **Feedback channels:** GitHub issues, Twitter DMs, email
- **Success criteria:** 10+ crash reports (expected), feature requests

### v1.0 Release
- **Timeline:** Week 4
- **Channels:**
  - Product Hunt
  - Hacker News
  - Twitter
  - Reddit (`r/macOS`, `r/developers`)
  - Dev.to, Indie Hackers
- **Marketing angle:** "Offline, powerful, simple — the screenshot tool you didn't know you needed"

### Post-Launch
- **Sustainability:** GitHub Sponsors, optional premium cloud storage (Phase 3+)
- **Community:** Foster contributions, accept pull requests
- **Updates:** Monthly releases with new features / bug fixes

---

## ✅ Definition of Done (MVP)

### Functionality
- [ ] Menubar/tray with quick menu
- [ ] Screenshot (full screen, window, region)
- [ ] Screen recording with mic + system audio
- [ ] Video trim + speed control
- [ ] Audio selection (mic/system/combo)
- [ ] Image editing (5 tools minimum)
- [ ] PNG/MP4 export
- [ ] Undo/redo support
- [ ] Keyboard shortcuts

### Quality
- [ ] Zero audio-video desync
- [ ] < 2% crash rate in beta
- [ ] All exported files playable
- [ ] No memory leaks (2+ hour sessions)

### Documentation
- [ ] README.md (install, usage, shortcuts)
- [ ] Feature overview (GIF walkthrough)
- [ ] Troubleshooting guide

### Deployment
- [ ] Signed macOS binary + notarization
- [ ] GitHub releases setup
- [ ] Website (simple one-pager)

---

## 📚 Appendix

### A. Keyboard Shortcuts Reference

| Action | macOS | Windows | Linux |
|--------|-------|---------|-------|
| **Screenshot** | Cmd+Shift+1 | Ctrl+Shift+1 | Ctrl+Shift+1 |
| **Record Screen** | Cmd+Shift+2 | Ctrl+Shift+2 | Ctrl+Shift+2 |
| **Record Audio** | Cmd+Shift+3 | Ctrl+Shift+3 | Ctrl+Shift+3 |
| **Cancel selection** | ESC | ESC | ESC |
| **Confirm selection** | Enter | Enter | Enter |

### B. File Format Specifications

#### MP4 (Video)
```
Codec: H.264 (libx264)
Bitrate: 4000-8000 kbps (adaptive)
FPS: 30 (configurable 60)
Audio: AAC, 128 kbps, 44.1 kHz
Container: MP4 (MPEG-4)
```

#### WAV (Audio Lossless)
```
Codec: PCM
Sample Rate: 44.1 kHz
Bit Depth: 16-bit
Channels: Mono or Stereo
```

#### MP3 (Audio Compressed)
```
Codec: LAME
Bitrate: 192 kbps (configurable)
Sample Rate: 44.1 kHz
Channels: Stereo
```

#### PNG (Image Lossless)
```
Compression: Best (9)
Color Space: sRGB
Transparency: Supported
```

### C. Error Handling

#### User-Facing Errors
| Error | Message | Action |
|-------|---------|--------|
| No storage space | "Disque plein. Libérez de l'espace." | Cancel export |
| Mic not available | "Microphone not found. Try system audio?" | Fallback option |
| Corrupted file | "Export failed. Retry?" | Retry button |
| FFmpeg missing | "Install FFmpeg to proceed (instructions)" | Link to brew install |

#### Silent Errors (Logged)
- Failed hotkey registration
- Thumbnail generation timeout
- Old file cleanup failure

---

## 📞 Contact & Feedback

**GitHub:** github.com/your-repo/quicktake
**Issues:** github.com/your-repo/quicktake/issues
**Email:** contact@quicktake.app (optional)
**Twitter:** @quicktake_app (optional)

---

**Document Version:** 1.0
**Last Updated:** January 2026
**Next Review:** After MVP completion (Week 3)
