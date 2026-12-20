#!/usr/bin/env python3
"""
GEMINI AI 3D DIRECTOR — Script + Custom Autonomous Three.js 3D Scene Generator!
- Uses live Gemini 3.5/3.6/3.8 models (zero deprecated 2.5 text models!)
- Generates 7-beat (~50-55s) Tamil viral narration + Tanglish captions + SFX cues
- For any topic WITHOUT a hand-crafted flagship scene, writes a COMPLETE, CUSTOM
  Three.js WebGL2 3D animation module using engine/three_3d_toolkit.js (either
  Mode 1: 3D_CUTAWAY or Mode 2: 3D_STORY_WORLD) and runs headless Chrome QA
  self-healing verification until 0 JS errors & rich 3D visual output!
"""
import json
import os
import re
import subprocess
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import types
from PIL import Image, ImageStat

for cand in ["/home/mukil/jarvis-core/.env", ".env"]:
    if Path(cand).exists():
        load_dotenv(cand, override=False)

ROOT = Path(__file__).resolve().parent
TEXT_MODELS = ("gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.8-flash")


def _extract_json(text: str) -> dict:
    s = (text or "").strip()
    m = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", s, flags=re.S)
    if m:
        s = m.group(1)
    else:
        i, j = s.find("{"), s.rfind("}")
        if i != -1 and j > i:
            s = s[i : j + 1]
    return json.loads(s)


def _extract_js(text: str) -> str:
    s = (text or "").strip()
    m = re.search(r"```(?:javascript|js|mjs)?\s*(.*?)\s*```", s, flags=re.S)
    if m:
        s = m.group(1).strip()
    return s


def generate_tamil_3d_script(topic_item: dict) -> dict:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("Missing GEMINI_API_KEY!")
    client = genai.Client(api_key=api_key)

    mode = topic_item.get("mode", "3D_CUTAWAY")
    topic = topic_item["topic"]
    angle = topic_item.get("angle", "")

    sys_prompt = """You are a Viral Tamil 3D Animation Shorts Showrunner (combining Zack D. Films + Meyyarivu + ITHUEPDII style!).
Return ONLY valid JSON with this exact schema:
{
  "title": "Tamil-first viral Shorts title with 1-2 emojis + short English hook + #Shorts (<= 88 chars)",
  "top_badge": "UPPERCASE SHORT ENGLISH BADGE <= 38 CHARS (e.g., 3D ENGINEERING X-RAY • PANAMA CANAL)",
  "thumb_line1": "2-3 UPPERCASE ENGLISH WORDS <= 16 CHARS",
  "thumb_line2": "2-3 UPPERCASE ENGLISH WORDS <= 16 CHARS",
  "description": "3 crisp lines in Tamil + English + 6 relevant hashtags",
  "tags": ["10 to 12 high-search Tamil & English tags"],
  "pinned_comment": "1 engaging Tamil question asking viewers what 3D animation topic to build next",
  "beats": [
    {
      "id": "b01_hook",
      "tamil": "Natural spoken colloquial Tamil sentence (9-15 words, Tamil Unicode script, phonetic English loanwords, ZERO brackets or symbols, NEVER use மாப்ள)",
      "caption": "Punchy Tanglish/English 5-8 word caption matching the Tamil sentence",
      "sfx": "one of: thud_splash, water_flow, granite_lock, rocket_rumble, xray_scan, chime, whoosh"
    }
  ]
}
STRICT RULES:
1. Exactly 6 or 7 beats targeting 46-54 seconds total spoken Tamil!
2. Beat 1 MUST be an instant 0-second curiosity hook (NO 'Welcome', NO 'Hello friends'!).
3. Beats 2-5 explain step-by-step physical 3D mechanics or story progression clearly.
4. Final beat is a mind-blowing climax reveal + quick natural Tamil subscribe hook.
5. 100% advertiser-friendly Green-Dollar YPP safe educational/engineering/science storytelling."""

    user_prompt = (
        f"Create a high-retention Tamil 3D Animation Short script:\n"
        f"MODE: {mode}\n"
        f"TOPIC: {topic}\n"
        f"VISUAL/PHYSICS ANGLE: {angle}\n\n"
        "Return ONLY pure JSON."
    )

    last_err = None
    for model_name in TEXT_MODELS:
        try:
            resp = client.models.generate_content(
                model=model_name,
                contents=user_prompt,
                config=types.GenerateContentConfig(
                    system_instruction=sys_prompt,
                    temperature=0.6,
                    response_mime_type="application/json",
                ),
            )
            data = _extract_json(resp.text)
            if isinstance(data.get("beats"), list) and len(data["beats"]) >= 5:
                if not re.search(r"[\u0B80-\u0BFF]", data.get("title", "")):
                    data["title"] = f"3D ரகசியம்! 😱🔥 {data.get('title', topic)}"[:90]
                data["mode"] = mode
                data["topic"] = topic
                return data
        except Exception as e:
            last_err = e
            print(f"[SCRIPT WARN] {model_name}: {e}", flush=True)
    raise RuntimeError(f"Script generation failed: {last_err}")


