# Prior art by specification extension

**Date:** 2026-12-22  
**Basis:** Documentation/source review in `awesome-bitwig-mcp/reviews/` plus upstream README/PROTOCOL/TOOLS docs for the closest candidates. This is documentation-level prior art, not live verification or a conformance claim.

This document categorizes the matching-workflow prior art into **one primary specification extension per upstream tool** so tools are not double-counted across extension support lists. Existing extension-level support is in [`../extensions.md`](../extensions.md); the broad project scoreboard remains [`support-matrix.md`](support-matrix.md).

## Deduplication rules

1. **One primary row per upstream tool/primitive.** A server tool appears once in the extension that owns its canonical equivalent.
2. **Cross-extension use is a reference, not a second row.** The “Also useful for” column points to the relevant matching/contract use.
3. **Split composite tools by scope.** For example sample search/index belongs to `media` (or browser/device sample tools to `devices`), while `load_sample` belongs to `devices`; live capture belongs to `measurement`, while a slot/arrangement render belongs to `matching`/`arrangement`.
4. **Workarounds and reflection are labelled, not counted as exact support.** UI-driven selection, real-time recording hacks, and `eval`/reflection remain `workaround`/`reflection`.
5. **Status legend:** `exact` (matches canonical semantics), `partial` (subset or different shape), `unverified` (documented/offline only), `workaround`, `reflection`, `browser-only`, `blocked`, `mismatch`.

## Matching coverage lookup

| Matching tool | Closest prior-art rows | Coverage summary |
|---|---|---|
| `list_audio_files` | MAT-01, MAT-02, MAT-03 | Local sample/library search primitives exist; no exact `audioRoot` enumeration contract. |
| `list_project_audio_references` | Reference `bitwig-core-mcp`; `LogicCuteGuy/bitwig-mcp` (`bitwig_read_project`/`bitwig_files` partial) | Saved `.bwproject` audio-reference scan with `proj:` handles; no other surveyed project documents a saved-project media scan. |
| `get_arrangement` | ARR-01, ARR-06, ARR-08, ARR-11, ARR-16, PRJ-02 | Clip geometry and notes exist; no live audio-source path/offset resolution. |
| `bounce_clip_to_wav` | ARR-05, ARR-13, ARR-19, MEAS-01, MEAS-02, MEAS-03, MEAS-04 | Arrangement/master renders and live capture exist; no isolated launcher-slot bounce. |
| `set_audio_clip_offset` | ARR-02, ARR-03, ARR-07, ARR-09, ARR-12, ESC-01 | Arrangement start move exists (`clips.move`); no documented source-offset/trim-head setter. |

## `bitwig-mcp-ext-matching/v0` — `media` prior art

| ID | Server | Upstream primitive(s) | Canonical equivalent | Status | Notes / limitations |
|---|---|---|---|---|---|
| MAT-01 | `LogicCuteGuy/bitwig-mcp` | `bitwig_files` | `list_audio_files` | partial | Searchable cached index over Bitwig install/user/pack folders and `BITWIG_LIBRARIES`; supports `query`, `ext`, `limit`, `refresh`. No `audioRoot` confinement, `subdir`/`recursive`, sort, or metadata probe. |
| MAT-02 | `bitwig-claude-connector` | `search_samples`, `sample_folders` | `list_audio_files` (discovery half) | partial | ~14k sample index; BPM/key/category parsed from filenames; can list/add/rescan folders. Index-based rather than deterministic root enumeration; AGPL. |
| MAT-03 | `bitwig-api-mcp` | `bitwig_find_audio_files`, `bitwig_inspect_audio_file` | `list_audio_files` | unverified | Closest tool vocabulary; no detected license; reviewed inventory marks native status `NOT_TESTED` and offline tests dominate. |

### Sample-discovery ownership boundary

- `list_audio_files` (`matching.media`) owns **filesystem-root audio enumeration** under the configured `audioRoot`.
- `samples_search`, `samples_load`, `browser_search`, `browser_load` (`devices`) own **Bitwig browser / sampler-scoped sample discovery and loading**.
- `bitwig-control-deck bitwig_find_samples` searches Bitwig's indexed Samples browser (browser-scoped, not filesystem); it remains a `devices` primitive, not a media-list prior art.
- `bitwig-claude-connector load_sample` remains a `devices` primitive; its `search_samples`/`sample_folders` are media discovery.

## `bitwig-mcp-ext-arrangement/v0` — arrangement read/write/render prior art

