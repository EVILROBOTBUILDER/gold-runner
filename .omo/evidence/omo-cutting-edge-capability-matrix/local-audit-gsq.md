# Independent audit by the dam GSQ iq3 lane (qwen4-35b-a3b-gsq-iq3xxs)

Prompt: judge the capability-matrix artifacts (routing coverage, share arithmetic, unbacked claims, open plan boxes).
Usage: {"completion_tokens": 3747, "prompt_tokens": 5169, "total_tokens": 8916, "prompt_tokens_details": {"cached_tokens": 0}}

**1. Coverage & cap.** share-after.txt is internally consistent: 8+8+6+6+3+1+1 = 33 primaries; max share 24.24% < 25% cap. However, route-map.md is truncated, so full chain coverage cannot be verified from the artifacts. Visible inconsistencies: the "quick" ladder lists 6 entries while its rationale describes 7 steps (beam-default omitted); deepseek-v4.1-flash appears as a primary (count 1) though no visible chain routes to it.

**2. Unbacked claims.**
- "savant passes tools+reasoning+image (matrix rows)" — matrix shows image **unsupported** for subq-savant-1.4-free.
- "image passes on its openrouter mirror" for ember — matrix shows **unsupported**.
- "4M context" for savant — no artifact states this.
- "the live catalog removed it mid-run" — no evidence artifact.
- "rate-limit noise or live catalog drift" — only 2 of 10 regressions cite HTTP 429; e.g., claude-haiku-5-5 text fail with reply 'P' is unexplained.
- diff.md says "newly missing: 3" but lists only 2 models.

**3. Open checkboxes.** All 21 remain open. Notably 9 (re-spread) and 17 (report/rationale) appear completed by artifacts yet stay unchecked — an F1 compliance gap. 12/13 (upgrade, re-run on new release) are open while the diff asserts same-version reproducibility, and 18 (live end-to-end proof) is open despite routing being declared final.

VERDICT: DEFECTS
