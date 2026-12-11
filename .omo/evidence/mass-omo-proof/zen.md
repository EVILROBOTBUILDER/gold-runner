# Zen-lane probe (orchestrator-executed, DAG node host-failed x2)

- embeddings shim :8012 (no auth): HTTP 200 dims=-1 body='{"object":"list","model":"text-embedding-3-small","data":[{"object":"embedding","index":0,"embedding":[-0.0038547515869140625,-0.007171630859375,-0.006370544433'
- gateway no-header: HTTP 400 '{"type":"error","error":{"type":"MissingSessionID","message":"Request is missing x-opencode-session and cannot be routed efficiently. Please see https://opencode.ai/docs/console/go'
- gateway with-header: HTTP 200 '{"id":"chatcmpl-b53362e7d6ee4a63a624c481ab3b6526","object":"chat.completion","created":1796954993,"model":"muse-ember-1.1-free","choices":[{"index":0,"message":{"role":"assistant",'
- decision mentions in docs-summary:
L26:   2026-12-10). Decision + embedding endpoints do NOT need it.
L44: - Decision models (Jev/System One): jev-1.14 $0.042 in / free out;
L45:   gpt-6-luna-decision, gemini-decision-1 — same System One endpoint.
L63: - Bench embeddings never needed the header (decision/embedding exemption) ✓
- embeddings dims (full-body parse): 1024
- decision (typesafe System One) GET /v1/models no-auth: HTTP 403 '{"detail":{"error_type":"authentication_error","message":"Must supply an API key! Check your request and try again."}}' (401-class = endpoint exists, auth required; fleet wiring = gateway typesafe provider EMPTY per audit)
- decision via OpenCode Go: gpt-6-luna-decision/gemini-decision-1 toggles OFF in botspace screenshot -> not enabled on Go lane
