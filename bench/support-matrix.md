# Support matrix

**Date:** 2026-12-27

**Basis:** Documentation/source-level review of the surveyed servers (see `https://github.com/Vanuan/awesome-bitwig-mcp/tree/main/reviews`), refreshed against the current DrumsMCP reference implementation changes. This is **not** live verification, **not** schema compatibility, and **not** a conformance claim.

See [`../daw-mcp-core/v0.2.md`](../daw-mcp-core/v0.2.md), [`../profiles/drum-machine.md`](../profiles/drum-machine.md), [`../extensions.md`](../extensions.md), and the granular registry in [`../conformance/tool-matrix.md`](../conformance/tool-matrix.md) for the normative tool definitions.

## Legend

| Symbol | Meaning |
|---|---|
| `●` | Canonical/reference behavior documented (DrumsMCP is the reference for the Drum Machine profile; not necessarily a core tool name match) |
| `◐` | Documented semantic equivalent under a different tool name or abstraction; schema/side effects may differ |
| `?` | Possible via a generic dispatcher, escape hatch, or reflection; no dedicated documented contract, or partial support |
| `○` | Not documented in the reviewed material |
| `—` | Explicitly out of scope for that project's positioning |

## 1. Core tool matrix (`daw-mcp-core/v0.2`)

| Project | `capabilities` | `server_status` | `get_session` | `transport` | `list_tracks` | `list_scenes` | `launch_scene` | `launch_clip` | `read_clip` | `write_clip` | `list_devices` | `set_device_param` | Scored (of 12) | Coverage |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **DrumsMCP** (profile reference) | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | 12 | 100.0% |
| `bitwig-mcp-rs` | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | 12 | 100.0% |
| `bitwig-agent` | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | 12 | 100.0% |
| `agent-bridge-for-bitwig` | ○ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | 11 | 91.7% |
| `bitwig-control-deck` | ○ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ? | ◐ | ◐ | ◐ | ◐ | 10 | 83.3% |
| `LogicCuteGuy/bitwig-mcp` | ? | ◐ | ◐ | ? | ◐ | ? | ? | ? | ? | ? | ◐ | ◐ | 5 | 41.7% |
| `openwig` | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | 12 | 100.0% |
| `bitwig-api-mcp` | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | 12 | 100.0% |
| `maestro-bridge` | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | 12 | 100.0% |
| `bitwig-claude-connector` | ○ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | 11 | 91.7% |
| `WeModulate/bitwig-mcp-server` | ○ | ○ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | ○ | ◐ | ◐ | 5 | 41.7% |
| `daw-mcp` | ○ | ○ | ◐ | ○ | ◐ | ○ | ○ | ? | ◐ | ◐ | ○ | ○ | 4 | 33.3% |
| `beat-twin` | ? | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | 11 | 91.7% |
| `MixBridge` | ○ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | ○ | ◐ | ◐ | 6 | 50.0% |
| `WigAI` | ○ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ◐ | ◐ | 9 | 75.0% |
| `March7-code/Bitwig-mcp` | ○ | ○ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | 10 | 83.3% |
| `CurePortal/bitwig-bridge` | ? | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ? | ? | ◐ | ◐ | 9 | 75.0% |
| `sebbekarlsson/bitwig-claude` | ○ | ○ | ◐ | ○ | ◐ | ○ | ○ | ? | ◐ | ◐ | ○ | ○ | 4 | 33.3% |
| `bedri/bitwig-gemini-mcp` | ○ | ○ | ◐ | ◐ | ◐ | ? | ? | ○ | ○ | ○ | ○ | ○ | 3 | 25.0% |
| `dadavibe/dada-vibe-connector` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | 0 | 0.0% |

**Reading notes:**
- `Scored` counts `●` and `◐` cells (documented support or a documented semantic equivalent); `?` and `○` do not count. Percentages are over the 12 required core tools; optional `track-edit` tools are not scored here because the source review did not record them per project.
- Tool-level cells are projected from the capability-level review: where a project had `●`/`◐` for a capability, each canonical tool in that capability inherits the marker unless section 2 documents a narrower equivalent. Treat this as a readiness indicator, not schema-level verification.
- `capabilities` is the required meta-tool; a project without it is not `declared` even if other tools exist.

## 2. Core tool → documented equivalents

