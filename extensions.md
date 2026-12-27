# Bitwig MCP extension catalog

**Profile:** extension layer of `daw-mcp-core/v0.2`  
**Status:** Draft  
**Date:** 2026-12-27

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
| `bitwig-mcp-ext-matching/v0` | `list_audio_files`, `list_project_audio_references`, `get_arrangement`, `bounce_clip_to_wav`, `set_audio_clip_offset` | Spec seed for the drum-WAV matching workflow; adjacent support in `bitwig-agent`, `bitwig-mcp-rs`, `bitwig-claude-connector`, `LogicCuteGuy/bitwig-mcp`, `openwig`, `MixBridge`; `list_project_audio_references` in `bitwig-core-mcp` |
| `bitwig-mcp-ext-bass/v0` | `bass_harmonic_forensics`, `bass_stereo_forensics`, `bass_pitchtrack`, `bass_transcribe`, `bass_transcribe_qa`, `bass_ab_measure`, `bass_ab_compare` (reuses shared `dsp_status` owned by `bitwig-mcp-ext-dsp/v0`) | `bass-mcp` (bass forensics, transcription QA, and render-backed A/B tuning); pairs with `bitwig-core-mcp` for Polymer/Poly Grid control |
| `bitwig-mcp-ext-arrangement/v0` | `arranger_list`, `arranger_selection_get`, `arranger_selection_set`, `arranger_time`, `markers_list`, `markers_insert`, `markers_set`, `markers_delete`, `clips_insert`, `clips_import`, `clips_move`, `clips_copy`, `clips_set`, `clips_delete`, `clips_split`, `clips_consolidate`, `clips_quantize`, `clips_transpose`, `clips_launch`, `clips_record`, `clips_transform`, `clips_slice`, `clips_stretch`, `clips_fades_set`, `clips_get`, `clips_analyze_lengths`, `clips_trim_to_audio`, `record_arrangement`, `export_audio`, `export_midi`, `markers_launch`, `markers_jump`, `clips_gain`, `arranger_apply_scenes` | `bitwig-agent`; 5.2 reflection clip/length tools in DrumsMCP/`bitwig-core-mcp`; clip audio-event/piano-roll reads in `March7-code/Bitwig-mcp` |
| `bitwig-mcp-ext-grid/v0` | `grid_describe`, `grid_export`, `grid_apply`, `grid_render`, `grid_probe` | `bitwig-agent` |
| `bitwig-mcp-ext-polymer-polygrid/v0` | `polymer_voicing_get`, `polymer_voicing_set`, `polymer_modulation_get`, `polymer_modulation_set`, `polygrid_inspect`, `polygrid_build_patch`, `polygrid_add_module`, `polygrid_move_module`, `polygrid_connect`, `polygrid_disconnect`, `polygrid_set_param`, `polygrid_set_curve`, `polygrid_set_setting` (capability tags `polymer`, `polygrid`) | DrumsMCP/`bitwig-mcp-backend` 5.2 reflection; experimental MCP wrappers in `bitwig-core-mcp` |
| `bitwig-mcp-ext-modulators/v0` | `modulators_list`, `modulators_describe`, `modulators_get`, `modulators_insert`, `modulators_delete`, `modulators_map`, `modulators_unmap`, `modulators_steps_set` | `bitwig-agent`; partial 5.2 reflection in DrumsMCP/`bitwig-core-mcp` |
| `bitwig-mcp-ext-devices/v0` | `devices_list`, `devices_get`, `devices_insert`, `devices_delete`, `devices_move`, `devices_duplicate`, `devices_set_param`, `devices_set_params`, `devices_state_get`, `devices_state_set`, `presets_search`, `presets_load`, `samples_search`, `samples_load`, `browser_search`, `browser_load`, `devices_replace`, `devices_select`, `devices_chain_list`, `devices_chain_enter`, `devices_chain_navigate`, `devices_layer_list`, `devices_layer_set`, `devices_layer_add`, `devices_layer_device_insert`, `devices_layer_param_get`, `devices_layer_param_set`, `devices_layer_automation_set`, `devices_remote_list`, `devices_remote_define`, `devices_remote_delete`, `devices_remote_pages_list`, `devices_remote_page_select`, `devices_sidechain_get`, `devices_sidechain_set`, `devices_sampler_get`, `devices_sampler_set`, `devices_sampler_slices_edit`, `devices_sampler_zones_set`, `devices_param_bind`, `devices_param_increment`, `devices_param_reset`, `devices_plugin_health`, `browser_open`, `browser_state`, `browser_filter_set`, `browser_select`, `browser_navigate`, `browser_commit`, `browser_cancel`, `presets_save`, `presets_inspect`, `presets_audition`, `preset_index_refresh`, `samples_preview`, `samples_suggest` | Cross-project (many) |
| `bitwig-mcp-ext-mixing/v0` | `mixer_get_track`, `mixer_set_track`, `mixer_get_master`, `mixer_set_master`, `mixer_get_send`, `mixer_set_send`, `mixer_get_return`, `mixer_set_return`, `automation_get`, `automation_set`, `mixer_group_tracks`, `mixer_ungroup_tracks`, `mixer_move_track`, `mixer_track_properties_set`, `mixer_routing_get`, `mixer_routing_set`, `mixer_select_track`, `mixer_bank_scroll`, `mixer_track_tree`, `mixer_bounce_track`, `mixer_clear_solo`, `mixer_unmute_all`, `mixer_unarm_all`, `mixer_gain_stage`, `mixer_mastering_chain`, `mixer_recipe` | Cross-project (many) |
| `bitwig-mcp-ext-measurement/v0` | `measure_levels`, `measure_master`, `measure_file`, `compare_reference`, `classify_audio`, `capture_audio`, `capture_audio_range`, `analyze_master`, `check_tuning`, `fix_tuning`, `masking_report`, `masking_fix`, `mix_audit`, `ab_test`, `references_list`, `references_add`, `references_remove`, `references_compare`, `read_pcm` | `MixBridge`; `bitwig-claude-connector`, `LogicCuteGuy/bitwig-mcp`; range capture in DrumsMCP/`bitwig-core-mcp` |
| `bitwig-mcp-ext-midi/v0` | `send_midi`, `send_sysex`, `program_change`, `hardware_program_change`, `hardware_set`, `note_on`, `note_off`, `note_play`, `midi_send_raw`, `note_input_set_mpe`, `note_input_set_key_translation`, `note_input_set_velocity_translation`, `note_input_assign_expression`, `midi_panic`, `note_input_set_latch`, `note_input_map_aftertouch`, `note_input_set_source`, `note_input_get`, `midi_status`, `note_play_on_track`, `midi_playing_get` | `bitwig-mcp-rs`, `beat-twin`, `bitwig-api-mcp`, `maestro-bridge` |
| `bitwig-mcp-ext-project/v0` | `get_project`, `project_save`, `project_save_as`, `project_open`, `project_read`, `project_collect`, `dawproject_export`, `dawproject_import`, `project_list`, `project_analyze`, `project_report` | Cross-project (timeline `export_audio`/`export_midi` are owned by arrangement) |
| `bitwig-mcp-ext-discovery/v0` | `search_tools`, `call_tool`, `help`, `capabilities` | `beat-twin`; profiles/help in `bitwig-agent`; dispatcher in `openwig` |
| `bitwig-mcp-ext-escape/v0` | `bitwig_eval`, `bitwig_call`, `bitwig_methods`, `js`, `eval`, `api_list_handles`, `api_inspect`, `api_read`, `api_query`, `api_set_value`, `api_invoke` | `LogicCuteGuy/bitwig-mcp`, `openwig`, `bitwig-api-mcp`, `CurePortal/bitwig-bridge` |
| `bitwig-mcp-ext-ui/v0` | `read_window_text`, `ui_layout`, `look_at_bitwig`, `edit_action`, `last_clicked`, `editor_show_clip`, `editor_zoom`, `panel_set_visibility`, `get_panels`, `set_panels`, `get_view_context`, `set_view_context`, `device_window_open`, `device_view_set`, `cursor_select`, `cursor_navigate`, `cursor_state_get`, `clipboard_action`, `piano_roll_render` | `bitwig-claude-connector`, `bitwig-api-mcp`, `beat-twin`, `maestro-bridge`, `bitwig-control-deck`, `March7-code/Bitwig-mcp` (piano-roll images); DrumsMCP/`bitwig-core-mcp` (panel/view context tools) |
| `bitwig-mcp-ext-settings/v0` | `transport_settings_get`, `transport_settings_set`, `transport_navigate`, `project_settings_get`, `project_settings_set`, `groove_get`, `groove_set`, `workspace_get`, `workspace_set`, `app_settings_get`, `app_settings_set`, `app_settings_list` | `bitwig-api-mcp`, `maestro-bridge`, `beat-twin`, `March7-code/Bitwig-mcp`, `bitwig-agent`, `bitwig-claude-connector`, `LogicCuteGuy/bitwig-mcp` |
| `bitwig-mcp-ext-actions/v0` | `actions_list`, `actions_invoke`, `actions_invoke_on_tracks`, `history_list` | `bitwig-mcp-rs`, `bitwig-agent`, `agent-bridge-for-bitwig`, `bitwig-control-deck`, `bitwig-claude-connector`, `maestro-bridge`, `bitwig-api-mcp`, `beat-twin`, `LogicCuteGuy/bitwig-mcp` |
| `bitwig-mcp-ext-composition/v0` | `notes_transform`, `notes_generate`, `chord_detect`, `chord_library`, `chord_suggest`, `note_expressions_get`, `note_expressions_set`, `song_plan_get`, `song_plan_set`, `song_plan_build`, `project_transpose` | `bitwig-mcp-rs`, `bitwig-api-mcp`, `bitwig-claude-connector`, `daw-mcp`, `beat-twin`, `March7-code/Bitwig-mcp` |
| `bitwig-mcp-ext-performance/v0` | `perform_plan`, `perform_ramp`, `perform_status`, `perform_abort`, `record_automation`, `automation_lanes_list`, `automation_clip_insert`, `automation_ramp` | `bitwig-claude-connector`, `bitwig-mcp-rs`, `bitwig-agent`, `March7-code/Bitwig-mcp`, `LogicCuteGuy/bitwig-mcp` |
| `bitwig-mcp-ext-session-snapshots/v0` | `session_snapshot_create`, `session_snapshot_get`, `session_snapshot_list`, `session_snapshot_diff`, `session_snapshot_restore`, `session_restore_track_states`, `engine_recover` | `bitwig-claude-connector`, `LogicCuteGuy/bitwig-mcp`, `March7-code/Bitwig-mcp`, `bitwig-agent`, `bitwig-api-mcp`, `MixBridge` |
| `bitwig-mcp-ext-scenes/v0` | `scenes_create`, `scenes_set`, `scenes_duplicate`, `scenes_delete`, `scenes_move`, `scenes_create_from_playing`, `scenes_stop`, `scenes_select`, `scenes_clips_list`, `scenes_playback_get`, `clip_playback_get`, `clip_playback_set`, `clip_playhead_get`, `clip_launch_options_set`, `clip_length_get` | `bitwig-api-mcp`, `beat-twin`, `maestro-bridge`, `bitwig-agent`, `March7-code/Bitwig-mcp`, `bitwig-claude-connector` |
| `bitwig-mcp-ext-library/v0` | `library_file_search`, `inspect_midi_file`, `inspect_plugin_file`, `inspect_device_file`, `plugins_list`, `plugin_index_refresh`, `vst_status`, `manual_search`, `manual_section`, `device_manual`, `device_units_get`, `bookmark_add`, `bookmark_list`, `bookmark_remove` | `bitwig-api-mcp`, `bitwig-claude-connector`, `LogicCuteGuy/bitwig-mcp`, `bitwig-control-deck` |
| `bitwig-mcp-ext-modding/v0` | `mod_docs`, `mod_read_file`, `mod_write_file`, `mod_build`, `mod_install` | `openwig` (off by default) |
| `bitwig-mcp-ext-protocol/v0` | `resources_list`, `resource_read`, `prompts_list`, `prompt_get`, `events_subscribe`, `events_unsubscribe`, `bridge_info`, `bridge_ping`, `bridge_log_set`, `bridge_refresh_devices` | `bitwig-mcp-rs`, `WeModulate/bitwig-mcp-server`, `dadavibe/dada-vibe-connector`, `maestro-bridge` |
| `bitwig-mcp-ext-governance/v0` | `policy_get`, `plan_create`, `plan_approve`, `plan_status`, `plan_abort`, `changes_journal_get`, `changes_journal_rollback`, `daw_targets_list`, `daw_transfer` | `beat-twin`, `daw-mcp`, `MixBridge`, `bitwig-agent` |
| `bitwig-mcp-ext-verification/v0` (cross-cutting contract) | No unique tools; contract fields/guards/rollback journal (see section below) | `agent-bridge-for-bitwig`, `bitwig-control-deck`, `bitwig-agent`, `beat-twin`, `MixBridge`, `bitwig-api-mcp`, DrumsMCP |

