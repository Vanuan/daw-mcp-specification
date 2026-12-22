# Benchmark result records

Store benchmark/conformance result records here as `<server>.<version>.json` (for example `bitwig-mcp-rs.0.2.4.json`). Do not overwrite historical results; add a new file per version/date.

## Record format

```json
{
  "suite": {
    "core": "bitwig-mcp-core/v0",
    "profiles": [],
    "extensions": []
  },
  "server": {
    "name": "example-mcp",
    "version": "1.0.0",
    "repository": "https://github.com/owner/repo",
    "commit": "<git sha or tag>",
    "transport": "stdio",
    "bitwigVersion": "6.1.7",
    "apiVersion": 25,
    "os": "linux"
  },
  "evaluatedAt": "2026-12-22",
  "method": "fixture-suite",
  "declared": {
    "capabilities": ["health", "session", "transport"],
    "profiles": [],
    "extensions": []
  },
  "adapter": null,
  "results": {
    "fixtures": [
      {
        "id": "get_session.basic",
        "tool": "get_session",
        "capability": "session",
        "status": "pass",
        "message": null
      }
    ],
    "levels": ["declared", "core/read"],
    "summary": {
      "pass": 1,
      "fail": 0,
      "skip": 0,
      "error": 0
    }
  },
  "notes": []
}
```

## Rules

- `method` is `evaluation-suite` for the executable core benchmark in [`../eval/run_eval.py`](../eval/run_eval.py), `fixture-suite` for automated fixture replay, `manual-suite` for manually executed fixture checks, or `documentation-review` for the initial benchmark table (which MUST NOT be presented as a conformance claim).
- `status` values are `pass`, `fail`, `skip`, `error`.
- Do not include secrets, access tokens, personal filesystem paths, or unsanitized user project data.
- A fixture-verified conformance claim must reference a result record with `method: "fixture-suite"` or `manual-suite` and `commit` for a released tag.