| Core tool | Documented semantic equivalents (examples, not exhaustive) |
|---|---|
| `capabilities` | `bitwig-api-mcp` `bitwig_get_capabilities`; `bitwig-agent` `help`/profiles/`status`; `openwig` `bitwig_methods`/bridge info; `beat-twin` discovery/profile mechanisms; `bitwig-mcp-rs` protocol resource/`status`; `CurePortal` `bitwig_call`/`bitwig_methods`; `dadavibe` dispatcher |
| `server_status` | `bitwig-mcp-rs` `status`; `bitwig-agent` `status`/`context.get`/`diagnostics.get`; `agent-bridge` `bitwig_status`; `control-deck` `bitwig_status`; `LogicCuteGuy` `bitwig_describe`; `openwig` bridge info; `bitwig-api-mcp` `bitwig_get_capabilities`/health; `maestro` `bridge_info`/`bridge_ping`; `claude-connector` `health_check`; `MixBridge` `mixbridge_context`; `WigAI` `status`; `CurePortal` `bitwig_ping`; `beat-twin` `bitwig_session_inspect`; `bitwig-claude`/`March7` no dedicated health |
| `get_session` | `bitwig-mcp-rs` `get_project`/`get_track`/`get_song_plan`; `bitwig-agent` `tracks.list`/`launcher.list`/`status`/`project.read`; `agent-bridge` `bitwig_tracks`/`bitwig_launcher`; `control-deck` `bitwig_tracks`/`bitwig_clips`/`bitwig_status`; `LogicCuteGuy` `bitwig_read_project`/`bitwig_files`; `openwig` `bitwig_project`/methods; `bitwig-api-mcp` `bitwig_get_session_snapshot`; `maestro` `list_tracks`/`list_scenes`/`get_transport`/`get_slot_states`; `claude-connector` `get_session`/`project_state`; `WeModulate` `get_project_info`/`get_tracks_info`; `daw-mcp` `get_project_info`/`list_tracks`/`batch_list_clips`; `beat-twin` `bitwig_session_inspect`/`project_get_summary`/`track_list`; `MixBridge` `daw_snapshot`/`daw_project`; `WigAI` `list_tracks`/`list_scenes`/`get_clips_in_scene`; `March7` `project_snapshot`; `CurePortal` `track.list`/`scene.list`/`cursor.get`/`transport.get`; `sebbe` `get_project`; `bedri` `get_state` |
| `transport` | `bitwig-mcp-rs` `transport`/`set_transport`; `bitwig-agent` `transport.get`/`transport.set`; `agent-bridge` `bitwig_transport`; `control-deck` `bitwig_transport`; `bitwig-api-mcp` `bitwig_transport`/`bitwig_continue_transport`/`bitwig_restart_transport`; `maestro` `play`/`stop`/`toggle_play`/`record`/`set_tempo`; `claude-connector` `transport`/`get_transport`/`set_transport`; `WeModulate` `play`/`stop`/`set_tempo`; `beat-twin` `transport_*`; `MixBridge` `daw_transport`; `WigAI` `transport_start`/`transport_stop`; `March7` `transport_start`/`transport_stop`/`transport_set_tempo`/`transport_set_time_signature`; `CurePortal` `bitwig_transport`/`transport.*`; `bedri` `play`/`stop`/`record`/`set_tempo`/`toggle_loop`/`launch_scene`; `openwig` `bitwig_transport`; `LogicCuteGuy` via `bitwig_actions`/eval |
| `list_tracks` | `bitwig-mcp-rs` `get_track`/`get_project`; `bitwig-agent` `tracks.list`/`tracks.get`; `agent-bridge` `bitwig_tracks`; `control-deck` `bitwig_tracks`; `bitwig-api-mcp` `bitwig_list_tracks`/`bitwig_get_track`; `maestro` `list_tracks`/`get_track`; `claude-connector` `get_session`/`get_track`; `WeModulate` `get_tracks_info`; `daw-mcp` `list_tracks`; `beat-twin` `track_list`/`track_bank_get_status`; `MixBridge` `daw_snapshot`/`daw_devices`; `WigAI` `list_tracks`/`get_track_details`; `March7` `list_tracks`/`get_track_details`; `CurePortal` `track.list`; `sebbe` `get_project`; `bedri` `get_state`; `openwig` methods; `LogicCuteGuy` `bitwig_read_project` |
| `set_track_state` (optional `track-edit`) | DrumsMCP/`bitwig-core-mcp` `set_track_state` (mute/solo/armed, normalized `volume` `0..1` with `volumeDisplayed` dB, `pan` `-1..1` with `panDisplayed` percent, `expected_name` guard, readback verification); `bitwig-mcp-rs` `set_track`; `bitwig-agent` `tracks.set`; `agent-bridge` `bitwig_set_track`; `control-deck` `bitwig_set_track_mix`; `bitwig-api-mcp` `bitwig_set_track_property`; `maestro` `set_track_volume`/`set_track_pan`/`set_track_mute`/`set_track_solo`/`set_track_arm`; `bitwig-claude-connector` `set_track`; `beat-twin` `track_selected_set_*`/`track_bank_set_*`; `WeModulate`/`bedri` basic track volume/pan/mute/solo; `CurePortal` `track.set` |
| `list_scenes` / `launch_scene` | `bitwig-mcp-rs` `create_scene`/`scene_action`; `bitwig-agent` `scenes.list`/`scenes.launch`; `agent-bridge` `bitwig_launcher`/`bitwig_edit_scene`/`bitwig_launch`; `control-deck` `bitwig_launch_scene`; `bitwig-api-mcp` `bitwig_list_scenes`/`bitwig_launch_scene`; `maestro` `list_scenes`/`launch_scene`; `claude-connector` `launch`/`set_scene_name`/`scene_from_playing_clips`; `beat-twin` `scene_list`/`scene_launch`/`scene_create`; `WigAI` `list_scenes`/`session_launchSceneByIndex`/`session_launchSceneByName`; `March7` `list_scenes`/`scene_manage`; `CurePortal` `scene.list`/`scene.launch`; `bedri` `launch_scene`; `openwig` methods; `LogicCuteGuy` via eval/actions |
| `launch_clip` | `bitwig-mcp-rs` `clip_action`/`create_clip`; `bitwig-agent` `clips.launch`; `agent-bridge` `bitwig_launch`/`bitwig_launcher`; `bitwig-api-mcp` `bitwig_launch_clip`; `maestro` `launch_clip`; `claude-connector` `launch`/`stop_clips`; `beat-twin` `clip_launch`; `WigAI` `launch_clip`; `March7` `launch_launcher_clip`; `CurePortal` `clip.launch`; `openwig` launcher methods; `LogicCuteGuy` via eval; `control-deck` not clearly documented |
| `read_clip` / `write_clip` | `bitwig-mcp-rs` `read_notes`/`write_notes`/`write_drums`; `bitwig-agent` `notes.get`/`notes.set`; `agent-bridge` `bitwig_read_clip`/`bitwig_write_clip`/`bitwig_edit_clip`; `control-deck` `bitwig_clip_notes`/`bitwig_create_note_clip`; `bitwig-api-mcp` `bitwig_get_notes`/`bitwig_set_notes`/`bitwig_set_absolute_midi_note`; `maestro` `get_notes`/`set_notes`/`toggle_step`/`set_step`; `claude-connector` `get_clip_notes`/`write_notes`/`write_drums`/`edit_clip`; `beat-twin` `clip_get_notes`/`clip_set_notes`; `daw-mcp` `batch_get_notes`/`batch_set_notes`; `March7` `note_read`/`note_add`/`note_update`; `sebbe` `get_selected_clip`/`create_arranger_clip`; `CurePortal` `clip.write`/`clip.clear` (write only; no read); `openwig` note/event methods; `LogicCuteGuy` via eval |
| `list_devices` / `set_device_param` | `bitwig-mcp-rs` `list_devices`/`set_device_param(s)`; `bitwig-agent` `devices.list`/`parameters.set`; `agent-bridge` `bitwig_devices`/`bitwig_device_parameters`/`bitwig_set_device_parameters`; `control-deck` `bitwig_devices`/`bitwig_set_device_parameter`/`bitwig_remote_controls`; `LogicCuteGuy` `bitwig_plugin_params`/`bitwig_plugin_state`; `openwig` plugin/device methods; `bitwig-api-mcp` `bitwig_list_devices`/`bitwig_get_parameter`/`bitwig_set_parameter`; `maestro` `list_devices`/`set_param`; `claude-connector` `list_devices`/`get_device`/`set_param`/`deep_set`; `beat-twin` `device_list`/`device_set_remote_control`; `MixBridge` `daw_devices`/`daw_parameters`/`daw_set_parameter`; `WigAI` `get_selected_device_parameters`/`set_selected_device_parameter`; `March7` `get_device_details`/`device_set_remote_controls`; `CurePortal` `device.remotes`/`device.set_param`; `WeModulate` `get_device_parameters`/`set_device_parameter` |

