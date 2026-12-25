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
| `pad-devices` | `assign_drum_machine`, `list_native_devices`, `insert_pad_device`, `delete_pad_device`, `load_sample_to_pad` |
| `pad-params` | `inspect_pad_params`, `set_pad_param` |
| `pad-bank` | `inspect_pad_bank`, `select_pad_bank`, `scroll_pad_bank`, `clear_pad_mutes`, `clear_pad_solos` |
| `pattern-edit` | `read_clip_notes`, `adjust_drum_pattern`, `edit_clip_notes` |
| `clip-properties` | `clip_properties` |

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
| `print_slot_to_arrangement` | `arrangement-print` | write/async | `print_slot_to_arrangement(slot, track_name?, track_index?, start_beats=0.0, end_beats?, timeout_sec?, poll_interval_sec=0.1, mode="auto", replace_overlapping=false, name?) -> Result` |
| `assign_drum_machine` | `pad-devices` | write | `assign_drum_machine(track_name?, track_index?, position="end", device_index?, device_name?) -> Result` |
| `list_native_devices` | `pad-devices` | read | `list_native_devices(query?, limit=500) -> DeviceList` |
| `insert_pad_device` | `pad-devices` | write | `insert_pad_device(device, track_name?, track_index?, pad_key?, pad_name?, clear_pad=false, expected_name?) -> Result` |
| `delete_pad_device` | `pad-devices` | write | `delete_pad_device(track_name?, track_index?, pad_key?, pad_name?, device_index=0) -> Result` |
| `load_sample_to_pad` | `pad-devices` | write | `load_sample_to_pad(sample_path, track_name?, track_index?, pad_key?, pad_name?, overwrite=false, expected_name?) -> Result` |
| `inspect_pad_params` | `pad-params` | read | `inspect_pad_params(track_name?, track_index?, pad_key?, pad_name?, page_index?, device_index=0) -> PadParams` |
| `set_pad_param` | `pad-params` | write | `set_pad_param(value, track_name?, track_index?, pad_key?, pad_name?, device_index=0, page_index?, param_index?, param_name?, expected_current?) -> Result` |
| `read_clip_notes` | `pattern-edit` | read | `read_clip_notes(slot, track_name?, track_index?, key_min?, key_max?, step_size=0.0625) -> Notes` |
| `adjust_drum_pattern` | `pattern-edit` | write | `adjust_drum_pattern(slot, track_name?, track_index?, name?, timing_offset_ms=0, timing_offset_beats=0, quantize_grid_beats?, quantize_strength=1.0, swing=0, swing_grid_beats=0.25, humanize_ms=0, humanize_velocity=0, velocity_scale=1.0, velocity_offset=0, velocity_gamma=1.0, duration_scale=1.0, duration_beats?, duration_offset_beats=0, per_pad?, length_beats?, seed?, dry_run=false, verify=true, max_report=20) -> Result` |
| `edit_clip_notes` | `pattern-edit` | write | `edit_clip_notes(slot, track_name?, track_index?, edits?, add_notes?, delete_notes?, name?, length_beats?, dry_run=false, verify=true, max_report=20) -> Result` |
| `clip_properties` | `clip-properties` | read/write | `clip_properties(slot, track_name?, track_index?, loop_enabled?, loop_start_beats?, loop_length_beats?, play_start_beats?, play_stop_beats?, name?, shuffle?, accent?) -> Result` |
| `inspect_pad_bank` | `pad-bank` | read | `inspect_pad_bank(track_name?, track_index?, start_key?, limit?) -> PadBank` |
| `select_pad_bank` | `pad-bank` | write | `select_pad_bank(start_key, track_name?, track_index?) -> Result` |
| `scroll_pad_bank` | `pad-bank` | write | `scroll_pad_bank(delta, track_name?, track_index?) -> PadBank` |
| `clear_pad_mutes` | `pad-bank` | write | `clear_pad_mutes(track_name?, track_index?) -> Result` |
| `clear_pad_solos` | `pad-bank` | write | `clear_pad_solos(track_name?, track_index?) -> Result` |

### 2.1 `inspect_drum_kit`

Read the Drum Machine on a resolved track: populated pads (MIDI key, name, mute, solo, volume, pan) and the active remote-control page.

- Pad names are **kit-specific**. Always resolve names with this tool before calling `set_drum_params` by `pad_name` or interpreting a step-grid row name.
- Never assume General MIDI.
- Optional `track_name` / `track_index` select the track.
- Missing drum track/device -> `no_drum_track` / `no_drum_device`.

