# IINA-Course-Recording-Upscaler-And-Equalizer

Make course recordings more legible using real-time GPU-accelerated resolution upscaling and audio equalization in IINA.

## Features
- **Enhancement Toggle**: Quickly turn all video and audio enhancements on or off (default: On).
- **Two Modes**:
  - **Lecture** (default): Optimized for talking heads, whiteboard/blackboard writing, and projected slides with speech-clarity audio equalization.
  - **Action**: Optimized for martial arts and physical demonstrations with balanced dynamic audio.
- **Four Presets**:
  - **Low**: Lowest resource usage (no neural shader).
  - **Medium**: `FSRCNNX_x2_8-0-4-1.glsl` neural upscaler.
  - **High** (default): `FSRCNNX_x2_16-0-4-1.glsl` neural upscaler.
  - **Ultra**: `FSRCNNX_x2_16-0-4-1.glsl` + `SSimSuperRes.glsl` combined.
- **Automatic Shader Caching**: Shaders are silently downloaded on demand and cached locally.
- **Persistent Settings**: Remembers your last used toggle, mode, and preset.

## Build & Package
```bash
npm install
npm run build
npm run package
```

## Installation
1. Run `npm run package` to generate `iina-course-recording-upscaler-and-equalizer.iinaplgz`.
2. Double-click the `.iinaplgz` file or open it with IINA to install.
3. Open the **Course Enhancer** tab in IINA's sidebar.