## Canonical ownership and deduplication

To avoid double-counting tools in support lists, each tool/area has one canonical owner:

| Tool / area | Canonical owner | Boundary |
|---|---|---|
| `export_audio`, `export_midi` | `bitwig-mcp-ext-arrangement/v0` | Timeline audio/MIDI export; project owns project files/DAWproject, matching owns `bounce_clip_to_wav` (isolated slot render). |
| `align_vocal_track` | `bitwig-mcp-ext-dsp/v0` | Audio-warp is a cross-cutting contract for its `.bwmcp` output + core `import_clip`; no second canonical tool. |
| `analyze_audio`, `compare_tracks`, `extract_drum_pattern`, `analyze_vocal_offset` | `bitwig-mcp-ext-dsp/v0` | Local/offline file DSP, extraction, transcription, alignment. |
| `dsp_status` | `bitwig-mcp-ext-dsp/v0` | Shared server/path/bridge diagnostic; `bass-mcp` reuses the canonical contract (no second canonical tool). |
| `bass_harmonic_forensics`, `bass_stereo_forensics`, `bass_pitchtrack`, `bass_transcribe`, `bass_transcribe_qa`, `bass_ab_measure`, `bass_ab_compare` | `bitwig-mcp-ext-bass/v0` | Bass-specific offline forensics, transcription/QA, and render-backed A/B tuning. `ab` capture depends on `capture_audio_range` (measurement) and is not a second capture contract; `dsp_status` stays owned by DSP. |
| `measure_*`, `capture_audio`, `capture_audio_range`, `analyze_master`, `compare_reference`, `classify_audio` | `bitwig-mcp-ext-measurement/v0` | Live/signal-side measurement, metering, capture (including bounded Arrangement-range monitor capture), master/reference comparison. |
| `list_audio_files`, `list_project_audio_references`, `get_arrangement`, `bounce_clip_to_wav`, `set_audio_clip_offset` | `bitwig-mcp-ext-matching/v0` | Scoped media enumeration (including saved `.bwproject` audio references), arrangement readback/audio offset, and launcher-slot bounce (`media`/`arrangement`/`render` tags). `list_project_audio_references` is owned by matching `media`, not project. |
| `arranger_list`, `clips_*`, `record_arrangement` | `bitwig-mcp-ext-arrangement/v0` | Broad timeline read/edit/recording; matching references these as partial primitives. |
| `samples_search`, `samples_load`, `browser_search`, `browser_load` | `bitwig-mcp-ext-devices/v0` | Bitwig browser/sampler scoped; filesystem audio-root enumeration is matching `list_audio_files`. |
| `project_save`, `project_open`, `project_read`, `project_collect`, `dawproject_*` | `bitwig-mcp-ext-project/v0` | Project files and DAWproject interchange; export/render is not owned here. |
| `get_project` | `bitwig-mcp-ext-project/v0` | Read-only live project binding and resolved path roots (`.bwproject`, recordings/samples, managed samples, discovered Bitwig roots). `list_project_audio_references` (matching `media`) scans saved `.bwproject` audio references. |
| `actions_*`, `history_list` | `bitwig-mcp-ext-actions/v0` | Host action catalog/invocation and history; UI owns window/editor actions, core transport owns undo/redo. |
| `notes_transform`, `notes_generate`, `chord_*`, `note_expressions_*`, `song_plan_*`, `project_transpose` | `bitwig-mcp-ext-composition/v0` | Generative/harmony/note-expression/planning tools; arrangement owns clip-level transforms. |
| `perform_*`, `record_automation`, `automation_lanes_list`, `automation_clip_insert`, `automation_ramp` | `bitwig-mcp-ext-performance/v0` | Timed performance scripts and automation lane/recording; mixing owns `automation_get`/`automation_set`. |
| `session_snapshot_*`, `session_restore_track_states`, `engine_recover` | `bitwig-mcp-ext-session-snapshots/v0` | Session/project snapshots, diff, rollback and recovery; Drum profile snapshots remain clip-slot scoped. |
| `scenes_*`, `clip_playback_*`, `clip_playhead_get`, `clip_launch_options_set`, `clip_length_get` | `bitwig-mcp-ext-scenes/v0` | Scene lifecycle and clip playback/launch state; core owns `list_scenes`/`launch_scene`. |
| `manual_*`, `device_manual`, `device_units_get`, `bookmark_*`, `library_file_search`, `inspect_*_file`, `plugins_list`, `plugin_index_refresh`, `vst_status` | `bitwig-mcp-ext-library/v0` | Local file/plugin/manual/bookmark catalog; matching owns `list_audio_files` and devices owns Bitwig browser/preset/sample tools. |
| `mod_*` | `bitwig-mcp-ext-modding/v0` | Opt-in mod/extension source, build and install tools; separate from escape hatches and normal device/Grid operations. |
| `resources_*`, `prompts_*`, `prompt_get`, `events_*`, `bridge_info`, `bridge_ping`, `bridge_log_set`, `bridge_refresh_devices` | `bitwig-mcp-ext-protocol/v0` | MCP resources/prompts, event subscription and bridge management; `bridge_health` remains a server-specific diagnostic. |
| `policy_get`, `plan_*`, `changes_journal_*`, `daw_targets_list`, `daw_transfer` | `bitwig-mcp-ext-governance/v0` | Policy/approval/immutable-plan/journal governance and multi-DAW targets; verification remains the guard/journal field contract. |
| `presets_save`, `presets_inspect`, `presets_audition`, `preset_index_refresh`, `samples_preview`, `samples_suggest`, `browser_*`, `devices_chain_*`, `devices_layer_*`, `devices_remote_*`, `devices_sidechain_*`, `devices_sampler_*`, `devices_param_*` | `bitwig-mcp-ext-devices/v0` | Device chain/layer/remote/sidechain/sampler/browser/preset/sample management; pad-scoped device tools remain in the Drum profile. |
| `mixer_group_tracks`, `mixer_ungroup_tracks`, `mixer_move_track`, `mixer_track_properties_set`, `mixer_routing_*`, `mixer_select_track`, `mixer_bank_scroll`, `mixer_track_tree`, `mixer_bounce_track`, `mixer_clear_solo`, `mixer_unmute_all`, `mixer_unarm_all`, `mixer_gain_stage`, `mixer_mastering_chain`, `mixer_recipe` | `bitwig-mcp-ext-mixing/v0` | Track properties/grouping/routing/selection/bank and mastering workflow helpers; core track-edit owns create/duplicate/remove/state. |
| `markers_launch`, `markers_jump`, `clips_gain`, `arranger_apply_scenes` | `bitwig-mcp-ext-arrangement/v0` | Marker navigation, clip gain and applying launcher scenes to the Arrangement. |
| `check_tuning`, `fix_tuning`, `masking_report`, `masking_fix`, `mix_audit`, `ab_test`, `references_*`, `read_pcm` | `bitwig-mcp-ext-measurement/v0` | Reference library, tuning/masking/audit/AB measurement and PCM readback. |
| `midi_panic`, `note_input_set_latch`, `note_input_map_aftertouch`, `note_input_set_source`, `note_input_get`, `midi_status`, `note_play_on_track`, `midi_playing_get` | `bitwig-mcp-ext-midi/v0` | MIDI panic, NoteInput latch/aftertouch/source/status and playing-note/step readback. |
| `editor_*`, `panel_set_visibility`, `device_window_open`, `device_view_set`, `cursor_*`, `clipboard_action`, `piano_roll_render` | `bitwig-mcp-ext-ui/v0` | Editor/window/cursor/clipboard navigation and image-output piano-roll readback. |
| `project_list`, `project_analyze`, `project_report` | `bitwig-mcp-ext-project/v0` | Project enumeration, saved-project structure/analysis and report/notes; live project binding remains `get_project`. |
| `polymer_voicing_get/set`, `polymer_modulation_get/set` | `bitwig-mcp-ext-polymer-polygrid/v0` | Inspector-accurate Polymer/Poly Grid voicing and internal parameter/modulation snapshot/upsert; generic `devices_state_*`/`modulators_*` remain separate contracts and may map partially. |
| `polygrid_inspect`, `polygrid_build_patch`, `polygrid_*` | `bitwig-mcp-ext-polymer-polygrid/v0` | Low-level Poly Grid module-graph reflection and declarative patch builder (inspect/build/add/move/connect/disconnect/param/curve/settings); `bitwig-mcp-ext-grid/v0` owns high-level portable `grid_*` authoring. |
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

