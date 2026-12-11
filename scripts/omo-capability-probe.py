#!/usr/bin/env python3
"""OmO capability probe harness (stdlib only).

Probes one (provider, model, territory) and emits one JSON row.
Territories and pass predicates are fixed by the capability-matrix plan:
  text / tools / reasoning / stream / identity / image

Credentials are resolved from the census credential map
(~/.omo/evidence/omo-cutting-edge-capability-matrix/census.json):
  "auth.json" -> key from ~/.omo/agent/auth.json for that provider
  "env:VAR"   -> environ[VAR]
Keys are never printed or logged; evidence is scrubbed.
"""
import argparse
import base64
import hashlib
import json
import os
import re
import ssl
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

SESSION_HEADER = "ses_ulwprobe"
DEFAULT_CONFIG = "/home/mark/projects/omo-harness-config/agent/models.json"
CENSUS_PATH = "/home/mark/omo/.omo/evidence/omo-cutting-edge-capability-matrix/census.json"
AUTH_PATH = "/home/mark/.omo/agent/auth.json"
TERRITORIES = ("text", "tools", "reasoning", "stream", "identity", "image", "ctx_under", "ctx_over")
CTX_MARGIN = 4096
FILLER = "The quick brown fox jumps over the lazy dog. "
# Request max_tokens: reasoning models burn tokens on reasoning_details,
# so a tiny cap can starve the visible reply (measured: 512 starved text
# replies on haiku/spark/hy4/deepseek; 2048 produced PROBEOK-1 on all four).
REQUEST_MAX_TOKENS = 2048

# 4x4 solid-colour PNGs (RGB), embedded so the harness needs no image libs.
PNG_4X4 = {
    "red": "iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAEUlEQVR4nGP4z8AARwgWXg4ArpMP8aaUSCMAAAAASUVORK5CYII=",
    "green": "iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAD0lEQVR4nGNgOMGAQMRxAEVDDIH5SLQMAAAAAElFTkSuQmCC",
    "blue": "iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAEElEQVR4nGNgYPiPhIjiAACOsw/xs6MvMwAAAABJRU5ErkJggg==",
    "white": "iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAD0lEQVR4nGP4jwQYiOMAANuQL9FuRbCyAAAAAElFTkSuQmCC",
    "black": "iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAADElEQVR4nGNgIB0AAAA0AAF2Xq7DAAAAAElFTkSuQmCC",
    "yellow": "iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAIAAAAmkwkpAAAAEUlEQVR4nGP4/5oBjhAsvBwALJEeoZfXjoIAAAAASUVORK5CYII=",
}
COLOUR_SYNONYMS = {
    "red": {"red", "crimson", "scarlet"},
    "green": {"green", "lime"},
    "blue": {"blue", "azure", "cyan", "navy"},
    "white": {"white", "off-white", "offwhite"},
    "black": {"black"},
    "yellow": {"yellow", "gold", "golden"},
}
COLOURS = sorted(PNG_4X4.keys())

_RE_SK = re.compile(r"sk-[A-Za-z0-9_\-]{10,}")
_RE_LONG_TOKEN = re.compile(r"[A-Za-z0-9_\-]{20,}")


def scrub(text):
    """Remove anything that looks like an API key or a long opaque token."""
    if not isinstance(text, str):
        text = str(text)
    text = _RE_SK.sub("[REDACTED]", text)
    text = _RE_LONG_TOKEN.sub("[REDACTED]", text)
    return text


def ts_now():
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def load_json(path):
    with open(path, "r", encoding="utf-8") as fh:
        return json.load(fh)


def resolve_key(provider, provider_cfg):
    """Return the API key for provider, or '' if none. Never logs the key."""
    # 1) Census credential map (contract).
    try:
        census = load_json(CENSUS_PATH)
        cred = (census.get("credentials") or {}).get(provider)
    except Exception:
        cred = None
    if cred == "auth.json":
        try:
            auth = load_json(AUTH_PATH)
            entry = auth.get(provider) if isinstance(auth, dict) else None
            if isinstance(entry, dict):
                for field in ("key", "apiKey", "api_key", "token"):
                    val = entry.get(field)
                    if isinstance(val, str) and val:
                        return val
            elif isinstance(entry, str) and entry:
                return entry
        except Exception:
            pass
        return ""
    if isinstance(cred, str) and cred.startswith("env:"):
        return os.environ.get(cred[4:], "") or ""
    # 2) Fallback: models.json apiKey ("$VAR" or a literal).
    api_key = (provider_cfg or {}).get("apiKey")
    if isinstance(api_key, str) and api_key:
        if api_key.startswith("$"):
            return os.environ.get(api_key[1:], "") or ""
        return api_key
    return ""