| ID | Server | Upstream primitive(s) | Canonical equivalent | Status | Notes / limitations; Also useful for |
|---|---|---|---|---|---|
| ARR-01 | `bitwig-agent` | `arranger.list` | `arranger_list` | partial | Native read of main-lane clips per track/all tracks: refs, start/length/end/bar, name, kind, muted, loop, play range, markers/tempo/time signature; no audio source path/offset. **Also useful for matching `get_arrangement` (geometry only).** |
| ARR-02 | `bitwig-agent` | `clips.move` | `clips_move` | exact/partial | Moves one arranger clip to `to.start`, same/other track; overlap refusal, native readback, selection-free. **Also useful for matching `set_audio_clip_offset` (`start_beats` only; no source offset).** |
| ARR-03 | `bitwig-agent` | `clips.set` | `clips_set` | partial | Arranger fields: name, length, muted, loop, loopEnabled, seed, groove. No start and no source offset. **Confirms gap for matching `set_audio_clip_offset`.** |
| ARR-04 | `bitwig-agent` | `clips.import`, `clips.insert` | `clips_import` / `clips_insert` | partial | `clips.import` into launcher slot or arranger (`to {track,start}` via import→copy→delete); `stretch` modes sync/neutral/raw; returns file name/seconds. No source-offset mutation. |
| ARR-05 | `bitwig-agent` | `export.audio`, `tracks.bounce` | `export_audio` (+ bounce primitive) | partial | Arrangement/track-range offline render with WAV/FLAC/MP3/OGG, sample rate/depth, pre/post-fader, long-job handle, staging and header verification. **Not launcher-clip bounce**; **also useful for matching `bounce_clip_to_wav` (arrangement only).** |
| ARR-06 | `bitwig-control-deck` | `bitwig_arranger_clips` | `arranger_list` | partial | Cursor-visible clips with track/start/end/audio-vs-notes; API 18 cannot read names/stretch; may return only selected clip with `complete=false`. **Also useful for matching `get_arrangement` (limited).** |
| ARR-07 | `bitwig-control-deck` | `bitwig_place_audio_file` | `clips_import` | blocked | Reports raw length only; API 18 cannot place and set Raw/no-stretch; intentionally inserts nothing. **Shows API 18 limitation for matching offset/render workflows.** |
| ARR-08 | `bitwig-api-mcp` | `bitwig_get_arranger_state` | `arranger_list` | unverified | Sampled state around selected cursor; `completeArrangerTimeline=false`, ≤256 cells, no full timeline/clip identity confirmation. **Also useful for matching `get_arrangement` only as a limited read.** |
| ARR-09 | `bitwig-api-mcp` | `bitwig_move_clip` | `clips_move` | mismatch | Reviewed inventory identifies launcher-slot targeting, not Arranger audio clips. **Not prior art for matching `set_audio_clip_offset`.** |
| ARR-10 | `bitwig-claude-connector` | `record_arrangement` | `record_arrangement` | partial | Real-time recording of launcher scenes into arranger; overwrites existing content; returns to arrangement helper exists. |
| ARR-11 | `bitwig-claude-connector` | `get_arranger_clip_notes`, `edit_arranger_clip`, `select_arranger_clip` | `arranger_list` (notes) / `clips_set` | partial | Notes/loop/name of the selected arranger clip only; selection is UI/click-dependent; no audio source path or offset. **Also useful for matching `get_arrangement` (notes only).** |
| ARR-12 | `LogicCuteGuy/bitwig-mcp` | `bitwig_place_audio`, `bitwig_place_clip`, `bitwig_import_midi` | `clips_import` | partial | Instant, undoable placement to arranger with start/length/beats; sample fills length. Placement/edit primitive, not source-offset adjustment. **Also useful for matching `set_audio_clip_offset` (placement only).** |
| ARR-13 | `LogicCuteGuy/bitwig-mcp` | `bitwig_render` | `export_audio` | partial | Offline background render of arrangement range to WAV; master or stems, pre-fader option, returns files with LUFS/true peak. Not launcher-slot bounce. **Also useful for matching `bounce_clip_to_wav` (arrangement workaround).** |
| ARR-14 | `bitwig-mcp-rs` | `record_arrangement`, `export_midi`, `copy_clip`, `transform_clip` | `record_arrangement` / `export_midi` / clip ops | partial | Records launcher scenes into arranger; clip ops target launcher clips; no arrangement readback or audio offset. |
| ARR-15 | `openwig` | bridge methods: audio events, launcher audio, offline render | arrangement | reflection/dispatcher | Very deep model access; Windows x64 + Bitwig 6.1.7 alpha; GPL-3.0; exact method catalog not a stable named MCP surface. DAWproject/save/open methods are categorized under project (PRJ-04). **Also useful for matching offset/render exploration only.** |
| ARR-16 | `March7-code/Bitwig-mcp` | `arrangement_get_note_clips`, `arrangement_read_note_range`, `arrangement_apply_launcher_scenes` | `arranger_list` (notes) | partial | Note clips/notes and piano-roll image reads; no audio source path/offset. |
| ARR-17 | `sebbekarlsson/bitwig-claude` | `create_arranger_clip` | `clips_insert` / `record_arrangement` | workaround | Launcher→arranger real-time record workaround; destructive, audible, slot(1/16) grids, notes only; arranger readback explicitly unavailable. |
| ARR-18 | `beat-twin` | `arranger_get_status`, `arranger_cues_*`, `transport_*` | markers/status | partial | Arranger status/cues/punch/transport; no clip geometry or audio source/offset. |
| ARR-19 | DrumsMCP | `print_slot_to_arrangement` | profile `arrangement-print` | profile workaround | Real-time launcher print to arrangement; useful as a pre-render step, not a WAV bounce or offset tool. **Useful workaround for matching `bounce_clip_to_wav` (print then render).** |