### 2.2 `set_drum_params`

Change pad mute/solo/volume/pan/name (by `pad_key` or `pad_name`), clear all pad mutes/solos, and/or set a Drum Machine remote control (by `param_index` or `param_name`, optional `page_index`).

- `volume` and `value` are normalized `0..1`; `pan` is `-1..1`; `pad_label` renames the pad; `clear_pad_mutes`/`clear_pad_solos` clear all pad mutes/solos.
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
- Imported clips restore from their original file; grid clips restore note-for-note; micro-timed patterns restore exact stored notes when present. Launcher container fields (`name`, loop/play bounds, `loopEnabled`) are restored after re-import.
- Missing/unknown snapshot -> `snapshot_not_found` or `bad_snapshot_id`.
- Snapshot storage is implementation-defined in `v0`; the reference uses `schemaVersion: 1`, `0.0625` beats/step, max 1024 steps, drum tracks only, `state/snapshots/` + `clip-sources.json`.

### 2.8 `list_snapshots`

List saved clip snapshots, newest first, optionally filtered by `track_name` and `slot`, with `limit` (default 10).

- Reference fields: `id`, `createdAt`, `trackIndex`, `trackName`, `slot`, `clipName`, `noteCount`, `existed`, optional `sourceFile`.
- Snapshot IDs are opaque to clients.

### 2.9 `print_slot_to_arrangement` (optional `arrangement-print`)

Print a Clip Launcher slot onto its track's Arrangement. `mode="auto"` (default) tries **offline notes-clip print** first and falls back to realtime for audio clips or unavailable 5.2 reflection; `mode="offline"` requires a notes clip and writes directly through the 5.2 document API with no transport playback and one Bitwig Undo transaction; `mode="realtime"` runs the original Arranger Record pass.

- Offline print repeats the Launcher clip's notes across `start_beats..end_beats`, creates an Arrangement notes clip with loop/play bounds, returns `mode:"offline"`, `source`, `range`, `output`, `overlaps`, `replacedOverlapping`, `undo`, `verified`, and `warnings`. Overlaps fail closed with `clip_overlap` unless `replace_overlapping=true`; audio clips return `not_notes_clip`. Undo/notes chance/repeat fields are not copied in v0.
- Realtime print: stop -> `setPosition(start_beats)` -> `arrangerRecord(true)` -> `launchClip(track, slot)` -> play -> wait until `end_beats` (default start + clip loop length) -> stop -> `arrangerRecord(false)` -> `returnToArrangement(track)` in a `finally` block. Preflight refuses other record-armed tracks and other playing/queued Launcher clips unless `stop_other_launcher_tracks=true`; effective stop margin is `max(stop_margin_beats, stop_lead_sec * tempo / 60)`.
- Real-time print is audible and can take as long as the printed region; use an async job for long prints. The slot is focused to read its loop length.
- This is not an Arrangement reader/editor contract; full arrangement editing is extension `bitwig-mcp-ext-arrangement/v0`.

### 2.10 `assign_drum_machine`

Insert Bitwig's Drum Machine device on an Instrument track. `position` is `end` (default), `start`, `before`, `after`, or `replace`; `before`/`after`/`replace` require `device_index` or `device_name` to identify the existing device. Inserted devices start from the `init` preset and have no populated pads until a kit is loaded; duplicate a populated kit track if pads are needed immediately. Returns the resolved track and inserted/replaced device info with `index`/`name`/`preset`/`hasDrumPads`.

### 2.11 `list_native_devices`

Read-only list of installed Bitwig native devices and their insertion UUIDs parsed from the Bitwig device index. Optional `query` substring filter and `limit` (default 500). Use returned names or UUIDs with pad-device tools.

### 2.12 `insert_pad_device` / `delete_pad_device`

Insert a native Bitwig device by name or UUID onto a Drum Machine pad, or delete a device from a pad's chain (`device_index` 0..3). Pad selectors resolve by `pad_key` or kit `pad_name`; with neither, the first free pad key is used. `clear_pad=true` deletes existing pad devices first. Bitwig's pad insertion point replaces the pad's current device. Both return before/after pad devices and verified readback.

### 2.13 `load_sample_to_pad`

Load an audio file onto a Drum Machine pad. On an empty pad this creates the pad and a Sampler device and names the pad after the sample; on an occupied pad it replaces the sampler sample only with `overwrite=true` (`pad_occupied` otherwise). The sample path MUST be inside configured read roots (project samples/recordings, managed samples, or discovered Bitwig asset roots). Returns `padKey`, before/after pad and sample names, created/replaced state, and verified readback.