Support: the reference implementation provides the media side in `DrumsMCP` and `voice-mcp` (`list_audio_files` with scoped roots `project`/`recordings`/`samples`/`assets`, short `fileId` handles `rec:`/`smp:`/`proj:`/`asset:`, and header-only metadata). `list_audio_files` resolves `subdir` across every configured asset root (including legacy installed-package `samples/` layout) and returns `not_found` only when the subdirectory exists in none of them; duplicate factory samples across installed-package versions (`5.0` vs `1.0`) are deduplicated by normalized relative path, preferring the newest package version. `bitwig-core-mcp` exposes the canonical `media` tool `list_project_audio_references` to scan the saved `.bwproject` for audio references and exposes the `list_audio_files` helper (not as an MCP tool). `get_project` (project extension) supplies the path binding these tools depend on. The draft [`extensions/matching.md`](extensions/matching.md) contract still describes an `audioRoot`-relative shape; aligning the remaining vocabulary with the scoped-root/`fileId` implementation is a pending spec decision, while multi-root `subdir` resolution and cross-package duplicate suppression are now specified. `get_arrangement`, `bounce_clip_to_wav`, and `set_audio_clip_offset` are not yet implemented by the reference servers; adjacent capabilities exist in `bitwig-agent` (arrangement/clips/export), `bitwig-mcp-rs` (arrangement record/export), `bitwig-claude-connector` (arrangement capture), `LogicCuteGuy/bitwig-mcp` (render/place audio), `openwig` (audio events/offline render), and `MixBridge` (measurement/compare). Deduplicated prior art for each matching tool is mapped in [`bench/prior-art.md`](bench/prior-art.md).

### `bitwig-mcp-ext-bass/v0`

Bass-specific offline harmonic/stereo forensics, pitch tracking, transcription + QA gates, and render-backed A/B tuning against a bass reference. Extension capability tags are extension-scoped and do **not** change the core 8-capability count:

- `forensics` — `bass_harmonic_forensics`, `bass_stereo_forensics`, `bass_pitchtrack`
- `transcription` — `bass_transcribe`, `bass_transcribe_qa`
- `ab` — `bass_ab_measure`, `bass_ab_compare`

Full normative contracts, error codes, safety invariants, workflow composition, and fixture requirements: [`extensions/bass.md`](extensions/bass.md).

Relationship: `bitwig-mcp-ext-dsp/v0` owns the shared `dsp_status` diagnostic and generic offline DSP; `bass-mcp` reuses `dsp_status` and adds bass-specialized tools here (no duplicate canonical tool). `bitwig-mcp-ext-measurement/v0` owns bounded range capture (`capture_audio_range`); `bass_ab_measure`/`bass_ab_compare` depend on realtime capture semantics (`render_audio_to_wav` maps partially to `capture_audio_range`) and fail closed when capture is unavailable. Polymer/Poly Grid patch authoring and device/modulation writes belong to `bitwig-mcp-ext-polymer-polygrid/v0` and `bitwig-core-mcp`; `bass-mcp` supplies the analysis/QA/A-B side of the tuning loop.

Support: `bass-mcp` (`bass_harmonic_forensics`, `bass_stereo_forensics`, `bass_pitchtrack`, `bass_transcribe`, `bass_transcribe_qa`, `bass_ab_measure`, `bass_ab_compare`, plus shared `dsp_status`), paired with `bitwig-core-mcp` for transport, Polymer/Poly Grid, and device control.

### `bitwig-mcp-ext-arrangement/v0`

Arrangement timeline operations. This is an extension, not part of the core; Clip Launcher-only servers are conformant core implementations.