## 3. Drum Machine profile tool matrix (`bitwig-drum-mcp-profile/v0`)

| Project | `inspect_drum_kit` | `set_drum_params` | `read_drum_pattern` | `write_drum_pattern` | `import_clip` | `delete_clip` | `restore_snapshot` | `list_snapshots` | `print_slot_to_arrangement` | `assign_drum_machine` | `list_native_devices` | `insert_pad_device` | `delete_pad_device` | `load_sample_to_pad` | `inspect_pad_params` | `set_pad_param` | `read_clip_notes` | `adjust_drum_pattern` | `edit_clip_notes` | `clip_properties` | `inspect_pad_bank` | `select_pad_bank` | `scroll_pad_bank` | `clear_pad_mutes` | `clear_pad_solos` | `list_drum_kits` | `load_drum_kit_preset` | `focus_drum_kit` | `get_pad_triggers` | Scored (of 29) | Coverage |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **DrumsMCP** (profile reference) | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | 29 | 100.0% |
| `bitwig-mcp-rs` | ○ | ◐ | ◐ | ◐ | ○ | ? | ○ | ○ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | 8 | 27.6% |
| `bitwig-agent` | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | 12 | 41.4% |
| `agent-bridge-for-bitwig` | ○ | ◐ | ◐ | ◐ | ○ | ? | ○ | ○ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | 8 | 27.6% |
| `bitwig-control-deck` | ○ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | 9 | 31.0% |
| `LogicCuteGuy/bitwig-mcp` | ? | ? | ? | ? | ◐ | ? | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ? | ? | ? | ? | ? | ○ | ○ | ○ | ○ | 4 | 13.8% |
| `openwig` | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | 11 | 37.9% |
| `bitwig-api-mcp` | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | 11 | 37.9% |
| `maestro-bridge` | ◐ | ◐ | ◐ | ◐ | ○ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | 10 | 34.5% |
| `bitwig-claude-connector` | ? | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ? | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | 12 | 41.4% |
| `WeModulate/bitwig-mcp-server` | ○ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | 5 | 17.2% |
| `daw-mcp` | ○ | ○ | ◐ | ◐ | ○ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | 3 | 10.3% |
| `beat-twin` | ◐ | ◐ | ◐ | ◐ | ○ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | 10 | 34.5% |
| `MixBridge` | ◐ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | 7 | 24.1% |
| `WigAI` | ○ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | 5 | 17.2% |
| `March7-code/Bitwig-mcp` | ○ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | 8 | 27.6% |
| `CurePortal/bitwig-bridge` | ◐ | ◐ | ? | ? | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | 7 | 24.1% |
| `sebbekarlsson/bitwig-claude` | ○ | ○ | ◐ | ◐ | ○ | ○ | ○ | ○ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | 3 | 10.3% |
| `bedri/bitwig-gemini-mcp` | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | 0 | 0.0% |
| `dadavibe/dada-vibe-connector` | ? | ? | ? | ? | ? | ? | ○ | ○ | ? | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ? | ? | ? | ? | ? | ○ | ○ | ○ | ○ | 0 | 0.0% |