def extract_text(resp):
    """Reply text from chat-completions or responses shaped payloads."""
    if not isinstance(resp, dict):
        return ""
    choices = resp.get("choices") or []
    if choices:
        msg = choices[0].get("message") or {}
        content = msg.get("content")
        if isinstance(content, str):
            return content
        if isinstance(content, list):
            parts = []
            for part in content:
                if isinstance(part, dict) and isinstance(part.get("text"), str):
                    parts.append(part["text"])
            return "".join(parts)
    if isinstance(resp.get("output_text"), str):
        return resp["output_text"]
    parts = []
    for item in resp.get("output") or []:
        if isinstance(item, dict):
            for part in item.get("content") or []:
                if isinstance(part, dict) and isinstance(part.get("text"), str):
                    parts.append(part["text"])
    return "".join(parts)


def extract_tool_calls(resp):
    """Normalised tool calls: list of {name, arguments} from either shape."""
    calls = []
    if not isinstance(resp, dict):
        return calls
    choices = resp.get("choices") or []
    if choices:
        msg = choices[0].get("message") or {}
        for tc in msg.get("tool_calls") or []:
            fn = (tc or {}).get("function") or {}
            calls.append({"name": fn.get("name") or "", "arguments": fn.get("arguments") or ""})
    # Responses-API shape: output items of type function_call.
    for item in resp.get("output") or []:
        if isinstance(item, dict) and item.get("type") == "function_call":
            calls.append({"name": item.get("name") or "", "arguments": item.get("arguments") or ""})
    return calls


def http_call(url, api_key, payload=None, stream=False, timeout=120):
    """Return (status, body_text). HTTP errors are data, not exceptions."""
    headers = {
        "Content-Type": "application/json",
        "x-opencode-session": SESSION_HEADER,
        "User-Agent": "omo-capability-probe/1.0",
    }
    if api_key:
        headers["Authorization"] = "Bearer " + api_key
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    method = "POST" if payload is not None else "GET"
    req = urllib.request.Request(url, data=data, method=method, headers=headers)
    ctx = ssl.create_default_context()
    try:
        with urllib.request.urlopen(req, timeout=timeout, context=ctx) as resp:
            if stream:
                chunks = []
                for raw_line in resp:
                    chunks.append(raw_line.decode("utf-8", errors="replace"))
                return resp.status, "".join(chunks)
            return resp.status, resp.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as exc:
        try:
            body = exc.read().decode("utf-8", errors="replace")
        except Exception:
            body = ""
        return exc.code, body
    except Exception as exc:  # network/timeout: a probe result, not a crash
        return 0, "%s: %s" % (type(exc).__name__, exc)


def models_url(base_url):
    base = (base_url or "").rstrip("/")
    if base.endswith("/models"):
        return base
    return base + "/models"


def chat_url(base_url):
    base = (base_url or "").rstrip("/")
    if base.endswith("/chat/completions"):
        return base
    return base + "/chat/completions"


def colour_for_model(model):
    digest = hashlib.sha256(model.encode("utf-8")).hexdigest()
    return COLOURS[int(digest[:8], 16) % len(COLOURS)]


def build_payload(territory, model, model_cfg, request_max_tokens=REQUEST_MAX_TOKENS):
    """Request payload for the chat-shaped territories."""
    payload = {"model": model}
    if territory == "text":
        payload["messages"] = [{"role": "user", "content": "Reply with exactly: PROBEOK-1"}]
        payload["max_tokens"] = request_max_tokens
    elif territory == "tools":
        payload["messages"] = [
            {"role": "user", "content": 'Call the echo tool with text "1".'}
        ]
        payload["max_tokens"] = request_max_tokens
        payload["tools"] = [
            {
                "type": "function",
                "function": {
                    "name": "echo",
                    "description": "Echo the given text back.",
                    "parameters": {
                        "type": "object",
                        "properties": {"text": {"type": "string"}},
                        "required": ["text"],
                    },
                },
            }
        ]
        payload["tool_choice"] = "auto"
    elif territory == "reasoning":
        payload["messages"] = [{"role": "user", "content": "Reply with exactly: PROBEOK-1"}]
        payload["max_tokens"] = request_max_tokens
        payload["reasoning_effort"] = "low"
    elif territory == "stream":
        payload["messages"] = [{"role": "user", "content": "Reply with exactly: PROBEOK-1"}]
        payload["max_tokens"] = request_max_tokens
        payload["stream"] = True
    elif territory == "image":
        colour = colour_for_model(model)
        url = "data:image/png;base64," + PNG_4X4[colour]
        payload["messages"] = [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": "What colour is this image? Name the colour."},
                    {"type": "image_url", "image_url": {"url": url}},
                ],
            }
        ]
        payload["max_tokens"] = request_max_tokens
    return payload