Not counted: `daw-mcp` explicitly out of scope for arrangement; `bitwig-api-mcp bitwig_capture_launcher_scene` is unverified/undocumented in the review and not given an arrangement contract here.

## `bitwig-mcp-ext-dsp/v0` — local/offline audio DSP prior art

| ID | Server | Upstream primitive(s) | Canonical equivalent | Status | Notes |
|---|---|---|---|---|---|
| DSP-01 | DrumsMCP | `dsp_status`, `extract_drum_pattern`, `push_drum_pattern_to_bitwig`, `analyze_vocal_offset`, `align_vocal_track`, `analyze_audio`, `compare_tracks` | DSP extension | exact | Reference implementation for local CPU DSP/pattern extraction. |
| DSP-02 | `LogicCuteGuy/bitwig-mcp` | `bitwig_analyze_audio` | `analyze_audio` | partial | File audio analysis (LUFS/true peak/spectrum/centroid, etc.); playback/capture tools are measurement and `bitwig_render` is arrangement. |
| DSP-03 | `bitwig-api-mcp` | `bitwig_analyze_audio_file` | `analyze_audio` | unverified | Offline file analysis; inventory status `NOT_TESTED`, no detected license. |

## `bitwig-mcp-ext-measurement/v0` — signal-side measurement/capture prior art

| ID | Server | Upstream primitive(s) | Canonical equivalent | Status | Notes; Also useful for |
|---|---|---|---|---|---|
| MEAS-01 | `MixBridge` | `mixbridge_capture_audio`, `mixbridge_analyze_file`, `mixbridge_compare`, `mixbridge_classify_audio`, `mixbridge_analyze_master`, `mixbridge_measure`, `daw_*` | measurement tools | exact/primary | Measurement-first; capture 0.5–30 s from one track/master; macOS/VST3 required, AGPL. **`mixbridge_capture_audio` is a short-capture workaround for matching `bounce_clip_to_wav` only.** |
| MEAS-02 | `bitwig-claude-connector` | `get_levels`, `master_meters`, `analyze_master`, `compare_reference`, `live_monitor`, `masking_live`, `check_tuning`, `record_master` | measurement tools | partial | Live/measurement surface; `record_master` captures master output to WAV (real-time, not isolated slot). AGPL/Windows-focused. **Master capture only for matching bounce.** |
| MEAS-03 | `LogicCuteGuy/bitwig-mcp` | `bitwig_capture` | `capture_audio` | partial | Records live speaker/loopback output for analysis; not deterministic isolated-slot render. |
| MEAS-04 | `bitwig-mcp-rs` | `get_meters`, `capture_audio` | measurement tools | partial | `capture_audio` records output and reports LUFS/true peak; not per-slot WAV bounce. |
| MEAS-05 | `bitwig-api-mcp` | `bitwig_get_track_meters` | `measure_levels` | unverified | Meter read only; no capture/render contract. |
| MEAS-06 | `maestro-bridge` | `tools/audio_probe.py` | verification script | partial | Captures/measures master signal-side; not an MCP tool. |

