# bitwig-drum-mcp-profile/v0

**Status:** Draft optional profile  
**Date:** 2026-12-22  
**Parent:** [`bitwig-mcp-core/v0`](../bitwig-mcp-core/v0.md)  
**Reference implementation:** DrumsMCP (`drum-mcp/server.py`, `drum-mcp/bitwig.py`, `bitwig-mcp-backend/`)

This profile standardizes Drum Machine semantics that generic core tools do not capture: kit-specific pad resolution, the step-grid ASCII grammar, dual grid/import writes, and clip-slot snapshots. It is optional: a server can be core-conformant without implementing it.

## 1. Profile requirements

A server claiming `bitwig-drum-mcp-profile/v0`:

- MUST be core-conformant at least for `capabilities`, `server_status`, `get_session`, and `transport`;
- MUST advertise the profile in `capabilities().profiles`;
- MUST implement `inspect_drum_kit` and `read_drum_pattern` for `kit-inspect`/`drum-grid` claims;
- MUST NOT advertise a profile capability unless its fixtures pass;
- MUST preserve the destructive-safety contract (`overwrite=false` -> `slot_occupied`, snapshot before destructive Drum Machine edits).

Profile capability tags:

| Capability | Tools |
|---|---|
| `kit-inspect` | `inspect_drum_kit` |
| `kit-params` | `set_drum_params` |
| `drum-grid` | `read_drum_pattern`, `write_drum_pattern` |
| `import` | `import_clip` |
| `delete` | `delete_clip` |
| `snapshots` | `restore_snapshot`, `list_snapshots` |
| `arrangement-print` | `print_slot_to_arrangement` (optional) |

## 2. Tools

| Tool | Capability | Kind | Reference signature |
|---|---|---|---|
| `inspect_drum_kit` | `kit-inspect` | read | `inspect_drum_kit(track_name?, track_index?) -> Kit` |
| `set_drum_params` | `kit-params` | write | `set_drum_params(track_name?, track_index?, pad_key?, pad_name?, mute?, solo?, volume?, pan?, param_index?, param_name?, value?, page_index?) -> Result` |
| `read_drum_pattern` | `drum-grid` | read | `read_drum_pattern(slot, track_name?, track_index?, step_size=0.25, steps?, key_min?, key_max?, include_notes=false) -> Pattern` |
| `write_drum_pattern` | `drum-grid` | write | `write_drum_pattern(slot, track_name?, track_index?, overwrite=false, mode="replace", step_beats=0.25, length_beats?, grid?, hits?, name?, swing=0.0, humanize=0.0, timing_jitter_ms?, velocity_jitter?, seed?, sync="auto") -> Result` |
| `import_clip` | `import` | write | `import_clip(slot, path, track_name?, track_index?, overwrite=false) -> Result` |
| `delete_clip` | `delete` | write | `delete_clip(slot, track_name?, track_index?) -> Result` |
| `restore_snapshot` | `snapshots` | write | `restore_snapshot(snapshot_id) -> Result` |
| `list_snapshots` | `snapshots` | read | `list_snapshots(track_name?, slot?, limit=10) -> SnapshotList` |
| `print_slot_to_arrangement` | `arrangement-print` | write/async | `print_slot_to_arrangement(slot, track_name?, track_index?, start_beats=0.0, end_beats?, timeout_sec?, poll_interval_sec=0.1) -> Result` |

### 2.1 `inspect_drum_kit`

Read the Drum Machine on a resolved track: populated pads (MIDI key, name, mute, solo, volume, pan) and the active remote-control page.

- Pad names are **kit-specific**. Always resolve names with this tool before calling `set_drum_params` by `pad_name` or interpreting a step-grid row name.
- Never assume General MIDI.
- Optional `track_name` / `track_index` select the track.
- Missing drum track/device -> `no_drum_track` / `no_drum_device`.

### 2.2 `set_drum_params`

Change pad mute/solo/volume/pan (by `pad_key` or `pad_name`) and/or a Drum Machine remote control (by `param_index` or `param_name`, optional `page_index`).

- `volume` and `value` are normalized `0..1`; `pan` is `-1..1`.
- Ambiguous pad/parameter target -> `ambiguous_pad`/`ambiguous_param`; missing -> `pad_not_found`/`param_not_found`; no partial write.
- Returns observed/verified values where available.

### 2.3 `read_drum_pattern`

Read a Clip Launcher slot's step grid and return an ASCII pattern with kit pad names plus clip metadata.

- `slot` required; track selector resolves the track.
- `step_size` defaults to `0.25` beats; `steps` defaults to the clip loop length when omitted; `key_min`/`key_max` bound pad range; `include_notes` optionally appends raw note JSON.
- Grid characters: `.`/`-` rest, `X` accent (`1.0`), `x` hit (`0.8`), `o` medium (`0.6`), `g` ghost (`0.3`), digits `1`–`9` = velocity/9.
- Pad names correspond to the live kit, never General MIDI.

### 2.4 `write_drum_pattern`

Write a pattern into a Clip Launcher slot from `grid` (pad name -> step string) or explicit `hits`.