def parse_stream(body):
    """Count data: chunks; note [DONE] / finish_reason terminators."""
    data_chunks = 0
    saw_done = False
    saw_finish = False
    for line in body.splitlines():
        line = line.strip()
        if not line.startswith("data:"):
            continue
        data = line[5:].strip()
        if data == "[DONE]":
            saw_done = True
            continue
        data_chunks += 1
        try:
            chunk = json.loads(data)
        except Exception:
            continue
        for choice in chunk.get("choices") or []:
            if choice.get("finish_reason"):
                saw_finish = True
        if chunk.get("finish_reason"):
            saw_finish = True
    return data_chunks, saw_done, saw_finish


def make_row(provider, model, territory, status, verdict, latency_ms, evidence, usage, max_tokens):
    return {
        "provider": provider,
        "model": model,
        "territory": territory,
        "status": status,
        "verdict": verdict,
        "latency_ms": round(latency_ms, 1) if isinstance(latency_ms, (int, float)) else latency_ms,
        "evidence": scrub(evidence),
        "usage": usage if isinstance(usage, dict) else {},
        "max_tokens": max_tokens,
        "ts": ts_now(),
        "session_header": SESSION_HEADER,
    }


def run_probe(args):
    started = time.time()
    try:
        catalog = load_json(args.config)
    except Exception as exc:
        return make_row(args.provider, args.model, args.territory, 0, "unverified",
                        (time.time() - started) * 1000,
                        "config unreadable: %s" % exc, {}, None)
    providers = catalog.get("providers") or {}
    provider_cfg = providers.get(args.provider) or {}
    base_url = provider_cfg.get("baseUrl") or ""
    model_cfg = {}
    for entry in provider_cfg.get("models") or []:
        if entry.get("id") == args.model:
            model_cfg = entry
            break
    max_tokens = model_cfg.get("maxTokens")

    api_key = resolve_key(args.provider, provider_cfg)

    if args.territory == "identity":
        url = models_url(base_url)
        prompt_len = len(url)
        if prompt_len > args.max_prompt_tokens:
            return make_row(args.provider, args.model, args.territory, 0, "unverified",
                            (time.time() - started) * 1000,
                            "serialized prompt length %d exceeds ceiling %d; call refused"
                            % (prompt_len, args.max_prompt_tokens), {}, max_tokens)
        status, body = http_call(url, api_key)
        latency = (time.time() - started) * 1000
        if status != 200:
            return make_row(args.provider, args.model, args.territory, status, "fail",
                            latency, "GET %s -> HTTP %s: %s" % (url, status, body[:500]),
                            {}, max_tokens)
        try:
            listing = json.loads(body)
        except Exception:
            listing = {}
        ids = []
        for item in listing.get("data") or []:
            if isinstance(item, dict) and item.get("id"):
                ids.append(item["id"])
        present = args.model in ids
        evidence = "GET %s -> HTTP 200; model %s %s in listing of %d ids: %s" % (
            url, args.model, "present" if present else "ABSENT", len(ids), ", ".join(ids[:20]))
        return make_row(args.provider, args.model, args.territory, status,
                        "pass" if present else "fail", latency, evidence, {}, max_tokens)

    if args.territory in ("ctx_under", "ctx_over"):
        cw = model_cfg.get("contextWindow") or 0
        if not cw or cw > args.max_prompt_tokens:
            return make_row(args.provider, args.model, args.territory, 0, "unverified",
                            (time.time() - started) * 1000,
                            "declared contextWindow %s above the %d probe ceiling; unverified_ctx"
                            % (cw, args.max_prompt_tokens), {}, max_tokens)
        target = cw - CTX_MARGIN if args.territory == "ctx_under" else min(cw + CTX_MARGIN, args.max_prompt_tokens)
        chars_per_token = 3.6 if args.territory == "ctx_under" else 4.0
        content = FILLER * (int(target * chars_per_token) // len(FILLER))
        payload = {"model": args.model, "max_tokens": 1,
                   "messages": [{"role": "user", "content": content + "\nReply with exactly: CTXOK"}]}
    else:
        payload = build_payload(args.territory, args.model, model_cfg, args.request_max_tokens)
        serialized = json.dumps(payload)
        if len(serialized) > args.max_prompt_tokens:
            return make_row(args.provider, args.model, args.territory, 0, "unverified",
                            (time.time() - started) * 1000,
                            "serialized prompt length %d exceeds ceiling %d; call refused"
                            % (len(serialized), args.max_prompt_tokens), {}, max_tokens)

    if args.territory == "reasoning" and model_cfg.get("reasoning") is not True:
        # No catalog-declared reasoning knob to exercise for this model.
        if model_cfg:
            return make_row(args.provider, args.model, args.territory, 0, "unverified",
                            (time.time() - started) * 1000,
                            "catalog does not declare reasoning=true for %s; "
                            "reasoning_effort probe not sent" % args.model, {}, max_tokens)

    url = chat_url(base_url)
    stream = args.territory == "stream"
    status, body = http_call(url, api_key, payload=payload, stream=stream, timeout=args.timeout)
    latency = (time.time() - started) * 1000

    if args.territory in ("ctx_under", "ctx_over"):
        lowered = body.lower()
        ctx_error = any(w in lowered for w in ("context", "token", "exceed", "too long", "maximum"))
        if args.territory == "ctx_under":
            passed = status == 200
            evidence = "under-window request (declared %s) -> HTTP %s: %s" % (
                model_cfg.get("contextWindow"), status, body[:400])
            if not passed and ctx_error:
                evidence = "declared window OVERSTATED - under-window request rejected: " + evidence
        else:
            passed = status != 200 and ctx_error
            evidence = "over-window request (declared %s) -> HTTP %s: %s" % (
                model_cfg.get("contextWindow"), status, body[:400])
            if status == 200:
                evidence = "declared window UNDERSTATED - over-window request accepted: " + evidence
        return make_row(args.provider, args.model, args.territory, status,
                        "pass" if passed else "fail", latency, evidence, {}, max_tokens)
    if status != 200:
        lowered = body.lower()
        verdict = "fail"
        if args.territory == "reasoning" and status == 400 and (
                "reasoning" in lowered or "effort" in lowered):
            verdict = "unsupported"
        if args.territory == "image" and status == 400 and (
                "image" in lowered or "mmproj" in lowered):
            verdict = "fail"
        return make_row(args.provider, args.model, args.territory, status, verdict,
                        latency, "POST %s -> HTTP %s: %s" % (url, status, body[:800]),
                        {}, max_tokens)

    if stream:
        n_chunks, saw_done, saw_finish = parse_stream(body)
        passed = n_chunks >= 2 and (saw_done or saw_finish)
        evidence = "stream: %d data chunks; [DONE]=%s finish_reason=%s; tail: %s" % (
            n_chunks, saw_done, saw_finish, body.strip()[-300:])
        return make_row(args.provider, args.model, args.territory, status,
                        "pass" if passed else "fail", latency, evidence, {}, max_tokens)

    try:
        resp = json.loads(body)
    except Exception:
        return make_row(args.provider, args.model, args.territory, status, "fail",
                        latency, "HTTP 200 but unparseable body: %s" % body[:500],
                        {}, max_tokens)
    usage = resp.get("usage") if isinstance(resp.get("usage"), dict) else {}
    text = extract_text(resp)

    if args.territory == "text":
        passed = "PROBEOK-1" in text
        return make_row(args.provider, args.model, args.territory, status,
                        "pass" if passed else "fail", latency,
                        "reply text: %r" % text[:300], usage, max_tokens)

    if args.territory == "tools":
        calls = extract_tool_calls(resp)
        named = [c for c in calls if c.get("name")]
        passed = bool(named)
        evidence = "tool_calls present: %s; tool_calls: %s; reply text: %r" % (
            bool(calls), json.dumps(calls)[:400], text[:200])
        verdict = "pass" if passed else "unsupported"
        return make_row(args.provider, args.model, args.territory, status,
                        verdict, latency, evidence, usage, max_tokens)

    if args.territory == "reasoning":
        passed = bool(usage)
        evidence = "HTTP 200 with reasoning_effort=low; usage non-empty: %s; reply text: %r" % (
            passed, text[:200])
        return make_row(args.provider, args.model, args.territory, status,
                        "pass" if passed else "fail", latency, evidence, usage, max_tokens)

    if args.territory == "image":
        colour = colour_for_model(args.model)
        reply_words = set(re.findall(r"[a-z\-]+", text.lower()))
        accepted = COLOUR_SYNONYMS.get(colour, {colour})
        passed = bool(reply_words & accepted)
        evidence = "expected colour %s (deterministic from model id); reply text: %r" % (
            colour, text[:300])
        # A 200 with any other answer means the model cannot do image input here.
        verdict = "pass" if passed else "unsupported"
        return make_row(args.provider, args.model, args.territory, status,
                        verdict, latency, evidence, usage, max_tokens)

    return make_row(args.provider, args.model, args.territory, status, "unverified",
                    latency, "unknown territory", usage, max_tokens)


def selftest():
    failures = []
    # 1) Row schema valid.
    row = make_row("p", "m", "text", 200, "pass", 1.0, "ok", {}, 100)
    required = {"provider", "model", "territory", "status", "verdict", "latency_ms",
                "evidence", "usage", "max_tokens", "ts", "session_header"}
    if set(row.keys()) != required:
        failures.append("row schema keys mismatch: %s" % sorted(row.keys()))
    if row["verdict"] not in ("pass", "fail", "unsupported", "unverified"):
        failures.append("row verdict invalid")
    json.dumps(row)  # must be serializable
    # 2) Base64 PNG decodes with the PNG signature.
    for colour, b64 in PNG_4X4.items():
        raw = base64.b64decode(b64)
        if raw[:8] != b"\x89PNG\r\n\x1a\n":
            failures.append("PNG %s does not decode to PNG signature" % colour)
    # 3) Key scrubber removes a fake sk- string (and long tokens).
    scrubbed = scrub("leaked sk-FAKEKEY0123456789abcdef and call_12345678901234567890")
    if "sk-" in scrubbed or "FAKEKEY0123456789" in scrubbed:
        failures.append("scrubber left sk- material: %s" % scrubbed)
    if "call_12345678901234567890" in scrubbed:
        failures.append("scrubber left long token: %s" % scrubbed)
    if failures:
        for failure in failures:
            print("SELFTEST FAIL: " + failure)
        return 1
    print("SELFTEST PASS: row schema valid; base64 PNGs decode; key scrubber removes fake sk- string")
    return 0


def main(argv=None):
    parser = argparse.ArgumentParser(description="OmO capability probe harness")
    parser.add_argument("--provider")
    parser.add_argument("--model")
    parser.add_argument("--territory", choices=TERRITORIES)
    parser.add_argument("--out", help="directory to write the JSON row into")
    parser.add_argument("--config", default=DEFAULT_CONFIG,
                        help="models.json catalog path (default: harness-config live catalog)")
    parser.add_argument("--selftest", action="store_true",
                        help="run offline assertions and exit without network")
    parser.add_argument("--max-prompt-tokens", type=int, default=300000,
                        help="hard ceiling on serialized prompt length (default 300000)")
    parser.add_argument("--timeout", type=int, default=120,
                        help="HTTP client timeout seconds (default 120)")
    parser.add_argument("--max-tokens", dest="request_max_tokens", type=int,
                        default=REQUEST_MAX_TOKENS,
                        help="request max_tokens per probe (default %d)" % REQUEST_MAX_TOKENS)
    args = parser.parse_args(argv)

    if args.selftest:
        return selftest()
    if not (args.provider and args.model and args.territory and args.out):
        parser.error("--provider, --model, --territory and --out are required unless --selftest")

    row = run_probe(args)
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    safe_model = re.sub(r"[^A-Za-z0-9._\-]+", "_", args.model)
    filename = "%s__%s__%s.json" % (args.provider, safe_model, args.territory)
    text = json.dumps(row, indent=2)
    (out_dir / filename).write_text(text + "\n", encoding="utf-8")
    print(text)
    return 0


if __name__ == "__main__":
    sys.exit(main())