## `bitwig-mcp-ext-devices/v0` — browser/sampler/device prior art (matching-adjacent)

| ID | Server | Upstream primitive(s) | Canonical equivalent | Status | Notes |
|---|---|---|---|---|---|
| DEV-01 | `bitwig-agent` | `devices.catalog/list/get/insert/replace/delete/move/duplicate/select/set`, `chains.*`, `parameters.list/set`, `presets.search/save/audition`, `devices.sampler.*` | devices tools | exact/partial | Deep device/sampler/preset surface; sample loading belongs here, not media file enumeration. |
| DEV-02 | `bitwig-control-deck` | `bitwig_find_samples`, `bitwig_insert_sample`, `bitwig_insert_sample_file`, `bitwig_devices`, browser/device tools | devices tools | partial | `bitwig_find_samples` searches Bitwig's indexed Samples browser, not filesystem audio root. |
| DEV-03 | `bitwig-claude-connector` | `load_sample`, `preview_sample`, `bookmark`, device/preset tools | devices tools | partial | Sample loading/audition; its `search_samples`/`sample_folders` are categorized under matching media (MAT-02). |

Other devices prior art (`bitwig-mcp-rs`, `agent-bridge-for-bitwig`, `LogicCuteGuy/bitwig-mcp`, `openwig`, `bitwig-api-mcp`, `maestro-bridge`, `beat-twin`, `MixBridge`, `WigAI`, `March7-code`, `CurePortal`, `WeModulate`, `davibe`) remains in [`../extensions.md`](../extensions.md#bitwig-mcp-ext-devicesv0) and is not repeated here.

## `bitwig-mcp-ext-project/v0` — project-file prior art

| ID | Server | Upstream primitive(s) | Canonical equivalent | Status | Notes |
|---|---|---|---|---|---|
| PRJ-01 | `bitwig-agent` | `project.save`, `project.saveAs`, `project.open`, `project.analyze`, `project.analyzeTree` | project tools | exact/partial | Timeline exports `export.audio`/`export.midi` are categorized under arrangement (ARR-05). `status` exposes `projectFile`/`projectBinding` from version-gated private host reflection (`document.filePath`, `app.projectsRoot`), not prefs scanning. |
| PRJ-02 | `LogicCuteGuy/bitwig-mcp` | `bitwig_projects`, `bitwig_read_project`, `bitwig_collect` | project tools | partial | Reads `.dawproject`/`.bwproject` offline; `bitwig_render` is arrangement (ARR-13), `bitwig_files` is media (MAT-01). |
| PRJ-03 | `bitwig-mcp-rs` | `save_project` | `project_save` | partial | Project save only; capture/export not duplicated here. |
| PRJ-04 | `openwig` | DAWproject export/import, save/open/clear/delete | project tools | reflection | Deep Patchbay methods via dispatcher; Windows/GPL/alpha. |
| PRJ-05 | `beat-twin` | `project_save`, `project_save_as` | project tools | partial | Basic project persistence. |
| PRJ-06 | `MixBridge` | `daw_project` | `project_read` | partial | Context/project inspection; measurement-first. |
| PRJ-07 | `bitwig-api-mcp` | `bitwig_build_production`, `bitwig_export_note_window` | project tools (partial) | unverified | Partial/offline; `bitwig_export_note_window` is note-window export, not audio render. |

## Project/file path handling prior art

| ID | Server | Upstream primitive(s) | Canonical equivalent | Status | Notes / limitations |
|---|---|---|---|---|---|
| PATH-01 | `bitwig-agent` | `status` (`projectFile`, `projectBinding`), native `document.filePath` / `app.projectsRoot` | project path binding (`get_project`) | reflection | Live project path comes from private host-JAR reflection gated by exact JAR SHA-256/version name tables; untitled or unsupported hosts report `untitled`/`unknown`. Not portable to the public Controller API. |
| PATH-02 | `bitwig-agent` | explicit `path`/`file` arguments on `project.open`, `project.saveAs`, `clips.import`, `devices.sampler.load`, `audio.analyze`, `export.*`, `render.*` | file input/output path contract (`list_audio_files` / import / render) | exact/partial | Absolute normalized paths only; `~` is not expanded; extension validates readable regular files; `saveAs` confined to `app.projectsRoot()` unless `allowAnyPath: true`; no project/recordings/samples enumeration, no `fileId` handles. |
| PATH-03 | `bitwig-agent` | `arranger.list`, `clips.import` | `get_arrangement` audio source / offset | partial | `arranger.list` returns clip geometry/name/loop/play fields but no audio source path or source offset; `clips.import` is an import→copy→delete path flow; no `.bwproject` audio-reference scanner. |
| PATH-04 | `bitwig-agent` | `presets.search` | media/preset library roots | partial | Offline preset library scan uses OS-default user-library and installed-packages roots with `BITWIG_PRESET_ROOTS` override; scoped to `.bwpreset`, not project audio. |

## `bitwig-mcp-ext-escape/v0` — reflection/escape prior art

| ID | Server | Upstream primitive(s) | Canonical equivalent | Status | Notes |
|---|---|---|---|---|---|
| ESC-01 | `LogicCuteGuy/bitwig-mcp` | `bitwig_eval`, `bitwig_describe` | `bitwig_eval` / discovery | reflection | Internal model exposes arranger `TL.:events` time/duration set; potential **reflection fallback** for matching `set_audio_clip_offset`, but version-sensitive and not portable. |
| ESC-02 | `openwig` | `bitwig_call`, `bitwig_methods` | escape dispatcher | reflection | 146-method Patchbay dispatcher; Windows-only alpha. |
| ESC-03 | `CurePortal/bitwig-bridge` | `bitwig_call`, `js`, `eval` | escape dispatcher | reflection | Prototype SysEx bridge; host API 17 historically. |
| ESC-04 | `bitwig-api-mcp` | `bitwig_api_list_handles`, `bitwig_api_inspect`, `bitwig_api_read`, `bitwig_api_query`, `bitwig_api_set_value`, `bitwig_api_invoke` | escape/discovery | reflection | Offline-heavy; no license; not a portable contract. |
| ESC-05 | `bitwig-agent` | `call` | generic call | partial | Generic escape mapped to known methods; verification rules still apply. |

## `bitwig-mcp-ext-async/v0` — long-job prior art

| ID | Server | Upstream primitive(s) | Canonical equivalent | Status | Notes |
|---|---|---|---|---|---|
| ASYNC-01 | DrumsMCP | `start_job`, `get_job_status` | async tools | exact | In-memory daemon jobs; heavy DSP and arrangement print. |
| ASYNC-02 | `bitwig-agent` | `jobs.get`, `batch` | `get_job_status`/batch | partial | Native long-job handles for `export.audio`, `tracks.bounce`, `project.saveAs`, `save {collect}`; wait/poll semantics. |
| ASYNC-03 | `bitwig-api-mcp` | `bitwig_batch`, `bitwig_batch_status`, `bitwig_transaction` | batch/async | unverified | Offline/synthetic ledger; not native-verified. |
| ASYNC-04 | `beat-twin` | orchestration/gateway plans | async/orchestration | partial | Gateway plans/quotas, not a single generic job tool. |

## Deduplication resolutions applied to `extensions.md`

- **`export_audio` / `export_midi`:** owned by `bitwig-mcp-ext-arrangement/v0`; removed from the project extension’s canonical tool list. `bitwig-mcp-ext-matching/v0` `bounce_clip_to_wav` is a distinct launcher-slot render, not an alias of `export_audio`.
- **`align_vocal_track`:** owned by `bitwig-mcp-ext-dsp/v0`; `bitwig-mcp-ext-audio-warp/v0` is a cross-cutting output/delegation contract for its `.bwmcp` result plus core `import_clip`, with no duplicate canonical tool.
- **DSP vs measurement:** local/offline file DSP, extraction, and comparison live in `dsp`; live meters, capture, master/reference measurement live in `measurement`. DrumsMCP DSP tools were removed from measurement support; `LogicCuteGuy` `bitwig_analyze_audio` → dsp, `bitwig_capture` → measurement, `bitwig_render` → arrangement/matching; `MixBridge` entire measurement surface stays under measurement.
- **Media vs devices samples:** `list_audio_files`/`bitwig_files`/`search_samples`/`sample_folders` are media; Bitwig browser/sampler `samples_search`/`samples_load`/`find_samples`/`load_sample` are devices.
- **Arrangement read/write/render vs matching:** `arranger_list`/`clips_move`/`export_audio` are owned by `arrangement`; matching’s `get_arrangement`/`set_audio_clip_offset`/`bounce_clip_to_wav` reference them as scoped or partial primitives without double-listing.
- **`bitwig_eval`:** owned by `escape`; its arranger event setters are recorded once as a reflection fallback for matching `set_audio_clip_offset`.
