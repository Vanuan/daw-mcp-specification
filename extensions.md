# Bitwig MCP extension catalog

**Profile:** extension layer of `bitwig-mcp-core/v0`  
**Status:** Draft  
**Date:** 2026-12-24

Extensions are first-class workflow capabilities outside the small generic core. They are independent of the core and of the optional profiles (such as [`profiles/drum-machine.md`](profiles/drum-machine.md)). Each extension profile is optional and independently advertised. Canonical tool names below are **normalization targets** for this catalog; existing servers may keep their own names and provide a documented semantic mapping.

An extension profile is identified as `bitwig-mcp-ext-<area>/v0`. A server may implement any subset of its tools; it must not advertise the extension unless the tools it exposes pass the matching fixtures.

Some extensions also define **extension-scoped capability tags** (for example `bitwig-mcp-ext-matching/v0` uses `media`, `arrangement`, and `render`). These tags are validated within their extension and MUST NOT be counted as core capability tags or advertised in place of core capabilities.

Deduplicated prior-art mapping by extension: [`bench/prior-art.md`](bench/prior-art.md).

## Extension index

| Extension profile | Canonical tools | Primary reference / survey source |
|---|---|---|
| `bitwig-mcp-ext-dsp/v0` | `dsp_status`, `extract_drum_pattern`, `push_drum_pattern_to_bitwig`, `analyze_vocal_offset`, `align_vocal_track`, `analyze_audio`, `compare_tracks`, `match_audio`, `search_samples`, `analyze_beat_wave`, `synthesize_beat_wave` | DrumsMCP (drum/pattern/audio) and `voice-mcp` (vocal offset/alignment) |
| `bitwig-mcp-ext-async/v0` | `start_job`, `get_job_status` | DrumsMCP; semantic equivalents in `bitwig-agent`, `bitwig-api-mcp` |
| `bitwig-mcp-ext-audio-warp/v0` | No unique tools; contract for DSP `align_vocal_track` `.bwmcp` audio-warp output + core `import_clip` (which carries the file) | DrumsMCP; related audio tools in `LogicCuteGuy/bitwig-mcp`, `openwig`, `bitwig-agent` |
| `bitwig-mcp-ext-matching/v0` | `list_audio_files`, `list_project_audio_references`, `get_arrangement`, `bounce_clip_to_wav`, `set_audio_clip_offset` (capability tags `media`, `arrangement`, `render`) | Spec seed for the drum-WAV matching workflow; adjacent support in `bitwig-agent`, `bitwig-mcp-rs`, `bitwig-claude-connector`, `LogicCuteGuy/bitwig-mcp`, `openwig`, `MixBridge`; `list_project_audio_references` in `bitwig-core-mcp` |
| `bitwig-mcp-ext-arrangement/v0` | `arranger_list`, `arranger_selection_get`, `arranger_selection_set`, `arranger_time`, `markers_*`, `clips_*` (insert/import/move/copy/set/get/delete/split/consolidate/quantize/transpose/launch/record/transform/slice/stretch/fades), `clips_analyze_lengths`, `clips_trim_to_audio`, `record_arrangement`, `export_audio`, `export_midi` | `bitwig-agent`; 5.2 reflection clip/length tools in DrumsMCP/`bitwig-core-mcp` |
| `bitwig-mcp-ext-grid/v0` | `grid_describe`, `grid_export`, `grid_apply`, `grid_render`, `grid_probe` | `bitwig-agent` |
| `bitwig-mcp-ext-modulators/v0` | `modulators_list`, `modulators_describe`, `modulators_get`, `modulators_insert`, `modulators_delete`, `modulators_map`, `modulators_unmap`, `modulators_steps_set` | `bitwig-agent`; partial 5.2 reflection in DrumsMCP/`bitwig-core-mcp` |
| `bitwig-mcp-ext-devices/v0` | `devices_list`, `devices_get`, `devices_insert`, `devices_delete`, `devices_move`, `devices_duplicate`, `devices_set_param`, `devices_set_params`, `devices_state_get`, `devices_state_set`, `presets_search`, `presets_load`, `samples_search`, `samples_load`, `browser_search`, `browser_load` | Cross-project (many) |
| `bitwig-mcp-ext-mixing/v0` | `mixer_get_track`, `mixer_set_track`, `mixer_get_master`, `mixer_set_master`, `mixer_get_send`, `mixer_set_send`, `mixer_get_return`, `mixer_set_return`, `automation_get`, `automation_set` | Cross-project (many) |
| `bitwig-mcp-ext-measurement/v0` | `measure_levels`, `measure_master`, `measure_file`, `compare_reference`, `classify_audio`, `capture_audio`, `capture_audio_range`, `analyze_master` | `MixBridge`; `bitwig-claude-connector`, `LogicCuteGuy/bitwig-mcp`; range capture in DrumsMCP/`bitwig-core-mcp` |
| `bitwig-mcp-ext-midi/v0` | `send_midi`, `send_sysex`, `program_change`, `hardware_program_change`, `hardware_set`, `note_on`, `note_off`, `note_play`, `midi_send_raw`, `note_input_set_mpe`, `note_input_set_key_translation`, `note_input_set_velocity_translation`, `note_input_assign_expression` | `bitwig-mcp-rs`, `beat-twin`, `bitwig-api-mcp` |
| `bitwig-mcp-ext-project/v0` | `get_project`, `project_save`, `project_save_as`, `project_open`, `project_read`, `project_collect`, `dawproject_export`, `dawproject_import` | Cross-project (timeline `export_audio`/`export_midi` are owned by arrangement) |
| `bitwig-mcp-ext-discovery/v0` | `search_tools`, `call_tool`, `help`, `capabilities` | `beat-twin`; profiles/help in `bitwig-agent`; dispatcher in `openwig` |
| `bitwig-mcp-ext-escape/v0` | `bitwig_eval`, `bitwig_call`, `bitwig_methods`, `js`, `eval`, `api_list_handles`, `api_inspect`, `api_read`, `api_query`, `api_set_value`, `api_invoke` | `LogicCuteGuy/bitwig-mcp`, `openwig`, `bitwig-api-mcp`, `CurePortal/bitwig-bridge` |
| `bitwig-mcp-ext-ui/v0` | `read_window_text`, `ui_layout`, `look_at_bitwig`, `edit_action`, `last_clicked` | `bitwig-claude-connector` |
| `bitwig-mcp-ext-verification/v0` (cross-cutting contract) | Result fields/guards: `verification` (`acknowledged`/`verified`/`unknown`), `expected_value`, `expected_chain`, preconditions, snapshot/rollback journal | `agent-bridge-for-bitwig`, `bitwig-control-deck`, `bitwig-agent`, `beat-twin`, `MixBridge`, `bitwig-api-mcp`, DrumsMCP |