Canonical fields (normalized from `bitwig-agent`'s method vocabulary):

- `arranger_list`, `arranger_selection_get`, `arranger_selection_set`, `arranger_time`
- `markers_list`, `markers_insert`, `markers_set`, `markers_delete`, `markers_launch`, `markers_jump`
- `clips_insert`, `clips_import`, `clips_move`, `clips_copy`, `clips_set`, `clips_delete`
- `clips_split`, `clips_consolidate`, `clips_quantize`, `clips_transpose`, `clips_launch`, `clips_record`, `clips_transform`, `clips_slice`, `clips_stretch`, `clips_fades_set`, `clips_gain`
- `clips_get`, `clips_analyze_lengths`, `clips_trim_to_audio`
- `arranger_apply_scenes`, `record_arrangement`, `export_audio`, `export_midi`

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
| DrumsMCP | Core `print_slot_to_arrangement` (offline notes-clip write via 5.2 reflection when available, real-time fallback; can read/print from hidden group-child Arrangement clips via `source_group_child_*`); `bitwig-core-mcp` 5.2 reflection tools `list_arranger_clips` (visible, hidden group-child, and flat-track selectors), `inspect_clip_container`/`edit_clip_container`, `inspect_audio_events`/`edit_audio_event_mix_and_fades`/`set_audio_stretch_and_tempo`, `analyze_clip_lengths`, and dry-run-first `trim_arranger_clip_to_audio`; plus Arrangement cue markers via bridge 1.27.0: `markers_list`, `markers_insert` (transport position + `addCueMarkerAtPlaybackPosition`), `markers_set` (rename/move), and `markers_delete`. `markers_launch`/`markers_jump` are not implemented by the reference bridge. |
| `daw-mcp` | Explicitly out of scope |

Reference implementation mapping for the last row:

| Reference tool | Canonical tool | Match | Notes |
|---|---|---|---|
| `list_arranger_clips` | `arranger_list` | partial | Enriched with `trackEndBeat`, `sourceFilePath`, `displayName`, `includeEvents`, hidden group-child/flat selectors, and a write `guard`. |
| `inspect_clip_container`, `inspect_audio_events` | `clips_get` | partial | Unified Launcher/unselected-Arrangement/selected clip-container and audio-event readback with guards. |
| `edit_clip_container` | `clips_set` | partial | Play/loop/name edits route via public API; timeline move/resize and overlap guards via 5.2 reflection. |
| `edit_audio_event_mix_and_fades` | `clips_fades_set`, `clips_set` | partial | Gain/pan/pitch/reverse/fade/timing/RAW trim and expression curves; atomic validation before mutation. |
| `set_audio_stretch_and_tempo` | `clips_stretch` | partial | Atomic stretch mode + tempo plus warp/formant/transient flags; single Undo step. |
| `analyze_clip_lengths` | `clips_analyze_lengths` | exact | Read-only reconciliation of container/model/decoded/audible lengths, warp projection, safe-to-trim reasons, recommended trim, and `expected_*` guard. |
| `trim_arranger_clip_to_audio` | `clips_trim_to_audio` | exact | Dry-run-first overhang trim (`audible`/`decoded_eof`, optional `snap_beats`), never extends; fails closed when unsafe. |

`clips_get`, `clips_analyze_lengths`, and `clips_trim_to_audio` are canonical additions; `markers_launch`/`markers_jump`, `clips_gain`, and `arranger_apply_scenes` cover cue navigation, clip gain, and applying launcher scenes to the Arrangement. Reference tools with a `partial` match are documented equivalences; conformance percentages credit them as implemented but only fixtures can promote them to `pass`.

### `bitwig-mcp-ext-grid/v0`

The Grid patch authoring and inspection.

- `grid_describe`, `grid_export`, `grid_apply`, `grid_render`, `grid_probe` (from `bitwig-agent`).
- Support: `bitwig-agent` (exact); `openwig` (Grid add/move/connect/rename/delete via bridge methods); `LogicCuteGuy/bitwig-mcp` (`bitwig_grid`); `bitwig-claude-connector` (`grid_templates`, `grid_inspect`, `grid_add_module`, `grid_add_modulator`).
- DrumsMCP: experimental 5.2-only Poly Grid reflection endpoint `/v1/5.2/pad/grid` (`inspect`, `add_module`, `move_module`, `connect`, `disconnect`, `set_param`, `set_setting`, `set_curve`) and its declarative `build_patch` composition (`polygrid_build_patch` in `bitwig-core-mcp`) is now specified by [`bitwig-mcp-ext-polymer-polygrid/v0`](extensions/polymer-polygrid.md); it is **not** a full `grid_describe`/`grid_apply` implementation. Method flow modelled on `bitwig-agent` Grid insertion/connection bindings; see `../docs/explanation/spikes/grid-module-reflection-5.2.md`.


### `bitwig-mcp-ext-polymer-polygrid/v0`

**Normative contract:** [`extensions/polymer-polygrid.md`](extensions/polymer-polygrid.md). Reflection-backed native synth/module-grid extension for Polymer and Poly Grid: Inspector voicing, internal parameter/modulation state, and low-level Poly Grid module-graph editing.

Canonical tools: `polymer_voicing_get`, `polymer_voicing_set`, `polymer_modulation_get`, `polymer_modulation_set`, `polygrid_inspect`, `polygrid_build_patch`, `polygrid_add_module`, `polygrid_move_module`, `polygrid_connect`, `polygrid_disconnect`, `polygrid_set_param`, `polygrid_set_curve`, `polygrid_set_setting`.

- Capability `polymer`: `polymer_voicing_get`, `polymer_voicing_set`, `polymer_modulation_get`, `polymer_modulation_set`. `voices` is the Inspector value `1..64` (`1` = mono); writes follow the UI chain and MUST NOT write raw/derived voice fields as the UI setting. Modulation `amount` is raw target units, upserted by source + target path; `amount=0` zeroes without deleting; re-inspect after mapping changes because the internal parameter table can reorder.
- Capability `polygrid`: `polygrid_inspect`, `polygrid_build_patch`, `polygrid_add_module`, `polygrid_move_module`, `polygrid_connect`, `polygrid_disconnect`, `polygrid_set_param`, `polygrid_set_curve`, `polygrid_set_setting`. Supports track-device or Drum Machine pad targets where the backend supports them. Positions use grid-cell coordinates (`col`/`row` → `x = -2 + 3*col`, `y = -1 + 3*row`; auto-flow four columns) rather than raw pixel-scale values. `polygrid_build_patch` composes aliases, module adds/config, ordered disconnects/connections (safe `replace` by default), and settings from a pre-edit inspect or explicit `start_index`; `polygrid_inspect` defaults to compact module/param summaries and accepts `compact=false` for raw reflection payloads. Uses intrinsic port names (`polygrid_connect` takes `from_index`/`to_index`), loader+place module insertion, dirty-grid inspection refusal (`grid_dirty`), and quarantine after failed/timed-out mutations (`grid_quarantined`). Treat `class`/`identity`/`build` as opaque diagnostics.
- Reflection is version/profile-gated; unsupported hosts return `reflection_unavailable` and MUST NOT emulate writes through generic remote-control parameters.
- Relationship: `bitwig-mcp-ext-grid/v0` remains high-level portable Grid authoring; `modulators`/`devices` remain generic contracts. Reference wrappers `get_device_voicing`, `set_device_voicing`, `inspect_device_modulation`, `assign_device_modulation` map partially to `polymer_voicing_*`/`polymer_modulation_*` in `conformance/tool-matrix.json`.

Support: DrumsMCP/`bitwig-mcp-backend` (5.2 reflection endpoints `/v1/5.2/device/voicing`, `/v1/5.2/device/modulation`, experimental `/v1/5.2/pad/grid`), `bitwig-core-mcp` (`get_device_voicing`, `set_device_voicing`, `inspect_device_modulation`, `assign_device_modulation`, and experimental `polygrid_*` wrappers including `polygrid_build_patch`). Related prior art: `bitwig-agent` (`grid_*`, modulators), `openwig` (Grid module edits via bridge methods), `bitwig-claude-connector` (`grid_inspect`, `grid_add_module`, `grid_add_modulator`).

### `bitwig-mcp-ext-modulators/v0`

Modulator inspection and mapping.

- `modulators_list`, `modulators_describe`, `modulators_get`, `modulators_insert`, `modulators_delete`, `modulators_map`, `modulators_unmap`, `modulators_steps_set`.
- Support: `bitwig-agent` (exact); `openwig` (via bridge methods); `maestro-bridge` (`list_mod_sources`, `toggle_mod_mapping` — partial); `bitwig-api-mcp` (`bitwig_sample_parameter_modulation` — partial).
- DrumsMCP / `bitwig-core-mcp` (**partial, Bitwig 5.2 reflection only**): bridge `GET/POST /v1/5.2/device/modulation`; MCP `inspect_device_modulation`/`assign_device_modulation` now map to canonical `polymer_modulation_get`/`polymer_modulation_set` in `bitwig-mcp-ext-polymer-polygrid/v0` (partial equivalents for `modulators_get`/`modulators_map`: sources/mappings with target path, scaled `amount`, `rawAmount`, transfer, flags, internal parameter table `index`/`key`/`label`/display `value`/`path`; upsert mapping by source + target path using raw `amount`; `amount=0` zeroes while keeping). Duplicate sources fail closed (`ambiguous_source`); ambiguous parameter keys fail closed (`ambiguous_parameter`). **Not implemented:** `modulators_insert`, `modulators_delete`, `modulators_unmap`, `modulators_steps_set`; there is no unmap/delete or source-insertion endpoint, only zeroing. The internal parameter table can reorder after mapping changes, so re-inspect before reusing `parameter_index`.
- Explicitly not supported by `bitwig-claude-connector` (documented Controller API limit).

### `bitwig-mcp-ext-devices/v0`

Device chains, parameters, browser, presets, samples, plugin state and local browser/sampler/preset management.

Canonical tools: `devices_list`, `devices_get`, `devices_insert`, `devices_delete`, `devices_move`, `devices_duplicate`, `devices_set_param`, `devices_set_params`, `devices_state_get`, `devices_state_set`, `presets_search`, `presets_load`, `samples_search`, `samples_load`, `browser_search`, `browser_load`, `devices_replace`, `devices_select`, `devices_chain_list`, `devices_chain_enter`, `devices_chain_navigate`, `devices_layer_list`, `devices_layer_set`, `devices_layer_add`, `devices_layer_device_insert`, `devices_layer_param_get`, `devices_layer_param_set`, `devices_layer_automation_set`, `devices_remote_list`, `devices_remote_define`, `devices_remote_delete`, `devices_remote_pages_list`, `devices_remote_page_select`, `devices_sidechain_get`, `devices_sidechain_set`, `devices_sampler_get`, `devices_sampler_set`, `devices_sampler_slices_edit`, `devices_sampler_zones_set`, `devices_param_bind`, `devices_param_increment`, `devices_param_reset`, `devices_plugin_health`, `browser_open`, `browser_state`, `browser_filter_set`, `browser_select`, `browser_navigate`, `browser_commit`, `browser_cancel`, `presets_save`, `presets_inspect`, `presets_audition`, `preset_index_refresh`, `samples_preview`, `samples_suggest`.

`devices_layer_*` covers layered/container device chains: `devices_layer_list` reads layers and their nested devices, `devices_layer_add` appends an empty layer, `devices_layer_set` writes layer volume/mute/solo/name, `devices_layer_device_insert` inserts a native device/preset file or copies devices from another track/layer, `devices_layer_param_get`/`set` read/write remote-control parameters of a device inside a layer, and `devices_layer_automation_set` writes arranger automation points on a layer parameter (for example boolean `mute`). Writes MUST validate layer/device indices and verify readback where the host exposes it.

`devices_state_get`/`devices_state_set` SHOULD cover device voicing settings when the backend exposes them: Inspector `voices` (1..64; 1 = mono), `voiceMode` (for example `ALTERNATING_VOICES`/`TRUE_MONO`), `retrigger`, `notePriority`, `noteSource`, and `triggerMode`. Reference `get_device_voicing`/`set_device_voicing` are partial equivalents of these two canonical tools.

Reference device/preset discovery and insertion (`bitwig-core-mcp`, bridge `POST /v1/track/device`):

- `list_presets(query, category=None, device=None, limit=25)` is a **partial** reference implementation of `presets_search`. It scans Bitwig factory installed-packages, the user Library, and additive `BITWIG_ASSET_ROOTS` for `.bwpreset` files, deduplicates package versions preferring the newest package, and returns `name`, `path`, `device`, `pack`, `category` (`keys`/`bass`/`drums`/`instrument`/`effect`), `kind` (`instrument`/`effect`), and `source`. `query` searches name/device/pack/path with aliases (`rhodes`, `ep`, `electric piano`, `e-piano`, `wurly`, `keys`, `pad`, `sub`, `bass`, `sub bass`) and prefers keyboard/bass categories for broad musician queries; `limit` defaults to 25. `BITWIG_ASSET_ROOTS` is additive and extends preset/device discovery without broadening audio-sample path sandboxing.
- `insert_device(device, track_name?, track_index?, position="end")` (alias `device_name_or_preset`) is a **partial** reference implementation of `devices_insert` and `presets_load`. `device` accepts a native Bitwig device name or UUID resolved from the same device-index catalog as `list_native_devices`, a `.bwpreset` name/path from `list_presets`, or a direct `.bwdevice` path. Native devices insert with `InsertionPoint.insertBitwigDevice(UUID)`; presets/device files use `InsertionPoint.insertFile(path)` (bridge `POST /v1/devices/insert`, alias `/v1/track/device`, undoable in Bitwig). `position` is `start`, `end`, or a non-negative device-chain index (0 = start, count = end). The bridge waits for the inserted device to settle, selects it in the Device Panel, resets the initial remote-control page to page 0 when available, and returns `track`, `device`, `deviceIndex`, `devicesBefore`/`devicesAfter`, `devices`, verification, and the initial remote-control page (`pageName`, `pageIndex`, `pageCount`, `parameters`) for immediate `set_device_param`. Missing/unknown assets fail closed with `device_not_found`/`preset_not_found`/`ambiguous_device`/`ambiguous_preset`; invalid `position` fails with `bad_request`. Servers MUST NOT load a random fallback device or preset.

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
| `bitwig-core-mcp` | Core `list_devices` (`include_parameters=true` returns only the active remote-control page) and `set_device_param` (page discovery side effect: `page_index` is applied before parameter lookup, so a nonmatching `param_name` selects the page and returns `param_not_found` without writing; `param_name` matches exact case-insensitive first, then unique substring, ties fail with `ambiguous_param`). `devices_delete` deletes a device from a visible or flat (hidden group-child) track. **Partial** 5.2 reflection `get_device_voicing`/`set_device_voicing` → `polymer_voicing_get`/`polymer_voicing_set` (see `bitwig-mcp-ext-polymer-polygrid/v0`; `devices_state_get`/`devices_state_set` MAY cover generic voicing fields, but Inspector `voices` 1..64, `voice_mode` `ALTERNATING_VOICES`/`TRUE_MONO`, `retrigger`, `note_priority` and the UI chain `user_requested_voices` → `desired_voices` → `soft_voice_limit`/`TYl` belong to that extension; `TYl` is 2× the UI Voices value on Polymer 5.2). Nested Instrument-Layer support (bridge 1.26.1): `devices_layer_list`, `devices_layer_add`, `devices_layer_set`, `devices_layer_device_insert` (native/file/copy from track, flat track, or group child), `devices_layer_param_get`/`set`, and `devices_layer_automation_set` (boolean layer-mute points). Layer endpoints currently bind one device initialized at bridge startup. Device/preset discovery and insertion: `list_presets` is a partial `presets_search` (factory installed-packages, user Library, additive `BITWIG_ASSET_ROOTS`; newest-package dedupe; `rhodes`/`ep`/`electric piano`/`e-piano`/`keys`/`pad`/`sub`/`bass`/`delay`/`filter` aliases with keyboard/bass category preference), and `insert_device` is a partial `devices_insert`/`presets_load` (native device name/UUID from the `list_native_devices` index via `InsertionPoint.insertBitwigDevice(UUID)`, or `.bwpreset`/`.bwdevice` via `InsertionPoint.insertFile`; bridge `POST /v1/devices/insert`, alias `/v1/track/device`; `position` start/end/index; waits for settlement, selects the device, returns verified device info and initial remote-control page 0; structured `device_not_found`/`ambiguous_device`/`preset_not_found`/`ambiguous_preset` errors; never loads a random fallback). |

Additional device capability groups: `devices_chain_*`/`devices_layer_*` (nested chains, layers, entry/navigation), `devices_remote_*` (remote-control pages/definitions), `devices_sidechain_*`, `devices_sampler_*` (sampler settings, slices, zones), `devices_param_*` (bind/increment/reset), `browser_open/state/filter_set/select/navigate/commit/cancel`, and `presets_save/inspect/audition`, `preset_index_refresh`, `samples_preview/suggest`. These extend the existing list/get/insert/delete/move/duplicate/set/state and presets/samples/browser search/load tools.

### `bitwig-mcp-ext-mixing/v0`

Track/master/return/send and automation mixing operations.

Canonical tools: `mixer_get_track`, `mixer_set_track`, `mixer_get_master`, `mixer_set_master`, `mixer_get_send`, `mixer_set_send`, `mixer_get_return`, `mixer_set_return`, `automation_get`, `automation_set`, `mixer_group_tracks`, `mixer_ungroup_tracks`, `mixer_move_track`, `mixer_track_properties_set`, `mixer_routing_get`, `mixer_routing_set`, `mixer_select_track`, `mixer_bank_scroll`, `mixer_track_tree`, `mixer_bounce_track`, `mixer_clear_solo`, `mixer_unmute_all`, `mixer_unarm_all`, `mixer_gain_stage`, `mixer_mastering_chain`, `mixer_recipe`.

- Track state: `mixer_get_track` reads mute/solo/armed, normalized `volume` `0..1` with `volumeDisplayed` (dB), normalized `pan` `-1..1` (`0` = center, `+` right, `-` left) with `panDisplayed` (percent), and group membership; `mixer_set_track` writes `mute`/`solo`/`armed`/`volume`/`pan` with readback verification. Values MUST be validated before write; out-of-range `volume`/`pan` fails without mutation. One Undo step per changed flag/value is the expected behavior when the host supports it.
- Grouping/routing/selection: `mixer_group_tracks`/`mixer_ungroup_tracks`, `mixer_move_track`, `mixer_routing_get`/`set`, `mixer_select_track`, `mixer_bank_scroll`, `mixer_track_tree`; `mixer_track_tree` lists the flat track bank including tracks hidden inside groups, with parent-group metadata and device summaries. `mixer_track_properties_set` covers name/color/monitor/crossfade/activated/group-expanded properties. `mixer_bounce_track` renders a track; `mixer_clear_solo`/`mixer_unmute_all`/`mixer_unarm_all` clear bulk mixer state.
- `mixer_gain_stage`, `mixer_mastering_chain`, `mixer_recipe` are higher-level workflow helpers; servers MUST document which primitives they compose and MUST NOT claim direct state match without readback.

Support: `bitwig-mcp-rs` (`set_track`, `get_meters`, `master_chain`, `create_return`); `bitwig-agent` (`tracks.set`, `tracks.sends.set`, `meters.get`, `automation.*`); `agent-bridge-for-bitwig` (`bitwig_tracks`, `bitwig_set_track`, `bitwig_track_meters`); `bitwig-control-deck` (`bitwig_set_track_mix`, `bitwig_track_meters`, `bitwig_write_automation`); `bitwig-api-mcp` (`bitwig_get_mixer_state`, `bitwig_get_send_bank`, `bitwig_set_send_value`, `bitwig_configure_send`, `bitwig_set_track_property`, `bitwig_get_track_meters`, `bitwig_transport_automation`); `maestro-bridge` (`set_track_volume/pan/mute/solo/arm`, `set_send_*`, `get_track_mixer`, `get_master_mixer`, `list_sends`); `bitwig-claude-connector` (`mix`, `set_send`, `set_track`, `gain_stage`, `mastering_chain`, `compressor_*`, `sidechain_*`, `mix_audit`); `beat-twin` (`track_selected_set_*`, `track_bank_set_*`, `mixer_*`, `track_delete`, `track_duplicate`); `LogicCuteGuy/bitwig-mcp` (`bitwig_mix`, `bitwig_automation`); `openwig` (mixing/automation via bridge methods); `WeModulate` and `bedri` (basic track volume/pan/mute/solo); `CurePortal/bitwig-bridge` (`track.set`); DrumsMCP/`bitwig-core-mcp` (`mixer_get_track` via `GET /v1/track/state`; `mixer_set_track` partial via core `set_track_state`/`POST /v1/track/state`: mute/solo/armed, normalized `volume` `0..1` with `volumeDisplayed`, `pan` `-1..1` with `panDisplayed`; `mixer_track_tree` via `GET /v1/flat/tracks` including hidden group children, parent-group metadata, and device summaries; `mixer_group_tracks`/`mixer_ungroup_tracks`/`mixer_move_track` via 5.2/6.1 reflection; readback verification reports `verified` within documented tolerances, one Undo step per changed flag/value; `list_tracks` reports normalized volume/pan and parent group).

### `bitwig-mcp-ext-measurement/v0`

Signal-side measurement and reference comparison.

Canonical tools: `measure_levels`, `measure_master`, `measure_file`, `compare_reference`, `classify_audio`, `capture_audio`, `capture_audio_range`, `analyze_master`, `check_tuning`, `fix_tuning`, `masking_report`, `masking_fix`, `mix_audit`, `ab_test`, `references_list`, `references_add`, `references_remove`, `references_compare`, `read_pcm`.

`references_*` manage a reference-track library and compare against it; `check_tuning`/`fix_tuning`, `masking_report`/`masking_fix`, `mix_audit` and `ab_test` are measurement-driven analysis/repair helpers; `read_pcm` reads captured PCM buffers/downlinks. Repair tools (`fix_tuning`, `masking_fix`) are writes and MUST declare side effects and Undo behavior.

`capture_audio_range` is a bounded capture: realtime monitor capture of a requested Arrangement/transport beat range with optional track solo, exact-duration trim, and peak/RMS reporting; it is **not** an offline Bitwig render/export. `capture_audio` remains live signal capture.

Support: `MixBridge` (exact/primary: `mixbridge_*` + `daw_*`); `bitwig-claude-connector` (`get_levels`, `master_meters`, `analyze_master`, `compare_reference`, `live_monitor`, `masking_live`, `check_tuning`, `record_master`); `LogicCuteGuy/bitwig-mcp` (`bitwig_capture`); `bitwig-mcp-rs` (`get_meters`, `capture_audio`); `bitwig-api-mcp` (`bitwig_get_track_meters`); `maestro-bridge` (`audio_probe.py` verification script, not an MCP tool); DrumsMCP/`bitwig-core-mcp` `render_audio_to_wav` → `capture_audio_range` (partial: realtime PipeWire/Pulse monitor capture of an Arrangement beat range with optional track solo, exact-duration trim, peak/RMS, and mute/solo/transport restore; **not** offline Bitwig render). Local file DSP (`analyze_audio`, `compare_tracks`, `match_audio`, `bitwig_analyze_audio`, `bitwig_analyze_audio_file`) is owned by the DSP extension, not double-listed here.

### `bitwig-mcp-ext-midi/v0`

Hardware/NoteInput MIDI and MPE expression configuration.

Canonical tools: `send_midi`, `send_sysex`, `program_change`, `hardware_program_change`, `hardware_set`, `note_on`, `note_off`, `note_play`, `midi_send_raw`, `note_input_set_mpe`, `note_input_set_key_translation`, `note_input_set_velocity_translation`, `note_input_assign_expression`, `midi_panic`, `note_input_set_latch`, `note_input_map_aftertouch`, `note_input_set_source`, `note_input_get`, `midi_status`, `note_play_on_track`, `midi_playing_get`.

`midi_panic` sends all-notes-off/panic; `note_input_set_latch`/`note_input_get` cover latch state; `note_input_map_aftertouch` maps aftertouch; `note_input_set_source` and `note_play_on_track` route note input/playback to a track; `midi_status` and `midi_playing_get` expose MIDI/NoteInput and playing-note/step readback.

Support: `bitwig-mcp-rs` (`send_midi`, `program_change`, `hardware_program_change`, `hardware_set`, `send_sysex`, `play_notes`); `beat-twin` (`midi_send_raw`, `note_on`, `note_off`, `note_play`, `note_input_set_mpe`, `note_input_assign_expression`, translation tools); `bitwig-api-mcp` (`bitwig_midi`, `bitwig_play_timed_note`, `bitwig_note_input_panic`, `bitwig_set_note_input_key_translation`, `bitwig_set_note_input_velocity_translation`, `bitwig_configure_note_input_mpe`, `bitwig_map_note_input_aftertouch`, `bitwig_set_absolute_midi_note`); `maestro-bridge` (`send_midi`, `send_sysex`, `play_note`, `play_note_on_track`, `set_note_input`); `LogicCuteGuy/bitwig-mcp` (`bitwig_note_receiver`); `dadavibe` (MPE workflow via dispatcher).

### `bitwig-mcp-ext-project/v0`

Project save/open/read and DAWproject interchange.

Canonical tools: `get_project`, `project_save`, `project_save_as`, `project_open`, `project_read`, `project_collect`, `dawproject_export`, `dawproject_import`, `project_list`, `project_analyze`, `project_report`.

`project_list` enumerates known project files; `project_analyze` inspects saved project structure/tree/notes; `project_report` returns a structured summary report.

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

Canonical tools: `read_window_text`, `ui_layout`, `look_at_bitwig`, `edit_action`, `last_clicked`, `editor_show_clip`, `editor_zoom`, `panel_set_visibility`, `get_panels`, `set_panels`, `get_view_context`, `set_view_context`, `device_window_open`, `device_view_set`, `cursor_select`, `cursor_navigate`, `cursor_state_get`, `clipboard_action`, `piano_roll_render`.

- Editor/window/cursor tools change Bitwig focus and selection; servers MUST document those side effects. `piano_roll_render` is an image-output read contract: clients must opt in to image content and non-image clients must receive a structured fallback.
- `get_panels` reads the panel preset (`panelLayout`: `ARRANGE`/`MIX`/`EDIT`) and visibility of window/document panels: `devices` (Device panel), `detailEditor`, `automationEditor`, `mixer` (mutually exclusive editor panel types; setting the active one false hides the editor pane completely), `inspector`, `browser`, `mappings`, `onscreenKeyboard`, `project`, `outputMonitoring`, `clipLauncher`, and `arranger` (Arranger timeline). `set_panels` sets `layout` and/or explicit panel boolean toggles; only supplied fields change, and the result MUST be verified by readback where the host exposes it. Editor panel types are mutually exclusive; document that hide/show and panel layout changes can alter user focus.
- `get_view_context` reads `clipLauncherVisible`, `timelineVisible`, derived `context` (`clip_launcher`/`arranger`/`both`/`none`), `panelLayout`, and `displayProfile`. `set_view_context` switches cleanly between `clip_launcher` (show Clip Launcher, hide Arranger timeline), `arranger` (show timeline, hide Clip Launcher), or `both`, with optional individual `clip_launcher`/`timeline` overrides, panel `layout`, and optional track/slot focus shown in the detail editor. It returns before/after visibility, panel layout, selection flags, and verification. These tools are distinct from `panel_set_visibility`: they cover the Clip Launcher vs Arranger document view and full view/panel readback, and MUST validate unknown contexts/layouts with `bad_request` or `unsupported_action`.
- `set_view_context`, `set_panels`, `focus_drum_kit` (Drum profile), and `focus_launcher=true` on clip launch/write tools change Bitwig view/focus; servers MUST document whether they show/hide panes and which track/device/slot becomes selected.

Support: `bitwig-claude-connector` (`read_window_text`, `ui_layout`, `look_at_bitwig`, `edit_action`, `last_clicked`, `open_device_browser`), `bitwig-api-mcp` (browser/window/cursor navigation, device container/window), `beat-twin` (editor/application shortcuts, panel/zoom, device/browser navigation), `maestro-bridge` (`zoom_editor`, `show_clip_in_editor`, device windows), `March7-code/Bitwig-mcp` (piano-roll image outputs), `bitwig-control-deck` (`bitwig_open_device_window`), DrumsMCP/`bitwig-core-mcp` (`get_panels`/`set_panels` for panel preset and all document-panel toggles, `get_view_context`/`set_view_context` for Clip Launcher vs Arranger visibility plus layout/track-slot focus via bridge 1.33.0/1.35.0; Drum profile `focus_drum_kit`/`scroll_drum_pad_bank` focus the Drum Machine pad bank).


### `bitwig-mcp-ext-settings/v0`

Transport, project, workspace and application settings beyond the small core transport surface.

Canonical tools: `transport_settings_get`, `transport_settings_set`, `transport_navigate`, `project_settings_get`, `project_settings_set`, `groove_get`, `groove_set`, `workspace_get`, `workspace_set`, `app_settings_get`, `app_settings_set`, `app_settings_list`.

- `transport_settings_get`/`set` cover time signature, metronome, pre-roll, arranger/launcher overdub, punch in/out/region, launch quantization, play start, master recording and recording settings. `transport_navigate` covers tap tempo, nudge, rewind/fast-forward, jump/launch from play start and cue navigation.
- `project_settings_get`/`set` cover project key, performance mix, track crossfade, recording settings, launcher defaults and project notes; `groove_get`/`set` cover groove profiles; `workspace_get`/`set` cover view/workspace state.
- `app_settings_get`/`set`/`list` are application-level settings (risk-classified write; servers MUST document which settings are writable and reject unknown keys).

Support: `bitwig-api-mcp` (`get/set_time_signature`, performance mix, crossfade, metronome, recording, punch, groove, launcher defaults, workspace), `maestro-bridge` (`set/get/list_settings`, transport extras), `beat-twin` (`transport_*` extras, groove), `March7-code/Bitwig-mcp` (`transport_set_time_signature`), `bitwig-agent` (`project.key.*`, `project.analyze`), `bitwig-claude-connector` (`set_groove`/`set_metronome`), `LogicCuteGuy/bitwig-mcp` (`bitwig_groove`), `agent-bridge-for-bitwig`.

### `bitwig-mcp-ext-actions/v0`

Host action catalog, invocation, bulk invocation and history.

Canonical tools: `actions_list`, `actions_invoke`, `actions_invoke_on_tracks`, `history_list`.

- `actions_list` enumerates host-visible actions with stable ids/categories; `actions_invoke` invokes one by id with optional parameters; `actions_invoke_on_tracks` applies an action to a resolved track selection. `history_list` reports undo/redo history entries when the backend exposes it.
- Action invocation is a write with host-defined side effects; servers MUST validate ids, return `unsupported_action` for unknown actions, and document Undo behavior.

Support: `bitwig-mcp-rs` (`list_actions`/`invoke_action`/`history`), `bitwig-agent` (`actions.list`/`invoke`), `agent-bridge-for-bitwig` and `bitwig-control-deck` (`bitwig_actions`/`bitwig_invoke_action`), `bitwig-claude-connector` (`list_bitwig_actions`/`run_bitwig_action`, `run_action_on_tracks`), `maestro-bridge`, `bitwig-api-mcp`, `beat-twin` (`application_list_actions`), `LogicCuteGuy/bitwig-mcp` (`bitwig_actions`); DrumsMCP/`bitwig-core-mcp` partial via bridge 1.27.0 `GET /v1/app/actions` → `actions_list` and `POST /v1/app/action` → `actions_invoke` (host action invocation by id/unique name; `actions_invoke_on_tracks` and `history_list` are not implemented).

### `bitwig-mcp-ext-composition/v0`

Musical generation, harmony, note transforms, note expressions and song/arrangement planning.

Canonical tools: `notes_transform`, `notes_generate`, `chord_detect`, `chord_library`, `chord_suggest`, `note_expressions_get`, `note_expressions_set`, `song_plan_get`, `song_plan_set`, `song_plan_build`, `project_transpose`.

- `notes_generate` generates notes/clips (chords, basslines, arps, drums, melodies, Euclidean/chord/arpeggio patterns); `notes_transform` applies quantize/humanize/legato/accent/swing/velocity/scale/invert transforms. `chord_detect`, `chord_library` and `chord_suggest` cover harmony analysis/voicing; `note_expressions_get`/`set` cover per-note expression curves.
- `song_plan_get`/`set`/`build` cover declarative song/arrangement plans; `project_transpose` transposes project content as one operation. Generation/transforms are writes and MUST validate ranges and declare whether writes are Undo-able.

Reference implementation (partial): `keys-mcp` focuses on harmony and keys performance: `chord_library` (interval formulas, categories, aliases, rooted examples), `chord_suggest` (style/mood progressions plus explicit roman-numeral/chord-symbol progression materialization with close/open/shell/drop2 voicings and voice leading), `chord_detect` (pitch/onset-group chord recognition with inversions/slash bass and confidence), `notes_generate` (chord_progression/comping/arpeggio patterns with repeats, octaves, strum, swing, humanize, deterministic seed, and optional Bitwig clip write via `bitwig-core-mcp` `write_clip`), and `notes_transform` (transpose/interval, invert, quantize, swing, humanize, velocity/duration scaling, scale-constrained snapping, optional write). `scale_notes` and `keys_status` are server-specific helpers. `song_plan_*`, `note_expressions_*`, and `project_transpose` are not implemented. Mapping: [`conformance/adapters/keys-mcp.json`](conformance/adapters/keys-mcp.json).

Support: `bitwig-mcp-rs` (`write_chords`/`write_bassline`/`write_arp`/`write_drums`/`write_melody`, `build_song`/`get_song_plan`/`set_song_plan`), `bitwig-api-mcp` (note transforms/generators, `bitwig_build_production`), `bitwig-claude-connector` (`write_bass`/`write_chords`/`write_melody`/`write_euclidean`/`write_voiced_chords`, `chord_library`, `suggest_voicing`, `detect_chords`, `transpose_project`, `make_variation`, `note_expressions`), `daw-mcp` (`batch_create_euclid_pattern`), `beat-twin` (`bitwig_arrangement_plan`, `clip_*_note_expressions`), `March7-code/Bitwig-mcp` (`scene_analyze_harmony`), `keys-mcp` (partial harmony/chord-progression subset with Bitwig write delegation).

### `bitwig-mcp-ext-performance/v0`

Timed performance scripts and automation lanes/recording.

Canonical tools: `perform_plan`, `perform_ramp`, `perform_status`, `perform_abort`, `record_automation`, `automation_lanes_list`, `automation_clip_insert`, `automation_ramp`.

- `perform_plan` schedules a timed live plan; `perform_ramp` ramps a parameter/automation over time; `perform_status`/`perform_abort` observe/abort a running plan.
- `record_automation` records automation from live control/value changes; `automation_lanes_list` and `automation_clip_insert` describe Automation clips; `automation_ramp` writes a linear/ramped segment. Mixing's `automation_get`/`automation_set` remain point-level get/set.

Support: `bitwig-claude-connector` (`perform_plan`/`perform_ramp`/`perform_status`/`perform_abort`), `bitwig-mcp-rs` (`record_automation`), `bitwig-agent` (`automation.lanes.list`, `automation.clips.insert`), `March7-code/Bitwig-mcp` (`automation_ramp_parameter`), `LogicCuteGuy/bitwig-mcp` (`bitwig_automation`).

### `bitwig-mcp-ext-session-snapshots/v0`

Session/project snapshots, diff, rollback and recovery, distinct from Drum profile clip-slot snapshots.

Canonical tools: `session_snapshot_create`, `session_snapshot_get`, `session_snapshot_list`, `session_snapshot_diff`, `session_snapshot_restore`, `session_restore_track_states`, `engine_recover`.

- `session_snapshot_create` captures observable session state (tracks/mixer/scenes/clips/devices as scoped by the server); `get`/`list` inspect snapshots; `diff` compares snapshots; `restore` restores one; `session_restore_track_states` restores track mixer state (and related state) from a snapshot.
- `engine_recover` attempts a documented recovery/restart of the audio/project engine. Servers MUST document snapshot scope, persistence, and what restore does not cover; snapshots without full project serialization MUST NOT be presented as whole-project backups.

Support: `bitwig-claude-connector` (`snapshot`, `reset_track_states`, `engine_recover`), `LogicCuteGuy/bitwig-mcp` (`bitwig_snapshot`), `March7-code/Bitwig-mcp` (`project_snapshot`), `bitwig-agent` (`song.view`/`song.diff`, `project.activateEngine`), `bitwig-api-mcp` (`bitwig_get_session_snapshot`), `MixBridge` (changes journal/rollback/recover).

### `bitwig-mcp-ext-scenes/v0`

Scene lifecycle and Clip Launcher playback / launch state.

Canonical tools: `scenes_create`, `scenes_set`, `scenes_duplicate`, `scenes_delete`, `scenes_move`, `scenes_create_from_playing`, `scenes_stop`, `scenes_select`, `scenes_clips_list`, `scenes_playback_get`, `clip_playback_get`, `clip_playback_set`, `clip_playhead_get`, `clip_launch_options_set`, `clip_length_get`.

- `scenes_create`, `scenes_set` (name/color), `scenes_duplicate`, `scenes_delete`, `scenes_move`, `scenes_create_from_playing`, `scenes_stop`, `scenes_select`, `scenes_clips_list`, `scenes_playback_get` cover scene management and playback state.
- `clip_playback_get`/`set`, `clip_playhead_get`, `clip_launch_options_set` and `clip_length_get` cover launcher clip playback/launch options and length; destructive scene deletes MUST require `overwrite`/confirmation semantics and respect running playback.

Support: `bitwig-api-mcp`, `beat-twin`, `maestro-bridge`, `bitwig-agent` (`scenes.insert/set/duplicate/delete`, `launcher.stop`), `March7-code/Bitwig-mcp` (`scene_manage`, `get_clips_in_scene`), `bitwig-claude-connector` (`set_scene_name`, `scene_from_playing_clips`, `clip_settings`), `WigAI` (`get_clips_in_scene`).

### `bitwig-mcp-ext-library/v0`

Local file/plugin/assets inspection, plugin index, manuals, device reference and bookmarks.

Canonical tools: `library_file_search`, `inspect_midi_file`, `inspect_plugin_file`, `inspect_device_file`, `plugins_list`, `plugin_index_refresh`, `vst_status`, `manual_search`, `manual_section`, `device_manual`, `device_units_get`, `bookmark_add`, `bookmark_list`, `bookmark_remove`.

- `library_file_search` searches a configured local file/content index; `inspect_midi_file`, `inspect_plugin_file`, `inspect_device_file` are read-only header/static inspections (no load/execute). `plugins_list` and `plugin_index_refresh` cover the local plugin inventory; `vst_status` reports VST link/scan status.
- `manual_search`, `manual_section` and `device_manual` retrieve documentation excerpts; `device_units_get` maps normalized/core values to device display units; `bookmark_add`/`list`/`remove` manage user bookmarks. Path operations MUST respect configured roots and sanitize/avoid personal paths in fixtures.

Support: `bitwig-api-mcp` (plugin/device/preset/MIDI/audio file inspection), `bitwig-claude-connector` (`manual_search`/`manual_section`/`device_manual`/`device_units`/`bookmark`/`vst_status`), `LogicCuteGuy/bitwig-mcp` (`bitwig_files`, `bitwig_plugin_health`), `bitwig-control-deck` (`bitwig_plugins`/`refresh_plugin_index`).

### `bitwig-mcp-ext-modding/v0`

Opt-in Patchbay/mod source authoring, build and installation. High risk; MUST be off by default.

Canonical tools: `mod_docs`, `mod_read_file`, `mod_write_file`, `mod_build`, `mod_install`.

- `mod_docs`, `mod_read_file` are read-only; `mod_write_file`, `mod_build` and `mod_install` write/build/install code inside the Bitwig process. Servers MUST document authentication/approval, writable scopes, and that these tools are excluded from untrusted/default tool surfaces.

Support: `openwig` (`mod_docs`, `mod_read_file`, `mod_write_file`, `mod_build`, `mod_install`, off by default).

### `bitwig-mcp-ext-protocol/v0`

MCP protocol-surface and bridge-management capabilities: resources, prompts, event subscriptions and bridge diagnostics.

Canonical tools: `resources_list`, `resource_read`, `prompts_list`, `prompt_get`, `events_subscribe`, `events_unsubscribe`, `bridge_info`, `bridge_ping`, `bridge_log_set`, `bridge_refresh_devices`.

- `resources_list`/`resource_read` and `prompts_list`/`prompt_get` expose the server's MCP resources/prompts as tool-callable equivalents for clients that cannot discover them directly. `events_subscribe`/`unsubscribe` manage change/event notifications; `bridge_info`/`bridge_ping`/`bridge_log_set`/`bridge_refresh_devices` manage the local bridge connection.
- Servers MUST document resource URI schemes, prompt variables, event delivery mechanism (outside tools where applicable), and bridge-management privileges. `bridge_health` remains a server-specific `server_status` diagnostic and is not a canonical protocol tool.

Support: `bitwig-mcp-rs` (resources/prompts), `WeModulate/bitwig-mcp-server` (resources/prompts), `dadavibe/dada-vibe-connector` (prompts/resources/dispatcher), `maestro-bridge` (`subscribe`/`unsubscribe`, `bridge_info`/`bridge_ping`/`bridge_log_set`/`refresh_devices`).

### `bitwig-mcp-ext-governance/v0`

Policy gates, approvals, immutable plans, changes journals and multi-DAW targeting.

Canonical tools: `policy_get`, `plan_create`, `plan_approve`, `plan_status`, `plan_abort`, `changes_journal_get`, `changes_journal_rollback`, `daw_targets_list`, `daw_transfer`.

- `policy_get` reports active write policy/read-only/allow-lists; `plan_create`/`plan_approve`/`plan_status`/`plan_abort` implement immutable execution plans and human/approval gates. `changes_journal_get`/`changes_journal_rollback` expose journal/rollback over guarded writes.
- `daw_targets_list`/`daw_transfer` cover multi-DAW target selection and cross-DAW transfer; Bitwig-only servers MUST return `unsupported_action` for non-Bitwig targets rather than silently targeting Bitwig.

Support: `beat-twin` (policy-gated write classes, pairing/quotas/immutable plans/human confirmation), `daw-mcp` (`get_daws`, cross-DAW `daw` selector/transfer), `MixBridge` (changes journal/rollback/verify/recover), `bitwig-agent`/servers with read-only/profile modes.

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
