# F2 — Code Quality & Secret Hygiene Report

Scope: read-only review of `/home/mark/omo/scripts/omo-capability-probe.py` and the
artifacts under `/home/mark/omo/.omo/evidence/omo-cutting-edge-capability-matrix/`.

## (a) Probe harness imports only stdlib, selftest exits 0, no dead code

Imports (AST census, `scripts/omo-capability-probe.py`):
`argparse, base64, datetime, hashlib, json, os, pathlib, re, ssl, sys, time, urllib`
All are members of `sys.stdlib_module_names` → `all stdlib: True`.

Selftest (literal output):
```
$ python3 scripts/omo-capability-probe.py --selftest; echo "EXIT=$?"
SELFTEST PASS: row schema valid; base64 PNGs decode; key scrubber removes fake sk- string
EXIT=0
```

Dead code: `python3 -m pyflakes scripts/omo-capability-probe.py` produced no output
(no unused imports, no unused names). Function census (AST `FunctionDef`):
`scrub, ts_now, load_json, resolve_key, extract_text, extract_tool_calls, http_call,
models_url, chat_url, colour_for_model, build_payload, parse_stream, make_row, run_probe,
selftest, main` — every one is referenced (min 2 refs incl. definition); no orphan
helper. TERRITORIES tuple and all module constants are consumed.

## (b) No API key material

Command run (verbatim):
```
$ grep -rEl 'sk-[A-Za-z0-9_-]{10,}' /home/mark/omo/.omo/evidence/omo-cutting-edge-capability-matrix /home/mark/omo/scripts/omo-capability-probe.py; echo "EXIT=$?"
/home/mark/omo/scripts/omo-capability-probe.py
EXIT=0
```

The single match is NOT a secret. It is the selftest fixture on line 486:
`scrubbed = scrub("leaked sk-FAKEKEY0123456789abcdef and call_12345678901234567890")`,
which exists to assert the scrubber redacts `sk-` material. No real credential
appears in any artifact (probe rows are scrubbed via `make_row` → `scrub()` before
write; `resolve_key` returns keys in-memory only and never logs them).

## (c) Exit codes meaningful

- Failed probe is data, exit 0: `main()` calls `run_probe()` (which converts HTTP/network
  failures into a row with a `fail`/`unsupported` verdict), writes the JSON row, prints it,
  and `return 0`. Confirmed by structure: `return 0` at end of main after row write.
- Usage error is nonzero: missing `--provider/--model/--territory/--out` without
  `--selftest` calls `parser.error(...)`, which exits 2.
  Literal:
```
$ python3 scripts/omo-capability-probe.py; echo "EXIT=$?"
... error: --provider, --model, --territory and --out are required unless --selftest
EXIT=2
```

## Verdict

APPROVE
EOF