## Canonical ownership and deduplication

To avoid double-counting tools in support lists, each tool/area has one canonical owner:

| Tool / area | Canonical owner | Boundary |
|---|---|---|
| `export_audio`, `export_midi` | `bitwig-mcp-ext-arrangement/v0` | Timeline audio/MIDI export; project owns project files/DAWproject, matching owns `bounce_clip_to_wav` (isolated slot render). |
| `align_vocal_track` | `bitwig-mcp-ext-dsp/v0` | Audio-warp is a cross-cutting contract for its `.bwmcp` output + core `import_clip`; no second canonical tool. |
| `analyze_audio`, `compare_tracks`, `extract_drum_pattern`, `analyze_vocal_offset` | `bitwig-mcp-ext-dsp/v0` | Local/offline file DSP, extraction, transcription, alignment. |
| `measure_*`, `capture_audio`, `capture_audio_range`, `analyze_master`, `compare_reference`, `classify_audio` | `bitwig-mcp-ext-measurement/v0` | Live/signal-side measurement, metering, capture (including bounded Arrangement-range monitor capture), master/reference comparison. |
| `list_audio_files`, `list_project_audio_references`, `get_arrangement`, `bounce_clip_to_wav`, `set_audio_clip_offset` | `bitwig-mcp-ext-matching/v0` | Scoped media enumeration (including saved `.bwproject` audio references), arrangement readback/audio offset, and launcher-slot bounce (`media`/`arrangement`/`render` tags). `list_project_audio_references` is owned by matching `media`, not project. |
| `arranger_list`, `clips_*`, `record_arrangement` | `bitwig-mcp-ext-arrangement/v0` | Broad timeline read/edit/recording; matching references these as partial primitives. |
| `samples_search`, `samples_load`, `browser_search`, `browser_load` | `bitwig-mcp-ext-devices/v0` | Bitwig browser/sampler scoped; filesystem audio-root enumeration is matching `list_audio_files`. |
| `project_save`, `project_open`, `project_read`, `project_collect`, `dawproject_*` | `bitwig-mcp-ext-project/v0` | Project files and DAWproject interchange; export/render is not owned here. |
| `get_project` | `bitwig-mcp-ext-project/v0` | Read-only live project binding and resolved path roots (`.bwproject`, recordings/samples, managed samples, discovered Bitwig roots). `list_project_audio_references` (matching `media`) scans saved `.bwproject` audio references. |

## Extension details

### `bitwig-mcp-ext-dsp/v0`

Local audio DSP and pattern extraction, independent of Bitwig's internal DSP.