**Reading notes:**
- `Scored` counts `●` and `◐` cells; percentages are over the 29 canonical Drum Machine profile tools. `●` means reference-level DrumsMCP behavior; other `◐`/`?` markers mean generic overlap or partial coverage.
- Tool-level cells are projected from the capability-level review (for example a `◐` on `drum-grid` marks both `read_drum_pattern` and `write_drum_pattern` as documented generic equivalents); use section 4 for per-tool counts and the conformance registry for fixture definitions.
- `drum-grid` `◐` means generic note/clip read/write; only DrumsMCP documents the step-grid ASCII grammar and dual grid/`.bwmcp` write path.
- `kit-inspect`/`kit-params` `◐` means a generic device/pad API; no other server documents kit-specific pad-name resolution.
- `snapshots` in non-reference projects refers to snapshot-like tools with different scope (`bitwig_snapshot`, `snapshot`/`reset_track_states`).
- `arrangement-print` `◐` means a documented arrangement recording/apply workflow, not necessarily the real-time/offline launcher-print contract.
- `pad-devices`, `pad-params`, `pattern-edit`, and `clip-properties` are newer optional profile capabilities exercised by the reference implementation; other servers' generic device/note tools are not counted as support without kit-specific pad semantics.
- Newly canonized `kit-presets`, `focus_drum_kit`, and `pad-triggers` columns are reference-level additions; non-reference projects are marked `○` until a targeted review confirms equivalent behavior.

## 4. Per-tool documented coverage

Coverage is the number of surveyed projects with documented support (`●` or `◐`) divided by all 20 surveyed projects. This is the per-tool view of the same capability-review projection used above.