def _verify_probe_images(probe_dir: Path) -> tuple[bool, str]:
    imgs = sorted(probe_dir.glob("probe_*.jpg"))
    if len(imgs) < 3:
        return False, "Missing probe frames"
    for p in imgs:
        with Image.open(p) as im:
            stat = ImageStat.Stat(im.convert("RGB"))
            if max(stat.stddev) < 10.0:
                return False, f"Blank/flat render detected in {p.name}"
    return True, "ok"


def generate_and_verify_custom_3d_scene(topic_item: dict, script: dict, out_scene_js: Path, work_dir: Path) -> Path:
    """
    Autonomously writes a custom Three.js WebGL2 3D animation module for ANY topic
    and verifies it inside Headless Chrome WebGL2 with automatic self-healing retries!
    """
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    client = genai.Client(api_key=api_key)

    mode = topic_item.get("mode", "3D_CUTAWAY")
    ref_file = (
        ROOT / "scenes" / "panama_canal_cutaway.js"
        if mode == "3D_CUTAWAY"
        else ROOT / "scenes" / "isro_chandrayaan_world.js"
    )
    ref_code = ref_file.read_text(encoding="utf-8")[:5500]
    beats_summary = "\n".join(
        f"  Beat {i+1}: {b['caption']} (sfx={b.get('sfx')})" for i, b in enumerate(script["beats"])
    )

    base_prompt = f"""You are a Senior Three.js WebGL2 3D Technical Animator creating a 1080x1920 vertical YouTube Short 3D animation.

TOPIC: {topic_item['topic']}
MODE: {mode}
KEY MECHANISM / STORY: {topic_item.get('angle', '')}
STORY BEATS:
{beats_summary}

AVAILABLE TOOLKIT API (passed via createScene({{ THREE, Toolkit, scene, camera, renderer, hud, timeline }})):
- Toolkit.setupStudioLighting(scene, 'cutaway_bright' | 'cartoon_day' | 'space_deep' | 'outdoor_epic')
- Toolkit.makeProceduralTexture('concrete'|'stone'|'cracked_mud'|'grass'|'metal'|'grid'|'earth_layers', {{ base, repeat }})
- Toolkit.createAnimatedArrowFlow([[x,y,z], ...], {{ color, count, speed, scale }}) -> {{ group, update(t, visible) }}
- Toolkit.createAnimatedWaterBlock(w, h, d, color) -> {{ mesh, setLevel(baseY, height, t) }}
- Toolkit.createParticleBurst(count, color, size) -> {{ points, update(t, origin3, dir3, spread, speed, visible) }}
- Toolkit.createToonCharacter({{ tunicColor, accentColor, crown, glasses, hair, blinkOffset }}) -> {{ root, update(t, {{ amp, emotion, walkSpeed, waveArm, pointRight }}) }}
- Toolkit.createPalmTree(scale) -> {{ group, update(t, phase) }}
- Toolkit.createCloudCluster(scale) -> THREE.Group
- Toolkit.updateCameraKeyframes(camera, progress01, [{{ t: 0, pos:[x,y,z], look:[x,y,z] }}, ...])
- Toolkit.lerp(a, b, f), Toolkit.easeInOut(f), Toolkit.clamp(v, lo, hi)
- Inside drawHud({{ t, duration, camera, hud }}):
  - hud.drawStepPills(['STEP1', 'STEP2', 'STEP3'], activeIdx)
  - hud.drawCallout3D(camera, new THREE.Vector3(x,y,z), 'SHORT LABEL', {{ color, offsetX, offsetY }})

REFERENCE GOLDEN EXAMPLE (follow this exact export pattern & clean quality!):
```javascript
{ref_code}
```

REQUIREMENTS:
1. Export ONLY `export function createScene({{ THREE, Toolkit, scene, camera }}) {{ ... return {{ update({{ t, duration, amp, beatIdx }}), drawHud({{ t, duration, camera, hud }}) }}; }}`.
2. Build rich, recognizable 3D geometry specifically for "{topic_item['topic']}" with continuous smooth 3D motion (rotating/sliding cutaway parts, animated arrows, particles, water/air flows, OR animated 3D characters with live `amp` lip-sync!).
3. Frame everything comfortably inside vertical 9:16 portrait view (camera fov=42, keep hero subject centered between y=1..7 with good margins above captions!).
4. ZERO external imports, ZERO network fetches, ZERO `Math.random()` inside `update()` (keep deterministic!).
5. Return ONLY clean JavaScript code (no markdown explanation outside the code block)."""

    # Create temporary dummy timeline for headless Chrome probe verification
    probe_dir = work_dir / "qa_probes"
    probe_dir.mkdir(parents=True, exist_ok=True)
    probe_tl = probe_dir / "probe_tl.json"
    probe_tl.write_text(json.dumps({
        "total_duration": 48.0,
        "top_badge": script.get("top_badge", "3D ANIMATION"),
        "beats": [
            {"start": i * 7.0, "duration": 7.0, "caption": b["caption"]}
            for i, b in enumerate(script["beats"])
        ],
    }, indent=2, ensure_ascii=False), encoding="utf-8")

    last_err = ""
    current_prompt = base_prompt
    for attempt in range(1, 4):
        model_name = TEXT_MODELS[(attempt - 1) % len(TEXT_MODELS)]
        print(f"[AI 3D DIRECTOR] Generating custom 3D scene (attempt {attempt}/3 via {model_name})...", flush=True)
        try:
            resp = client.models.generate_content(
                model=model_name,
                contents=current_prompt,
                config=types.GenerateContentConfig(temperature=0.45),
            )
            js_code = _extract_js(resp.text)
            if "export function createScene" not in js_code:
                raise ValueError("Generated JS missing `export function createScene`")
            out_scene_js.write_text(js_code + "\n", encoding="utf-8")

            # Verify inside real Headless Chrome WebGL2!
            proc = subprocess.run(
                [
                    "node", str(ROOT / "render_3d_short.mjs"),
                    "--scene", str(out_scene_js),
                    "--timeline", str(probe_tl),
                    "--verify-only",
                    "--verify-dir", str(probe_dir),
                ],
                capture_output=True,
                text=True,
                timeout=90,
            )
            if proc.returncode != 0:
                raise RuntimeError((proc.stderr or proc.stdout)[-700:])
            ok, why = _verify_probe_images(probe_dir)
            if not ok:
                raise RuntimeError(why)
            print(f"[AI 3D DIRECTOR PASS] Custom 3D scene verified in Headless Chrome WebGL2!", flush=True)
            return out_scene_js
        except Exception as e:
            last_err = str(e)
            print(f"  [3D QA RETRY {attempt}] {last_err[:220]}", flush=True)
            current_prompt = (
                base_prompt
                + f"\n\nPREVIOUS ATTEMPT FAILED IN HEADLESS CHROME WITH THIS EXACT ERROR:\n{last_err[:600]}\n"
                + "Fix the bug completely and return ONLY valid working JavaScript code."
            )
    raise RuntimeError(f"AI 3D Scene generation failed after 3 attempts: {last_err}")
