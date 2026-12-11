#!/usr/bin/env python3
import argparse
import collections
import json
import sys

CAP_PCT = 25.0
BLOCKS = ("[native]", "[opencode]")


def strip_jsonc(text):
    out = []
    i, n = 0, len(text)
    in_str = False
    esc = False
    while i < n:
        c = text[i]
        if in_str:
            out.append(c)
            if esc:
                esc = False
            elif c == "\\":
                esc = True
            elif c == '"':
                in_str = False
            i += 1
            continue
        if c == '"':
            in_str = True
            out.append(c)
            i += 1
            continue
        if c == "/" and i + 1 < n and text[i + 1] == "/":
            while i < n and text[i] != "\n":
                i += 1
            continue
        if c == "/" and i + 1 < n and text[i + 1] == "*":
            i += 2
            while i + 1 < n and not (text[i] == "*" and text[i + 1] == "/"):
                i += 1
            i += 2
            continue
        out.append(c)
        i += 1
    return "".join(out)


def ref_str(entry):
    if isinstance(entry, str):
        return entry
    if isinstance(entry, dict):
        m = entry.get("model")
        if isinstance(m, str):
            return m
    return None


def primary_of(chain):
    if not isinstance(chain, dict):
        return None
    m = chain.get("model")
    if isinstance(m, str):
        return m
    models = chain.get("models")
    if isinstance(models, list) and models:
        return ref_str(models[0])
    return None


def collect(data):
    bare = collections.Counter()
    full = collections.Counter()
    total = 0
    for block in BLOCKS:
        blk = data.get(block)
        if not isinstance(blk, dict):
            continue
        for sect in ("categories", "agents"):
            entries = blk.get(sect)
            if not isinstance(entries, dict):
                continue
            for _name, chain in entries.items():
                ref = primary_of(chain)
                if not ref:
                    continue
                total += 1
                full[ref] += 1
                bare[ref.split("/", 1)[1] if "/" in ref else ref] += 1
    return total, bare, full


def main(argv=None):
    ap = argparse.ArgumentParser(description="Per-bare-model chain-primary share report")
    ap.add_argument("--config", default="/home/mark/.omo/omo.jsonc")
    ap.add_argument("--json", action="store_true", dest="as_json")
    args = ap.parse_args(argv)

    with open(args.config) as f:
        data = json.loads(strip_jsonc(f.read()))
    total, bare, full = collect(data)

    rows = []
    for model, cnt in bare.items():
        share = (cnt / total * 100.0) if total else 0.0
        refs = {r: c for r, c in full.items() if (r.split("/", 1)[1] if "/" in r else r) == model}
        rows.append({"model": model, "count": cnt, "share_pct": round(share, 4), "refs": refs})
    rows.sort(key=lambda r: (-r["share_pct"], r["model"]))

    over = [r for r in rows if r["share_pct"] > CAP_PCT]
    payload = {
        "config": args.config,
        "total_chain_primaries": total,
        "cap_pct": CAP_PCT,
        "arithmetic": "per-bare-model-id",
        "denominator": "all chain primaries in [native]+[opencode]",
        "models": rows,
        "over_cap": [r["model"] for r in over],
    }

    if args.as_json:
        print(json.dumps(payload, indent=2, sort_keys=True))
    else:
        print(f"{'model':<40} {'count':>6} {'share%':>9}")
        print("-" * 57)
        for r in rows:
            print(f"{r['model']:<40} {r['count']:>6} {r['share_pct']:>9.2f}")
        print(f"total chain primaries: {total}  cap: {CAP_PCT:.0f}%  (per bare model id)")
        for r in over:
            print(f"OVER CAP: {r['model']} {r['share_pct']:.2f}% ({r['count']}/{total})", file=sys.stderr)

    return 1 if over else 0


if __name__ == "__main__":
    sys.exit(main())
