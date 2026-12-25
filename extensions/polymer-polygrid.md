# bitwig-mcp-ext-polymer-polygrid/v0

**Status:** Draft extension contract  
**Date:** 2026-12-25  
**Parent:** [`bitwig-mcp-core/v0`](../bitwig-mcp-core/v0.md)  
**Related:** [`bitwig-mcp-ext-grid/v0`](../extensions.md#bitwig-mcp-ext-gridv0), [`bitwig-mcp-ext-modulators/v0`](../extensions.md#bitwig-mcp-ext-modulatorsv0), [`bitwig-mcp-ext-devices/v0`](../extensions.md#bitwig-mcp-ext-devicesv0), [`bitwig-mcp-ext-verification/v0`](../extensions.md#bitwig-mcp-ext-verificationv0-cross-cutting), [`bitwig-drum-mcp-profile/v0`](../profiles/drum-machine.md)

This extension covers Bitwig 5.2/6.x native synth and modular-device editing that the public Controller API did not expose at the time of writing: Polymer Inspector voicing, internal device parameter/modulation state, and Poly Grid module-graph reflection/editing. It is a **reflection-backed, profile/version-gated** extension, not part of `bitwig-mcp-core/v0`.

Servers advertise it as `bitwig-mcp-ext-polymer-polygrid/v0` in `capabilities().data.extensions`. Requests on hosts/profiles without the required reflection surface MUST fail closed with `reflection_unavailable` (or `unsupported_capability`/`unsupported_action`) instead of emulating a partial write.

> **Implementation status (2026-12-25):** Reference backend `bitwig-mcp-backend` exposes the 5.2 reflection endpoints `GET/POST /v1/5.2/device/voicing`, `GET/POST /v1/5.2/device/modulation`, and the experimental `GET/POST /v1/5.2/pad/grid` module-grid endpoint (bridge 1.22.0+; track-device or Drum Machine pad target). `bitwig-core-mcp` wraps the voicing/modulation endpoints as `get_device_voicing`, `set_device_voicing`, `inspect_device_modulation`, `assign_device_modulation` (mapped below) and the module-grid endpoint as the `polygrid_*` tools below (including `polygrid_build_patch`). The module-grid endpoint and its wrappers remain experimental. Reflection uses obfuscated host classes and is version- and platform-scoped; never treat diagnostic `class`/`identity` strings as stable schema.

| Extension capability tag | Canonical tools |
|---|---|
| `polymer` | `polymer_voicing_get`, `polymer_voicing_set`, `polymer_modulation_get`, `polymer_modulation_set` |
| `polygrid` | `polygrid_inspect`, `polygrid_build_patch`, `polygrid_add_module`, `polygrid_move_module`, `polygrid_connect`, `polygrid_disconnect`, `polygrid_set_param`, `polygrid_set_curve`, `polygrid_set_setting` |

Servers MUST NOT advertise a capability tag unless its tools are implemented and pass fixtures. They MAY advertise only `polymer`, only `polygrid`, or both. A server MAY expose additional server-specific tools; those still follow the common target, safety, and verification rules here.

Relationship to other extensions:

- **`bitwig-mcp-ext-grid/v0`** remains the portable high-level Grid authoring/export contract (`grid_describe`, `grid_export`, `grid_apply`, `grid_render`, `grid_probe`). `polygrid_*` is the low-level module-graph reflection surface (module add/move/connect/disconnect/param/curve/settings). Implementations MAY map `grid_apply` to a sequence of `polygrid_*` operations, but MUST NOT silently replace one contract with the other or claim `grid_apply` exactness without declared mappings.
- **`bitwig-mcp-ext-modulators/v0`** owns generic modulators (`modulators_*`). `polymer_modulation_*` provides raw-unit reflection access to the internal parameter table and modulation-source/mapping graph for Polymer/Poly Grid; `modulators_get`/`modulators_map` MAY be mapped to these tools where the backend exposes the same reflection surface. `modulators_unmap`, `modulators_insert`, `modulators_delete`, and `modulators_steps_set` are not implied by this extension.
- **`bitwig-mcp-ext-devices/v0`** owns generic remote-control parameters and `devices_state_get/set`. Polymer remote-control pages are edited with `list_devices`/`set_device_param` safe page discovery (observed Polymer 5.2 pages: 0 oscillators/velocity sensitivity, 3 filter, 4 amp envelope, 5 filter envelope; preset-dependent). `polymer_voicing_*` is the Inspector-accurate voicing contract and supersedes generic state writes for voices/voice mode/retrigger/note priority. `polygrid_set_setting` exposes the lower-level module-grid `deviceSettings`; prefer `polymer_voicing_set` when UI-consistent voicing is required.
- **`bitwig-drum-mcp-profile/v0`** owns Drum Machine pad devices. `polygrid_*` MAY target a Drum Machine pad's device chain via `pad_key` (servers MAY also accept `pad_name` as a convenience) where the backend supports it; `polymer_*` tools are track-device scoped in v0 (pad targets return `unsupported_action`).

## Common conventions

- All result envelopes follow the core logical model: success `{ok, backend, verification, data}`; failure `{ok, backend, error, message, details?}`.
- Read tools MUST NOT mutate device, grid, selection, or document state. Write tools validate all targets and fields before mutation; no partial writes.
- **Target resolution.** Device-scoped tools accept a core track selector (`track_name`, `track_index`) and device selector (`device_index`, `device_name`):
  - Track selector resolution follows [`bitwig-mcp-core/v0.md`](../bitwig-mcp-core/v0.md) §2.1. If omitted, servers MAY use the selected track only if documented; otherwise return `precondition_failed`/`track_not_found`.
  - `device_index` is a non-negative integer; default `0` when `device_name` is omitted. `device_name` matches the device name on the resolved track; missing -> `device_not_found`, multiple/ambiguous -> `ambiguous_device`. If both are supplied they MUST resolve to the same device.
  - `polygrid_*` tools additionally accept an optional Drum Machine pad target: `pad_key` (integer `0..127`); servers MAY also accept `pad_name` (kit name) as a convenience. When a pad selector is present, `device_index` selects the pad's device chain slot (default `0`) and `device_name` MUST NOT be combined (`bad_request`); pad resolution follows the Drum profile (`pad_not_found`, `ambiguous_pad`, `pad_not_supported`, `device_not_found`).
  - Device/pad targeting MAY change track/device/pad selection or document cursor state; servers MUST document that side effect.
- **Reflection gating.** If the host build lacks the required reflection classes/profile, return `reflection_unavailable` (`501` in HTTP) before mutation. Do not silently use another device or approximate with remote-control parameters.
- **Normalized vs raw values.** Core/device remote-control values are normalized `0..1`; this extension's voicing/enum/modulation/grid values are semantic/raw unless explicitly marked `normalized`. In particular, modulation `amount` is in the **target's modulation units** (e.g. semitones for `CUTOFF`), not `0..1`.
- **Grid-cell coordinates.** Poly Grid module positions are expressed in grid cells, not pixels. The default layout places Union, ADSR, and Audio Out at `x = -2, 1, 4`, `y = -1`, with a 3-cell column pitch; `col`/`row` are 0-based cells converted as `x = -2 + 3*col`, `y = -1 + 3*row`. Tools accept `col`/`row` or raw integer `x`/`y`; servers MUST document that raw large pixel-scale values will place modules far outside the visible patch.
- **Dry run.** Write tools that expose `apply` accept boolean `apply`: `apply=false` validates and returns the current `before`/would-be result without mutation; `apply=true` (or the server-documented default) writes. Servers MUST document the default explicitly.
- **Verification.** After a write, read back affected state. `verified` only when observed state matches requested values within the documented tolerance; otherwise return `unknown` (or `acknowledged` where the backend cannot read back) and do NOT auto-retry. Top-level `verification` is authoritative.
- **Opaque reflection diagnostics.** `class`, `targetClass`, `identity`, `build`, and equivalent raw debug fields are diagnostic only, not stable across host versions; conformance fixtures MUST ignore or normalize them.

## 1. `polymer_voicing_get` — capability `polymer`

**Purpose:** Read Inspector-accurate device voicing state for Polymer/Poly Grid targets. Public Controller API parameters do not expose these values.

### Input

| Field | Type / default | Rules |
|---|---|---|
| `track_name` / `track_index` | selector | Core track rules; see common conventions. |
| `device_index` | integer `>= 0`, default `0` | Track device chain index when `device_name` is omitted. |
| `device_name` | string, optional | Exact/ambiguous device resolution; if both `device_index` and `device_name` are supplied they must resolve to the same device. |

### Output `data`

```json
{
  "track": { "index": 20, "name": "Bass AB Winner" },
  "device": { "index": 1, "name": "Polymer" },
  "voicing": {
    "voices": 1,
    "desiredVoices": 1,
    "softVoiceLimit": 2,
    "rawVoices": 2,
    "voiceMode": "TRUE_MONO",
    "retrigger": "NEVER",
    "notePriority": "LAST",
    "noteSource": "…",
    "triggerMode": "…",
    "counters": {}
  }
}
```

- `voices` is the user-visible Inspector value (`1..64`; `1` = mono) and the authoritative UI setting.
- `desiredVoices`, `softVoiceLimit`, and `rawVoices` are derived engine values. `rawVoices` may differ from `voices` (observed `2×` the UI Voices value on Polymer 5.2); clients MUST NOT write or display rawVoices as if it were the Inspector value.
- `voiceMode` uses backend enum names (`ALTERNATING_VOICES`, `TRUE_MONO` on the reference 5.2 profile); `retrigger` uses `NEVER`, `ON_NOTE_ON`, `ALWAYS`; `notePriority` is an enum name such as `LAST`. Unknown/future enum names MUST be returned as strings or `null` with a warning, never fabricated.
- `noteSource`, `triggerMode`, and `counters` are diagnostic/observed fields; exact keys may vary by host version.

### Behavior and safety

- Strictly read-only; no mutation or save.
- Missing track/device -> canonical errors; missing reflection profile -> `reflection_unavailable`.

### Errors

`track_not_found`, `ambiguous_track`, `device_not_found`, `ambiguous_device`, `reflection_unavailable`, `precondition_failed`.

### Verification

`verified` (readback).

## 2. `polymer_voicing_set` — capability `polymer`

**Purpose:** Set Polymer/Poly Grid Inspector voicing values following the host UI's user-requested → desired → engine chain.

### Input

| Field | Type / default | Rules |
|---|---|---|
| `track_name` / `track_index` | selector | Core track rules. |
| `device_index` / `device_name` | selector | Device resolution per common conventions. |
| `voices` | integer `1..64`, optional | Inspector Voices value; `1` = mono. |
| `voice_mode` | string, optional | Backend enum name, e.g. `ALTERNATING_VOICES`, `TRUE_MONO`. |
| `retrigger` | string, optional | Backend enum name, e.g. `NEVER`, `ON_NOTE_ON`, `ALWAYS`. |
| `note_priority` | string, optional | Backend enum name, e.g. `LAST`. |
| `apply` | boolean | `false` = dry run; default MUST be documented. |
| `label` | string, optional | Undo label when supported. |

At least one of `voices`, `voice_mode`, `retrigger`, `note_priority` is required; an empty request -> `bad_request`. Validate ranges/enums and target resolution before any write.

### Output `data`

```json
{
  "track": { "index": 20, "name": "Bass AB Winner" },
  "device": { "index": 1, "name": "Polymer" },
  "apply": true,
  "applied": ["voices", "retrigger"],
  "before": { "voices": 2, "voiceMode": "ALTERNATING_VOICES", "retrigger": "ALWAYS" },
  "after":  { "voices": 1, "voiceMode": "ALTERNATING_VOICES", "retrigger": "NEVER" },
  "warnings": []
}
```

- `voices` writes through the UI chain (user-requested voices -> desired voices -> soft voice limit/derived raw value). Writing only a raw/derived voice field is forbidden.
- `apply=false` returns `before` and no `after` mutation; `applied` is empty.
- Read back `after` and the derived voicing state; `verification="verified"` only when requested fields match readback (`voices` exact, enums exact), otherwise `unknown`/`acknowledged` with `warnings`.
- A change may create one Undo step when the host records it (document per backend; `label` may name it). If Undo is unavailable, document that.

### Errors

`bad_request`, `track_not_found`, `ambiguous_track`, `device_not_found`, `ambiguous_device`, `reflection_unavailable`, `unsupported_action`, `precondition_failed`, `internal_error`.

### Verification

Readback after write; `verified` on match, `unknown` on mismatch/partial application; never auto-retry.

## 3. `polymer_modulation_get` — capability `polymer`

**Purpose:** Snapshot modulation sources/mappings and the internal device parameter table (the authoritative parameter path list used by `polymer_modulation_set`).

### Input

| Field | Type / default | Rules |
|---|---|---|
| `track_name` / `track_index` | selector | Core track rules. |
| `device_index` / `device_name` | selector | Device resolution per common conventions. |
| `include_parameters` | boolean, default `true` | Include the internal parameter table. |
| `param_filter` | string, optional | Case-insensitive filter on parameter key/label/path. |

### Output `data`

```json
{
  "track": { "index": 20, "name": "Bass AB Winner" },
  "device": { "index": 1, "name": "Polymer" },
  "sourceCount": 2,
  "sources": [
    {
      "index": 0,
      "name": "Velocity",
      "shortName": "VELOCITY",
      "mappings": [
        {
          "targetPath": "…",
          "amount": 3.0,
          "rawAmount": 3.0,
          "transfer": "…",
          "flags": {}
        }
      ]
    }
  ],
  "parameters": [
    { "index": 7, "key": "CUTOFF", "label": "Cutoff", "value": "225 Hz", "path": "…" }
  ]
}
```

- `sources[]` is ordered by source index; `shortName` is the user-facing modulation source label and MAY repeat (for example multiple `VELOCITY` expressions). Clients MUST use `source_index` when duplicates exist.
- `mappings[]` has a stable `targetPath`, a parameter-scaled `amount`, a raw `rawAmount` in target modulation units, and optional `transfer`/flags. Both amounts describe the same mapping; writes use raw units.
- `parameters[]` rows contain `index`, `key`, `label`, display `value` (a string such as `"225 Hz"` or `"0.00 st"`), and stable `path`. Parameters can share keys/labels; use `parameter_index`/`path` when ambiguous.
- The parameter table order can change after mapping edits; always re-inspect before reusing a `parameterIndex`.

### Behavior and safety

- Read-only snapshot; no mutation.
- `include_parameters=false` omits `parameters` (or returns null/empty consistently; document shape).

### Errors

`track_not_found`, `ambiguous_track`, `device_not_found`, `ambiguous_device`, `reflection_unavailable`.

### Verification

`verified` (readback).

## 4. `polymer_modulation_set` — capability `polymer`

**Purpose:** Create or update one modulation mapping by source + target path, in raw target units, and verify readback.

### Input

| Field | Type / default | Rules |
|---|---|---|
| `track_name` / `track_index` | selector | Core track rules. |
| `device_index` / `device_name` | selector | Device resolution per common conventions. |
| `source_index` | integer `>= 0`, optional | Preferred source selector; matches `polymer_modulation_get` `sources[].index`. |
| `source_short` | string, optional | Modulation source short name (e.g. `VELOCITY`); ambiguous duplicates -> `ambiguous_source`; resolve with `source_index`. |
| `parameter_index` | integer `>= 0`, optional | Preferred target selector from the internal parameter table. |
| `parameter_key` | string, optional | Parameter key (exact match first, then unique substring of key/label); multiple hits -> `ambiguous_parameter`; prefer `parameter_index` or a unique key. |
| `amount` | finite number, required | **Raw** mapping amount in target modulation units (e.g. `3.0` for `CUTOFF` in semitones, `0.15` for a `0..1` target); not normalized. `0` zeroes the mapping while keeping it. |
| `transfer` | string, optional | Backend transfer/transform identifier. |
| `apply` | boolean | `false` = dry run; default MUST be documented. |
| `label` | string, optional | Undo label when supported. |

At least one source selector (`source_index` or `source_short`) and one target selector (`parameter_index` or `parameter_key`) are required. If both source selectors are supplied they MUST resolve to the same source; same for both target selectors. Resolve all targets before mutation.

### Output `data`

```json
{
  "track": { "index": 20, "name": "Bass AB Winner" },
  "device": { "index": 1, "name": "Polymer" },
  "apply": true,
  "sourceIndex": 0,
  "source": "VELOCITY",
  "parameter": { "index": 7, "key": "CUTOFF", "label": "Cutoff" },
  "amount": 3.0,
  "created": false,
  "before": [ { "targetPath": "…", "rawAmount": 12.0, "amount": 12.0 } ],
  "after":  [ { "targetPath": "…", "rawAmount": 3.0, "amount": 3.0 } ],
  "method": "…",
  "warnings": []
}
```

- This is an **upsert**: if the source already maps to the target path, the existing mapping is updated in place (no duplicate); otherwise one mapping is created (`created=true`).
- `amount=0` zeroes the existing mapping while keeping it. There is no canonical unmap/delete in this v0 contract; a server that supports deletion MUST document a separate tool/action rather than silently implying `amount=0` deletes. Unsupported delete/unmap requests return `unsupported_action`.
- `apply=false` performs validation and returns `before` without mutation.
- Read back the mapping and return `after` (and `created`); `verification="verified"` only when the readback mapping matches source/target/raw amount; otherwise `unknown`/`acknowledged`.
- The parameter table can reorder after mapping changes; clients MUST re-run `polymer_modulation_get` before reusing `parameter_index`. Servers MUST NOT silently retarget a stale index.

### Errors

`bad_request`, `track_not_found`, `ambiguous_track`, `device_not_found`, `ambiguous_device`, `source_not_found`, `ambiguous_source`, `param_not_found`, `ambiguous_parameter`, `unsupported_action`, `reflection_unavailable`, `precondition_failed`, `internal_error`.

### Verification

Read back the mapping/source state; `verified` on match, `unknown`/`acknowledged` otherwise.

## 5. `polygrid_inspect` — capability `polygrid`

**Purpose:** Read a Poly Grid/module-grid graph (modules, ports, parameters, children, curves, and low-level device settings) without modifying it.

### Input

| Field | Type / default | Rules |
|---|---|---|
| `track_name` / `track_index` | selector | Core track rules. |
| `device_index` / `device_name` | selector | Track-device target; see common conventions. |
| `pad_key` | optional pad selector | Integer `0..127`; target a Drum Machine pad device chain instead; mutually exclusive with `device_name`; pad rules apply. Servers MAY also accept `pad_name`. |
| `module_filter` | string, optional | Case-insensitive substring filter on module class/name; empty = all modules. |
| `compact` | boolean, default `true` | When true (default), return compact module summaries and summarized `params[]`. When false, return the raw reflected module payload (including `class`, `children[]`, curves, and diagnostic fields). |

### Output `data`

```json
{
  "build": "grid-probe-11",
  "targetClass": "…",
  "grids": [
    {
      "path": "…",
      "class": "…",
      "moduleCount": 2,
      "modules": [
        {
          "index": 0,
          "name": "Segments",
          "x": -2, "y": -1, "w": 3, "h": 2,
          "inputs": ["…"],
          "outputs": ["…"],
          "params": [
            { "name": "CURVE", "kind": "number", "raw": 0.5, "normalized": 0.5,
              "display": "0.50", "range": [-1.0, 1.0] }
          ]
        }
      ]
    }
  ],
  "deviceSettings": {
    "voices": 2, "trueMono": false, "perVoice": false, "canBePolyphonic": true
  }
}
```

- `grids[]` contains the device's module graph(s); each grid reports `moduleCount` (total) and filtered `modules[]`.
- Module identity fields: `index` (non-negative integer in current graph order), `name` (module label), `x`/`y`/`w`/`h` (integers in **grid cells**; see the grid-cell convention above), `inputs`/`outputs` (port tokens; use the intrinsic port name after the final `:` for connect/disconnect).
- **Compact mode (`compact=true`, default):** each module is summarized as `{index, name, x, y, w, h, inputs, outputs, params}`. `params[]` entries expose `name`, `kind` (`number`, `int`, `enum`, `bool`), and the available values: `raw` for number/bool kinds, `normalized` (`0..1`), and optional `display` (host-formatted string) and `range` (`[min, max]`). `class` and raw child objects are omitted (implementations MAY include them as extra diagnostics).
- **Raw mode (`compact=false`):** returns the full reflected module payload, including `class`, `children[]` (parameter/child descriptors with index `i`, `name`, `class`, `kind`, `value`, `range`, `display`, `settable`, `curve` point arrays), `parentInfo`, and optional diagnostic fields (`contentsClass`, `contentsFields`, `moduleFields`). `identity` and `class` are diagnostic only and never stable IDs.
- Port tokens MUST use intrinsic/inspected port names, not the currently connected source path; when a port is already connected, inspect MUST still expose its intrinsic name (implementations that expose the source path as a diagnostic MUST provide the intrinsic name in a separate field or token).
- `deviceSettings` contains the low-level settings object when present: `voices` (backend raw value; may differ from Inspector `voices`), `trueMono`, `perVoice`, `canBePolyphonic`; otherwise `null`.
- `build`/`targetClass` are diagnostics; fixtures ignore them. Servers MAY include optional `track`/`device`/`target` resolution diagnostics.
- Graph order, port indices, and children/params ordering are part of the observed state; clients MUST re-inspect after a successful edit only once the grid is saved/reloaded (see safety invariants).

### Behavior and safety

- Strictly read-only; MUST NOT mark the project modified or mutate/grid-save.
- **Dirty-grid protection:** on backends where inspecting a grid with unsaved in-session mutations can corrupt save serialization (observed on Bitwig 5.2), `polygrid_inspect` MUST fail with `grid_dirty` (409) until the project is saved or reloaded. Do not call inspect between a grid mutation and save; servers MUST document this.
- **Quarantine:** if a previous grid mutation on the target failed or timed out, return `grid_quarantined` (409) until the project is reloaded/restored from backup.
- Target without a module grid -> `no_module_grid`; missing reflection classes -> `reflection_unavailable`.

### Errors

`track_not_found`, `ambiguous_track`, `device_not_found`, `ambiguous_device`, `pad_not_found`, `ambiguous_pad`, `pad_not_supported`, `no_module_grid`, `reflection_unavailable`, `grid_dirty`, `grid_quarantined`.

### Verification

`verified` (readback).

## 6. `polygrid_build_patch` — capability `polygrid`

**Purpose:** Declaratively build or modify a Poly Grid graph from an inspected snapshot in one ordered sequence: add modules, configure parameters/curves, disconnect inputs, connect ports, and apply low-level settings.

### Input

| Field | Type / default | Rules |
|---|---|---|
| track/device or pad target | selector | See common conventions. |
| `spec` | object, required | Declarative patch description (schema below). Validated structurally and against aliases before mutation. |
| `start_index` | integer `>= 0`, optional | First module index assigned to newly added modules. When omitted, the server reads `grids[0].moduleCount` from the target (read-only inspection) and requires a clean grid (`grid_dirty` otherwise). When supplied (for example after a prior edit or on a dirty grid), the server MUST NOT inspect. |
| `replace_connections` | boolean, default `true` | Default `replace` policy for connections that do not specify a per-edge value; occupied destination inputs are safely detached before connecting. |

#### `spec` schema

```json
{
  "existing": { "osc": 0, "amp": 1, "out": 2 },
  "modules": [
    { "id": "hpf", "module": "SVF", "col": 0, "row": 1, "params": { "TYPE": "High-pass" } },
    { "id": "sub", "module": "Union", "col": 1, "row": 2 },
    { "ref": "osc", "params": { "PULSE": 1.0, "PW": 0.3 }, "normalized": { "PW": true } }
  ],
  "disconnects": [ ["amp", "IN"], { "module": "out", "port": "IN" } ],
  "connections": [
    ["osc", "OUT", "hpf", "IN"],
    { "from": "hpf", "from_port": "OUT", "to": "amp", "to_port": "IN", "replace": true }
  ],
  "settings": { "voices": 1, "trueMono": true }
}
```

- `existing` maps alias -> existing module index from a pre-edit `polygrid_inspect`. Invalid indexes -> `module_not_found`/`bad_request`.
- `modules[]` entries are either new modules or configuration of an existing/aliased module:
  - New module: `{id?, module|moduleName|path, col?, row?, params?, normalized?, curve_points?, curve_param?}`. `module`/`moduleName` loads a native module by name; `path` loads a `.bwmodule` file. `id` defaults to `m<assignedIndex>`; duplicate ids -> `bad_request`. `params` maps parameter name -> value; `normalized` is either a boolean (all params) or a map of parameter name -> boolean; `curve_points` sets a curve on `curve_param` (default `CURVE`).
  - Configure existing: `{ref, params?, normalized?, curve_points?, curve_param?}` where `ref` is an alias in `existing` or an earlier module definition.
- `disconnects[]` entries are `[ref, inputPort]` or `{module: ref, port}`.
- `connections[]` entries are `[srcRef, srcPort, dstRef, dstPort]` or `{from, from_port, to, to_port, replace?}`. Aliases resolve to module indexes; per-edge `replace` defaults to `replace_connections`.
- `settings` is optional: `{voices?: 1..64, trueMono?: boolean}`; the builder applies these through the `polygrid_set_setting` contract (`trueMono` maps to its `true_mono` field).

### Behavior and ordering

1. Resolve the target and validate the spec structure, aliases, module ids, and duplicate ids before any mutation; unknown aliases -> `bad_request`. Validation failures MUST occur before the first write.
2. If `start_index` is omitted, read the grid's `moduleCount` via a read-only inspection (clean grid required).
3. Add new modules in `modules[]` order, assigning indexes sequentially from `start_index`. Positions are 0-based grid cells (`col`/`row`); when either is omitted the server auto-flows row-major four columns (`col = auto % 4`, `row = auto // 4`).
4. Apply `params` and `curve_points` in `modules[]` order (including `ref` entries).
5. Execute `disconnects[]` in order.
6. Execute `connections[]` in order, applying occupied-input replacement rules.
7. Apply `settings` last.

Because grid mutations make the grid dirty, servers MUST NOT call `polygrid_inspect` between steps; all planning uses the pre-edit inspection or `start_index`. A runtime host failure partway through leaves a partial graph: servers MUST report the failed step plus completed additions/operations, and quarantine the target (`grid_quarantined`) when state is uncertain; never auto-retry.

### Output `data`

```json
{
  "aliases": { "osc": 0, "amp": 1, "out": 2, "hpf": 3, "sub": 4 },
  "added": [ { "id": "hpf", "module": "SVF", "index": 3, "x": -2, "y": 2 } ],
  "params": [ { "module": 3, "param": "TYPE", "value": "High-pass", "afterDisplay": "High-pass" } ],
  "disconnects": [ { "module": 1, "port": "IN" } ],
  "connections": [ { "from": [3, "OUT"], "to": [1, "IN"], "replaced": false } ],
  "settings": { "voices": 1, "trueMono": true }
}
```

- The report includes `aliases` for all existing and new modules, `added` modules with assigned `index` and grid coordinates, param readbacks (`afterDisplay`), executed `disconnects`/`connections` with `replaced`, and final `settings` when requested.
- `verification="verified"` only when each reported mutation matches readback or backend confirmation; if the host cannot read back while the grid is dirty, return `acknowledged`/`unknown` and state exactly what was applied. Do not imply inspect-level verification until save/reload.

### Errors

`bad_request`, `module_not_found`, `port_not_found`, `self_connection`, `destination_occupied`, `connect_failed`, `disconnect_failed`, `add_failed`, `timeout`, `param_not_found`, `bad_value`, `param_not_settable`, `set_param_failed`, `no_curve`, `set_curve_failed`, `no_device_settings`, `not_settable`, `set_setting_failed`, `grid_dirty`, `grid_quarantined`, `reflection_unavailable`, `no_module_grid`, target errors.

## 7. `polygrid_add_module` — capability `polygrid`

**Purpose:** Load a native Poly Grid module by name (or a `.bwmodule` path) and place it at grid coordinates using the host's safe loader + place path.

### Input

| Field | Type / default | Rules |
|---|---|---|
| track/device or pad target | selector | See common conventions. |
| `module_name` | string, optional | Module file name resolved from configured module library root (e.g. `Segments` -> `Segments.bwmodule`); exactly one of `module_name`/`module_path` required. |
| `module_path` | string, optional | `.bwmodule` file path; must exist and be a file; servers SHOULD restrict to configured module library roots (else `path_outside_root`/`module_not_found`); exactly one of name/path required. |
| `col`, `row` | integers `>= 0`, optional | 0-based grid cells; when both are supplied they convert as `x = -2 + 3*col`, `y = -1 + 3*row`. |
| `x`, `y` | integers, optional | Raw grid-cell coordinates. When supplied they take precedence over `col`/`row`; omitted coordinates default to `(0, 0)`. |

### Output `data`

```json
{
  "added": true,
  "module_index": null,
  "detail": "ok pending=0",
  "warnings": []
}
```

- Success means the host's loader/place sequence completed; `module_index` MAY be returned only if deterministically known, otherwise `null`. Because `polygrid_inspect` is unsafe until save/reload (dirty grid), callers MUST plan module indices from the pre-edit `polygrid_inspect` module count/order and MUST NOT call inspect inside the add/connect sequence.
- MUST NOT use legacy "adopt module" mutations that produce unserializable grids; implementations MUST use the documented loader + place flow and wait for module load completion before returning. Do not save while an async module load is in flight.
- A timeout/failure leaves the grid uncertain: quarantine the target (`grid_quarantined`) and require reload/restore; do not auto-retry. `add_failed`, `timeout`, `grid_quarantined`.

### Errors

`bad_request`, `module_not_found`, `path_outside_root`, `add_failed`, `timeout`, `grid_quarantined`, `reflection_unavailable`, `no_module_grid`, target errors.

## 8. `polygrid_move_module` — capability `polygrid`

**Purpose:** Move an existing module within the grid and verify its new coordinates.

### Input

| Field | Type / default | Rules |
|---|---|---|
| track/device or pad target | selector | See common conventions. |
| `module_index` | integer `>= 0`, required | Module index from pre-edit inspection. |
| `col`, `row` | integers `>= 0`, optional | Target 0-based grid cells (converted as above). Required as a pair when `x`/`y` are omitted. |
| `x`, `y` | integers, optional | Target raw grid-cell coordinates. Required as a pair when `col`/`row` are omitted; `bad_request` if neither pair is supplied. |

### Output `data`

```json
{
  "module_index": 3,
  "before": { "x": -2, "y": -1 },
  "after":  { "x": 1, "y": 2 }
}
```

- Read back coordinates after write; if readback differs from requested, return `move_unconfirmed` (409) with before/after details and do not claim `verified` (verification `unknown`).
- Validate module index/coordinates before mutation; missing module -> `module_not_found`.

### Errors

`bad_request`, `module_not_found`, `move_unconfirmed`, `move_failed`, `grid_quarantined`, `reflection_unavailable`, `no_module_grid`, target errors.

## 9. `polygrid_connect` — capability `polygrid`

**Purpose:** Connect an output port of one module to an input port of another using intrinsic port names.

### Input

| Field | Type / default | Rules |
|---|---|---|
| track/device or pad target | selector | See common conventions. |
| `from_index` | integer `>= 0`, required | Source module index. |
| `from_port` | string, required | Intrinsic output port name (e.g. `OUT`), validated against the source module's outputs. |
| `to_index` | integer `>= 0`, required | Destination module index; must differ from source (`self_connection`). |
| `to_port` | string, required | Intrinsic input port name (e.g. `IN`), validated against destination inputs. |
| `replace` | boolean, default `false` | If destination input is occupied: `false` -> `destination_occupied`; `true` detaches old source first, then connects (safe replacement). |

### Output `data`

```json
{
  "connected": true,
  "replaced": false,
  "from": { "moduleIndex": 0, "port": "OUT" },
  "to":   { "moduleIndex": 1, "port": "IN" }
}
```

- Validate module indexes and ports against pre-edit inspection; missing module -> `module_not_found`, missing port -> `port_not_found`. Never overwrite an occupied destination input unless `replace=true`; write the destination source to null before reconnecting.
- If the host refuses the connection -> `connect_failed`; if the previous connection was detached during `replace=true`, report that in details and quarantine/unknown as appropriate.
- Use intrinsic port names, not connected source paths.

### Errors

`bad_request`, `module_not_found`, `port_not_found`, `self_connection`, `destination_occupied`, `connect_failed`, `grid_quarantined`, `reflection_unavailable`, `no_module_grid`, target errors.

## 10. `polygrid_disconnect` — capability `polygrid`

**Purpose:** Clear one input port's connection (the safe precursor to reconnecting an occupied input).

### Input

| Field | Type / default | Rules |
|---|---|---|
| track/device or pad target | selector | See common conventions. |
| `module_index` | integer `>= 0`, required | Destination module index. |
| `to_port` | string, required | Intrinsic input port name. |

### Output `data`

```json
{ "module_index": 1, "port": "IN", "disconnected": true, "alreadyDisconnected": false }
```

- Idempotent: if the input is already unconnected, return success with `alreadyDisconnected=true`, `disconnected=false`.
- Missing module/port -> `module_not_found`/`port_not_found`; mutation failure -> `disconnect_failed` (and quarantine if state is uncertain).

### Errors

`bad_request`, `module_not_found`, `port_not_found`, `disconnect_failed`, `grid_quarantined`, `reflection_unavailable`, `no_module_grid`, target errors.

## 11. `polygrid_set_param` — capability `polygrid`

**Purpose:** Set one module/child parameter to an absolute value, returning before/after raw and display values.

### Input

| Field | Type / default | Rules |
|---|---|---|
| track/device or pad target | selector | See common conventions. |
| `module_index` | integer `>= 0`, required | Module index from inspection. |
| `param` | string, required | Child/parameter name from inspection (e.g. `CURVE`, `FREQ`). |
| `value` | number, boolean, or string, required | Absolute value. Numbers are raw unless `normalized=true`; strings select enum labels (case-insensitive exact or unique prefix); booleans are booleans. |
| `normalized` | boolean, default `false` | When true and the parameter exposes a range, map `0..1` to `[min, max]`; if no range is available -> `bad_value`/`unsupported_action`. |

### Output `data`

```json
{
  "module_index": 2,
  "param": "FREQ",
  "arg": 440.0,
  "before": 220.0,
  "after": 440.0,
  "beforeDisplay": "220 Hz",
  "afterDisplay": "440 Hz"
}
```

- Writes are absolute, never relative increments. Validate enum labels/indexes and range before mutation; `bad_value` on invalid values, `param_not_found` on unknown child, `param_not_settable` when no safe setter exists.
- Read back raw + display value; `verification="verified"` only when readback matches the requested value within documented tolerance; otherwise `unknown`/`acknowledged`.

### Errors

`bad_request`, `bad_value`, `module_not_found`, `param_not_found`, `param_not_settable`, `set_param_failed`, `grid_quarantined`, `reflection_unavailable`, `no_module_grid`, target errors.

## 12. `polygrid_set_curve` — capability `polygrid`

**Purpose:** Replace a curve (for example a Segments module's envelope curve) with an ordered list of normalized points.

### Input

| Field | Type / default | Rules |
|---|---|---|
| track/device or pad target | selector | See common conventions. |
| `module_index` | integer `>= 0`, required | Module index. |
| `param` | string, default `"CURVE"` | Curve child/field name. |
| `points` | array of objects, required | `2..256` entries `{ "x": 0..1, "y": 0..1, "curve": -1..1 (default 0.5) }`; finite numbers; sorted by `x` ascending (server sorts or rejects inconsistent input per documented rule). |

### Output `data`

```json
{
  "module_index": 2,
  "curves": 1,
  "curve": [ { "field": "…", "points": [ { "x": 0.0, "y": 0.0, "curve": 0.5, "type": 0 } ] } ]
}
```

- Replaces the existing curve points atomically; validates count/range before mutation; `bad_request` on invalid points, `param_not_found`/`no_curve` when the child or curve object is missing.
- Returns the resulting curve points as read back; `verification="verified"` when point count/ordering/values match within tolerance.

### Errors

`bad_request`, `module_not_found`, `param_not_found`, `no_curve`, `set_curve_failed`, `grid_quarantined`, `reflection_unavailable`, `no_module_grid`, target errors.

## 13. `polygrid_set_setting` — capability `polygrid`

**Purpose:** Set low-level `deviceSettings` on a module-grid target (`voices` and/or `trueMono`) exposed by the grid settings object.

### Input

| Field | Type / default | Rules |
|---|---|---|
| track/device or pad target | selector | See common conventions. |
| `voices` | integer `1..64`, optional | Backend `deviceSettings` voices value (see note below); `1` = mono. |
| `true_mono` | boolean, optional | Backend `trueMono` flag. |

At least one field required. Validate types/range before mutation. This is the low-level settings object, not the UI Inspector chain; for UI-consistent mono/poly voicing and retrigger/note priority, use `polymer_voicing_set` when available. `voices` here is the backend `deviceSettings` value and may differ from Inspector `voices` (observed `2×` on Polymer 5.2).

### Output `data`

```json
{
  "settings": {
    "voices": 2,
    "trueMono": true,
    "perVoice": false,
    "canBePolyphonic": true
  },
  "before": { "voices": 2, "trueMono": false, "perVoice": false, "canBePolyphonic": true },
  "warnings": []
}
```

- Read back `settings` and return `before`/`after` (or `settings` + `before`); if the readback does not match requested settings, return `unknown`/`acknowledged` with warnings, not `verified`.
- Missing settings object -> `no_device_settings`; no setter -> `not_settable`.

### Errors

`bad_request`, `no_device_settings`, `not_settable`, `set_setting_failed`, `grid_quarantined`, `reflection_unavailable`, `no_module_grid`, target errors.

## Error and naming notes

Extension-specific error codes extend core §4. Servers MAY use core `unsupported_capability`/`unsupported_action` where more precise:

- Target: `track_not_found`, `ambiguous_track`, `device_not_found`, `ambiguous_device`, `pad_not_found`, `ambiguous_pad`, `pad_not_supported`
- Reflection: `reflection_unavailable`, `no_module_grid`, `no_device_settings`
- Polymer/enums: `source_not_found`, `ambiguous_source`, `param_not_found`, `ambiguous_parameter`, `not_settable`, `bad_value`
- Poly Grid: `module_not_found`, `port_not_found`, `self_connection`, `destination_occupied`, `connect_failed`, `disconnect_failed`, `move_unconfirmed`, `move_failed`, `add_failed`, `module_not_found`, `param_not_found`, `param_not_settable`, `set_param_failed`, `no_curve`, `set_curve_failed`, `not_settable`, `set_setting_failed`, `grid_quarantined`, `grid_dirty`, `mutation_failed`, `timeout`

Naming/normalization:

- Response envelopes use `{ok, backend, verification, data}`; nested host objects (`track`, `device`, `voicing`, `sources`, `parameters`, `grids`, `modules`, `children`, `curve`, `settings`) are normalized per tool sections. Extra diagnostic fields are allowed unless marked opaque.
- `rawVoices`, `rawAmount`, `amount` vs normalized core params are governed by the raw/normalized rules above; never reinterpret raw values as core normalized `0..1` values.
- `apply`, `compact`, `build`/`class`/`identity`, and optional `track`/`device`/`target` resolution fields are server-specific/optional diagnostics as described; they MUST be documented if accepted.

## Safety invariants

1. **Reflection is gated, not emulated.** Without the required host reflection profile/classes, fail closed with `reflection_unavailable`; never approximate a Poly Grid/Polymer reflection write using generic remote-control parameters or a different device.
2. **Reads are inert.** `polymer_voicing_get`, `polymer_modulation_get`, and `polygrid_inspect` MUST NOT mutate device/grid/document state, mark the project dirty, or save.
3. **Validate before mutation.** Resolve track/device/pad targets, module/port/param names, enums, ranges, and required fields completely before any write. Single-write tools MUST NOT apply partially; `polygrid_build_patch` MUST validate its full spec (structure, aliases, ids) before the first mutation and, on a runtime host failure partway through, report completed operations and quarantine when state is uncertain.
4. **Dry-run honesty.** `apply=false` returns validation/before state and performs no mutation.
5. **UI-consistent voicing.** `voices` is the Inspector value `1..64` (`1` = mono); write through the UI chain. Never write only a derived/raw voice field (`rawVoices`-style fields) and present it as the UI setting.
6. **Raw modulation units.** `polymer_modulation_set(amount)` uses raw target modulation units, not normalized `0..1`; updating an existing source/target mapping is an in-place upsert; `amount=0` zeroes but does not delete; no silent delete/unmap.
7. **Re-inspect after graph changes.** Parameter indexes/table order can change after mapping edits; grid module order/ports/children can change after module edits. Never reuse a stale index; re-run the matching inspect tool (after save/reload for dirty grids where required).
8. **Dirty-grid and quarantine.** Do not inspect a grid with unsaved in-session mutations when the backend reports it unsafe (`grid_dirty`); do not save while an async module load is in flight. A failed/timed-out grid mutation quarantines the target (`grid_quarantined`) until project reload/restore; never auto-retry.
9. **Safe module/port edits.** Add modules only via the loader+place flow (never legacy adopt mutations); use intrinsic port names; never overwrite an occupied destination input without explicit `replace=true` and detaching the old source first; never connect a module to itself.
10. **Unknown is sticky.** On `unknown`/failed write, inspect state (using a safe read or project reload) before retrying; servers MUST NOT automatically retry writes or save a grid in an unknown state.
11. **Undo and focus.** Document whether each write is Undo-able and any selection/device/pad/document focus side effects; restore focus when practical.

## Workflow composition

### Polymer voicing + modulation tuning

1. `list_devices` (with page probing through `set_device_param` `page_index` + nonmatching `param_name`) -> discover remote-control pages and parameters.
2. `polymer_voicing_get` -> snapshot `voices`, `voiceMode`, `retrigger`, `notePriority`, derived fields.
3. `polymer_modulation_get` -> snapshot sources/mappings, internal parameter table, stable `path`s and duplicate-key disambiguation.
4. `set_device_param` -> adjust normalized remote-control parameters (for example filter cutoff/mod amount, velocity sensitivity) page by page.
5. `polymer_voicing_set(voices=1, retrigger="NEVER", voice_mode=..., apply=...)` -> establish mono/retrigger behavior; verify with `polymer_voicing_get`.
6. `polymer_modulation_set(source_index or source_short, parameter_index or unique parameter_key, amount=raw, apply=...)` -> upsert mappings (for example `VELOCITY -> CUTOFF` raw `3.0`, zero `VELOCITY -> CUTOFF_MOD` with raw `0.0`).
7. Re-run `polymer_modulation_get` after mapping edits before reusing any `parameter_index`; verify `polymer_voicing_get` and parameter readback.

### Poly Grid patch build

1. `polygrid_inspect` on a clean/saved grid -> record module count/order, module indexes, intrinsic port names, parameter/curve children, and `deviceSettings`.
2. Plan all coordinates, connections, parameter values and curve points from that pre-edit snapshot (do not inspect between grid mutations and save).
3. Preferred declarative path: `polygrid_build_patch(spec=...)` with `existing` aliases, new `modules` (`col`/`row` grid cells or auto-flow), `disconnects`, `connections`, and `settings`. The builder adds modules in order and assigns deterministic indexes from the inspected `moduleCount` (or explicit `start_index` when already dirty).
4. Low-level path when stepwise control is needed: `polygrid_add_module` -> add modules one by one with loader/place; wait for each completion; `polygrid_connect` -> wire intrinsic output/input ports, using `replace=true` or `polygrid_disconnect` for occupied inputs; `polygrid_move_module` when needed; `polygrid_set_param` / `polygrid_set_curve` / `polygrid_set_setting` -> set parameters, curves and low-level settings after wiring; each returns readback.
5. Save the project in Bitwig (manual save or save action) after all grid mutations have completed; do not save while a module load is pending. Reload/reopen or use a safe post-save `polygrid_inspect` to confirm persisted state. If a target is quarantined, reload without saving (or restore backup) before further operations.

### Drum Machine pad Poly Grid

1. `inspect_drum_kit` -> resolve kit pad names; `inspect_pad_params` and the Drum profile's pad-device tools -> find the pad's device slot and name.
2. `polygrid_inspect(track..., pad_key, device_index=slot)` -> snapshot graph; `polygrid_*` tools accept the same pad target for edits.
3. `polymer_*` tools are track-device scoped in v0; for a pad device use `polygrid_*` (`polygrid_set_setting` for low-level settings) or the pad-scoped tools in the Drum profile.

## Conformance fixtures (minimum)

- **Target/reflection:** missing/ambiguous track and device; missing/ambiguous pad; pad target with `device_name` -> `bad_request`; no module grid -> `no_module_grid`; missing reflection profile -> `reflection_unavailable`; focus side effects documented.
- **`polymer`:** voicing get fields and raw-vs-UI `voices` distinction; `voices` bounds `1..64`, invalid enums -> `bad_request`; empty set -> `bad_request`; `apply=false` no mutation; set then get round-trip with `verified`; readback mismatch -> `unknown`/no auto-retry. Modulation snapshot with duplicate `shortName` sources and duplicate parameter keys; `source_short` ambiguous -> `ambiguous_source`; `parameter_key` ambiguous -> `ambiguous_parameter`; raw `amount` units (non-normalized); create then update in place (no duplicate); `amount=0` zeroes while keeping mapping; `apply=false`; mapping readback/`created`/`verified`; re-inspect after mapping change.
- **`polygrid`:** inspect `compact=true` summaries and `compact=false` raw payload, `module_filter`, module/port/param/curve/deviceSettings fields (ignoring `build`/`class`/`identity` diagnostics); grid-cell coordinate conversion and default layout; `grid_dirty` and `grid_quarantined` behavior; `polygrid_build_patch` alias resolution, duplicate/unknown-id rejection, auto-flow coordinates, add/config/disconnect/connect/settings ordering, occupied-input replacement default, no inspection between steps, partial runtime failure reporting/quarantine, report contents; add module via name/path and `col`/`row` or `x`/`y` (bad path/name, loader timeout quarantine, no inspect during load/save); move module via `col`/`row` or `x`/`y`, readback and `move_unconfirmed`; connect/disconnect with `from_index`/`to_index` and intrinsic ports, `module_not_found`/`port_not_found`/`self_connection`/`destination_occupied`, `replace=true` detach-then-connect, idempotent disconnect; set_param enum/boolean/number/normalized/range errors/readback; set_curve point count/order/range/curve validation and readback; set_setting `voices` `1..64`/`true_mono`/`no_device_settings`/`not_settable`/readback.
