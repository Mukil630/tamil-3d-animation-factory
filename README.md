# Tamil Real 3D Animation Factory (`3D_CUTAWAY` + `3D_STORY_WORLD`)

100% Autonomous, Zero-Cost, Real 30fps Three.js WebGL2 3D Animation Shorts Factory for YouTube (`@TeaKadaiBenchStories`).

## Two Built-In Real 3D Animation Modes (Zero Static Slideshows!)
1. **`3D_CUTAWAY` (Johnwick + Meyyarivu style):**
   - PBR 3D mechanical & engineering cutaways with transparent glass walls, animated water levels, rotating valves/gears, glowing 3D force/flow arrows, 3D-projected leader-line callout pins, and top step checklist pills.
2. **`3D_STORY_WORLD` (ITHUEPDII style):**
   - Stylized 3D cartoon environments (sky, drifting clouds, swaying palm trees, launchpads, oceans, planets) with rigged 3D round-head characters featuring blinking eyes, expressions, waving/pointing arms, and **real WAV audio-amplitude mouth lip-sync**.

## Autonomous Pipeline
1. **Gemini 3.5 AI 3D Director** (`ai_3d_director.py`) writes the spoken Tamil script + custom Three.js WebGL2 scene (with automatic Headless Chrome QA self-healing verification!).
2. **Gemini 2.5 Native Tamil Voice (`Puck`) + Cinema SFX** (`audio_engine.py`) builds the master audio track (`<= 55s` Shorts guard).
3. **Deterministic 1080x1920 @ 30fps WebGL2 -> FFmpeg Pipe** (`render_3d_short.mjs`) renders crisp H.264 video with exact lip-sync & viral thumbnail.
4. **YouTube Scheduled Public Publisher + Telegram Alert** (`publisher.py`).