- `dsp_status` — server paths, work/state dirs, disk space, versions, bridge reachability.
- `extract_drum_pattern` — detect beats/hits in a WAV and classify kick/snare/hh_closed/hh_open/tom/cymbal/perc; optional full-mix Demucs stem isolation; `anchor="first_downbeat"` and slice bounds supported.
- `push_drum_pattern_to_bitwig` — write a previously extracted pattern into a Drum Machine clip using live kit pad names; optional `pad_map` `snare_ghost` routing and `time_offset_sec` alignment.
- `analyze_vocal_offset` — global offset and phrase drift between guide and dub vocals.
- `align_vocal_track` — align a dub vocal to a guide; `.bwmcp` mode generates an audio-warp clip, `wav` mode renders WSOLA.
- `analyze_audio` — peak/RMS, bands, key, tempo, optional stems/transcription, instrument hints; optional start/end slice.
- `compare_tracks` — tempo/key match, groove offset, band level differences, masking hotspots; per-file confidence and percussive key suppression.
- `match_audio` — aligned exact-match scorer: onset-envelope alignment, absolute level delta, per-band deltas, log-mel spectral distance, RMS-envelope correlation, onset precision/recall/F1, harmonic/percussive fractions, and scalar `loss`.
- `search_samples` — fingerprint similarity search over installed factory samples, project/sample roots, or all scopes; ranked matches with mel/MFCC/envelope/duration/decay breakdown; disk-cached fingerprints.
- `analyze_beat_wave` — universal drum one-shot analyzer for audio or Bitwig-style waveform screenshots: onset/peak/decay/crest, amplitude envelope bins, band energy, click metric, stereo attack/tail, Hilbert pitch sweep, and a synthesis recipe.
- `synthesize_beat_wave` — parametric pitch-sweep drum synthesizer (exponential or arbitrary pitch points, envelope bins/points, click burst, normalization), writes a 48 kHz WAV, re-analyzes, and optionally loads the result to a Drum Machine pad.

Support in surveyed servers (live measurement/capture tools are owned by the measurement extension; file-render tools by arrangement/matching):

| Server | Documented support / equivalents |
|---|---|
| DrumsMCP | `dsp_status`, `extract_drum_pattern`, `push_drum_pattern_to_bitwig`, `analyze_audio`, `compare_tracks`, `match_audio`, `search_samples`, `analyze_beat_wave`, `synthesize_beat_wave` |
| `voice-mcp` | `dsp_status`, `analyze_vocal_offset`, `align_vocal_track` (async `start_job`/`get_job_status` are in the async extension) |
| `LogicCuteGuy/bitwig-mcp` | `bitwig_analyze_audio` |
| `bitwig-api-mcp` | `bitwig_analyze_audio_file` (unverified) |

### `bitwig-mcp-ext-async/v0`

Long-running operations return a job immediately and are polled.

- `start_job(operation, parameters)` — start a whitelisted heavy operation; returns job metadata including `job_id`.
- `get_job_status(job_id, wait_seconds?)` — poll/wait for completion; completed result matches the synchronous tool payload.

Support in surveyed servers:

| Server | Documented support / equivalents |
|---|---|
| DrumsMCP | Exact `start_job` / `get_job_status`; whitelisted operations include `extract_drum_pattern`, `push_drum_pattern_to_bitwig`, `analyze_audio`, `compare_tracks`, `match_audio`, `search_samples`, and `print_slot_to_arrangement` |
| `bitwig-agent` | `jobs.get`, `batch` |
| `bitwig-api-mcp` | `bitwig_batch`, `bitwig_batch_status`, `bitwig_transaction` |
| `beat-twin` | Long-running orchestration/gateway plans (no single generic job tool documented) |

### `bitwig-mcp-ext-audio-warp/v0`

Audio-warp/Delegation semantics beyond the core `import_clip` file contract. Canonical tool ownership: `align_vocal_track` belongs to `bitwig-mcp-ext-dsp/v0`; this extension defines only the `.bwmcp` output/delegation contract plus core `import_clip`.

- DrumsMCP's `align_vocal_track(mode="bwmcp")` writes an audio-warp `.bwmcp` referencing the untouched dub WAV; `import_clip` imports it; Bitwig renders Elastique with formant preservation. This is the seed for Phase 6 co-processor delegation.
- Related support: `bitwig-agent` (`clips.stretch`, `clips.pitch`), `openwig` (audio events), `bitwig-claude-connector` (`pitch_shift`, `fix_tuning`).

### `bitwig-mcp-ext-matching/v0`

Asset discovery, Arrangement readback/audio offset correction, and safe Clip Launcher slot rendering for the drum-WAV matching workflow. Extension capability tags are extension-scoped and do **not** change the core 8-capability count:

- `media` — `list_audio_files`, `list_project_audio_references`
- `arrangement` — `get_arrangement`, `set_audio_clip_offset`
- `render` — `bounce_clip_to_wav`

Full normative contracts, error codes, safety invariants, workflow composition, and fixture requirements: [`extensions/matching.md`](extensions/matching.md).

Relationship: `bitwig-mcp-ext-arrangement/v0` remains the broad Arrangement editing extension; matching defines only the readback + audio offset correction surface needed to locate and align a pre-recorded drum WAV. `bitwig-mcp-ext-dsp/v0` owns analysis/comparison tools that compose with these tools.