- Default path: step grid (`/v1/clip/grid` equivalent). When `name`, `swing`, `humanize`, `timing_jitter_ms`, `velocity_jitter`, or `sync="import"` is set, the reference implementation writes a `.bwmcp` file and imports it so micro-timing survives and Bitwig Undo applies.
- `overwrite` defaults to `false`. Occupied slot + `overwrite=false` -> `slot_occupied` (HTTP 409 in the reference bridge).
- Save a snapshot before replacing an occupied Drum Machine clip; return `snapshot_id` when created.
- `mode` is `replace` (default) or `merge`; `step_beats` defaults to `0.25`; `length_beats` defaults to grid length or `>= 4` beats per reference.
- Validate grid/hit input before any mutation (`bad_grid`, `bad_grid_char`, `bad_hit`, `empty_pattern`, `fractional_step`).
- Grid step writes are **not** in Bitwig's Undo stack; `.bwmcp` imports are. Snapshot restore is the safety net.

### 2.5 `import_clip`

Import a `.bwmcp`, `.mid`, or `.wav` file into a Clip Launcher slot through the bridge's insert-file path.

- `overwrite` defaults to `false`; occupied + false -> `slot_occupied`.
- Save a snapshot first when replacing a Drum Machine clip.
- Imports are undoable in Bitwig. Return `snapshot_id` and observed state where available.
- Unsupported file type -> `unsupported_file_type`; missing file -> `file_not_found`.

### 2.6 `delete_clip`

Delete the clip in a Clip Launcher slot (`slot.deleteObject()` equivalent).

- Save a snapshot of the prior grid for Drum Machine tracks before deletion.
- Return `snapshot_id`; deletion is undoable in Bitwig for clip objects in the reference implementation.

### 2.7 `restore_snapshot`

Restore a previously saved snapshot of a clip slot.

- Snapshots are created automatically before write/import/delete on Drum Machine tracks.
- Imported clips restore from their original file; grid clips restore note-for-note.
- Missing/unknown snapshot -> `snapshot_not_found` or `bad_snapshot_id`.
- Snapshot storage is implementation-defined in `v0`; the reference uses `schemaVersion: 1`, `0.0625` beats/step, max 1024 steps, drum tracks only, `state/snapshots/` + `clip-sources.json`.

### 2.8 `list_snapshots`

List saved clip snapshots, newest first, optionally filtered by `track_name` and `slot`, with `limit` (default 10).

- Reference fields: `id`, `createdAt`, `trackIndex`, `trackName`, `slot`, `clipName`, `noteCount`, `existed`, optional `sourceFile`.
- Snapshot IDs are opaque to clients.

### 2.9 `print_slot_to_arrangement` (optional `arrangement-print`)

Real-time print of a Clip Launcher slot onto its track's Arrangement using global Arranger Record: stop -> `setPosition(start_beats)` -> `arrangerRecord(true)` -> `launchClip(track, slot)` -> play -> wait until `end_beats` (default start + clip loop length) -> stop -> `arrangerRecord(false)` -> `returnToArrangement(track)` in a `finally` block.

- Real-time, audible, and can take as long as the printed region. Use an async job for long prints.
- The slot is focused to read its loop length. A single Bitwig Undo should revert the pass.
- This is not an Arrangement reader/editor contract; full arrangement editing is extension `bitwig-mcp-ext-arrangement/v0`.

## 3. Profile-specific errors

In addition to the core error taxonomy:

| Error | Trigger |
|---|---|
| `no_drum_track` | Resolved track is not a Drum Machine track |
| `no_drum_device` | Track has no Drum Machine device |
| `pad_not_found` | Pad key/name does not exist on the resolved kit |
| `ambiguous_pad` | Pad name matches multiple pads |
| `bad_grid` | Step-grid structure/row invalid |
| `bad_grid_char` | Step-grid character invalid |
| `bad_hit` | Explicit hit entry invalid |
| `empty_pattern` | Pattern has no hits/rows |
| `fractional_step` | Step value incompatible with grid |
| `unsupported_file_type` | Import path extension/type unsupported |
| `file_not_found` | Import path does not exist |
| `snapshot_not_found` | Snapshot ID does not exist |
| `bad_snapshot_id` | Snapshot ID malformed |

## 4. Safety invariants (profile additions)

1. **Kit-specific names only.** Never use General MIDI assumptions.
2. **Snapshot before destructive Drum Machine edits.** Before write/import/delete on a Drum Machine track, save a snapshot and return its ID when applicable.
3. **Check before write.** Occupied slot + `overwrite=false` MUST fail with `slot_occupied`.
4. **Validate before mutation.** Pattern/grid/hit validation completes before any partial state change.
5. **Do not hide undo boundaries.** Step-grid writes are not in Bitwig's Undo stack; imports/deletes are.
6. **Unknown is sticky.** After `unknown`, inspect state before retrying; no automatic retry.

## 5. Conformance fixtures

Profile fixtures extend core fixture format with:

- `profile`: `bitwig-drum-mcp-profile/v0`;
- `capabilities`: profile capability tag(s);
- expected pattern/snapshot fields normalized legally (see [`../fixtures/README.md`](../fixtures/README.md));
- write cases with `preconditions`/`postconditions` and disposable-session or snapshot/undo cleanup.

Minimum fixture coverage for a profile claim: one happy-path and one negative/precondition case per advertised capability; at least one `slot_occupied` and one snapshot restore case for `snapshots`/`drum-grid` claims.
