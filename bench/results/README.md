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
    },
    "matrix": {
      "registry": "bitwig-mcp-tool-matrix/v0",
      "profiles": {
        "bitwig-mcp-core/v0": {
          "applicableTools": 12,
          "implementedTools": 12,
          "passedTools": 8,
          "toolPercent": 66.67,
          "catalogPercent": 50.0,
          "implementationPercent": 100.0,
          "evaluated": true,
          "byTool": {
            "capabilities": {"capability": "meta", "tier": "required", "status": "pass"},
            "server_status": {"capability": "health", "tier": "required", "status": "pass"},
            "read_clip": {"capability": "clip-notes", "tier": "required", "status": "not_run"}
          }
        }
      },
      "tools": {
        "capabilities": {
          "profilesDefining": 2,
          "profilesApplicable": 1,
          "profilesPassed": 1,
          "toolProfilePercent": 100.0,
          "statusByProfile": {"bitwig-mcp-core/v0": "pass"}
        }
      }
    }
  },
  "notes": []
}
```

### `adapter`

`null` when the server used canonical tool names directly. When a semantic adapter was
supplied to the evaluator, it is an object such as:

```json
{
  "manifest": "conformance/adapters/example-mcp.json",
  "adapter": "bitwig-mcp-semantic-adapter/v0",
  "server": "example-mcp",
  "toolsMapped": 12,
  "outputAdapters": ["get_session"],
  "partialTools": ["read_clip"]
}
```

The manifest lives in [`../../conformance/adapters/`](../../conformance/adapters/README.md) and
is committed with the result record. Adapter mappings are semantic translation only; they do not
alter fixture outcomes.

### `results.matrix`

Optional but recommended for every conformance record. It is the granular, tool-level projection of the run against the canonical registry in [`../../conformance/tool-matrix.json`](../../conformance/tool-matrix.json); definitions and formulas are in [`../../conformance/tool-matrix.md`](../../conformance/tool-matrix.md#6-scoring).

- `profiles[P]` contains `applicableTools`, `implementedTools`, `passedTools`, `toolPercent` (`passed / applicable`), `catalogPercent` (`passed / canonical tools in P`), `implementationPercent` (`implemented / applicable`), `evaluated`, and `byTool` keyed by canonical tool. Only `status: "pass"` counts as passed for fixture percentages. `evaluated: false` marks declared profiles/extensions whose dedicated fixtures were not run in this record (their `toolPercent`/`catalogPercent` are `null`). A `byTool` entry whose tool was resolved through a documented alias mapping includes `resolvedBy` (the server tool name(s) that satisfied it); `partial` mappings count as implemented but not as `pass`.
- `tools[T]` aggregates a tool across every profile whose registry defines it: `profilesDefining`, `profilesApplicable` (core plus profiles/extensions advertised/claimed by the server), `profilesPassed`, `toolProfilePercent`, and `statusByProfile`. Canonical resolution uses the direct name first, then `mappings` from [`../../conformance/tool-matrix.json`](../../conformance/tool-matrix.json); `server-specific` mappings (for example `bridge_health` → `server_status`) are not canonical and do not enter denominators.
- Status vocabulary: `pass`, `partial`, `fail`, `unsupported`, `not_run`, `not_applicable`. `not_applicable` tools are excluded from the applicable denominator; `unsupported`/`not_run` count as 0.
- Entries for profiles/extensions not scored by a particular runner may be omitted or recorded as `not_run`; do not omit a declared extension from `tools` if it defines a tool that also exists in core.

## Rules

- `method` is `evaluation-suite` for the executable core benchmark in [`../eval/run_eval.py`](../eval/run_eval.py), `fixture-suite` for automated fixture replay, `manual-suite` for manually executed fixture checks, or `documentation-review` for the initial benchmark table (which MUST NOT be presented as a conformance claim).
- `status` values are `pass`, `fail`, `skip`, `error`.
- Do not include secrets, access tokens, personal filesystem paths, or unsanitized user project data.
- A fixture-verified conformance claim must reference a result record with `method: "fixture-suite"` or `manual-suite` and `commit` for a released tag.
