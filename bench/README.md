# Benchmark and ecosystem scoreboard

**Status:** Draft evaluation  
**Date:** 2026-12-22

This directory is the public evaluation of Bitwig MCP servers against the specification in [`../bitwig-mcp-core/v0.md`](../bitwig-mcp-core/v0.md), the optional [`../profiles/drum-machine.md`](../profiles/drum-machine.md), and [`../extensions.md`](../extensions.md).

Two distinct kinds of evidence are tracked:

- **Documented support** — based on the project's README/docs/source review in `awesome-bitwig-mcp/reviews/` (2026-12-22). Semantic equivalents are marked `◐` even when tool names/schemas differ.
- **Fixture-verified support** — a conformance result record produced by the suite in [`../conformance/README.md`](../conformance/README.md). This is the only evidence that counts for a formal conformance claim.

As of 2026-12-22, DrumsMCP has a local fixture-suite record covering 16 fixtures (all pass, recorded at level `declared`): [`results/drumsmcp.1.0.0.json`](results/drumsmcp.1.0.0.json). The other entries below are documentation-level readiness observations, not fixture-verified conformance claims.

The benchmark therefore runs in two distinct modes. The **ecosystem scoreboard** is the manual documentation review below and in [`support-matrix.md`](support-matrix.md), using `◐` semantic equivalents. The **executable core evaluation** ([`eval/run_eval.py`](eval/run_eval.py)) actually calls a server over MCP; it uses canonical names directly or applies a per-server semantic adapter manifest from [`../conformance/adapters/`](../conformance/adapters/README.md) via `--adapter`, and writes the result record.

## 1. Scoring model

### Granular tool universe

The granular tool universe is defined in [`../conformance/tool-matrix.md`](../conformance/tool-matrix.md) (machine-readable: [`../conformance/tool-matrix.json`](../conformance/tool-matrix.json)). Percentages are computed per tool from that registry; a `?` or `○` cell counts as 0 documented support, while `●` and `◐` count as documented support or a documented semantic equivalent.

### Core coverage

Core required universe (`bitwig-mcp-core/v0`): 12 tools (`capabilities`, `server_status`, `get_session`, `transport`, `list_tracks`, `list_scenes`, `launch_scene`, `launch_clip`, `read_clip`, `write_clip`, `list_devices`, `set_device_param`). Optional `track-edit` tools (`create_track`, `duplicate_track`, `remove_track`, `set_track_state`) are tracked separately and excluded from this percentage.

Core coverage is the count of required core tools with at least documented semantic support divided by 12. It is a **readiness indicator**, not a conformance claim. A server must still implement canonical behavior, advertise capabilities honestly, and pass fixtures.

### Profile coverage

Drum Machine profile (`bitwig-drum-mcp-profile/v0`): 29 canonical tools across 14 capabilities (`kit-inspect`, `kit-params`, `drum-grid`, `import`, `delete`, `snapshots`, `arrangement-print`, `pad-devices`, `kit-presets`, `pad-params`, `pad-bank`, `pad-triggers`, `pattern-edit`, `clip-properties`). Profile coverage is the count of those tools with documented support divided by 29.

### Extension coverage

