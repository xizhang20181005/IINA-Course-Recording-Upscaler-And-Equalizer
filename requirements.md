# Project Requirements: Course Recording Upscaler And Equalizer

## Goal
- enhance video and audio to make camera recorded courses more legible

## Functional Requirements
- 2 enhancement modes
-  lecture recordings (default), including talking head, white/blackboard writing, and projected slides
-  action recordings, including martial art demonstrations
- 4 enhancement presets
-  low, for the lowest enhancement supported by the technologies and consumes the lowest computing resources
-   no neural shader
-  medium, for the best value enhancement supported by the technologies and consumes the lower computing resources
-   use FSRCNNX_x2_8-0-4-1.glsl from https://github.com/igv/FSRCNN-TensorFlow
-  high (default), for the standard enhancement supported by the technologies and consumes the standard computing resources
-   use FSRCNNX_x2_16-0-4-1.glsl from https://github.com/igv/FSRCNN-TensorFlow
-  ultra, for the best enhancement supported by the technologies and consumes unlimited computing resources
-   use FSRCNNX_x2_16-0-4-1.glsl from https://github.com/igv/FSRCNN-TensorFlow and SSimSuperRes.glsl from https://gist.github.com/igv/2364ffa6e81540f29cb7ab4c9bc05b6b at the same time
- GUI on the sidebar opened from the player control
-  a large toggle to turn on and off the enhancement, default to on
-  2 large buttons on the same line to switch between the modes, from left to right lecture, action
-  1 slider bar switch between the enhancement presets, with 4 stops from left to right low, medium, high, and ultra
- Automatically and silently download the shaders when needed and store the cache locally
- Save last settings

## Acceptance Criteria
build successfully