### 2.14 `inspect_pad_params` / `set_pad_param`

Read a pad's devices and remote-control pages/parameters, or set one normalized (`0..1`) parameter by `param_name` or `param_index` with optional `page_index` (for example Overview, Perform, Amp EG, Vibrato; native instruments expose their own pages). `inspect_pad_params` reads every page by default and restores the original page; `set_pad_param` supports an `expected_current` guard and returns before/after, displayed value, and verified readback.

### 2.15 `read_clip_notes`

Read every note in a Clip Launcher slot across the full loop at fine resolution (default `0.0625` beats, up to 8192 steps). Returns notes with `key`, `startBeats`, `durationBeats`, normalized `velocity` plus `velocity127`, `chance`, `muted`, `channel`, and clip metadata. When a canonical micro-timing sidecar matches the live clip's grid fingerprint, exact stored timing is returned (`source="canonical"`); otherwise a grid read is returned (`source="grid"`) with a warning if timing was lost.

### 2.16 `adjust_drum_pattern`

Pattern-wide and per-pad transform of timing, velocity, and duration. Per-pad overrides accept a pad key or kit pad name. Order per note: quantize -> timing offset -> swing -> humanize -> velocity -> duration. `dry_run=true` returns the plan without writing. Writes go through `.bwmcp` import so micro-timing survives and Bitwig Undo applies; a snapshot is saved first and the clip is read back to verify (`verify=true`).

### 2.17 `edit_clip_notes`

Fine-grained note edits: match notes by `key` or `pad_name` plus `startBeats` within `toleranceBeats`, then set fields or delete; also add or delete notes directly. Supports structured or flat match/set forms. `dry_run=true` plans only. Writes go through `.bwmcp` import with snapshot and readback verification.

### 2.18 `clip_properties`

Read or update a Launcher clip's container fields: loop/play bounds, `name`, `shuffle` (boolean), and `accent` (`0..1`). With no update fields it is a read. Loop state is applied first and never temporarily toggled; a `playStop` ignored while `loopEnabled=true` is reported as `verified=false` plus a warning. Uses the public API (not reflection-gated) and returns verified readback.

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
| `pad_occupied` | Target pad already has a sample and `overwrite=false` |
| `not_notes_clip` | Offline arrangement print requested for an audio clip |
| `clip_overlap` | Offline print overlaps an Arrangement clip and `replace_overlapping=false` |
| `device_not_found` | Resolved pad/track device does not exist |
| `ambiguous_device` | Device selector matches multiple devices |

## 4. Safety invariants (profile additions)

1. **Kit-specific names only.** Never use General MIDI assumptions.
2. **Snapshot before destructive Drum Machine edits.** Before write/import/delete on a Drum Machine track, save a snapshot and return its ID when applicable.
3. **Check before write.** Occupied slot + `overwrite=false` MUST fail with `slot_occupied`.
4. **Validate before mutation.** Pattern/grid/hit validation completes before any partial state change.
5. **Do not hide undo boundaries.** Step-grid writes are not in Bitwig's Undo stack; imports/deletes are; `.bwmcp` pattern edits are undoable.
6. **Unknown is sticky.** After `unknown`, inspect state before retrying; no automatic retry.
7. **Pad device replacement is explicit.** Inserting a pad device replaces the pad's current device; `clear_pad` and verified readback make the replacement observable.
8. **Dry-run first.** Pattern and note edit tools accept `dry_run=true` and verify readback when writing.
9. **Micro-timing truth.** Canonical exact timing is used only when the sidecar fingerprint matches the live clip; otherwise fall back to grid timing with a warning.
10. **Offline print overlap safety.** Arrangement clips overlapping the target range fail closed unless `replace_overlapping=true`.

## 5. Conformance fixtures

Profile fixtures extend core fixture format with:

- `profile`: `bitwig-drum-mcp-profile/v0`;
- `capabilities`: profile capability tag(s);
- expected pattern/snapshot fields normalized legally (see [`../fixtures/README.md`](../fixtures/README.md));
- write cases with `preconditions`/`postconditions` and disposable-session or snapshot/undo cleanup.

Minimum fixture coverage for a profile claim: one happy-path and one negative/precondition case per advertised capability; at least one `slot_occupied` and one snapshot restore case for `snapshots`/`drum-grid` claims; at least one `pad_occupied`/overwrite case for `pad-devices`; at least one bank-window/clear-mute-or-solo case for `pad-bank`; at least one `clip_overlap` or `not_notes_clip` case for `arrangement-print` when offline print is advertised.
