# Conformance suite

**Status:** Draft suite specification  
**Date:** 2026-12-24

The conformance suite evaluates an MCP server against [`bitwig-mcp-core/v0`](../bitwig-mcp-core/v0.md), optional profiles such as [`bitwig-drum-mcp-profile/v0`](../profiles/drum-machine.md), and optional extensions from [`extensions.md`](../extensions.md).

Conformance is **capability-scoped** and **evidence-based**: a server claims only what its advertised capabilities and passing fixtures support. Tool names need not match byte-for-byte if the server provides a declared semantic adapter mapping.

## 1. Certification levels

| Level | Claim | Requirements |
|---|---|---|
| `declared` | Server exposes a discoverable contract | `tools/list` works; schemas are parseable; server exposes capabilities (or a documented capability resource) |
| `core/read` | Read-only core subset | `capabilities` + `server_status` + at least one read capability; fixtures pass for every advertised read capability |
| `core/safe-write` | Core writes with safety contract | `core/read` + write capabilities with `overwrite`/precondition/verification fixtures |
| `core/full` | Full core universe advertised | All 12 required core tools implemented or explicitly unsupported; every advertised core capability passes fixtures (including optional `track-edit` when advertised) |
| `profile/<name>` | Profile conformant | Core conformance plus every advertised profile capability passes profile fixtures |
| `extension/<area>` | Extension conformant | Every advertised extension tool in that area passes fixtures |

A server MAY advertise a subset of core capabilities (`health`, `session`, `transport`, `tracks`, `scenes`, `clip-slots`, `clip-notes`, `devices`, and optional `track-edit`). It MUST NOT claim `core/full` unless it addresses all required core tools (implemented or explicit `unsupported_capability` responses) and passes fixtures for everything it advertises.

**As of 2026-12-22 the reference servers pass the executable core evaluation suite at level `declared` + `core/full`:** `bitwig-core-mcp` 1.0.0 (`e808bec`) and `drum-mcp` (`drumsmcp`) 1.0.0 (`e3d8206`) each pass 11/11 checks with 8/8 core capabilities advertised and 12/12 core tools present. See [`../bench/results/bitwig-core-mcp.1.0.0.json`](../bench/results/bitwig-core-mcp.1.0.0.json) and [`../bench/results/drumsmcp.1.0.0.core-eval.json`](../bench/results/drumsmcp.1.0.0.core-eval.json). The rest of the benchmark records documentation-level support; profile/extension fixtures are tracked separately.

## 2. Evaluation protocol

### 2.1 Discovery

1. Connect to the server over its supported MCP transport.
2. Call `tools/list`; record tool names, descriptions, input/output schemas, and annotations.
3. Call `capabilities` (or read the documented capability resource).
4. Validate that advertised capabilities map to implemented tools and, for profiles/extensions, that the profile/extension versions are advertised.

### 2.2 Schema and contract checks

- Required fields and value ranges from the core/profile spec are present.
- Write tools declare side effects and verification behavior.
- Unsupported capabilities return `unsupported_capability`/`unsupported_action` (not a generic failure).
- Target resolution errors use the canonical taxonomy.

### 2.3 Fixture replay

Fixtures follow [`../fixtures/README.md`](../fixtures/README.md) and live under `fixtures/tools/` or a server-submitted fixture directory.

The repository also includes an executable core evaluation runner at [`../bench/eval/run_eval.py`](../bench/eval/run_eval.py) (see [`../bench/eval/README.md`](../bench/eval/README.md)) that performs the core contract checks and writes an `evaluation-suite` result record. Profile/extension claims still require their dedicated fixture runs.

Order:

1. **Read-only fixtures** against a deterministic baseline session or a mock.
2. **Write fixtures** against a disposable session, or with snapshot/undo restoration declared in the fixture.
3. **State/audio checks** for write fixtures (`preconditions`/`postconditions`).
4. **Error fixtures** for invalid/ambiguous targets, `slot_occupied`, `unsupported_capability`, and precondition failures.

The runner compares logical fields, not necessarily byte-identical text. A fixture MAY set `"exact": true` when wire text is part of the contract; for example, formatted text responses require a documented parser/extractor.

### 2.4 Semantic adapters

If a server uses different tool names or output shapes, the submitter provides an adapter manifest:

```json
{
  "spec": "bitwig-mcp-core/v0",
  "server": "example-mcp",
  "tools": {
    "capabilities": "example_capabilities",
    "get_session": "example_get_project",
    "read_clip": "example_read_notes"
  },
  "output_adapters": {
    "read_clip": "adapter.extract_read_clip"
  }
}
```

Adapters are reviewed as part of the conformance result. They must not change semantics (for example, they may rename tools or normalize fields, but must not simulate snapshot behavior the server does not provide).

## 3. Result record

Each run produces a JSON result record (format in [`../bench/results/README.md`](../bench/results/README.md)) containing:

- server name/version, repository commit/tag, Bitwig/API version, host OS;
- suite version (`bitwig-mcp-core/v0` + profile/extension versions);
- declared capabilities/profiles/extensions;
- tool inventory and adapter mapping;
- fixture results (`pass`/`fail`/`skip`/`error` with fixture id and mismatch);
- final levels (`declared`, `core/read`, `core/safe-write`, `core/full`, `profile/...`, `extension/...`);
- notes on limitations/undocumented behavior.

## 4. Claiming conformance

A server may claim a level in its README/docs when:

1. its `capabilities` response declares the relevant capabilities;
2. the conformance result record is committed under its repository or linked from the benchmark;
3. the result was produced against a released commit/tag;
4. every advertised capability at that level has passing fixtures (or a documented, reviewed exemption).

Claims are scoped to the recorded Bitwig/API version and server commit. A new major version or backend change requires a re-run.

## 5. Relationship to the benchmark

- **Conformance suite** defines what it means to pass.
- **Benchmark** records the current state of the ecosystem: documented support vs fixture-verified support, gaps, and extensions.
- The benchmark does not replace conformance runs; it is the public scoreboard and evidence index.