Support: the reference implementation provides the media side in `DrumsMCP` and `voice-mcp` (`list_audio_files` with scoped roots `project`/`recordings`/`samples`/`assets`, short `fileId` handles `rec:`/`smp:`/`proj:`/`asset:`, and header-only metadata), plus the canonical `media` tool `list_project_audio_references` in `bitwig-core-mcp` to scan the saved `.bwproject` for audio references (`bitwig-core-mcp` exposes the `list_audio_files` helper but not as an MCP tool). `get_project` (project extension) supplies the path binding these tools depend on. The draft [`extensions/matching.md`](extensions/matching.md) contract still describes an `audioRoot`-relative shape; aligning that vocabulary with the scoped-root/`fileId` implementation is a pending spec decision. `get_arrangement`, `bounce_clip_to_wav`, and `set_audio_clip_offset` are not yet implemented by the reference servers; adjacent capabilities exist in `bitwig-agent` (arrangement/clips/export), `bitwig-mcp-rs` (arrangement record/export), `bitwig-claude-connector` (arrangement capture), `LogicCuteGuy/bitwig-mcp` (render/place audio), `openwig` (audio events/offline render), and `MixBridge` (measurement/compare). Deduplicated prior art for each matching tool is mapped in [`bench/prior-art.md`](bench/prior-art.md).

### `bitwig-mcp-ext-arrangement/v0`

Arrangement timeline operations. This is an extension, not part of the core; Clip Launcher-only servers are conformant core implementations.

