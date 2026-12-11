# Free Go lane echo probes — 2026-12-11

Real chat/completions calls, fingerprints only, no keys printed, no paid models, `x-opencode-session` sent.

| Workspace | Fingerprint | Model | HTTP | Model in response | Finish | Tokens | Cost |
|---|---|---|---:|---|---|---|---|
| opencode-go-default | 69cc5578 | iceman-contributor-free | 200 | iceman-contributor-free | length | 24 in / 16 out (13 reasoning) | 0 |
| opencode-go-botspace | 79e18703 | muse-ember-1.1-free | 200 | muse-ember-1.1-free | length | 11 in / 16 out (14 reasoning) | 0 |

`billing_source=go-plus`, `list_cost=0`, `allowance=0`. Prompt was `Reply with OK`, `max_tokens=16`; reasoning models spent the budget on reasoning, so content was empty — this is a completion-contract success, not a content failure.

Conclusion: both Go workspaces serve real free completions with distinct identities; no paid lane probed.
