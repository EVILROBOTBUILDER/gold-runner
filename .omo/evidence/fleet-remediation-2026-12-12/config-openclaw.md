# OpenClaw plaintext secret migration (bee / swan / wasp)

Date: 2026-12-12 (local 2026-12-11 evening)
Executor: senpi-task child st_01a2681e
Constraint honored: no secret value was printed, echoed, logged, or written to this document.
No gateway restart, no credential rotation, no network binding change, no service change.

## Profile -> config file

| Profile | Config | Notes |
|---|---|---|
| bee | /home/mark/.openclaw-bee-clean/openclaw.json | ~/.openclaw-bee is a symlink to bee-clean; gateway openclaw-gateway-bee.service is running |
| swan | /home/mark/.openclaw-swan/openclaw.json | no running gateway |
| wasp | /home/mark/.openclaw-wasp/openclaw.json | no running gateway |

## Before state (openclaw --profile <p> doctor --lint --json)

| Profile | Plaintext-secret findings | Paths reported |
|---|---|---|
| bee | 1 | models.providers.opencode-go-default.apiKey, models.providers.opencode-go-botspace.apiKey, models.providers.opencode-zen.apiKey |
| swan | 1 | gateway.auth.token |
| wasp | 1 | gateway.auth.token |

Note: the task brief listed the three model-provider paths for all three profiles. The actual
doctor output for swan and wasp flags gateway.auth.token only; those are the paths migrated here.

## After state (same command)

| Profile | Plaintext-secret findings | Remaining unrelated warnings |
|---|---|---|
| bee | 0 | gateway bound to lan (0.0.0.0) - explicitly out of scope; stale Telegram General-topic identity for agent swan |
| swan | 0 | legacy browser relay auth enabled; gateway.mode unset (pre-existing) |
| wasp | 0 | legacy browser relay auth enabled; gateway.mode unset (pre-existing) |

## Migration approach

`openclaw secrets configure` requires an interactive TTY, so it was not used. OpenClaw documents a
non-interactive path: a hand-written plan (allowed by the secrets apply plan contract) validated with
`--dry-run` and applied with `secrets apply`, plus the documented `config set --ref-*` builder and
`secrets store set`.

### bee (3 model-provider apiKeys)

1. Verified (equality check only, values never printed) that the plaintext values equal the values of
   OPENCODE_API_KEY_DEFAULT / OPENCODE_API_KEY_BOTSPACE in the gateway environment files.
2. Plan with env SecretRefs, dry-run OK, then applied:
   `bash /tmp/run-with-gateway-env.sh openclaw --profile bee secrets apply --from /tmp/oc-secrets-plan-bee.json --json`
   (the wrapper exports the gateway's own env vars for the full-runtime preflight; it prints nothing).
3. The running gateway hot-reloaded and reported the opencode provider owners cold
   (`SECRETS_OWNER_UNAVAILABLE ... secret reference was not found`) because the env-source refs were not
   resolvable in the gateway runtime. To keep the same effective credentials without a restart, the
   values were moved into bee's team secret store and the refs were switched to store refs:
   - `printf '%s' "$OPENCODE_API_KEY_DEFAULT" | openclaw --profile bee secrets store set OPENCODE_API_KEY_DEFAULT --kind secret`
   - `printf '%s' "$OPENCODE_API_KEY_BOTSPACE" | openclaw --profile bee secrets store set OPENCODE_API_KEY_BOTSPACE --kind secret`
   - `printf '%s' "$OPENCODE_API_KEY_DEFAULT" | openclaw --profile bee secrets store set OPENCODE_API_KEY_ZEN --kind secret`
   - `openclaw --profile bee config set models.providers.opencode-go-default.apiKey --ref-provider default --ref-source store --ref-id OPENCODE_API_KEY_DEFAULT`
   - `openclaw --profile bee config set models.providers.opencode-go-botspace.apiKey --ref-provider default --ref-source store --ref-id OPENCODE_API_KEY_BOTSPACE`
   - `openclaw --profile bee config set models.providers.opencode-zen.apiKey --ref-provider default --ref-source store --ref-id OPENCODE_API_KEY_ZEN`
   - `openclaw --profile bee secrets reload --json` -> `{"ok":true,"warningCount":2}`

### swan / wasp (gateway.auth.token)

`secrets apply` in write mode performs a full-runtime preflight that failed on pre-existing unrelated
refs (swan: `Secret provider "env" is not configured (ref: env:env:LLAMA_SWAP_API_KEY)`;
wasp: missing STRATA_POLY_NEST_KEY). The token value was therefore moved to each profile's secret store
and written with the documented ref builder:

- `jq -j '.gateway.auth.token' ~/.openclaw-swan/openclaw.json | openclaw --profile swan secrets store set OPENCLAW_GATEWAY_TOKEN_SWAN --kind secret`
- `openclaw --profile swan config set gateway.auth.token --ref-provider default --ref-source store --ref-id OPENCLAW_GATEWAY_TOKEN_SWAN`
- `jq -j '.gateway.auth.token' ~/.openclaw-wasp/openclaw.json | openclaw --profile wasp secrets store set OPENCLAW_GATEWAY_TOKEN_WASP --kind secret`
- `openclaw --profile wasp config set gateway.auth.token --ref-provider default --ref-source store --ref-id OPENCLAW_GATEWAY_TOKEN_WASP`

Both writes were preceded by a successful `--dry-run`. Values were piped on stdin, never in argv.

## Verification

- doctor plaintext-secret findings: bee 0, swan 0, wasp 0 (was 1 each).
- bee gateway still listening on its existing address 0.0.0.0:18789 (pid 1116709, same process since
  2026-12-11 00:11, no restart). `openclaw --profile bee health --json` -> `ok: true`.
- bee secrets reload: ok, warningCount 2 (inactive postgres surface + pre-existing zen-botspace owner).
- swan/wasp: no gateway is running (pre-existing); audit shows no gateway.auth.token findings.

## Pre-existing issue (not caused, not fixed)

`opencode-zen-botspace` on bee is cold in the secrets runtime because its apiKey is the literal
placeholder `${OPENCODE_API_KEY_BOTSPACE}`. The journal shows this already at 15:25, before this work.
Out of scope here.

## Chair action needed

None for the migration. The following pre-existing items were left untouched:
- bee gateway bind is "lan" (0.0.0.0) - per the boundary, no network binding was changed.
- swan/wasp: gateway.mode unset and no running gateway; swan has pre-existing unresolved env refs.
- bee's running gateway's opencode-zen-botspace placeholder remains cold.
