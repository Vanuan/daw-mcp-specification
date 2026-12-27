# Tool conformance matrix

**Registry:** [`tool-matrix.json`](tool-matrix.json)  
**Status:** Draft  
**Date:** 2026-12-27
**Core:** `daw-mcp-core/v0.2`

This is the granular, machine-readable denominator for conformance scoring. Every canonical tool from the core profile, optional profiles, and extensions is listed under its owning profile/extension with its capability, tier, and kind. A tool defined by more than one profile (currently `capabilities`, shared by core and discovery) is listed in each defining profile and deduplicated in [Section 5](#5-tools-shared-across-profiles). The JSON registry is the source of truth for the tables below and for result-record scoring.

Reference-server tool names that are aliases or partial equivalents of canonical tools are recorded in [Section 7](#7-reference-server-tool--canonical-mappings). Resolve server tools to canonical tools before computing percentages.

A server implements a subset of these tools. Percentages are computed from the cells a server claims/fixtures exercise, not from the entire catalog, so a small server is not penalised for tools it never advertises. See [Scoring](#6-scoring) for the formulas.

## 1. Profile summary

| Profile / extension | Type | Canonical tools | Required / baseline | Capability- or extension-scoped |
|---|---|---:|---:|---:|
| `daw-mcp-core/v0.2` | core | 16 | 12 | 4 |
| `bitwig-drum-mcp-profile/v0` | profile | 29 | 2 | 27 |
| `bitwig-mcp-ext-dsp/v0` | extension | 11 | 0 | 11 |
| `bitwig-mcp-ext-async/v0` | extension | 2 | 0 | 2 |
| `bitwig-mcp-ext-audio-warp/v0` | extension | 0 | 0 | 0 |
| `bitwig-mcp-ext-matching/v0` | extension | 5 | 0 | 5 |
| `bitwig-mcp-ext-bass/v0` | extension | 7 | 0 | 7 |
| `bitwig-mcp-ext-arrangement/v0` | extension | 34 | 0 | 34 |
| `bitwig-mcp-ext-grid/v0` | extension | 5 | 0 | 5 |
| `bitwig-mcp-ext-modulators/v0` | extension | 8 | 0 | 8 |
| `bitwig-mcp-ext-devices/v0` | extension | 56 | 0 | 56 |
| `bitwig-mcp-ext-mixing/v0` | extension | 26 | 0 | 26 |
| `bitwig-mcp-ext-measurement/v0` | extension | 19 | 0 | 19 |
| `bitwig-mcp-ext-midi/v0` | extension | 21 | 0 | 21 |
| `bitwig-mcp-ext-project/v0` | extension | 11 | 0 | 11 |
| `bitwig-mcp-ext-discovery/v0` | extension | 4 | 0 | 4 |
| `bitwig-mcp-ext-escape/v0` | extension | 11 | 0 | 11 |
| `bitwig-mcp-ext-ui/v0` | extension | 19 | 0 | 19 |
| `bitwig-mcp-ext-verification/v0` | extension | 0 | 0 | 0 |
| `bitwig-mcp-ext-settings/v0` | extension | 12 | 0 | 12 |
| `bitwig-mcp-ext-actions/v0` | extension | 4 | 0 | 4 |
| `bitwig-mcp-ext-composition/v0` | extension | 11 | 0 | 11 |
| `bitwig-mcp-ext-performance/v0` | extension | 8 | 0 | 8 |
| `bitwig-mcp-ext-session-snapshots/v0` | extension | 7 | 0 | 7 |
| `bitwig-mcp-ext-scenes/v0` | extension | 15 | 0 | 15 |
| `bitwig-mcp-ext-library/v0` | extension | 14 | 0 | 14 |
| `bitwig-mcp-ext-modding/v0` | extension | 5 | 0 | 5 |
| `bitwig-mcp-ext-protocol/v0` | extension | 10 | 0 | 10 |
| `bitwig-mcp-ext-governance/v0` | extension | 9 | 0 | 9 |
| `bitwig-mcp-ext-polymer-polygrid/v0` | extension | 13 | 0 | 13 |

Total canonical tool entries: **392** across **30** profiles/extensions, representing **391** unique tool names (the extra entries are shared tools such as `capabilities` in core and discovery). Cross-profile references are recorded separately and are not double-counted.

## 2. Core profile (`daw-mcp-core/v0.2`)

| Tool | Capability | Tier | Kind | Notes |
|---|---|---|---|---|
| `capabilities` | `meta` | required | read | also in `bitwig-mcp-ext-discovery/v0` |
| `server_status` | `health` | required | read |  |
| `get_session` | `session` | required | read |  |
| `transport` | `transport` | required | read-write |  |
| `list_tracks` | `tracks` | required | read |  |
| `list_scenes` | `scenes` | required | read |  |
| `launch_clip` | `clip-slots` | required | write |  |
| `launch_scene` | `scenes` | required | write |  |
| `read_clip` | `clip-notes` | required | read |  |
| `write_clip` | `clip-notes` | required | write | only `Instrument`/`Hybrid` tracks accept note clips; incompatible track types fail with `incompatible_track_type` before any slot mutation; supplied `track_name` resolves strictly (`track_not_found`, no index fallback) |
| `list_devices` | `devices` | required | read |  |
| `set_device_param` | `devices` | required | write |  |
| `create_track` | `track-edit` | optional | write | optional capability; applicable only when `track-edit` is advertised |
| `duplicate_track` | `track-edit` | optional | write | optional capability; applicable only when `track-edit` is advertised |
| `remove_track` | `track-edit` | optional | write | optional capability; applicable only when `track-edit` is advertised |
| `set_track_state` | `track-edit` | optional | write | optional capability; applicable only when `track-edit` is advertised |

## 3. Drum Machine profile (`bitwig-drum-mcp-profile/v0`)

| Tool | Capability | Tier | Kind | Notes |
|---|---|---|---|---|
| `inspect_drum_kit` | `kit-inspect` | baseline | read | baseline for a profile claim |
| `set_drum_params` | `kit-params` | optional | write | applicable when the capability is advertised |
| `read_drum_pattern` | `drum-grid` | baseline | read | baseline for a profile claim |
| `write_drum_pattern` | `drum-grid` | optional | write | applicable when the capability is advertised; returns `perPadCounts`/`patternSpanBeats`/`warnings`; `repeat_grid=true` tiles a grid across `length_beats` before swing/per-pad/humanize; short grids emit `grid_shorter_than_length` |
| `import_clip` | `import` | optional | write | applicable when the capability is advertised; also referenced by `bitwig-mcp-ext-audio-warp/v0` |
| `delete_clip` | `delete` | optional | write | applicable when the capability is advertised |
| `restore_snapshot` | `snapshots` | optional | write | applicable when the capability is advertised |
| `list_snapshots` | `snapshots` | optional | read | applicable when the capability is advertised |
| `print_slot_to_arrangement` | `arrangement-print` | optional | write-async | applicable when the capability is advertised |
| `assign_drum_machine` | `pad-devices` | optional | write | applicable when the capability is advertised |
| `list_drum_kits` | `kit-presets` | optional | read | applicable when the capability is advertised |
| `load_drum_kit_preset` | `kit-presets` | optional | write | applicable when the capability is advertised |
| `list_native_devices` | `pad-devices` | optional | read | applicable when the capability is advertised |
| `insert_pad_device` | `pad-devices` | optional | write | applicable when the capability is advertised |
| `delete_pad_device` | `pad-devices` | optional | write | applicable when the capability is advertised |
| `load_sample_to_pad` | `pad-devices` | optional | write | applicable when the capability is advertised |
| `inspect_pad_params` | `pad-params` | optional | read | applicable when the capability is advertised |
| `set_pad_param` | `pad-params` | optional | write | applicable when the capability is advertised |
| `read_clip_notes` | `pattern-edit` | optional | read | applicable when the capability is advertised |
| `adjust_drum_pattern` | `pattern-edit` | optional | write | applicable when the capability is advertised |
| `edit_clip_notes` | `pattern-edit` | optional | write | applicable when the capability is advertised |
| `clip_properties` | `clip-properties` | optional | read-write | applicable when the capability is advertised |
| `inspect_pad_bank` | `pad-bank` | optional | read | applicable when the capability is advertised |
| `select_pad_bank` | `pad-bank` | optional | write | applicable when the capability is advertised |
| `scroll_pad_bank` | `pad-bank` | optional | write | applicable when the capability is advertised |
| `focus_drum_kit` | `pad-bank` | optional | write | applicable when the capability is advertised |
| `clear_pad_mutes` | `pad-bank` | optional | write | applicable when the capability is advertised |
| `clear_pad_solos` | `pad-bank` | optional | write | applicable when the capability is advertised |
| `get_pad_triggers` | `pad-triggers` | optional | read | applicable when the capability is advertised |

## 4. Extensions

### `bitwig-mcp-ext-dsp/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `dsp_status` | — | optional | read |
| `extract_drum_pattern` | — | optional | read |
| `push_drum_pattern_to_bitwig` | — | optional | write |
| `analyze_vocal_offset` | — | optional | read |
| `align_vocal_track` | — | optional | write |
| `analyze_audio` | — | optional | read |
| `compare_tracks` | — | optional | read |
| `match_audio` | — | optional | read |
| `search_samples` | — | optional | read |
| `analyze_beat_wave` | — | optional | read |
| `synthesize_beat_wave` | — | optional | write |

### `bitwig-mcp-ext-async/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `start_job` | — | optional | write-async |
| `get_job_status` | — | optional | read |

### `bitwig-mcp-ext-audio-warp/v0`

No canonical tools (contract/reference-only extension).

References: `align_vocal_track` (owner `bitwig-mcp-ext-dsp/v0`), `import_clip` (owner `bitwig-drum-mcp-profile/v0`).

Cross-cutting contract for the .bwmcp audio-warp output and core import_clip; no unique canonical tools.

### `bitwig-mcp-ext-matching/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `list_audio_files` | `media` | optional | read |
| `list_project_audio_references` | `media` | optional | read |
| `get_arrangement` | `arrangement` | optional | read |
| `bounce_clip_to_wav` | `render` | optional | write |
| `set_audio_clip_offset` | `arrangement` | optional | write |

### `bitwig-mcp-ext-bass/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `bass_harmonic_forensics` | `forensics` | optional | read |
| `bass_stereo_forensics` | `forensics` | optional | read |
| `bass_pitchtrack` | `forensics` | optional | read |
| `bass_transcribe` | `transcription` | optional | read |
| `bass_transcribe_qa` | `transcription` | optional | read |
| `bass_ab_measure` | `ab` | optional | write |
| `bass_ab_compare` | `ab` | optional | write |

References: `dsp_status` (owner `bitwig-mcp-ext-dsp/v0`), `capture_audio_range` (owner `bitwig-mcp-ext-measurement/v0`, realtime capture dependency for the `ab` tools). Normative contract: [`../extensions/bass.md`](../extensions/bass.md).

### `bitwig-mcp-ext-arrangement/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `arranger_list` | — | optional | read |
| `arranger_selection_get` | — | optional | read |
| `arranger_selection_set` | — | optional | write |
| `arranger_time` | — | optional | read-write |
| `markers_list` | — | optional | read |
| `markers_insert` | — | optional | write |
| `markers_set` | — | optional | write |
| `markers_delete` | — | optional | write |
| `clips_insert` | — | optional | write |
| `clips_import` | — | optional | write |
| `clips_move` | — | optional | write |
| `clips_copy` | — | optional | write |
| `clips_set` | — | optional | write |
| `clips_delete` | — | optional | write |
| `clips_split` | — | optional | write |
| `clips_consolidate` | — | optional | write |
| `clips_quantize` | — | optional | write |
| `clips_transpose` | — | optional | write |
| `clips_launch` | — | optional | write |
| `clips_record` | — | optional | write |
| `clips_transform` | — | optional | write |
| `clips_slice` | — | optional | write |
| `clips_stretch` | — | optional | write |
| `clips_fades_set` | — | optional | write |
| `clips_get` | — | optional | read |
| `clips_analyze_lengths` | — | optional | read |
| `clips_trim_to_audio` | — | optional | write |
| `record_arrangement` | — | optional | write |
| `export_audio` | — | optional | write |
| `export_midi` | — | optional | write |
| `markers_launch` | — | optional | write |
| `markers_jump` | — | optional | write |
| `clips_gain` | — | optional | write |
| `arranger_apply_scenes` | — | optional | write |

### `bitwig-mcp-ext-grid/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `grid_describe` | — | optional | read |
| `grid_export` | — | optional | read |
| `grid_apply` | — | optional | write |
| `grid_render` | — | optional | write |
| `grid_probe` | — | optional | read |

### `bitwig-mcp-ext-modulators/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `modulators_list` | — | optional | read |
| `modulators_describe` | — | optional | read |
| `modulators_get` | — | optional | read |
| `modulators_insert` | — | optional | write |
| `modulators_delete` | — | optional | write |
| `modulators_map` | — | optional | write |
| `modulators_unmap` | — | optional | write |
| `modulators_steps_set` | — | optional | write |

### `bitwig-mcp-ext-devices/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `devices_list` | — | optional | read |
| `devices_get` | — | optional | read |
| `devices_insert` | — | optional | write |
| `devices_delete` | — | optional | write |
| `devices_move` | — | optional | write |
| `devices_duplicate` | — | optional | write |
| `devices_set_param` | — | optional | write |
| `devices_set_params` | — | optional | write |
| `devices_state_get` | — | optional | read |
| `devices_state_set` | — | optional | write |
| `presets_search` | — | optional | read |
| `presets_load` | — | optional | write |
| `samples_search` | — | optional | read |
| `samples_load` | — | optional | write |
| `browser_search` | — | optional | read |
| `browser_load` | — | optional | write |
| `devices_replace` | — | optional | write |
| `devices_select` | — | optional | write |
| `devices_chain_list` | — | optional | read |
| `devices_chain_enter` | — | optional | write |
| `devices_chain_navigate` | — | optional | write |
| `devices_layer_list` | — | optional | read |
| `devices_layer_set` | — | optional | write |
| `devices_layer_add` | — | optional | write |
| `devices_layer_device_insert` | — | optional | write |
| `devices_layer_param_get` | — | optional | read |
| `devices_layer_param_set` | — | optional | write |
| `devices_layer_automation_set` | — | optional | write |
| `devices_remote_list` | — | optional | read |
| `devices_remote_define` | — | optional | write |
| `devices_remote_delete` | — | optional | write |
| `devices_remote_pages_list` | — | optional | read |
| `devices_remote_page_select` | — | optional | write |
| `devices_sidechain_get` | — | optional | read |
| `devices_sidechain_set` | — | optional | write |
| `devices_sampler_get` | — | optional | read |
| `devices_sampler_set` | — | optional | write |
| `devices_sampler_slices_edit` | — | optional | write |
| `devices_sampler_zones_set` | — | optional | write |
| `devices_param_bind` | — | optional | write |
| `devices_param_increment` | — | optional | write |
| `devices_param_reset` | — | optional | write |
| `devices_plugin_health` | — | optional | read |
| `browser_open` | — | optional | write |
| `browser_state` | — | optional | read |
| `browser_filter_set` | — | optional | write |
| `browser_select` | — | optional | write |
| `browser_navigate` | — | optional | write |
| `browser_commit` | — | optional | write |
| `browser_cancel` | — | optional | write |
| `presets_save` | — | optional | write |
| `presets_inspect` | — | optional | read |
| `presets_audition` | — | optional | write |
| `preset_index_refresh` | — | optional | write |
| `samples_preview` | — | optional | write |
| `samples_suggest` | — | optional | read |

### `bitwig-mcp-ext-mixing/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `mixer_get_track` | — | optional | read |
| `mixer_set_track` | — | optional | write |
| `mixer_get_master` | — | optional | read |
| `mixer_set_master` | — | optional | write |
| `mixer_get_send` | — | optional | read |
| `mixer_set_send` | — | optional | write |
| `mixer_get_return` | — | optional | read |
| `mixer_set_return` | — | optional | write |
| `automation_get` | — | optional | read |
| `automation_set` | — | optional | write |
| `mixer_group_tracks` | — | optional | write |
| `mixer_ungroup_tracks` | — | optional | write |
| `mixer_move_track` | — | optional | write |
| `mixer_track_properties_set` | — | optional | write |
| `mixer_routing_get` | — | optional | read |
| `mixer_routing_set` | — | optional | write |
| `mixer_select_track` | — | optional | write |
| `mixer_bank_scroll` | — | optional | write |
| `mixer_track_tree` | — | optional | read |
| `mixer_bounce_track` | — | optional | write |
| `mixer_clear_solo` | — | optional | write |
| `mixer_unmute_all` | — | optional | write |
| `mixer_unarm_all` | — | optional | write |
| `mixer_gain_stage` | — | optional | read |
| `mixer_mastering_chain` | — | optional | write |
| `mixer_recipe` | — | optional | write |

### `bitwig-mcp-ext-measurement/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `measure_levels` | — | optional | read |
| `measure_master` | — | optional | read |
| `measure_file` | — | optional | read |
| `compare_reference` | — | optional | read |
| `classify_audio` | — | optional | read |
| `capture_audio` | — | optional | write |
| `capture_audio_range` | — | optional | write |
| `analyze_master` | — | optional | read |
| `check_tuning` | — | optional | read |
| `fix_tuning` | — | optional | write |
| `masking_report` | — | optional | read |
| `masking_fix` | — | optional | write |
| `mix_audit` | — | optional | read |
| `ab_test` | — | optional | read |
| `references_list` | — | optional | read |
| `references_add` | — | optional | write |
| `references_remove` | — | optional | write |
| `references_compare` | — | optional | read |
| `read_pcm` | — | optional | read |

### `bitwig-mcp-ext-midi/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `send_midi` | — | optional | write |
| `send_sysex` | — | optional | write |
| `program_change` | — | optional | write |
| `hardware_program_change` | — | optional | write |
| `hardware_set` | — | optional | write |
| `note_on` | — | optional | write |
| `note_off` | — | optional | write |
| `note_play` | — | optional | write |
| `midi_send_raw` | — | optional | write |
| `note_input_set_mpe` | — | optional | write |
| `note_input_set_key_translation` | — | optional | write |
| `note_input_set_velocity_translation` | — | optional | write |
| `note_input_assign_expression` | — | optional | write |
| `midi_panic` | — | optional | write |
| `note_input_set_latch` | — | optional | write |
| `note_input_map_aftertouch` | — | optional | write |
| `note_input_set_source` | — | optional | write |
| `note_input_get` | — | optional | read |
| `midi_status` | — | optional | read |
| `note_play_on_track` | — | optional | write |
| `midi_playing_get` | — | optional | read |

### `bitwig-mcp-ext-project/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `get_project` | — | optional | read |
| `project_save` | — | optional | write |
| `project_save_as` | — | optional | write |
| `project_open` | — | optional | write |
| `project_read` | — | optional | read |
| `project_collect` | — | optional | write |
| `dawproject_export` | — | optional | write |
| `dawproject_import` | — | optional | write |
| `project_list` | — | optional | read |
| `project_analyze` | — | optional | read |
| `project_report` | — | optional | read |

### `bitwig-mcp-ext-discovery/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `search_tools` | — | optional | read |
| `call_tool` | — | optional | read-write |
| `help` | — | optional | read |
| `capabilities` | — | optional | read |

### `bitwig-mcp-ext-escape/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `bitwig_eval` | — | optional | read-write |
| `bitwig_call` | — | optional | read-write |
| `bitwig_methods` | — | optional | read |
| `js` | — | optional | read-write |
| `eval` | — | optional | read-write |
| `api_list_handles` | — | optional | read |
| `api_inspect` | — | optional | read |
| `api_read` | — | optional | read |
| `api_query` | — | optional | read |
| `api_set_value` | — | optional | write |
| `api_invoke` | — | optional | write |

### `bitwig-mcp-ext-ui/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `read_window_text` | — | optional | read |
| `ui_layout` | — | optional | read |
| `look_at_bitwig` | — | optional | read |
| `edit_action` | — | optional | write |
| `last_clicked` | — | optional | read |
| `editor_show_clip` | — | optional | write |
| `editor_zoom` | — | optional | write |
| `panel_set_visibility` | — | optional | write |
| `get_panels` | — | optional | read |
| `set_panels` | — | optional | write |
| `get_view_context` | — | optional | read |
| `set_view_context` | — | optional | write |
| `device_window_open` | — | optional | write |
| `device_view_set` | — | optional | write |
| `cursor_select` | — | optional | write |
| `cursor_navigate` | — | optional | write |
| `cursor_state_get` | — | optional | read |
| `clipboard_action` | — | optional | write |
| `piano_roll_render` | — | optional | read |

### `bitwig-mcp-ext-verification/v0`

No canonical tools (contract/reference-only extension).

Cross-cutting result/guard contract (verification, expected_value, expected_chain, preconditions, snapshot/rollback journal); no canonical tools.

### `bitwig-mcp-ext-settings/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `transport_settings_get` | — | optional | read |
| `transport_settings_set` | — | optional | write |
| `transport_navigate` | — | optional | write |
| `project_settings_get` | — | optional | read |
| `project_settings_set` | — | optional | write |
| `groove_get` | — | optional | read |
| `groove_set` | — | optional | write |
| `workspace_get` | — | optional | read |
| `workspace_set` | — | optional | write |
| `app_settings_get` | — | optional | read |
| `app_settings_set` | — | optional | write |
| `app_settings_list` | — | optional | read |

### `bitwig-mcp-ext-actions/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `actions_list` | — | optional | read |
| `actions_invoke` | — | optional | write |
| `actions_invoke_on_tracks` | — | optional | write |
| `history_list` | — | optional | read |

### `bitwig-mcp-ext-composition/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `notes_transform` | — | optional | write |
| `notes_generate` | — | optional | write |
| `chord_detect` | — | optional | read |
| `chord_library` | — | optional | read |
| `chord_suggest` | — | optional | read |
| `note_expressions_get` | — | optional | read |
| `note_expressions_set` | — | optional | write |
| `song_plan_get` | — | optional | read |
| `song_plan_set` | — | optional | write |
| `song_plan_build` | — | optional | write |
| `project_transpose` | — | optional | write |

### `bitwig-mcp-ext-performance/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `perform_plan` | — | optional | write |
| `perform_ramp` | — | optional | write |
| `perform_status` | — | optional | read |
| `perform_abort` | — | optional | write |
| `record_automation` | — | optional | write |
| `automation_lanes_list` | — | optional | read |
| `automation_clip_insert` | — | optional | write |
| `automation_ramp` | — | optional | write |

### `bitwig-mcp-ext-session-snapshots/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `session_snapshot_create` | — | optional | write |
| `session_snapshot_get` | — | optional | read |
| `session_snapshot_list` | — | optional | read |
| `session_snapshot_diff` | — | optional | read |
| `session_snapshot_restore` | — | optional | write |
| `session_restore_track_states` | — | optional | write |
| `engine_recover` | — | optional | write |

### `bitwig-mcp-ext-scenes/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `scenes_create` | — | optional | write |
| `scenes_set` | — | optional | write |
| `scenes_duplicate` | — | optional | write |
| `scenes_delete` | — | optional | write |
| `scenes_move` | — | optional | write |
| `scenes_create_from_playing` | — | optional | write |
| `scenes_stop` | — | optional | write |
| `scenes_select` | — | optional | write |
| `scenes_clips_list` | — | optional | read |
| `scenes_playback_get` | — | optional | read |
| `clip_playback_get` | — | optional | read |
| `clip_playback_set` | — | optional | write |
| `clip_playhead_get` | — | optional | read |
| `clip_launch_options_set` | — | optional | write |
| `clip_length_get` | — | optional | read |

### `bitwig-mcp-ext-library/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `library_file_search` | — | optional | read |
| `inspect_midi_file` | — | optional | read |
| `inspect_plugin_file` | — | optional | read |
| `inspect_device_file` | — | optional | read |
| `plugins_list` | — | optional | read |
| `plugin_index_refresh` | — | optional | write |
| `vst_status` | — | optional | read |
| `manual_search` | — | optional | read |
| `manual_section` | — | optional | read |
| `device_manual` | — | optional | read |
| `device_units_get` | — | optional | read |
| `bookmark_add` | — | optional | write |
| `bookmark_list` | — | optional | read |
| `bookmark_remove` | — | optional | write |

### `bitwig-mcp-ext-modding/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `mod_docs` | — | optional | read |
| `mod_read_file` | — | optional | read |
| `mod_write_file` | — | optional | write |
| `mod_build` | — | optional | write |
| `mod_install` | — | optional | write |

### `bitwig-mcp-ext-protocol/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `resources_list` | — | optional | read |
| `resource_read` | — | optional | read |
| `prompts_list` | — | optional | read |
| `prompt_get` | — | optional | read |
| `events_subscribe` | — | optional | write |
| `events_unsubscribe` | — | optional | write |
| `bridge_info` | — | optional | read |
| `bridge_ping` | — | optional | read |
| `bridge_log_set` | — | optional | write |
| `bridge_refresh_devices` | — | optional | write |

### `bitwig-mcp-ext-governance/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `policy_get` | — | optional | read |
| `plan_create` | — | optional | write |
| `plan_approve` | — | optional | write |
| `plan_status` | — | optional | read |
| `plan_abort` | — | optional | write |
| `changes_journal_get` | — | optional | read |
| `changes_journal_rollback` | — | optional | write |
| `daw_targets_list` | — | optional | read |
| `daw_transfer` | — | optional | write |

### `bitwig-mcp-ext-polymer-polygrid/v0`

| Tool | Capability tag | Tier | Kind |
|---|---|---|---|
| `polymer_voicing_get` | `polymer` | optional | read |
| `polymer_voicing_set` | `polymer` | optional | write |
| `polymer_modulation_get` | `polymer` | optional | read |
| `polymer_modulation_set` | `polymer` | optional | write |
| `polygrid_inspect` | `polygrid` | optional | read |
| `polygrid_build_patch` | `polygrid` | optional | write |
| `polygrid_add_module` | `polygrid` | optional | write |
| `polygrid_move_module` | `polygrid` | optional | write |
| `polygrid_connect` | `polygrid` | optional | write |
| `polygrid_disconnect` | `polygrid` | optional | write |
| `polygrid_set_param` | `polygrid` | optional | write |
| `polygrid_set_curve` | `polygrid` | optional | write |
| `polygrid_set_setting` | `polygrid` | optional | write |

## 5. Tools shared across profiles

| Tool | Profiles | Note |
|---|---|---|
| `capabilities` | `daw-mcp-core/v0.2`, `bitwig-mcp-ext-discovery/v0` | Counted in every profile that defines it |
| `align_vocal_track` | `bitwig-mcp-ext-dsp/v0` (referenced by `bitwig-mcp-ext-audio-warp/v0`) | Reference only; not double-counted in the referencing profile |
| `import_clip` | `bitwig-drum-mcp-profile/v0` (referenced by `bitwig-mcp-ext-audio-warp/v0`) | Reference only; not double-counted in the referencing profile |
| `dsp_status` | `bitwig-mcp-ext-dsp/v0` (referenced by `bitwig-mcp-ext-bass/v0`) | Reference only; not double-counted in the referencing profile |
| `capture_audio_range` | `bitwig-mcp-ext-measurement/v0` (referenced by `bitwig-mcp-ext-bass/v0`) | Reference only; `ab` render/capture dependency; not double-counted |

## 6. Scoring

### 6.1 Applicable tool set

For a server `S` and profile/extension `P`:

- **Core:** all `required` tools plus `optional` tools whose capability is advertised by `S` (for example `track-edit`). A missing required tool is a failure; an unadvertised optional capability is excluded from the denominator.
- **Profile:** all `baseline` tools plus `optional` tools whose profile capability is advertised by `S`.
- **Extension:** the canonical extension tools claimed/exposed by `S` when the extension is advertised; if `S` does not advertise the extension, its tool set is empty and not scored. Use `catalogPercent` to compare against the full extension catalog.

Before computing `applicable`, resolve each server tool to a canonical tool name: a direct match wins; otherwise use `mappings` in [`tool-matrix.json`](tool-matrix.json) (`exact`, `partial`, or `server-specific`). `server-specific` tools (for example `bridge_health` → `server_status`) are diagnostic extras and are not counted as canonical tools. `partial` mappings mark the canonical tool as implemented but do not silently promote it to `pass`; only passing fixtures do that.

Let `applicable(S, P)` be that set. For each tool `T`:

```text
status(S, T) ∈ { pass, partial, fail, unsupported, not_run, not_applicable }
toolPercent(S, P)      = 100 * (count of T in applicable(S, P) with status pass) / |applicable(S, P)|
catalogPercent(S, P)   = 100 * (count of T in canonicalTools(P) with status pass) / |canonicalTools(P)|
implementationPercent(S, P) = 100 * (count of T in applicable(S, P) present in tools/list or resolved by a mapping) / |applicable(S, P)|
```

### 6.2 Across profiles per tool

For each tool `T` and server `S`:

```text
defining(T)            = { P : T ∈ canonicalTools(P) }
applicableProfiles(T)  = { P ∈ defining(T) : P is advertised by S or P is the core }
toolProfilePercent(S,T)= 100 * (count of P ∈ applicableProfiles(T) with status(S,T,P) == pass)
                          / |applicableProfiles(T)|
```

A tool shared by multiple profiles (for example `capabilities` in core and the discovery extension) contributes to each defining profile when applicable. Tools referenced by a contract extension (`align_vocal_track` and `import_clip` in audio-warp, `dsp_status` and `capture_audio_range` in bass) keep their canonical owner and are not double-counted.

### 6.3 Status vocabulary

| Status | Meaning |
|---|---|
| `pass` | All required fixtures for the tool passed. |
| `partial` | Some fixtures passed, others failed/skipped/errored (extensions may allow partial claims). |
| `fail` | A required fixture failed or errored. |
| `unsupported` | The capability/extension is not advertised; allowed for optional parts, counted as 0 in fixed-denominator percentages. |
| `not_run` | Tool is advertised/defined but no fixture was executed; not counted as pass. |
| `not_applicable` | Excluded from the applicable denominator (unadvertised optional capability/extension). |

Result records store this matrix under `results.matrix`; see [`../bench/results/README.md`](../bench/results/README.md).

## 7. Reference-server tool → canonical mappings

These mappings let the granular matrix recognize reference-implementation tool names. A `partial` match counts as implemented for `implementationPercent` and must still pass fixtures to become `pass`; a `server-specific` match is not a canonical tool and is excluded from profile denominators. For executable per-server resolution (tool/argument/action mapping and optional output normalizers), see the semantic adapter manifests in [`adapters/`](adapters/README.md); the evaluator applies one with `run_eval.py --adapter` and records it in the result record.

| Reference tool | Canonical tool | Profile / extension | Match | Notes |
|---|---|---|---|---|
| `list_arranger_clips` | `arranger_list` | `bitwig-mcp-ext-arrangement/v0` | partial | Enriched with trackEndBeat, sourceFilePath, displayName, includeEvents, hidden group-child/flat selectors, and a write guard. |
| `list_group_children` | `mixer_track_tree` | `bitwig-mcp-ext-mixing/v0` | server-specific | Helper for the bridge's fixed initialized group-child bank; `mixer_track_tree` lists all nested tracks and parent groups. |
| `inspect_clip_container` | `clips_get` | `bitwig-mcp-ext-arrangement/v0` | partial | Unified Launcher/unselected-Arrangement/selected clip-container readback with guard. |
| `inspect_audio_events` | `clips_get` | `bitwig-mcp-ext-arrangement/v0` | partial | Audio-event readback with sourceFilePath, clip-local bounds, and guard. |
| `edit_clip_container` | `clips_set` | `bitwig-mcp-ext-arrangement/v0` | partial | Public play/loop/name edits; 5.2 reflection timeline move/resize with overlap protection. |
| `edit_audio_event_mix_and_fades` | `clips_fades_set`, `clips_set` | `bitwig-mcp-ext-arrangement/v0` | partial | Gain/pan/pitch/reverse/fade/timing/RAW trim and expression curves; atomic validation. |
| `set_audio_stretch_and_tempo` | `clips_stretch` | `bitwig-mcp-ext-arrangement/v0` | partial | Atomic mode+tempo plus warp/formant/transient flags and single Undo step. |
| `analyze_clip_lengths` | `clips_analyze_lengths` | `bitwig-mcp-ext-arrangement/v0` | exact | PCM-EOF/audible-tail reconciliation, warp projection, safe-to-trim reasons, recommended trim, guard. |
| `trim_arranger_clip_to_audio` | `clips_trim_to_audio` | `bitwig-mcp-ext-arrangement/v0` | exact | Dry-run-first overhang trim (audible/decoded_eof, optional snap_beats); never extends. |
| `get_device_voicing` | `polymer_voicing_get` | `bitwig-mcp-ext-polymer-polygrid/v0` | partial | Generic device voicing wrapper; Polymer/Poly Grid Inspector voicing fields. |
| `set_device_voicing` | `polymer_voicing_set` | `bitwig-mcp-ext-polymer-polygrid/v0` | partial | Generic device voicing wrapper; UI-chain write of Inspector voices/voice mode/retrigger/note priority. |
| `inspect_device_modulation` | `polymer_modulation_get` | `bitwig-mcp-ext-polymer-polygrid/v0` | partial | 5.2 reflection modulation snapshot; sources/mappings plus internal parameter table. |
| `assign_device_modulation` | `polymer_modulation_set` | `bitwig-mcp-ext-polymer-polygrid/v0` | partial | 5.2 reflection mapping upsert in raw target units; amount=0 zeroes. |
| `render_audio_to_wav` | `capture_audio_range` | `bitwig-mcp-ext-measurement/v0` | partial | Realtime PipeWire/Pulse monitor capture of an Arrangement beat range with solo/trim/restore; not offline render. |
| `bridge_health` | `server_status` | `daw-mcp-core/v0.2` | server-specific | Server-specific raw bridge diagnostic (host/API/importer/transport); not part of the core universe. |
| `set_track_state` | `mixer_set_track` | `bitwig-mcp-ext-mixing/v0` | partial | Core track-edit state write also covers `mixer_set_track`: mute/solo/armed, normalized volume 0..1 with dB display, pan -1..1 with percent display, expected_name guard, readback verification. |
| `scroll_drum_pad_bank` | `select_pad_bank` | `bitwig-drum-mcp-profile/v0` | partial | Absolute bank targeting via pad_key (0..127) or bank_start (0..112); waits for DrumPadBank + UI pad-grid scroll to settle, ensures Device panel visibility, returns UI focus fields. |
| `list_presets` | `presets_search` | `bitwig-mcp-ext-devices/v0` | partial | Scans factory installed-packages, user Library, and additive `BITWIG_ASSET_ROOTS` for `.bwpreset` files; newest-package dedupe; name/path/device/pack/category/kind/source with `rhodes`/`ep`/`electric-piano`/`e-piano`/`wurly`/`keys`/`pad`/`sub`/`bass` aliases and keyboard/bass category preference; limit default 25. |
| `insert_device` | `devices_insert`, `presets_load` | `bitwig-mcp-ext-devices/v0` | partial | Native device name/UUID from the `list_native_devices` index via `InsertionPoint.insertBitwigDevice(UUID)`, or `.bwpreset`/`.bwdevice` via `InsertionPoint.insertFile` (`POST /v1/devices/insert`, alias `/v1/track/device`); `position` start/end/index; waits for settlement, selects device, resets page 0, returns verified device info plus initial remote-control page; structured errors; never loads a random fallback. |

## 8. Bridge-only endpoints

These bridge HTTP endpoints exist in the reference backend but have no canonical MCP tool wrapper in the reference servers:

| Endpoint | Canonical target | Match | Notes |
|---|---|---|---|
| `/v1/devices/insert` | `devices_insert/presets_load` | partial | Native device insertion by UUID (`InsertionPoint.insertBitwigDevice`) or `.bwpreset`/`.bwdevice` file (`InsertionPoint.insertFile`) with start/end/index `position`, settlement, device selection, page-0 remote-control readback; wrapped by `bitwig-core-mcp` `insert_device` (partial `devices_insert`/`presets_load` mapping). Also served at `/v1/track/device`. |
| `/v1/track/device` | `devices_insert/presets_load` | partial | Backwards-compatible alias of `/v1/devices/insert`; wrapped by `bitwig-core-mcp` `insert_device`. |
| `/v1/track/group` | `mixer_group_tracks` | exact | Group tracks into a new Group track via 5.2/6.1 reflection; wrapped by `bitwig-core-mcp` `mixer_group_tracks` (bridge 1.23.0). |
| `/v1/track/ungroup` | `mixer_ungroup_tracks` | exact | Ungroup one Group track via 5.2/6.1 reflection; wrapped by `bitwig-core-mcp` `mixer_ungroup_tracks` (bridge 1.23.0). |
| `/v1/track/move` | `mixer_move_track` | exact | Move one track into an existing Group track via 5.2/6.1 reflection; wrapped by `bitwig-core-mcp` `mixer_move_track` (bridge 1.23.0). |
| `/v1/arranger/clip/notes` | `clips_set` | bridge-only | Writes notes into the selected Arrangement clip; no MCP wrapper in the reference servers. |
| `/v1/5.2/pad/grid` | `polygrid_inspect/polygrid_*` | partial | Experimental 5.2 module-grid reflection; specified by bitwig-mcp-ext-polymer-polygrid/v0 (track-device or Drum Machine pad target; polygrid_build_patch composes repeated calls). |
| `/v1/track/drum-machine` | `assign_drum_machine/load_drum_kit_preset` | exact | Inserts a Drum Machine; with `presetPath` loads a factory `.bwpreset`, waits for pads, scrolls/focuses the populated bank, and returns pads/padMap (bridge 1.34.0). |
| `/v1/kit/focus` | `focus_drum_kit` | exact | Selects track/device, ensures Device panel, scrolls/focuses the visible 16-pad bank and UI pad-grid widget, selects the pad in the editor (bridge 1.32.0). |
| `/v1/track/drum-pad/scroll` | `select_pad_bank` | partial | Absolute bank scroll via padKey or bankStart; wrapped by drum-mcp `scroll_drum_pad_bank` (bridge 1.32.0). |
| `/v1/track/drum-pad/triggers` | `get_pad_triggers` | exact | Note-on trigger latch per absolute pad key; optional clear, wrapped by drum-mcp `get_pad_triggers` (bridge 1.31.0). |
| `/v1/panels` | `get_panels/set_panels` | exact | Panel layout preset and document-panel visibility toggles with readback verification; wrapped by drum-mcp and bitwig-core-mcp (bridge 1.33.0). |
| `/v1/view/context` | `get_view_context/set_view_context` | exact | Clip Launcher vs Arranger visibility, panel layout, and optional track/slot focus; wrapped by drum-mcp and bitwig-core-mcp (bridge 1.35.0). |

