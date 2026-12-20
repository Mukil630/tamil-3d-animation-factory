#!/usr/bin/env python3
"""
YouTube Data API v3 Scheduled Public Publisher + Viral 3D Thumbnail Enhancer + Telegram Notifier
for Tamil Real 3D Animation Factory!
"""
import json
import os
import urllib.request
from datetime import datetime, timezone, timedelta
from pathlib import Path

from dotenv import load_dotenv
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload
from PIL import Image, ImageDraw, ImageEnhance, ImageFont

for cand in ["/home/mukil/jarvis-core/.env", ".env"]:
    if Path(cand).exists():
        load_dotenv(cand, override=False)

IST = timezone(timedelta(hours=5, minutes=30))


def _load_youtube_creds() -> Credentials:
    raw = os.getenv("YOUTUBE_TOKEN_JSON", "").strip()
    if raw:
        creds = Credentials.from_authorized_user_info(json.loads(raw))
    else:
        local_tok = Path("/home/mukil/stickman-horror-studio/.youtube_token.json")
        if not local_tok.exists():
            raise RuntimeError("Missing YOUTUBE_TOKEN_JSON env var and local token!")
        creds = Credentials.from_authorized_user_file(str(local_tok))
    if creds.expired and creds.refresh_token:
        creds.refresh(Request())
    return creds


def send_telegram(text: str):
    bot = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
    chat = os.getenv("TELEGRAM_CHAT_ID", "").strip()
    if not bot or not chat:
        return
    try:
        payload = json.dumps({"chat_id": chat, "text": text[:3900], "disable_web_page_preview": False}).encode("utf-8")
        req = urllib.request.Request(
            f"https://api.telegram.org/bot{bot}/sendMessage",
            data=payload,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=15) as r:
            r.read()
        print("[TELEGRAM SENT]", flush=True)
    except Exception as e:
        print(f"[TELEGRAM WARN] {e}", flush=True)


def enhance_3d_thumbnail(raw_frame: Path, script: dict, out_path: Path) -> Path:
    im = Image.open(raw_frame).convert("RGB").resize((1080, 1920), Image.Resampling.LANCZOS)
    im = ImageEnhance.Contrast(im).enhance(1.14)
    im = ImageEnhance.Color(im).enhance(1.12).convert("RGBA")

    grad = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grad)
    for y in range(460):
        a = int(215 * (1.0 - y / 460.0) ** 1.3)
        gd.line([(0, y), (1080, y)], fill=(6, 10, 20, a))
    im = Image.alpha_composite(im, grad)

    font_path = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    f1 = ImageFont.truetype(font_path, 86)
    f2 = ImageFont.truetype(font_path, 92)
    dr = ImageDraw.Draw(im)

    l1 = (script.get("thumb_line1") or "3D ANIMATION").upper()[:17]
    l2 = (script.get("thumb_line2") or "WATCH HOW!!").upper()[:17]
    for txt, y, fnt, col in [(l1, 105, f1, (255, 224, 66, 255)), (l2, 215, f2, (255, 255, 255, 255))]:
        bb = dr.textbbox((0, 0), txt, font=fnt)
        tx = max(36, (1080 - (bb[2] - bb[0])) // 2)
        dr.text((tx, y), txt, font=fnt, fill=col, stroke_width=14, stroke_fill=(0, 0, 0, 255))

    im.convert("RGB").save(out_path, quality=94)
    return out_path


def _compute_publish_at_iso(schedule_ist: str | None) -> str | None:
    if not schedule_ist or schedule_ist.lower() == "now":
        return None
    hh, mm = map(int, schedule_ist.split(":"))
    now = datetime.now(IST)
    target = now.replace(hour=hh, minute=mm, second=0, microsecond=0)
    if target <= now + timedelta(minutes=8):
        return None
    return target.isoformat(timespec="seconds")


def publish_3d_animation(mp4_path: Path, thumb_path: Path, script: dict, schedule_ist: str | None = "16:00") -> dict:
    yt = build("youtube", "v3", credentials=_load_youtube_creds())
    ch = yt.channels().list(part="snippet", mine=True).execute()["items"][0]
    ch_title = ch["snippet"]["title"]

    publish_at = _compute_publish_at_iso(schedule_ist)
    title = script["title"][:98]
    body = {
        "snippet": {
            "title": title,
            "description": script.get("description", ""),
            "tags": script.get("tags", ["3d animation tamil", "shorts"])[:15],
            "categoryId": "27",
            "defaultLanguage": "ta",
            "defaultAudioLanguage": "ta",
        },
        "status": {
            "privacyStatus": "private" if publish_at else "public",
            "selfDeclaredMadeForKids": False,
        },
    }
    if publish_at:
        body["status"]["publishAt"] = publish_at

    print(f"[YOUTUBE UPLOAD] '{ch_title}' -> {title} (publishAt={publish_at or 'IMMEDIATE PUBLIC'})", flush=True)
    media = MediaFileUpload(str(mp4_path), mimetype="video/mp4", resumable=True, chunksize=8 * 1024 * 1024)
    req = yt.videos().insert(part="snippet,status", body=body, media_body=media)
    resp = None
    while resp is None:
        st, resp = req.next_chunk(num_retries=5)
        if st:
            print(f"  Upload {int(st.progress() * 100)}%", flush=True)

    vid = resp["id"]
    if thumb_path.exists():
        try:
            yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(str(thumb_path), mimetype="image/jpeg")).execute()
            print("[THUMBNAIL UPLOADED OK]", flush=True)
        except Exception as e:
            print(f"[THUMB WARN] {e}", flush=True)

    shorts_url = f"https://youtube.com/shorts/{vid}"
    studio_url = f"https://studio.youtube.com/video/{vid}/edit"
    send_telegram(
        f"REAL 3D ANIMATION SHORT LAUNCHED!\n\n"
        f"Mode: {script.get('mode', '3D_CUTAWAY')}\n"
        f"Title: {title}\n"
        f"Publish: {publish_at or 'LIVE PUBLIC NOW'}\n\n"
        f"Watch: {shorts_url}\n"
        f"Studio: {studio_url}"
    )
    return {"video_id": vid, "shorts_url": shorts_url, "studio_url": studio_url, "publish_at": publish_at or "IMMEDIATE_PUBLIC"}