Extension areas are tracked in [`../extensions.md`](../extensions.md) and summarized in [`support-matrix.md`](support-matrix.md). Extension tool counts (canonical, not per-project coverage) are in [`../conformance/tool-matrix.md`](../conformance/tool-matrix.md#1-profile-summary).

## 2. Scoreboard (documented support, 2026-12-27)

| Project | Core tools (of 12) | Core % | Drum tools (of 29) | Drum % | Fixture-verified | Notes |
|---|---:|---:|---:|---:|---|---|
| **DrumsMCP** (profile reference) | 12 | 100.0% | 29 | 100.0% | Partial: 16/16 profile fixtures, core eval 11/11 | Reference for Drum Machine profile; all 12 canonical core tools exposed and 8/8 core capabilities advertised via bridge 1.2.0; non-drum MIDI live proof still pending |
| `bitwig-agent` | 12 | 100.0% | 12 | 41.4% | No | Broadest documented coverage; Grid/modulators/arrangement; no clip snapshots |
| `bitwig-api-mcp` | 12 | 100.0% | 11 | 37.9% | No | 192 tools; drum-pad bank, mix/note surface; snapshot semantics are session-level, not clip snapshots |
| `bitwig-claude-connector` | 11 | 91.7% | 12 | 41.4% | No | Very broad workflow/measurement surface; snapshot-like tools have different scope |
| `openwig` | 12 | 100.0% | 11 | 37.9% | No | Deep project/mod access; most core/profile semantics via dispatcher methods; no dedicated clip snapshot list/restore contract |
| `beat-twin` | 11 | 91.7% | 10 | 34.5% | No | Policy-gated writes, original 57 + additional groups; no clip snapshot tools |
| `bitwig-mcp-rs` | 12 | 100.0% | 8 | 27.6% | No | Strong full-DAW/export/hardware surface; no kit-specific inspection or snapshots; generic device params only |
| `agent-bridge-for-bitwig` | 11 | 91.7% | 8 | 27.6% | No | Best read-back verification; no kit-specific semantics; no snapshots |
| `bitwig-control-deck` | 10 | 83.3% | 9 | 31.0% | No | Broad device/preset/sample surface; no clip snapshot/delete documented; platform-limited |
| `maestro-bridge` | 12 | 100.0% | 10 | 34.5% | No | 166 atomic tools; drum pads and clip delete; no import/snapshots |
| `LogicCuteGuy/bitwig-mcp` | 5 | 41.7% | 4 | 13.8% | No | Deep internal model/reflection; many core/profile tools possible via `bitwig_eval` but not dedicated contracts |
| `MixBridge` | 6 | 50.0% | 7 | 24.1% | No | Measurement-first; drum pad/device params; no clip/note/snapshot tooling |
| `WigAI` | 9 | 75.0% | 5 | 17.2% | No | Embedded MCP; status/transport/tracks/scenes/clip launch/device params; no notes/snapshots |
| `March7-code/Bitwig-mcp` | 10 | 83.3% | 8 | 27.6% | No | Embedded MCP; tracks/notes/scenes/device params; no capability tool/import/snapshots |
| `CurePortal/bitwig-bridge` | 9 | 75.0% | 7 | 24.1% | No | SysEx bridge; transport/tracks/scenes/device cursor/drum pads; clip write only; no snapshots |
| `daw-mcp` | 4 | 33.3% | 3 | 10.3% | No | Clip Launcher MIDI only; batch note/clip tools; no transport/devices |
| `WeModulate/bitwig-mcp-server` | 5 | 41.7% | 5 | 17.2% | No | Minimal OSC transport/tracks/device params |
| `sebbekarlsson/bitwig-claude` | 4 | 33.3% | 3 | 10.3% | No | 3 tools; arranger workaround; no devices/transport controls |
| `bedri/bitwig-gemini-mcp` | 3 | 25.0% | 0 | 0.0% | No | Minimal transport/track/scene controller |
| `dadavibe/dada-vibe-connector` | 0 | 0.0% | 0 | 0.0% | No | Single dispatcher; underlying feature names not enumerated |

`?` means the README documents a broad capability but the single-dispatcher/undocumented feature names prevent a tool-level count.

## 3. Tool-level matrix

The tool-level core and Drum Machine matrices, per-tool documented coverage percentages, per-tool documented equivalents, and the reference-implementation tool-coverage table (actual inventories with canonical mappings applied) are in [`support-matrix.md`](support-matrix.md). The normative tool universe, reference-server alias/partial mappings, bridge-only endpoints, and scoring formulas are in [`../conformance/tool-matrix.md`](../conformance/tool-matrix.md). Matching-workflow prior art is categorized by specification extension and deduplicated in [`prior-art.md`](prior-art.md). Capability clusters documented across the surveyed ecosystem that are not yet canonized (with proposed extension homes) are tracked in [`capability-gaps.md`](capability-gaps.md).

## 4. How to submit a result

1. Implement a core subset and expose `capabilities`.
2. Run the conformance suite (or a manual equivalent) against a released tag.
3. Save the result record under `bench/results/<server>.<version>.json` (see [`results/README.md`](results/README.md)).
4. Open a pull request linking the commit/tag and the record.

A submission must include the server version, Bitwig/API version, declared capabilities, adapter mapping (if any), and per-fixture outcomes. Unsupported capabilities should be listed as unsupported, not silently omitted. Semantic adapter manifests live in [`../conformance/adapters/`](../conformance/adapters/README.md) and are passed to the executable evaluator with `--adapter`.

## 5. Executable core evaluation suite

[`eval/run_eval.py`](eval/run_eval.py) is a self-contained stdio evaluator for the generic
`bitwig-mcp-core/v0` contract. It checks discovery/schema health, capability declaration and
tool mapping, canonical envelopes, session/track/scene shapes, negative clip/target validation,
transport validation, and an optional safe `setPosition` round-trip. It also records tool
inventory, core capability coverage, and per-tool latency. See [`eval/README.md`](eval/README.md)
for the check list and usage.

Reference results (2026-12-22, Bitwig Studio 5.2 / API 19, `--include-writes`):

| Server | Tools | Core capabilities | Checks | Levels | Record |
|---|---:|---:|---|---|---|
| `bitwig-core-mcp` 1.0.0 (`e808bec`) | 13 | 8/8 | 11 pass, 0 fail | `declared`, `core/full` | [`results/bitwig-core-mcp.1.0.0.json`](results/bitwig-core-mcp.1.0.0.json) |
| `drum-mcp` (`drumsmcp`) 1.0.0 (`e3d8206`) | 29 | 8/8 | 11 pass, 0 fail | `declared`, `core/full` | [`results/drumsmcp.1.0.0.core-eval.json`](results/drumsmcp.1.0.0.core-eval.json) |

Both expose all 12 canonical core tools and advertise all eight core capabilities, including
`launch_scene`, `read_clip`, `write_clip`, `list_devices`, and `set_device_param` (bridge 1.2.0).
`get_session` and transport validation errors use formatted-text wire output, which v0 permits.
The existing [`results/drumsmcp.1.0.0.json`](results/drumsmcp.1.0.0.json) remains the separate
16-fixture Drum Machine profile run.

## 6. Current gaps and priorities

- **Capability declaration is rare.** `capabilities` is a core meta-tool; DrumsMCP now exposes it, but most surveyed servers do not yet expose a dedicated capability tool.
- **Canonical names differ.** Servers should either adopt the core names or publish a semantic adapter manifest under [`../conformance/adapters/`](../conformance/adapters/README.md); the executable evaluator applies it with `--adapter`, and the manual support matrix records documented semantic equivalents until a server has an adapter/tested run.
- **Verification is uneven.** `agent-bridge-for-bitwig`, `bitwig-control-deck`, `bitwig-agent`, `beat-twin`, and `MixBridge` have the strongest write-safety models; others rely on direct dispatch.
- **DrumsMCP uniqueness remains.** Kit-specific pad resolution, step-grid ASCII, `.bwmcp` audio-warp semantics, clip snapshots, and DSP are not implemented by other surveyed servers.
- **Arrangement is an extension.** Several servers provide strong arrangement tools; the core deliberately remains Clip Launcher/session-oriented.
