#!/usr/bin/env python3
"""
TAMIL REAL 3D ANIMATION STUDIO — AUTONOMOUS DAILY CLOUD FACTORY
100% REAL 30fps Three.js WebGL2 3D Animation (ZERO static slideshows, ₹0 cloud cost!)
Supports BOTH Viral Modes:
  - Mode 1: 3D_CUTAWAY     (Johnwick + Meyyarivu style 3D engineering/mechanical cutaways)
  - Mode 2: 3D_STORY_WORLD (ITHUEPDII style 3D animated world + blinking/lip-synced 3D characters)
"""
import argparse
import json
import subprocess
from datetime import datetime, timezone, timedelta
from pathlib import Path

from dotenv import load_dotenv

for cand in ["/home/mukil/jarvis-core/.env", ".env"]:
    if Path(cand).exists():
        load_dotenv(cand, override=False)

import ai_3d_director
import audio_engine
import publisher

IST = timezone(timedelta(hours=5, minutes=30))
ROOT = Path(__file__).resolve().parent
QUEUE_PATH = ROOT / "topics_queue.json"
WORK_DIR = ROOT / "work_build"


def load_queue() -> list[dict]:
    return json.loads(QUEUE_PATH.read_text(encoding="utf-8"))


def save_queue(q: list[dict]):
    QUEUE_PATH.write_text(json.dumps(q, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def already_published_today(q: list[dict]) -> dict | None:
    today = datetime.now(IST).strftime("%Y-%m-%d")
    for item in q:
        if item.get("status") in ("PUBLISHED", "SCHEDULED") and (item.get("published_ist") or "").startswith(today):
            return item
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--topic-id", default=None, help="Run a specific topic ID (e.g., A3D_001)")
    ap.add_argument("--schedule-ist", default="16:00", help="IST publish time HH:MM or 'now'")
    ap.add_argument("--dry-run", action="store_true", help="Render locally without uploading to YouTube")
    ap.add_argument("--force", action="store_true", help="Bypass same-day dedup guard")
    ap.add_argument("--fps", type=int, default=30, help="Render framerate (default 30)")
    args = ap.parse_args()

    q = load_queue()
    if not args.force and not args.dry_run and not args.topic_id:
        prev = already_published_today(q)
        if prev:
            print(f"[DEDUP GUARD] Already published today's Real 3D Animation Short: {prev['id']} ({prev.get('video_id')}) -> SKIP!", flush=True)
            return

    if args.topic_id:
        matches = [x for x in q if x["id"].upper() == args.topic_id.upper()]
        if not matches:
            raise RuntimeError(f"Topic ID not found: {args.topic_id}")
        topic_item = matches[0]
    else:
        pending = [x for x in q if x.get("status") == "PENDING"]
        if not pending:
            raise RuntimeError("No PENDING topics in topics_queue.json!")
        topic_item = pending[0]

    run_dir = WORK_DIR / topic_item["id"].lower()
    run_dir.mkdir(parents=True, exist_ok=True)
    print(f"=== [REAL 3D STUDIO] {topic_item['id']} ({topic_item['mode']}): {topic_item['topic']} ===", flush=True)

    # Step 1: Generate Tamil 3D Script (Gemini 3.5/3.6)
    script_path = run_dir / "script.json"
    if script_path.exists():
        script = json.loads(script_path.read_text(encoding="utf-8"))
        print(f"[SCRIPT CACHED] {script['title']}", flush=True)
    else:
        script = ai_3d_director.generate_tamil_3d_script(topic_item)
        script_path.write_text(json.dumps(script, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"[SCRIPT READY] {script['title']} ({len(script['beats'])} beats)", flush=True)

    # Step 2: Resolve Flagship 3D Scene OR Generate + Headless-Verify Custom 3D Scene!
    prebuilt = topic_item.get("scene_file")
    if prebuilt and (ROOT / prebuilt).exists():
        scene_js = ROOT / prebuilt
        print(f"[3D SCENE FLAGSHIP] Using {scene_js.name}", flush=True)
    else:
        custom_js = run_dir / f"scene_{topic_item['id'].lower()}.js"
        scene_js = ai_3d_director.generate_and_verify_custom_3d_scene(topic_item, script, custom_js, run_dir)

    # Step 3: Synthesize Locked Gemini 2.5 Native Tamil Audio + Cinema SFX
    timeline = audio_engine.build_master_audio(script, run_dir / "audio", max_dur_sec=54.0)
    timeline_path = run_dir / "audio" / "timeline.json"
    master_wav = Path(timeline["master_wav"])

    # Step 4: Deterministic 1080x1920 @ 30fps Three.js WebGL2 -> FFmpeg Render!
    out_mp4 = run_dir / f"{topic_item['id']}_Real3D_1080x1920.mp4"
    raw_thumb = run_dir / f"{topic_item['id']}_raw_thumb.jpg"
    final_thumb = run_dir / f"{topic_item['id']}_thumbnail.jpg"

    subprocess.run(
        [
            "node", str(ROOT / "render_3d_short.mjs"),
            "--scene", str(scene_js),
            "--timeline", str(timeline_path),
            "--audio", str(master_wav),
            "--out", str(out_mp4),
            "--thumb", str(raw_thumb),
            "--fps", str(args.fps),
        ],
        check=True,
    )
    publisher.enhance_3d_thumbnail(raw_thumb, script, final_thumb)
    print(f"[3D SHORT READY] {out_mp4} | Thumb: {final_thumb}", flush=True)

    if args.dry_run:
        print("=== [DRY-RUN COMPLETE] Ready for preview! ===", flush=True)
        return

    # Step 5: Publish / Schedule to YouTube + Update Queue + Telegram Alert!
    pub = publisher.publish_3d_animation(out_mp4, final_thumb, script, schedule_ist=args.schedule_ist)
    topic_item["status"] = "SCHEDULED" if pub["publish_at"] != "IMMEDIATE_PUBLIC" else "PUBLISHED"
    topic_item["video_id"] = pub["video_id"]
    topic_item["shorts_url"] = pub["shorts_url"]
    topic_item["published_ist"] = datetime.now(IST).isoformat(timespec="seconds")
    save_queue(q)
    print(f"=== [LAUNCHED] {pub['shorts_url']} ({pub['publish_at']}) ===", flush=True)


if __name__ == "__main__":
    main()
