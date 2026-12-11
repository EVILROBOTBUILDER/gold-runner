# Catalog corrections applied (2026-12-11)

Source: live Go /models metadata (modalities.input, capabilities), fetched from both Go accounts.

| provider | model | before | after (API) |
|---|---|---|---|

Ten Go entries had input ["text","image"] against API ["text"] and were set to ["text"] (botspace: hy4-flash, subq-savant-1.4-free, claude-haiku-5-5, deepseek-v4.1-flash, mimo-v2.6-flash, muse-ember-1.1-free, muse-spark-1.3-contributor, gpt-6-luna; default: muse-ember-1.1-free, subq-savant-1.4-free).
No cost field, no model added, omo.jsonc untouched.

lookAt.models repointed (validator requires vision-capable refs): llama-factory/inkling-2-mini-ud-q4xl (local vision, image probe pass), openrouter/meta/muse-ember-1.1:free (image probe pass).