| Profile | Tool | Capability | Documented projects (of 20) | Coverage |
|---|---|---|---:|---:|
| `daw-mcp-core/v0.2` | `capabilities` | `capabilities` | 6 | 30.0% |
| `daw-mcp-core/v0.2` | `server_status` | `health` | 14 | 70.0% |
| `daw-mcp-core/v0.2` | `get_session` | `session` | 19 | 95.0% |
| `daw-mcp-core/v0.2` | `transport` | `transport` | 16 | 80.0% |
| `daw-mcp-core/v0.2` | `list_tracks` | `tracks` | 19 | 95.0% |
| `daw-mcp-core/v0.2` | `list_scenes` | `scenes` | 13 | 65.0% |
| `daw-mcp-core/v0.2` | `launch_scene` | `scenes` | 13 | 65.0% |
| `daw-mcp-core/v0.2` | `launch_clip` | `clip-slots` | 12 | 60.0% |
| `daw-mcp-core/v0.2` | `read_clip` | `clip-notes` | 13 | 65.0% |
| `daw-mcp-core/v0.2` | `write_clip` | `clip-notes` | 13 | 65.0% |
| `daw-mcp-core/v0.2` | `list_devices` | `devices` | 16 | 80.0% |
| `daw-mcp-core/v0.2` | `set_device_param` | `devices` | 16 | 80.0% |
| `bitwig-drum-mcp-profile/v0` | `inspect_drum_kit` | `kit-inspect` | 8 | 40.0% |
| `bitwig-drum-mcp-profile/v0` | `set_drum_params` | `kit-params` | 15 | 75.0% |
| `bitwig-drum-mcp-profile/v0` | `read_drum_pattern` | `drum-grid` | 13 | 65.0% |
| `bitwig-drum-mcp-profile/v0` | `write_drum_pattern` | `drum-grid` | 13 | 65.0% |
| `bitwig-drum-mcp-profile/v0` | `import_clip` | `import` | 7 | 35.0% |
| `bitwig-drum-mcp-profile/v0` | `delete_clip` | `delete` | 8 | 40.0% |
| `bitwig-drum-mcp-profile/v0` | `restore_snapshot` | `snapshots` | 3 | 15.0% |
| `bitwig-drum-mcp-profile/v0` | `list_snapshots` | `snapshots` | 3 | 15.0% |
| `bitwig-drum-mcp-profile/v0` | `print_slot_to_arrangement` | `arrangement-print` | 9 | 45.0% |
| `bitwig-drum-mcp-profile/v0` | `assign_drum_machine` | `pad-devices` | 1 | 5.0% |
| `bitwig-drum-mcp-profile/v0` | `list_native_devices` | `pad-devices` | 1 | 5.0% |
| `bitwig-drum-mcp-profile/v0` | `insert_pad_device` | `pad-devices` | 1 | 5.0% |
| `bitwig-drum-mcp-profile/v0` | `delete_pad_device` | `pad-devices` | 1 | 5.0% |
| `bitwig-drum-mcp-profile/v0` | `load_sample_to_pad` | `pad-devices` | 1 | 5.0% |
| `bitwig-drum-mcp-profile/v0` | `inspect_pad_params` | `pad-params` | 1 | 5.0% |
| `bitwig-drum-mcp-profile/v0` | `set_pad_param` | `pad-params` | 1 | 5.0% |
| `bitwig-drum-mcp-profile/v0` | `read_clip_notes` | `pattern-edit` | 1 | 5.0% |
| `bitwig-drum-mcp-profile/v0` | `adjust_drum_pattern` | `pattern-edit` | 1 | 5.0% |
| `bitwig-drum-mcp-profile/v0` | `edit_clip_notes` | `pattern-edit` | 1 | 5.0% |
| `bitwig-drum-mcp-profile/v0` | `clip_properties` | `clip-properties` | 1 | 5.0% |
| `bitwig-drum-mcp-profile/v0` | `inspect_pad_bank` | `pad-bank` | 8 | 40.0% |
| `bitwig-drum-mcp-profile/v0` | `select_pad_bank` | `pad-bank` | 15 | 75.0% |
| `bitwig-drum-mcp-profile/v0` | `scroll_pad_bank` | `pad-bank` | 15 | 75.0% |
| `bitwig-drum-mcp-profile/v0` | `clear_pad_mutes` | `pad-bank` | 15 | 75.0% |
| `bitwig-drum-mcp-profile/v0` | `clear_pad_solos` | `pad-bank` | 15 | 75.0% |
| `bitwig-drum-mcp-profile/v0` | `list_drum_kits` | `kit-presets` | 1 | 5.0% |
| `bitwig-drum-mcp-profile/v0` | `load_drum_kit_preset` | `kit-presets` | 1 | 5.0% |
| `bitwig-drum-mcp-profile/v0` | `focus_drum_kit` | `pad-bank` | 1 | 5.0% |
| `bitwig-drum-mcp-profile/v0` | `get_pad_triggers` | `pad-triggers` | 1 | 5.0% |

## 5. Reference implementation tool coverage (actual inventories, mappings applied)

This table is derived from the actual MCP tool inventories of the reference servers (`drum-mcp/server.py`, `bitwig-core-mcp` `server.py`, `voice-mcp/server.py`) resolved through the canonical registry, reference-server mappings in [`../conformance/tool-matrix.json`](../conformance/tool-matrix.json), and the per-server semantic adapter manifests in [`../conformance/adapters/`](../conformance/adapters/README.md). Cells are canonical tools present / canonical tools defined by the profile, with percentage; core uses the 12 required tools and notes optional `track-edit` separately. This is a tool-inventory count, not fixture-level conformance.

| Profile / extension | Canonical tools | DrumsMCP | bitwig-core-mcp | voice-mcp |
|---|---:|---|---|---|
| `daw-mcp-core/v0.2` (required) | 12 | 12/12 (100.0%) | 12/12 (100.0%); track-edit 4/4 | 1/12 (8.3%) |
| `bitwig-drum-mcp-profile/v0` | 29 | 25/29 (86.2%) | 0/29 (0.0%) | 0/29 (0.0%) |
| `bitwig-mcp-ext-dsp/v0` | 11 | 9/11 (81.8%) | 0/11 (0.0%) | 3/11 (27.3%) |
| `bitwig-mcp-ext-async/v0` | 2 | 2/2 (100.0%) | 0/2 (0.0%) | 2/2 (100.0%) |
| `bitwig-mcp-ext-matching/v0` | 5 | 1/5 (20.0%) | 1/5 (20.0%) | 1/5 (20.0%) |
| `bitwig-mcp-ext-arrangement/v0` | 34 | 0/34 (0.0%) | 11/34 (32.4%) | 0/34 (0.0%) |
| `bitwig-mcp-ext-measurement/v0` | 19 | 0/19 (0.0%) | 1/19 (5.3%) | 0/19 (0.0%) |
| `bitwig-mcp-ext-project/v0` | 11 | 1/11 (9.1%) | 1/11 (9.1%) | 1/11 (9.1%) |
| `bitwig-mcp-ext-discovery/v0` | 4 | 1/4 (25.0%) | 1/4 (25.0%) | 1/4 (25.0%) |
| `bitwig-mcp-ext-polymer-polygrid/v0` | 13 | 0/13 (0.0%) | 13/13 (100.0%) | 0/13 (0.0%) |
| `bitwig-mcp-ext-mixing/v0` | 26 | 0/26 (0.0%) | 5/26 (19.2%) + `set_track_state` (partial `mixer_set_track`) | 0/26 (0.0%) |
| `bitwig-mcp-ext-devices/v0` | 56 | 0/56 (0.0%) | 13/56 (23.2%) | 0/56 (0.0%) |
| `bitwig-mcp-ext-ui/v0` | 19 | 4/19 (21.1%) | 4/19 (21.1%) | 0/19 (0.0%) |
| `bitwig-mcp-ext-actions/v0` | 4 | 0/4 (0.0%) | 2/4 (50.0%) | 0/4 (0.0%) |

