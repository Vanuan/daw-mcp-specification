# Conformance fixtures

Fixtures for `bitwig-mcp-core/v0`, the optional [`bitwig-drum-mcp-profile/v0`](../profiles/drum-machine.md), and extensions use the format defined in [`../bitwig-mcp-core/v0.md`](../bitwig-mcp-core/v0.md#7-conformance-fixtures) and the conformance suite in [`../conformance/README.md`](../conformance/README.md).

## Storage

- Profile fixtures: `fixtures/tools/<tool>.json` in the server repository (the Drum Machine profile reference fixtures live in the `bitwig-drum-mcp` repository; see `fixtures/golden/` for captured live baseline state).
- One file per tool/case; use a suffix for multiple cases: `<tool>.<case>.json`.
- Fixtures must be immutable reference data once committed; update them with a profile version bump or a documented fixture revision.

## Template

```json
{
  "tool": "<canonical tool name>",
  "profile": "bitwig-mcp-core/v0",
  "case": "<optional case name>",
  "capabilities": ["<capability>"],
  "input": {},
  "expected_output": {
    "ok": true,
    "data": {}
  },
  "preconditions": {},
  "postconditions": {},
  "server_specific": false
}
```

## Rules

- Do not include secrets, personal paths, or real user project names unless sanitized.
- Write fixtures must declare `preconditions`/`postconditions` and be safe to replay on a disposable session (or restore via snapshot/undo).
- `server_specific: false` fixtures are part of cross-server conformance; `true` fixtures document reference-implementation-only details.
- The runner compares logical fields; set `"exact": true` only when byte-identical text output is part of the contract.
- Optional runner fields: `ignore_paths` (volatile/environment paths ignored during comparison), `write` (skip unless write fixtures are enabled), `cleanup` (list of follow-up tool calls such as slot cleanup), `expect_error`/`expected_error_contains` for negative fixtures, and `note` for limitations. The reference repository's `fixtures/tools/README.md` documents an example runner.
