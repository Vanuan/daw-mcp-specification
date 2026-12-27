# Semantic adapter manifests

**Status:** Draft  
**Format:** `bitwig-mcp-semantic-adapter/v0`  
**Machine-readable schema:** [`schema.json`](schema.json)

Semantic adapters let the conformance suite and benchmark evaluate MCP servers whose tool
names, argument names, action names, or result shapes differ from the canonical registry in
[`../tool-matrix.json`](../tool-matrix.json). One manifest exists per server under
`conformance/adapters/<server>.json`; optional Python modules beside the manifest normalize
results.

Adapters are a **translation layer**, not a waiver: they may rename tools/arguments and extract
or reshape fields, but they MUST NOT simulate state changes, fabricate fixture behavior, or hide a
missing capability. Fixtures still decide `pass`; an adapter mapping counts as `implemented` only
until the matching checks pass.

## Relationship to other mappings

| Mechanism | Scope | Used by |
|---|---|---|
| `conformance/tool-matrix.json` → `mappings` | Global reference-server aliases and `partial`/`server-specific` mappings (e.g. `list_arranger_clips` → `arranger_list`). | Matrix resolution in the executable evaluator and the site tool catalog. |
| `conformance/adapters/<server>.json` | Per-server executable adapter: Canonical tool → server tool/args/actions, plus optional output adapters. | `bench/eval/run_eval.py --adapter ...` and benchmark result records. |
| `bench/support-matrix.md` | Manual documentation-level support review (`●`/`◐`). | Ecosystem scoreboard only; not executable and never a conformance claim. |

An adapter manifest may reuse the global mappings, but it is the authoritative per-server
resolution when supplied to the evaluator.

## Manifest format

See [`schema.json`](schema.json) for the formal shape. Minimal example:

```json
{
  "adapter": "bitwig-mcp-semantic-adapter/v0",
  "spec": "daw-mcp-core/v0.2",
  "server": "example-mcp",
  "tools": {
    "capabilities": "example_capabilities",
    "get_session": {"tool": "example_get_project", "match": "partial"},
    "read_clip": {
      "tool": "example_read_notes",
      "args": {"slot": "clip_index", "track_name": "track"}
    },
    "transport": {
      "actions": {
        "set_tempo": {"tool": "set_tempo", "args": {"tempo": "bpm"}},
        "set_position": {
          "tool": "set_playhead",
          "args": {"beats": "ticks"},
          "transforms": {"beats": {"scale": 960, "round": "nearest"}}
        }
      }
    }
  },
  "output_adapters": {
    "get_session": "example_adapter.extract_session"
  }
}
```

### Resolution rules

1. **Identity fallback.** A canonical tool not listed under `tools` resolves to the same name
   with unchanged arguments. This lets a manifest declare only non-identity mappings.
2. **String mapping.** `"canonical": "server_tool"` calls `server_tool` with canonical arguments
   unchanged.
3. **Object mapping.** `{"tool": "server_tool", ...}` supports:
   - `args`: canonical argument name → server argument name (renames; unlisted arguments pass
     through unchanged);
   - `fixed`: server arguments always set to these values (merged after caller arguments);
   - `drop`: canonical argument names omitted from the server call;
   - `reject`: canonical argument names that fail closed with an adapter error (no server call) when
     supplied with a non-null value. Use this for safety guards or target selectors the mapping
     cannot honor instead of silently ignoring them;
   - `transforms`: canonical argument name → declarative value transform applied after renaming:
     `map` (replace a value by its string form, `"null"`, or `"true"`/`"false"`), then numeric
     `scale`/`offset`, optional `round` (`nearest`/`floor`/`ceil`/`truncate`), and `min`/`max`
     clamps. Use this for unit conversions such as beats → ticks without adding Python code;
   - `match`: `"exact"` (default) or `"partial"`. `partial` still counts as implemented in the
     matrix but does not become `pass` until the matching check/fixture passes.