Note: `bitwig-mcp-ext-discovery/v0` counts only the shared `capabilities` meta-tool; discovery extension advertisement is separate. Contract extensions with no tools (audio-warp, verification) and extensions with zero inventory matches are omitted. For the expanded profiles, denominator increases reflect newly canonized tools from [`capability-gaps.md`](capability-gaps.md).

`bass-mcp` (reference for `bitwig-mcp-ext-bass/v0`, not a column above) implements all 7 bass-extension tools (`bass_harmonic_forensics`, `bass_stereo_forensics`, `bass_pitchtrack`, `bass_transcribe`, `bass_transcribe_qa`, `bass_ab_measure`, `bass_ab_compare`) plus the shared `dsp_status` diagnostic (owned by `bitwig-mcp-ext-dsp/v0`; counted as 1/11 for that catalog).

`keys-mcp` (harmony/keys reference for `bitwig-mcp-ext-composition/v0`, not a column above) implements 5/11 composition tools (`chord_library`, `chord_suggest`, `chord_detect`, `notes_generate`, `notes_transform`) plus the shared `capabilities` meta-tool. It covers chord progressions/voicings/voice leading, arpeggio/comping generation, chord detection, and note transforms with optional Bitwig clip writes via `bitwig-core-mcp`; `song_plan_*`, `note_expressions_*`, and `project_transpose` are not implemented.

## 6. Extension support summary

Tool-level prior art for the matching workflow is categorized by canonical extension ownership and deduplicated in [`prior-art.md`](prior-art.md).

