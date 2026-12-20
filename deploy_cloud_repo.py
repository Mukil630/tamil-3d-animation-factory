#!/usr/bin/env python3
"""Creates Mukil630/tamil-3d-animation-factory and syncs GitHub Actions secrets cleanly."""
import base64
import json
import urllib.error
import urllib.request
from pathlib import Path
from nacl import encoding, public

ENV_PATH = Path("/home/mukil/jarvis-core/.env")
YT_TOKEN_PATH = Path("/home/mukil/stickman-horror-studio/.youtube_token.json")
OWNER = "Mukil630"
REPO = "tamil-3d-animation-factory"


def load_env() -> dict:
    env = {}
    for line in ENV_PATH.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip().strip('"').strip("'")
    return env


def gh_req(token: str, method: str, path: str, body=None):
    req = urllib.request.Request(
        f"https://api.github.com{path}",
        data=(json.dumps(body).encode("utf-8") if body is not None else None),
        headers={
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json",
            "User-Agent": "TamilReal3DFactory/1.0",
            "Content-Type": "application/json",
        },
        method=method,
    )
    with urllib.request.urlopen(req, timeout=20) as r:
        raw = r.read().decode("utf-8")
        return r.status, (json.loads(raw) if raw else {})


def main():
    env = load_env()
    gh_tok = env.get("GITHUB_TOKEN", "").strip()
    if not gh_tok:
        raise RuntimeError("Missing GITHUB_TOKEN")

    try:
        st, info = gh_req(gh_tok, "GET", f"/repos/{OWNER}/{REPO}")
        print(f"[REPO EXISTS] https://github.com/{OWNER}/{REPO} (private={info.get('private')})", flush=True)
    except urllib.error.HTTPError as e:
        if e.code == 404:
            st, _ = gh_req(gh_tok, "POST", "/user/repos", {
                "name": REPO,
                "description": "Autonomous Real 30fps Three.js WebGL2 Tamil 3D Animation Shorts Factory (3D Cutaway + ITHUEPDII 3D Story World)",
                "private": False,
                "auto_init": False,
            })
            print(f"[REPO CREATED {st}] https://github.com/{OWNER}/{REPO}", flush=True)
        else:
            raise

    secrets_map = {
        "GEMINI_API_KEY": env.get("GEMINI_API_KEY", ""),
        "TELEGRAM_BOT_TOKEN": env.get("TELEGRAM_BOT_TOKEN", ""),
        "TELEGRAM_CHAT_ID": env.get("TELEGRAM_CHAT_ID", "6233907249"),
        "YOUTUBE_TOKEN_JSON": YT_TOKEN_PATH.read_text(encoding="utf-8").strip() if YT_TOKEN_PATH.exists() else "",
    }
    _, pk = gh_req(gh_tok, "GET", f"/repos/{OWNER}/{REPO}/actions/secrets/public-key")
    box = public.SealedBox(public.PublicKey(pk["key"].encode(), encoding.Base64Encoder()))
    for name, val in secrets_map.items():
        if not val:
            continue
        enc = base64.b64encode(box.encrypt(val.encode("utf-8"))).decode("utf-8")
        st, _ = gh_req(gh_tok, "PUT", f"/repos/{OWNER}/{REPO}/actions/secrets/{name}", {
            "encrypted_value": enc,
            "key_id": pk["key_id"],
        })
        print(f"[SECRET SYNCED {st}] {name}", flush=True)

    print("REAL_3D_REPO_AND_SECRETS_READY", flush=True)


if __name__ == "__main__":
    main()
