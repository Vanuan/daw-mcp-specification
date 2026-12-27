# Executable core evaluation

`run_eval.py` evaluates any stdio MCP server against the generic
[`bitwig-mcp-core/v0`](../../bitwig-mcp-core/v0.md) contract and writes a benchmark result
record compatible with [`../results/README.md`](../results/README.md).

It needs the MCP Python client (`mcp`) in the interpreter running the script; no server-specific
dependencies are required. For example, use the venv of any split server:

```sh
python bench/eval/run_eval.py \
  --command "../bitwig-core-mcp/run.sh" \
  --include-writes \
  --repository "https://github.com/Vanuan/bitwig-core-mcp" \
  --commit "<sha>" \
  --result bench/results/bitwig-core-mcp.1.0.0.json
```

Run from the specification repository root (paths above are examples; adjust to your checkout).
`--command` accepts a shell-like command string. `--cwd` sets the server working directory,
`--env KEY=VALUE` adds environment overrides, and `--label` supplies a fallback name if the
server's `capabilities` output omits `server.name`. `--adapter PATH` loads a semantic adapter
manifest from [`../../conformance/adapters/`](../../conformance/adapters/README.md), so a server
whose native tool/argument/action names differ from the canonical registry can be evaluated
without renaming its tools:

```sh
python bench/eval/run_eval.py \
  --command "../some-server/run.sh" \
  --adapter conformance/adapters/some-server.json \
  --result bench/results/some-server.1.0.0.json
```

With `--include-writes`, run evaluations **sequentially** against a given live Bitwig session:
the write round-trip moves and restores the playhead, so concurrent runs can read each other's
temporary position.

## What it evaluates

The suite is read-only by default. With `--include-writes`, it also performs a safe
`transport.setPosition` round-trip and restores the original playhead position.

| Check id | Tool / capability | What is asserted |
| --- | --- | --- |
| `tools.list` | `tools/list` | Non-empty inventory; every tool has a parseable `inputSchema`. |
| `capabilities.present` | `capabilities` | Canonical success envelope, `data.spec == bitwig-mcp-core/v0`, valid/unique capability tags, server name/version, list-shaped profiles/extensions. |
| `capabilities.tool-mapping` | `tools/list` | Every advertised core capability maps to the canonical core tool(s) from the spec, directly or through the supplied semantic adapter. |
| `server_status` | `server_status` (`health`) | Canonical envelope, `data.connected == true`, host version and API version present. |
| `get_session` | `get_session` (`session`) | Either canonical JSON (`data.transport`, `data.tracks`) or formatted-text session sections (`Transport:`, `Tracks:`). |
| `list_tracks` | `list_tracks` (`tracks`) | Canonical envelope; track fields `index`, `name`, `type`, `hasDrumPads`, `mute`, `solo`, `volume` have expected types; `count` matches when present. |
| `list_scenes` | `list_scenes` (`scenes`) | Canonical envelope; scene fields `index`, `name`, `occupied`, `occupiedTrackCount` have expected types; `count` matches when present. |
| `launch_clip.invalid-slot` | `launch_clip` (`clip-slots`) | Negative slot (`-1`) returns an error carrying `bad_request` and the slot validation message; canonical JSON envelope required if the server emits one. |
| `launch_clip.track-not-found` | `launch_clip` (`clip-slots`) | Unknown track name returns `track_not_found` before any clip launch. |
| `transport.validation` | `transport` (`transport`) | Out-of-range `setTempo` (`1`) returns a validation error mentioning the tempo range; JSON or formatted-text wire is accepted and recorded. |
| `transport.setPosition.roundtrip` | `transport` (`transport`) | Optional (`--include-writes`): read original position from `server_status`, move to a test position, verify readback, restore original. |

If a server does not expose a tool whose capability it also does not advertise, the corresponding
check is marked `skip` rather than `fail`. The evaluator records **declared**, **core/read** and, when
all 12 canonical tools are present, **core/full** levels. Profile and extension capabilities are
recorded but their dedicated fixtures are out of scope for this script.

## Benchmark metrics

Each result record adds `results.benchmark`:

- `toolInventory`: tool count, description/schema counts, canonical core tools present/missing;
- `capabilityCoverage`: advertised core capability tags, count, and fraction of the 8 core tags;
- `latencyMs`: per-tool calls, median/min/max/total latency for the calls made by the suite;
- `sessionWireFormat`: `json` or `formatted-text` (or `null` if unavailable).

Per-check `durationMs` is also recorded. Results follow the record rules in
[`../results/README.md`](../results/README.md); this suite uses `method: "evaluation-suite"`.

Each result record also includes `results.matrix`, the granular tool-level projection
against [`../../conformance/tool-matrix.json`](../../conformance/tool-matrix.json):

- `profiles["bitwig-mcp-core/v0"].byTool` maps each canonical core tool to
  `{capability, tier, kind, status}` (`pass`, `fail`, `not_run`, `unsupported`,
  `not_applicable`). Tools resolved through a documented alias mapping in
  `tool-matrix.json` add `resolvedBy`; `partial` mappings count as implemented
  but not as `pass`, and `server-specific` mappings are excluded.
- `profiles["bitwig-mcp-core/v0"]` reports `applicableTools`, `implementedTools`,
  `passedTools`, `toolPercent`, `catalogPercent`, and `implementationPercent`.
  Optional `track-edit` tools are applicable only when advertised.
- `tools[T]` aggregates each tool across defining/applicable profiles
  (`profilesDefining`, `profilesApplicable`, `profilesPassed`, `toolProfilePercent`,
  `statusByProfile`). Declared profiles/extensions that this core runner does not
  exercise are recorded with `evaluated: false` and `not_run` tool statuses.

When `--adapter` is supplied, the manifest is recorded in the result record's `adapter` object
(manifest path, server, native `backend` when declared, mapped-tool count, partial tools, output
adapters) and matrix entries resolved through it include `resolvedBy` and `adapterMatch` when
applicable. Calls target the mapped server tool/arguments and pass result text through any
declared `output_adapters` function before the standard contract checks inspect it. A manifest
may declare a non-Bitwig native `backend` id; canonical envelope checks then expect that id
instead of `bitwig` (recorded as an observation in the result).

This evaluator exercises only a subset of core tools with fixtures (`capabilities`,
`server_status`, `get_session`, `list_tracks`, `list_scenes`, `launch_clip`,
`transport`). Tools present in `tools/list` but not exercised are `not_run` in
`results.matrix`, while `implementationPercent` still reflects their presence; run
profile/extension fixtures to move them to `pass`.
