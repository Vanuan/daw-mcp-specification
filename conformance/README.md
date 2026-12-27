# Conformance suite

**Status:** Draft suite specification  
**Date:** 2026-12-27

The conformance suite evaluates an MCP server against [`bitwig-mcp-core/v0`](../bitwig-mcp-core/v0.md), optional profiles such as [`bitwig-drum-mcp-profile/v0`](../profiles/drum-machine.md), and optional extensions from [`extensions.md`](../extensions.md).

Conformance is **capability-scoped** and **evidence-based**: a server claims only what its advertised capabilities and passing fixtures support. Tool names need not match byte-for-byte if the server provides a declared semantic adapter mapping.

The granular denominator is the tool registry in [`tool-matrix.md`](tool-matrix.md) (machine-readable: [`tool-matrix.json`](tool-matrix.json)). It lists every canonical tool with its owning profile/extension, capability, tier (`required`, `baseline`, or capability/extension-scoped `optional`), and kind. Use it to compute per-profile and per-tool percentages as defined in [Section 1.1](#11-granular-scoring).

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

### 1.1 Granular scoring

Certification levels above are claims; the granular matrix allows quantitative comparison without turning a subset server into a failure. For server `S`, profile/extension `P`, and canonical tool `T` from [`tool-matrix.json`](tool-matrix.json):

```text
applicable(S, P) = required/baseline tools of P
                 ∪ optional tools of P whose capability (or extension claim) is advertised by S

toolPercent(S, P)     = 100 * count(T ∈ applicable(S, P) : status(S, T) = pass)
                              / |applicable(S, P)|

catalogPercent(S, P)  = 100 * count(T ∈ canonicalTools(P) : status(S, T) = pass)
                              / |canonicalTools(P)|

implementationPercent(S, P) = 100 * count(T ∈ applicable(S, P) : implemented(S, T))
                                   / |applicable(S, P)|

definedProfiles(T)    = { P : T ∈ canonicalTools(P) }
applicableProfiles(T)= { P ∈ definedProfiles(T) : P is advertised by S or P is the core }
toolProfilePercent(S, T) = 100 * count(P ∈ applicableProfiles(T) : status(S, T, P) = pass)
                                / |applicableProfiles(T)|
```

Rules:

- Resolve server tool names to canonical tools before computing `applicable`: direct match first, then the documented `mappings` in [`tool-matrix.json`](tool-matrix.json) (`exact`, `partial`, or `server-specific`). A `partial` mapping counts as implemented but MUST still pass fixtures to become `pass`; a `server-specific` tool (for example `bridge_health` → `server_status`) is a diagnostic extra and is excluded from canonical denominators.
- The **core required universe is 12 tools**; optional `track-edit` tools enter `applicable(S, core)` only when `track-edit` is advertised.
- For the Drum Machine profile, `inspect_drum_kit` and `read_drum_pattern` are the baseline tools; other profile tools enter `applicable(S, P)` only when their profile capability is advertised.
- For extensions, `applicable(S, P)` is the set of canonical extension tools the server claims/exposes when it advertises `P`; `catalogPercent` compares against the full extension catalog.
- Tools defined by multiple profiles (currently `capabilities`, shared by core and discovery) count in each applicable defining profile. Cross-profile references (`align_vocal_track`, `import_clip` referenced by audio-warp) keep their canonical owner and are not double-counted.
- Status per tool is `pass`, `partial`, `fail`, `unsupported`, `not_run`, or `not_applicable`; only `pass` contributes to `toolPercent`/`catalogPercent`. `implementationPercent` counts tools exposed in `tools/list` (including present-but-unexercised tools).
- Result records emit this matrix under `results.matrix` (see [`../bench/results/README.md`](../bench/results/README.md)); the core evaluator computes the core profile matrix automatically.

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

If a server uses different tool names, argument names, action names, or output shapes, the
submitter commits a per-server adapter manifest under [`adapters/`](adapters/README.md)
(`adapters/<server>.json`; format `bitwig-mcp-semantic-adapter/v0`, schema in
[`adapters/schema.json`](adapters/schema.json)). It maps canonical tools to server tools, renames
arguments, routes action-based tools (for example `transport` actions), and can name optional
Python output-normalizer functions beside the manifest:

```json
{
  "adapter": "bitwig-mcp-semantic-adapter/v0",
  "spec": "bitwig-mcp-core/v0",
  "server": "example-mcp",
  "tools": {
    "capabilities": "example_capabilities",
    "get_session": "example_get_project",
    "read_clip": {"tool": "example_read_notes", "args": {"slot": "clip_index"}},
    "transport": {"actions": {"set_tempo": {"tool": "set_tempo", "args": {"tempo": "bpm"}}}}
  },
  "output_adapters": {
    "read_clip": "adapter.extract_read_clip"
  }
}
```

The executable core evaluator applies a supplied manifest with
`python bench/eval/run_eval.py --adapter conformance/adapters/<server>.json ...`; calls use the
mapped server tools/arguments, capability/tool resolution uses the adapter mapping, and the
result record stores the adapter summary plus `resolvedBy` entries in `results.matrix`. Without
`--adapter` it expects canonical names and records `"adapter": null`.

Adapters are reviewed as part of the conformance result. They must not change semantics (for
example, they may rename tools, route actions, or normalize fields, but must not simulate
snapshot behavior or synthesize results the server does not provide). Mapping fidelity is
recorded with `exact`/`partial`; `partial` counts as implemented but still needs passing
fixtures/checks to become `pass`.

## 3. Result record

Each run produces a JSON result record (format in [`../bench/results/README.md`](../bench/results/README.md)) containing:

- server name/version, repository commit/tag, Bitwig/API version, host OS;
- suite version (`bitwig-mcp-core/v0` + profile/extension versions);
- declared capabilities/profiles/extensions;
- tool inventory and adapter mapping;
- fixture results (`pass`/`fail`/`skip`/`error` with fixture id and mismatch);
- granular tool matrix: `results.matrix.profiles` (per-profile applicable/implemented/passed tool counts and `toolPercent`/`catalogPercent`/`implementationPercent`) and `results.matrix.tools` (per-tool status and `toolProfilePercent` across defining/applicable profiles); mapped reference tools may include `resolvedBy` in `byTool` entries;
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