Canonical fields (normalized from `bitwig-agent`'s method vocabulary):

- `arranger_list`, `arranger_selection_get`, `arranger_selection_set`, `arranger_time`
- `markers_list`, `markers_insert`, `markers_set`, `markers_delete`
- `clips_insert`, `clips_import`, `clips_move`, `clips_copy`, `clips_set`, `clips_delete`
- `clips_split`, `clips_consolidate`, `clips_quantize`, `clips_transpose`, `clips_launch`, `clips_record`, `clips_transform`, `clips_slice`, `clips_stretch`, `clips_fades_set`
- `clips_get`, `clips_analyze_lengths`, `clips_trim_to_audio`
- `record_arrangement`, `export_audio`, `export_midi`

Support in surveyed servers:

| Server | Documented support / equivalents |
|---|---|
| `bitwig-agent` | Full `arranger.*`, `clips.*`, `markers.*`, `automation.*`, `export.audio`, `export.midi` |
| `bitwig-mcp-rs` | `record_arrangement`, `export_midi`, `create_clip`, `copy_clip`, `transform_clip`, `write_notes`, `build_song`, `set_song_plan` |
| `bitwig-claude-connector` | `record_arrangement`, `perform_plan`, `perform_ramp`, `perform_status`, `perform_abort`, `return_to_arrangement`, `get_arranger_clip_notes`, `edit_arranger_clip`, `edit_action` |
| `openwig` | notes/audio events, launcher audio, automation, offline render (via bridge methods; DAWproject/save/open are project tools) |
| `LogicCuteGuy/bitwig-mcp` | `bitwig_place_clip`, `bitwig_place_audio`, `bitwig_import_midi`, `bitwig_render` |
| `bitwig-api-mcp` | `bitwig_get_arranger_state`, `bitwig_cue_markers`, `bitwig_create_cue_marker`, `bitwig_delete_cue_marker`, `bitwig_import_midi_notes`, `bitwig_import_launcher_file`, `bitwig_copy_clip`, `bitwig_move_clip` (launcher-only), `bitwig_create_note_clip`, `bitwig_control_clip` (documented limitations) |
| `beat-twin` | `arranger_get_status`, `arranger_set_panel_visibility`, `arranger_cues_*`, `arranger_jump_to_cue_marker`, `transport_*`, selected `application_*` |
| `March7-code/Bitwig-mcp` | `arrangement_get_note_clips`, `arrangement_read_note_range`, `arrangement_apply_launcher_scenes`, `scene_analyze_harmony` |
| `sebbekarlsson/bitwig-claude` | `create_arranger_clip` (real-time launcher→arrangement workaround, notes only) |
| DrumsMCP | Core `print_slot_to_arrangement` (offline notes-clip write via 5.2 reflection when available, real-time fallback); `bitwig-core-mcp` 5.2 reflection tools `list_arranger_clips`, `inspect_clip_container`/`edit_clip_container`, `inspect_audio_events`/`edit_audio_event_mix_and_fades`/`set_audio_stretch_and_tempo`, `analyze_clip_lengths`, and dry-run-first `trim_arranger_clip_to_audio` |
| `daw-mcp` | Explicitly out of scope |

Reference implementation mapping for the last row:

| Reference tool | Canonical tool | Match | Notes |
|---|---|---|---|
| `list_arranger_clips` | `arranger_list` | partial | Enriched with `trackEndBeat`, `sourceFilePath`, `displayName`, `includeEvents`, and a write `guard`. |
| `inspect_clip_container`, `inspect_audio_events` | `clips_get` | partial | Unified Launcher/unselected-Arrangement/selected clip-container and audio-event readback with guards. |
| `edit_clip_container` | `clips_set` | partial | Play/loop/name edits route via public API; timeline move/resize and overlap guards via 5.2 reflection. |
| `edit_audio_event_mix_and_fades` | `clips_fades_set`, `clips_set` | partial | Gain/pan/pitch/reverse/fade/timing/RAW trim and expression curves; atomic validation before mutation. |
| `set_audio_stretch_and_tempo` | `clips_stretch` | partial | Atomic stretch mode + tempo plus warp/formant/transient flags; single Undo step. |
| `analyze_clip_lengths` | `clips_analyze_lengths` | exact | Read-only reconciliation of container/model/decoded/audible lengths, warp projection, safe-to-trim reasons, recommended trim, and `expected_*` guard. |
| `trim_arranger_clip_to_audio` | `clips_trim_to_audio` | exact | Dry-run-first overhang trim (`audible`/`decoded_eof`, optional `snap_beats`), never extends; fails closed when unsafe. |

`clips_get`, `clips_analyze_lengths`, and `clips_trim_to_audio` are canonical additions. Reference tools with a `partial` match are documented equivalences; conformance percentages credit them as implemented but only fixtures can promote them to `pass`.

### `bitwig-mcp-ext-grid/v0`

The Grid patch authoring and inspection.

- `grid_describe`, `grid_export`, `grid_apply`, `grid_render`, `grid_probe` (from `bitwig-agent`).
- Support: `bitwig-agent` (exact); `openwig` (Grid add/move/connect/rename/delete via bridge methods); `LogicCuteGuy/bitwig-mcp` (`bitwig_grid`); `bitwig-claude-connector` (`grid_templates`, `grid_inspect`, `grid_add_module`, `grid_add_modulator`).
- DrumsMCP: experimental 5.2-only Poly Grid reflection endpoint `/v1/5.2/pad/grid` (`inspect`, `add_module`, `connect`, `disconnect`, `set_param`, `set_setting`, `set_curve`) built for the native-kick prototype; **not** a full `grid_describe`/`grid_apply` implementation. Method flow modelled on `bitwig-agent` Grid insertion/connection bindings; see `docs/spikes/grid-module-reflection-5.2.md`.

### `bitwig-mcp-ext-modulators/v0`

Modulator inspection and mapping.

- `modulators_list`, `modulators_describe`, `modulators_get`, `modulators_insert`, `modulators_delete`, `modulators_map`, `modulators_unmap`, `modulators_steps_set`.
- Support: `bitwig-agent` (exact); `openwig` (via bridge methods); `maestro-bridge` (`list_mod_sources`, `toggle_mod_mapping` — partial); `bitwig-api-mcp` (`bitwig_sample_parameter_modulation` — partial).
- DrumsMCP / `bitwig-core-mcp` (**partial, Bitwig 5.2 reflection only**): bridge `GET/POST /v1/5.2/device/modulation`; MCP `inspect_device_modulation` → `modulators_get` (partial: modulation sources and mappings with target path, scaled `amount`, `rawAmount`, transfer, flags, plus the internal parameter table `index`/`key`/`label`/display `value`/`path`, optionally filtered) and `assign_device_modulation` → `modulators_map` (partial: upsert a mapping by source + target path; `amount` is the raw mapping amount in target units, not normalized `0..1`; `amount=0` zeroes the mapping while keeping it). Duplicate sources fail closed (`ambiguous_source`); ambiguous parameter keys fail closed (`ambiguous_parameter`). **Not implemented:** `modulators_insert`, `modulators_delete`, `modulators_unmap`, `modulators_steps_set`; there is no unmap/delete or source-insertion endpoint, only zeroing. The internal parameter table can reorder after mapping changes, so re-inspect before reusing `parameter_index`.
- Explicitly not supported by `bitwig-claude-connector` (documented Controller API limit).

### `bitwig-mcp-ext-devices/v0`

Device chains, parameters, browser, presets, samples, and plugin state.

Canonical tools: `devices_list`, `devices_get`, `devices_insert`, `devices_delete`, `devices_move`, `devices_duplicate`, `devices_set_param`, `devices_set_params`, `devices_state_get`, `devices_state_set`, `presets_search`, `presets_load`, `samples_search`, `samples_load`, `browser_search`, `browser_load`.

`devices_state_get`/`devices_state_set` SHOULD cover device voicing settings when the backend exposes them: Inspector `voices` (1..64; 1 = mono), `voiceMode` (for example `ALTERNATING_VOICES`/`TRUE_MONO`), `retrigger`, `notePriority`, `noteSource`, and `triggerMode`. Reference `get_device_voicing`/`set_device_voicing` are partial equivalents of these two canonical tools.

Support in surveyed servers:

| Server | Documented support / equivalents |
|---|---|
| `bitwig-mcp-rs` | `list_devices`, `list_instruments`, `insert_device`, `insert_chain`, `create_return`, `build_drum_kit`, `set_device_param`, `set_device_params`, `master_chain` |
| `bitwig-agent` | `devices.catalog/list/get/insert/replace/delete/move/duplicate/select/set`, `chains.*`, `parameters.list/set`, `presets.search/save/audition`, `devices.sampler.*` |
| `agent-bridge-for-bitwig` | `bitwig_devices`, `bitwig_browser_search`, `bitwig_insert_device`, `bitwig_insert_sample`, `bitwig_set_device`, `bitwig_device_parameters`, `bitwig_set_device_parameters` |
| `bitwig-control-deck` | `bitwig_devices`, `bitwig_find_devices`, `bitwig_insert_device`, `bitwig_insert_stock_device`, `bitwig_insert_clap_device`, `bitwig_nest_device`, `bitwig_find_presets`, `bitwig_load_preset`, `bitwig_save_device_preset`, `bitwig_delete_device`, `bitwig_open_device_window`, `bitwig_find_samples`, `bitwig_insert_sample`, `bitwig_insert_sample_file`, `bitwig_device_parameters`, `bitwig_set_device_parameter`, `bitwig_remote_controls`, `bitwig_set_remote_control`, `bitwig_plugins` |
| `LogicCuteGuy/bitwig-mcp` | `bitwig_load_preset`, `bitwig_insert_plugin`, `bitwig_plugin_params`, `bitwig_plugin_state`, `bitwig_plugin_health`, `bitwig_delete_device` |
| `openwig` | plugin state/insertion (VST3/CLAP; VST2 not exercised), devices/Grid/Sampler/convolution/sidechains via `bitwig_call` |
| `bitwig-api-mcp` | `bitwig_list_devices`, `bitwig_get_device`, `bitwig_insert_device`, `bitwig_delete_device`, `bitwig_move_device`, `bitwig_duplicate_device`, `bitwig_list_device_parameters`, `bitwig_get_parameter`, `bitwig_set_parameter`, `bitwig_browser_*`, `bitwig_device_presets` |
| `maestro-bridge` | `list_devices`, `list_native_devices`, `add_device`, `get_device`, `list_params`, `get_param`, `set_param`, `inc_param`, `set_many_params`, `reset_param`, `list_direct_params`, `set_direct_param`, `select_layer`, `set_layer_volume`, `set_layer_pan` |
| `bitwig-claude-connector` | `list_devices`, `get_device`, `set_param`, `set_device_enabled`, `open_device_browser`, `insert_plugin`, `insert_plugin_by_id`, `device_tree`, `deep_params`, `deep_set`, `device_insert`, `device_delete`, `device_catalog`, `preset_inspect`, `preset_patch_and_load`, `search_presets`, `load_preset`, `load_sample` (its `search_samples`/`sample_folders` are media discovery) |
| `beat-twin` | `device_list`, `device_get_status`, `device_set_remote_control`, `device_browse_*`, `device_remote_pages_get`, `device_remote_page_select`, `browser_*` |
| `MixBridge` | `daw_devices`, `daw_parameters`, `daw_set_parameter`, `daw_fx`, `daw_vst3`, `daw_profile` |
| `WigAI` | `get_device_details`, `get_selected_device_parameters`, `set_selected_device_parameter`, `set_selected_device_parameters`, `list_devices_on_track` |
| `March7-code/Bitwig-mcp` | `get_device_details`, `device_set_remote_controls`, `instrument_search`, `instrument_load` |
| `CurePortal/bitwig-bridge` | `device.remotes`, `device.set_param`, `device.next_page`, `device.prev_page`, `drum.pads` |
| `WeModulate/bitwig-mcp-server` | `set_device_parameter`, `get_device_parameters` |
| `dadavibe/dada-vibe-connector` | Documented instrument/parameter/plugin workflow through `dada_vibe_connector` dispatcher (feature names not enumerated) |
| DrumsMCP | Core `list_devices`/`set_device_param`; `assign_drum_machine`, `list_native_devices`, `insert_pad_device`, `delete_pad_device`, `load_sample_to_pad`, `inspect_pad_params`, `set_pad_param` (pad-scoped devices; Drum profile `pad-devices`/`pad-params`) |
| `bitwig-core-mcp` | Core `list_devices` (`include_parameters=true` returns only the active remote-control page) and `set_device_param` (page discovery side effect: `page_index` is applied before parameter lookup, so a nonmatching `param_name` selects the page and returns `param_not_found` without writing; `param_name` matches exact case-insensitive first, then unique substring, ties fail with `ambiguous_param`). **Partial** 5.2 reflection `get_device_voicing`/`set_device_voicing` → `devices_state_get`/`devices_state_set` (Inspector `voices` 1..64, `voice_mode` `ALTERNATING_VOICES`/`TRUE_MONO`, `retrigger`, `note_priority`; UI chain `user_requested_voices` → `desired_voices` → `soft_voice_limit`/`TYl`, where `TYl` is 2× the UI Voices value on Polymer 5.2). Generic native track-device insertion exists only as bridge HTTP `POST /v1/track/device` (no MCP tool exposes it; should map to `devices_insert`). |

### `bitwig-mcp-ext-mixing/v0`

Track/master/return/send and automation mixing operations.

Canonical tools: `mixer_get_track`, `mixer_set_track`, `mixer_get_master`, `mixer_set_master`, `mixer_get_send`, `mixer_set_send`, `mixer_get_return`, `mixer_set_return`, `automation_get`, `automation_set`.

Support: `bitwig-mcp-rs` (`set_track`, `get_meters`, `master_chain`, `create_return`); `bitwig-agent` (`tracks.set`, `tracks.sends.set`, `meters.get`, `automation.*`); `agent-bridge-for-bitwig` (`bitwig_tracks`, `bitwig_set_track`, `bitwig_track_meters`); `bitwig-control-deck` (`bitwig_set_track_mix`, `bitwig_track_meters`, `bitwig_write_automation`); `bitwig-api-mcp` (`bitwig_get_mixer_state`, `bitwig_get_send_bank`, `bitwig_set_send_value`, `bitwig_configure_send`, `bitwig_set_track_property`, `bitwig_get_track_meters`, `bitwig_transport_automation`); `maestro-bridge` (`set_track_volume/pan/mute/solo/arm`, `set_send_*`, `get_track_mixer`, `get_master_mixer`, `list_sends`); `bitwig-claude-connector` (`mix`, `set_send`, `set_track`, `gain_stage`, `mastering_chain`, `compressor_*`, `sidechain_*`, `mix_audit`); `beat-twin` (`track_selected_set_*`, `track_bank_set_*`, `mixer_*`, `track_delete`, `track_duplicate`); `LogicCuteGuy/bitwig-mcp` (`bitwig_mix`, `bitwig_automation`); `openwig` (mixing/automation via bridge methods); `WeModulate` and `bedri` (basic track volume/pan/mute/solo); `CurePortal/bitwig-bridge` (`track.set`); DrumsMCP/`bitwig-core-mcp` (`set_track_state`: mute/solo/armed and normalized `volume` `0..1`; bridge `POST /v1/track/state` applies volume via `setImmediately`, readback verification reports `verified` for flags and volume within a documented tolerance, one Undo step per changed flag/value; `list_tracks` reports normalized volume).

### `bitwig-mcp-ext-measurement/v0`

Signal-side measurement and reference comparison.

Canonical tools: `measure_levels`, `measure_master`, `measure_file`, `compare_reference`, `classify_audio`, `capture_audio`, `capture_audio_range`, `analyze_master`.

`capture_audio_range` is a bounded capture: realtime monitor capture of a requested Arrangement/transport beat range with optional track solo, exact-duration trim, and peak/RMS reporting; it is **not** an offline Bitwig render/export. `capture_audio` remains live signal capture.

Support: `MixBridge` (exact/primary: `mixbridge_*` + `daw_*`); `bitwig-claude-connector` (`get_levels`, `master_meters`, `analyze_master`, `compare_reference`, `live_monitor`, `masking_live`, `check_tuning`, `record_master`); `LogicCuteGuy/bitwig-mcp` (`bitwig_capture`); `bitwig-mcp-rs` (`get_meters`, `capture_audio`); `bitwig-api-mcp` (`bitwig_get_track_meters`); `maestro-bridge` (`audio_probe.py` verification script, not an MCP tool); DrumsMCP/`bitwig-core-mcp` `render_audio_to_wav` → `capture_audio_range` (partial: realtime PipeWire/Pulse monitor capture of an Arrangement beat range with optional track solo, exact-duration trim, peak/RMS, and mute/solo/transport restore; **not** offline Bitwig render). Local file DSP (`analyze_audio`, `compare_tracks`, `match_audio`, `bitwig_analyze_audio`, `bitwig_analyze_audio_file`) is owned by the DSP extension, not double-listed here.

### `bitwig-mcp-ext-midi/v0`

Hardware/NoteInput MIDI and MPE expression configuration.

Canonical tools: `send_midi`, `send_sysex`, `program_change`, `hardware_program_change`, `hardware_set`, `note_on`, `note_off`, `note_play`, `midi_send_raw`, `note_input_set_mpe`, `note_input_set_key_translation`, `note_input_set_velocity_translation`, `note_input_assign_expression`.

Support: `bitwig-mcp-rs` (`send_midi`, `program_change`, `hardware_program_change`, `hardware_set`, `send_sysex`, `play_notes`); `beat-twin` (`midi_send_raw`, `note_on`, `note_off`, `note_play`, `note_input_set_mpe`, `note_input_assign_expression`, translation tools); `bitwig-api-mcp` (`bitwig_midi`, `bitwig_play_timed_note`, `bitwig_note_input_panic`, `bitwig_set_note_input_key_translation`, `bitwig_set_note_input_velocity_translation`, `bitwig_configure_note_input_mpe`, `bitwig_map_note_input_aftertouch`, `bitwig_set_absolute_midi_note`); `maestro-bridge` (`send_midi`, `send_sysex`, `play_note`, `play_note_on_track`, `set_note_input`); `LogicCuteGuy/bitwig-mcp` (`bitwig_note_receiver`); `dadavibe` (MPE workflow via dispatcher).

### `bitwig-mcp-ext-project/v0`

Project save/open/read and DAWproject interchange.

Canonical tools: `get_project`, `project_save`, `project_save_as`, `project_open`, `project_read`, `project_collect`, `dawproject_export`, `dawproject_import`.

- `get_project` — read-only live project binding: `name`, `modified`, `projectBinding` (`file`/`untitled`/`ambiguous`/`unknown`), resolved `.bwproject` `path`/`pathResolved`, `projectDir`, `recordingsDir`, `samplesDir`, `managedSamplesDir` (with existence flags and managed-samples source), discovered `bitwigRoots` (`configDirs`, `prefsFiles`, `projects`, `libraries`, `soundContent`) and `assetRoots`. Live `name` is read from the host on every call; project roots are discovered from Bitwig prefs (optional `BITWIG_PROJECTS_ROOTS`/`BITWIG_PROJECT_OVERRIDE` overrides). Ambiguous name matches return `projectBinding: "ambiguous"` with `candidates` (or an `ambiguous_project` error); missing/unresolved paths return `pathResolved: false` rather than guessing. `list_project_audio_references` (matching `media`) scans the saved `.bwproject` for audio references.

Support: `bitwig-mcp-rs` (`save_project`); `bitwig-agent` (`project.save`, `project.saveAs`, `project.open`, `project.analyze`, `project.analyzeTree`); `LogicCuteGuy/bitwig-mcp` (`bitwig_projects`, `bitwig_read_project`, `bitwig_collect`); `openwig` (DAWproject export/import, save/open/clear/delete); `beat-twin` (`project_save`, `project_save_as`); `MixBridge` (`daw_project`); `bitwig-api-mcp` (`bitwig_build_production`, `bitwig_export_note_window` — partial); DrumsMCP, `bitwig-core-mcp`, and `voice-mcp` (`get_project`). Timeline `export_audio`/`export_midi` are owned by `bitwig-mcp-ext-arrangement/v0`; `bitwig_render`/`bitwig_files` are owned by arrangement/matching. `bitwig-agent` additionally exposes the live project file via version-gated private host reflection (`document.filePath`/`app.projectsRoot` → `projectFile`/`projectBinding`); no surveyed project reads Arrangement audio-source paths through the public Controller API.

### `bitwig-mcp-ext-discovery/v0`

Tool discovery/profiles for large surfaces.

Canonical tools: `search_tools`, `call_tool`, `help`, `capabilities`.

Support: `beat-twin` (`search_tools`, `call_tool`, `mcp_search_tools`, `mcp_execute_advanced_tool` behind `BITWIG_MCP_TOOL_DISCOVERY=1`); `bitwig-agent` (`call`, `help`, configurable `all`/`compact`/`core`/`mix`/`grid` profiles); `openwig` (`bitwig_methods`, `bitwig_call` dispatcher); `bitwig-api-mcp` (`bitwig_search_tools` registry search; batch/transaction helpers are not discovery).

### `bitwig-mcp-ext-escape/v0`

Raw escape hatches and reflection. Treat these as privileged, version-sensitive, and not portable.

Canonical tools: `bitwig_eval`, `bitwig_call`, `bitwig_methods`, `js`, `eval`, `api_list_handles`, `api_inspect`, `api_read`, `api_query`, `api_set_value`, `api_invoke`.

Support: `LogicCuteGuy/bitwig-mcp` (`bitwig_eval`, `bitwig_describe`); `openwig` (`bitwig_methods`, `bitwig_call`); `CurePortal/bitwig-bridge` (`bitwig_call`, `js`, `eval`); `bitwig-api-mcp` (`bitwig_api_list_handles`, `bitwig_api_inspect`, `bitwig_api_read`, `bitwig_api_query`, `bitwig_api_set_value`, `bitwig_api_invoke`); `bitwig-agent` (generic `call`).

### `bitwig-mcp-ext-ui/v0`

UI/window-driven operations. Not headless/default-safe.

Canonical tools: `read_window_text`, `ui_layout`, `look_at_bitwig`, `edit_action`, `last_clicked`.
Support: `bitwig-claude-connector` only (documented as requiring Bitwig visible for UI-driven tools).

### `bitwig-mcp-ext-verification/v0` (cross-cutting)

A non-tool contract extension for write safety:

- Result fields: `verification` (`acknowledged`/`verified`/`unknown`), `backend`, `snapshot_id`.
- Guards: `expected_value`, `expected_chain`, `expectedCurrent`, `expected_name`, precondition/current-state checks.
- Journals/rollback: backup, changes list/rollback/verify/recover.
- Policy gates: read-only default, write-policy env flags, hidden write tools.

Support: `agent-bridge-for-bitwig`, `bitwig-control-deck` (read-back verification); `bitwig-agent` (outcome/verification enums); `beat-twin` (write policies, snapshot IDs); `MixBridge` (`expected_value`/`expected_chain`, changes journal); `LogicCuteGuy/bitwig-mcp` (readback/fail-closed behavior); `bitwig-api-mcp` (offline ledger/quarantine); DrumsMCP (snapshot-before-write + readback).

## Rules for extension authors

1. Keep extension tool names stable within a profile version; document mappings if using different names.
2. Do not put extension tools in the core namespace or require the core to implement them.
3. Extension tools must not weaken core safety invariants (no implicit overwrite, no silent fallback, explicit unknown state).
4. Advertise only extension tools that are actually implemented; return a structured `unsupported_capability`/`unsupported_action` error otherwise.
5. Record extension support in [`bench/support-matrix.md`](bench/support-matrix.md) when adding a server or tool.