4. **Action routing.** If `actions` is present, the canonical `action` argument selects an action
   entry (keys are canonical snake_case; incoming camelCase such as `setTempo` is normalized).
   Each action entry is either a server tool string or an object with its own `tool`, `args`,
   `fixed`, `drop`, `reject`, `transforms`, and `match`. The action selector itself is consumed. An
   unmapped action is an adapter error, never a silent fallback.
5. **Presence.** A canonical tool is considered exposed when every server tool referenced by its
   mapping appears in `tools/list`. `output_adapters` never affect presence.
6. **Output adapters.** `output_adapters` maps a canonical tool to `"module.function"` where the
   module is a `.py` file next to the manifest. The callable receives the raw MCP text and returns
   either canonical wire text, a JSON-serializable object, or `None` (unchanged). A callable may
   accept the keyword-only `is_error` flag plus optional `tool` and `args` keywords (the resolved
   server tool name and arguments); the evaluator inspects its signature before calling.
   Exceptions surface as an adapter error for that check.
7. **Native backend.** Servers not built on Bitwig may declare a top-level `backend` id (for
   example `"rdaw"`). It defaults to `bitwig`. The evaluator accepts that id in canonical envelope
   `backend` checks when the adapter is supplied, and records it in the adapter summary; output
   adapters must emit that native id rather than pretending to be `bitwig`.

## Running the evaluator with an adapter

```sh
python bench/eval/run_eval.py \
  --command "../some-server/run.sh" \
  --adapter conformance/adapters/example-mcp.json \
  --result bench/results/example-mcp.1.0.0.json
```

Without `--adapter` the evaluator expects canonical tool names and emits `"adapter": null`.
With `--adapter`, calls use the mapped server tools/arguments, capability/tool resolution uses
the adapter mapping, and the result record includes the adapter summary and `resolvedBy` entries
in `results.matrix`.

## Review rules

- Adapter manifests are reviewed like conformance result evidence. Include them in the
  submission/PR and commit them next to the result record.
- Use `partial` honestly. A mapping that drops fields, uses a narrower tool (for example a clip
  read where a session read is required), or only covers one backend action is `partial`.
- Do not map `server-specific` diagnostic tools (for example `bridge_health`) onto canonical
  tools; those belong in global `mappings` with `match: "server-specific"` or nowhere.
- Output adapters MUST be pure, deterministic, local functions; they must not perform extra
  MCP/tool calls, mutate the server, or invent content.
- Keep server-specific helper names in `notes` or the manual support matrix rather than mapping
  them to unrelated canonical tools.

## Current reference manifests

| Server | Manifest | Coverage |
|---|---|---|
| DrumsMCP (`drumsmcp`) | [`drumsmcp.json`](drumsmcp.json) | Core, Drum Machine profile, DSP/async/matching/project/UI; partial bank/clear-pad mappings |
| `bitwig-core-mcp` | [`bitwig-core-mcp.json`](bitwig-core-mcp.json) | Core + track-edit, arrangement/device/layer/Polymer/Poly Grid/mixing/actions/UI with `partial` aliases, plus preset search and native device/preset insertion (`list_presets` → `presets_search`, `insert_device` → `devices_insert`/`presets_load`) |
| `voice-mcp` | [`voice-mcp.json`](voice-mcp.json) | DSP vocal offset/alignment, async, project, media |
| `bass-mcp` | [`bass-mcp.json`](bass-mcp.json) | Bass extension tools + shared `dsp_status` |
| `keys-mcp` | [`keys-mcp.json`](keys-mcp.json) | Composition/harmony partial tools: `chord_library`, `chord_suggest`, `chord_detect`, `notes_generate`, `notes_transform`; optional Bitwig clip writes via `bitwig-core-mcp` |
| RamiWebDAW (`rdaw`, native backend `rdaw`) | [`ramiwebdaw.json`](ramiwebdaw.json) | Core session/tracks/transport/create+remove-track and selected project/DSP/mixing/library partial aliases; no capabilities, scenes, Clip Launcher, or Bitwig device surface; `ramiwebdaw_adapter.py` normalizers |
