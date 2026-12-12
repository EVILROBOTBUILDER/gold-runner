# Fleet Inference/GPU Stack Opportunity Audit — 2026-12-12

Read-only audit. No config, packages, models, or services were changed.

## Live state evidence (read-only)

Commands run:
- `go version -m /home/mark/bin/llama-swap` → `github.com/mostlygeek/llama-swap v0.1.6-0.20261211062043-510e87a16e47` (built with go1.27.3). This is a pre-release/commit build dated 2026-12-11.
- `llama-cli --version` → `version: 1.1.1-dev (build 12977, commit 1579b02545)` built with GNU 16.2.1 for Linux x86_64.
- `strata --version` → command not found (not on PATH; Strata/Niko1221 not installed or not registered).
- `nvidia-smi` → NVIDIA-SMI 620.85.02, driver 620.85.02, CUDA UMD 13.5; GPU 0 = NVIDIA GeForce RTX 4090, 21562/24564 MiB used, 21C, P8, 23W/600W. Process: `.../inline/build/bin/llama-server` (PID 2740948) consuming 21534 MiB.
- `curl -sS -m 5 -w ' http=%{http_code}\n' http://127.0.0.1:8010/health` → `OK http=200` (factory healthy on :8010).
- `curl -sS -m 5 -w ' http=%{http_code}\n' http://192.168.1.100:11550/health` → `{"status":"ok",...} http=200` (nest healthy on :11550).

Interpretation: a single llama-server (likely via llama-swap) holds ~21.5 GiB of the 24 GiB RTX 4090 VRAM. Factory healthy on :8010; nest healthy on :11550. Strata CLI absent on dam is expected (nest-side lane).

## OPPORTUNITIES

1. Version currency — llama.cpp pre-release build 12977 vs latest pre-release b13171 (2026-12-11). Impact: high (bug fixes, CUDA perf). Effort: low-medium. Evidence: GitHub releases page lists b13171 (2026-12-11) with Vulkan/CUDA-adjacent fixes; live `llama-cli --version` reports build 12977. Action: rebuild llama.cpp from current master and restart server (Chair-gated live swap).

2. llama-swap already at v281 (module 510e87a16e47) as of today; authFile hot-reload keys and Unix socket listener are available enhancements, not outstanding upgrades.

3. Auth hardening — v281 authFile allows key revoke without restart; Unix socket listener removes TCP exposure for local reverse proxy. Impact: medium. Effort: low. Evidence: v281 release notes. Chair-gated if live swap.

4. Speculative decoding — llama.cpp supports draft-model speculative decoding; current stack may not use it. Impact: high throughput. Effort: medium (draft model selection, tuning). Evidence: llama.cpp docs/wiki (general knowledge); verify with `--draft` flags. Need benchmark.

5. Quantization tuning — RTX 4090 24GB; current model uses ~21.5GB. Could evaluate Q4_K_M vs Q5_K_M / IQ quants for quality/speed tradeoff. Impact: medium. Effort: medium. Evidence: community benchmark matrices (lifeidle/Qwen4-35B-A3B-Benchmarks). Chair-gated model swap.

6. Strata CLI absent on dam is expected (nest-side lane), not a dead lane; no action needed on dam.

## RISKS

- Live server holds 21.5 GiB; any restart causes downtime and potential model reload (~minutes). Chair-gated.
- Driver 620.85 / CUDA 13.5 very recent; compatibility with rebuilt llama.cpp must be verified (build test first).
- Speculative decoding draft model mismatch can reduce quality; needs eval.
- Health endpoints unreachable may indicate misconfigured ports or services down; do not assume.

## UPDATES CURRENT

- llama.cpp: latest pre-release b13171 (2026-12-11); live build 12977 (likely slightly older).
- llama-swap: latest v281 (2026-12-11); live v0.1.6-0.20261211 commit build (close).
- NVIDIA driver/CUDA: 620.85.02 / 13.5 (current as of audit).

## UNKNOWN

- Exact model loaded in llama-server (not queried; /models endpoint not checked).
- Strata installation status and intended deployment.
- Factory/nest service locations and ports.
- Whether speculative decoding or draft models are configured.
- Performance baselines (tok/s) not measured this session.

## Sources (web)

1. https://github.com/ggml-org/llama.cpp/releases (b13171, 2026-12-11)
2. https://github.com/mostlygeek/llama-swap/releases/tag/v281 (2026-12-11)
3. https://github.com/lifeidle/Qwen4-35B-A3B-Benchmarks/blob/main/assets/BENCHMARKS.en.md (quant/hardware benchmark matrix)
4. llama.cpp releases page also lists v1.1.1 (referenced in search results)
5. llama-swap changelog https://llama-swap.ai (referenced)