| Extension profile | Projects with documented support / equivalents |
|---|---|
| `bitwig-mcp-ext-dsp/v0` | DrumsMCP (extraction, analysis, comparison, matching, sample search, beat-wave analyze/synthesize); `voice-mcp` (vocal offset/alignment); `bitwig-claude-connector`; `LogicCuteGuy/bitwig-mcp`; `MixBridge`; `bitwig-mcp-rs`; `bitwig-api-mcp`; `maestro-bridge` (audio-probe script only) |
| `bitwig-mcp-ext-async/v0` | DrumsMCP; `voice-mcp`; `bitwig-agent`; `bitwig-api-mcp`; `beat-twin` (orchestration/gateway plans) |
| `bitwig-mcp-ext-audio-warp/v0` | DrumsMCP; `voice-mcp`; `LogicCuteGuy/bitwig-mcp`; `openwig`; `bitwig-agent`; `bitwig-claude-connector` |
| `bitwig-mcp-ext-matching/v0` | `list_audio_files` implemented by DrumsMCP and `voice-mcp` (scoped roots + `fileId` handles; multi-root `subdir` resolution and cross-package duplicate suppression); `bitwig-core-mcp` exposes the helper, not an MCP tool; canonical `list_project_audio_references` (`media`) implemented by `bitwig-core-mcp`. `get_arrangement`, `bounce_clip_to_wav`, and `set_audio_clip_offset` have no reference implementation yet; adjacent support in `bitwig-agent`, `bitwig-mcp-rs`, `bitwig-claude-connector`, `LogicCuteGuy/bitwig-mcp`, `openwig`, `MixBridge`. |
| `bitwig-mcp-ext-bass/v0` | `bass-mcp` (reference implementation: all 7 tools plus shared `dsp_status`; offline forensics/transcription/QA and render-backed A/B tuning paired with `bitwig-core-mcp` transport/Polymer/Poly Grid control). |
| `bitwig-mcp-ext-arrangement/v0` | `bitwig-agent`; `bitwig-mcp-rs`; `bitwig-claude-connector`; `openwig`; `LogicCuteGuy/bitwig-mcp`; `bitwig-api-mcp`; `beat-twin`; `March7-code/Bitwig-mcp`; `sebbekarlsson/bitwig-claude`; DrumsMCP/`bitwig-core-mcp` (5.2 reflection clip-container/audio-event read (`clips_get`), edit (`clips_set`/`clips_fades_set`/`clips_stretch`), `clips_analyze_lengths`, `clips_trim_to_audio`, offline/realtime `print_slot_to_arrangement`; hidden group-child Arrangement clip read and source print via group-child selectors; cue-marker `markers_list`/`markers_insert`/`markers_set`/`markers_delete` via bridge 1.27.0; reference mappings in `conformance/tool-matrix.json`). `daw-mcp` explicitly out of scope. |
| `bitwig-mcp-ext-grid/v0` | `bitwig-agent`; `openwig`; `LogicCuteGuy/bitwig-mcp`; `bitwig-claude-connector`; DrumsMCP (experimental 5.2 pad-grid reflection only) |
| `bitwig-mcp-ext-polymer-polygrid/v0` | DrumsMCP/`bitwig-mcp-backend` (5.2 voicing/modulation reflection and experimental module-grid endpoint); `bitwig-core-mcp` (`get_device_voicing`/`set_device_voicing`, `inspect_device_modulation`/`assign_device_modulation`, experimental `polygrid_inspect`/`polygrid_build_patch`/`polygrid_add_module`/`polygrid_move_module`/`polygrid_connect`/`polygrid_disconnect`/`polygrid_set_param`/`polygrid_set_curve`/`polygrid_set_setting`); related `bitwig-agent`/`openwig` Grid/modulator tools |
| `bitwig-mcp-ext-modulators/v0` | `bitwig-agent`; `openwig`; `maestro-bridge` (partial); `bitwig-api-mcp` (partial); DrumsMCP/`bitwig-core-mcp` (partial 5.2 reflection: `inspect_device_modulation` → `modulators_get`, `assign_device_modulation` → `modulators_map`; sources/mappings/parameter table; mapping upsert and `amount=0` zeroing; no insert/delete/unmap/steps). `bitwig-claude-connector` documents inability to read/add/route modulators. |
| `bitwig-mcp-ext-devices/v0` | `bitwig-mcp-rs`; `bitwig-agent`; `agent-bridge-for-bitwig`; `bitwig-control-deck`; `LogicCuteGuy/bitwig-mcp`; `openwig`; `bitwig-api-mcp`; `maestro-bridge`; `bitwig-claude-connector`; `beat-twin`; `MixBridge`; `WigAI`; `March7-code/Bitwig-mcp`; `CurePortal/bitwig-bridge`; `WeModulate/bitwig-mcp-server`; `dadavibe` (dispatcher); DrumsMCP (pad-scoped devices and `list_native_devices`); DrumsMCP/`bitwig-core-mcp` (partial: active-page remote-control discovery via `set_device_param(page_index=…, param_name=nonmatching)`, `devices_delete`, `get_device_voicing`/`set_device_voicing` → `devices_state_get`/`devices_state_set`, nested Instrument-Layer toolset `devices_layer_list`/`add`/`set`/`device_insert`/`param_get`/`param_set`/`automation_set` via bridge 1.26.1; `list_presets` → partial `presets_search` scanning factory installed-packages, user Library, and additive `BITWIG_ASSET_ROOTS` with newest-package dedupe and `rhodes`/`electric-piano`/`e-piano`/`sub`/`bass`/`delay`/`filter` aliases; `insert_device` → partial `devices_insert`/`presets_load` inserting native devices by name/UUID from the `list_native_devices` index via `InsertionPoint.insertBitwigDevice(UUID)` or `.bwpreset`/`.bwdevice` via `InsertionPoint.insertFile` at bridge `POST /v1/devices/insert` (alias `/v1/track/device`), supporting start/end/index positions, settlement, device selection, page-0 remote-control readback, and structured `device_not_found`/`ambiguous_device`/`preset_not_found`/`ambiguous_preset` errors) |
| `bitwig-mcp-ext-mixing/v0` | `bitwig-mcp-rs`; `bitwig-agent`; `agent-bridge-for-bitwig`; `bitwig-control-deck`; `bitwig-api-mcp`; `maestro-bridge`; `bitwig-claude-connector`; `beat-twin`; `LogicCuteGuy/bitwig-mcp`; `openwig`; `WeModulate`; `bedri`; `CurePortal/bitwig-bridge`; DrumsMCP/`bitwig-core-mcp` (`mixer_get_track` via bridge `GET /v1/track/state`; `mixer_set_track` partial via `set_track_state`/`POST /v1/track/state` for mute/solo/armed, normalized `volume` `0..1` with dB display, and `pan` `-1..1` with percent display; `mixer_track_tree` via `GET /v1/flat/tracks` including hidden group children; `mixer_group_tracks`/`mixer_ungroup_tracks`/`mixer_move_track` via 5.2/6.1 reflection) |
| `bitwig-mcp-ext-measurement/v0` | `MixBridge`; `bitwig-claude-connector`; `LogicCuteGuy/bitwig-mcp`; `bitwig-mcp-rs`; `bitwig-api-mcp`; DrumsMCP/`bitwig-core-mcp` (`render_audio_to_wav` → `capture_audio_range` realtime Arrangement-range capture; not offline render; DSP belongs to DSP extension); `maestro-bridge` (audio-probe script) |
| `bitwig-mcp-ext-midi/v0` | `bitwig-mcp-rs`; `beat-twin`; `bitwig-api-mcp`; `maestro-bridge`; `LogicCuteGuy/bitwig-mcp`; `dadavibe` (dispatcher) |
| `bitwig-mcp-ext-project/v0` | `bitwig-mcp-rs`; `bitwig-agent`; `LogicCuteGuy/bitwig-mcp`; `openwig`; `beat-twin`; `MixBridge`; `bitwig-api-mcp` (partial); DrumsMCP/`bitwig-core-mcp`/`voice-mcp` (`get_project`) |
| `bitwig-mcp-ext-discovery/v0` | `beat-twin`; `bitwig-agent`; `openwig`; `bitwig-api-mcp` (registry search) |
| `bitwig-mcp-ext-escape/v0` | `LogicCuteGuy/bitwig-mcp`; `openwig`; `CurePortal/bitwig-bridge`; `bitwig-api-mcp`; `bitwig-agent` (generic call) |
| `bitwig-mcp-ext-ui/v0` | `bitwig-claude-connector`; `bitwig-api-mcp`; `beat-twin`; `maestro-bridge`; `bitwig-control-deck`; `March7-code/Bitwig-mcp` (piano-roll images); DrumsMCP/`bitwig-core-mcp` (`get_panels`/`set_panels`, `get_view_context`/`set_view_context`, and Drum profile pad-bank focus) |
| `bitwig-mcp-ext-verification/v0` | `agent-bridge-for-bitwig`; `bitwig-control-deck`; `bitwig-agent`; `beat-twin`; `MixBridge`; `LogicCuteGuy/bitwig-mcp`; `bitwig-api-mcp`; DrumsMCP |
| `bitwig-mcp-ext-settings/v0` | `bitwig-api-mcp`; `maestro-bridge`; `beat-twin`; `March7-code/Bitwig-mcp`; `bitwig-agent` (`project.key.*`); `bitwig-claude-connector`; `LogicCuteGuy/bitwig-mcp` (`bitwig_groove`) |
| `bitwig-mcp-ext-actions/v0` | `bitwig-mcp-rs`; `bitwig-agent`; `agent-bridge-for-bitwig`; `bitwig-control-deck`; `bitwig-claude-connector`; `maestro-bridge`; `bitwig-api-mcp`; `beat-twin`; `LogicCuteGuy/bitwig-mcp`; DrumsMCP/`bitwig-core-mcp` partial (`actions_list` via bridge `GET /v1/app/actions` and `actions_invoke` via `POST /v1/app/action`; no bulk/history tools) |
| `bitwig-mcp-ext-composition/v0` | `bitwig-mcp-rs`; `bitwig-api-mcp`; `bitwig-claude-connector`; `daw-mcp`; `beat-twin`; `March7-code/Bitwig-mcp` (`scene_analyze_harmony`); `keys-mcp` (partial: harmony/chord-progression `chord_library`/`chord_suggest`/`chord_detect`, `notes_generate` chord-progression/comping/arpeggio patterns, and `notes_transform`; optional write via `bitwig-core-mcp`; no song plans/note expressions/project transpose) |
| `bitwig-mcp-ext-performance/v0` | `bitwig-claude-connector` (`perform_*`); `bitwig-mcp-rs` (`record_automation`); `bitwig-agent` (automation lanes/clips); `March7-code/Bitwig-mcp` (`automation_ramp_parameter`); `LogicCuteGuy/bitwig-mcp` |
| `bitwig-mcp-ext-session-snapshots/v0` | `bitwig-claude-connector`; `LogicCuteGuy/bitwig-mcp`; `March7-code/Bitwig-mcp`; `bitwig-agent`; `bitwig-api-mcp` (session snapshot read); `MixBridge` (changes journal/rollback/recover) |
| `bitwig-mcp-ext-scenes/v0` | `bitwig-api-mcp`; `beat-twin`; `maestro-bridge`; `bitwig-agent`; `March7-code/Bitwig-mcp`; `bitwig-claude-connector`; `WigAI` (`get_clips_in_scene`) |
| `bitwig-mcp-ext-library/v0` | `bitwig-api-mcp` (file/plugin/device/preset/MIDI inspection); `bitwig-claude-connector` (manuals/device_manual/device_units/bookmark/VST); `LogicCuteGuy/bitwig-mcp` (`bitwig_files`, `bitwig_plugin_health`); `bitwig-control-deck` (plugin index) |
| `bitwig-mcp-ext-modding/v0` | `openwig` (off by default) |
| `bitwig-mcp-ext-protocol/v0` | `bitwig-mcp-rs`; `WeModulate/bitwig-mcp-server`; `dadavibe/dada-vibe-connector`; `maestro-bridge` (events/bridge management) |
| `bitwig-mcp-ext-governance/v0` | `beat-twin` (policies/approvals/plans); `daw-mcp` (multi-DAW); `MixBridge` (journal/rollback); `bitwig-agent` and servers with read-only/profile modes |
