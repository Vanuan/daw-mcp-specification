# Support matrix: `bitwig-mcp-core/v0` and extensions

**Date:** 2026-12-22  
**Basis:** Documentation/source-level review of the surveyed servers (see `awesome-bitwig-mcp/reviews/`). This is **not** live verification and **not** a claim of schema compatibility.

## Legend

| Symbol | Meaning |
|---|---|
| `●` | Reference implementation of the canonical tool semantics (DrumsMCP) |
| `◐` | Documented semantic equivalent under a different tool name or abstraction; schema/side effects may differ |
| `?` | Possible via a generic dispatcher, escape hatch, or reflection; no dedicated documented contract |
| `○` | Not documented in the reviewed material |
| `—` | Explicitly out of scope for that project's positioning |

## 1. Core capability matrix

Rows are projects; columns are `bitwig-mcp-core/v0` capabilities (`health`, `transport`, `tracks`, `clip-slots`, `drum-grid`, `kit-inspect`, `kit-params`, `snapshots`, `arrangement-print`, `import`, `delete`).

| Project | health | transport | tracks | clip-slots | drum-grid | kit-inspect | kit-params | snapshots | arrangement-print | import | delete |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **DrumsMCP** (reference) | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| `bitwig-mcp-rs` | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ◐ | ○ | ◐ | ○ | ? |
| `bitwig-agent` | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ◐ | ◐ | ◐ |
| `agent-bridge-for-bitwig` | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ◐ | ○ | ◐ | ○ | ? |
| `bitwig-control-deck` | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ◐ | ○ | ◐ | ◐ | ○ |
| `LogicCuteGuy/bitwig-mcp` | ◐ | ? | ◐ | ◐ | ? | ? | ? | ◐ | ◐ | ◐ | ? |
| `openwig` | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ◐ | ◐ |
| `bitwig-api-mcp` | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ◐ | ◐ |
| `maestro-bridge` | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ◐ |
| `bitwig-claude-connector` | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ |
| `WeModulate/bitwig-mcp-server` | ○ | ◐ | ◐ | ○ | ○ | ○ | ◐ | ○ | ○ | ○ | ○ |
| `daw-mcp` | ○ | ○ | ◐ | ◐ | ◐ | ○ | ○ | ○ | — | ○ | ◐ |
| `beat-twin` | ? | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ◐ |
| `MixBridge` | ◐ | ◐ | ◐ | ○ | ○ | ◐ | ◐ | ○ | ○ | ○ | ○ |
| `WigAI` | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ◐ | ○ | ○ | ○ | ○ |
| `March7-code/Bitwig-mcp` | ○ | ◐ | ◐ | ◐ | ◐ | ○ | ◐ | ○ | ◐ | ○ | ○ |
| `CurePortal/bitwig-bridge` | ◐ | ◐ | ◐ | ◐ | ? | ◐ | ◐ | ○ | ○ | ○ | ○ |
| `sebbekarlsson/bitwig-claude` | ○ | ○ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ◐ | ○ | ○ |
| `bedri/bitwig-gemini-mcp` | ○ | ◐ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ |
| `dadavibe/dada-vibe-connector` | ? | ? | ? | ? | ? | ? | ? | ○ | ? | ? | ? |

**Reading notes:**

- `kit-inspect`/`kit-params` are **drum-machine specific**; no other project documents kit-specific pad-name resolution. Generic device/parameter or drum-pad tools are marked `◐` at best.
- `snapshots` refers to saved clip-slot snapshots with list/restore semantics. `LogicCuteGuy` and `bitwig-claude-connector` have snapshot-like tools with different scope/format (`bitwig_snapshot`, `snapshot`, `reset_track_states`) and are marked `◐`.
- `import` means clip-file import (`.bwmcp`/`.mid`/`.wav`). Sample insertion or audio-file placement is `◐` only when documented as a different path.
- `arrangement-print` is the runtime launcher-to-arrangement print. Real arrangement recording/editing tools are extension `bitwig-mcp-ext-arrangement/v0`.
- `bitwig-mcp-rs`'s `build_drum_kit` builds a kit but does not provide kit inspection; `kit-inspect` is marked `○`.
- `dadavibe` exposes a single dispatcher tool; underlying feature names are not enumerated, so core-level entries are `?` where the README documents the broad capability.

## 2. Core tool → documented equivalents

| Core tool | Documented semantic equivalents (examples, not exhaustive) |
|---|---|
| `bridge_health` | `bitwig-mcp-rs` `status`; `bitwig-agent` `status`/`context.get`; `agent-bridge` `bitwig_status`; `control-deck` `bitwig_status`; `LogicCuteGuy` `bitwig_describe`; `openwig` `bridge_info`/`bridge_ping`; `bitwig-api-mcp` `bitwig_get_capabilities`; `maestro` `bridge_info`/`bridge_ping`; `claude-connector` `health_check`; `Ping` in `CurePortal` (`bitwig_ping`); `WigAI` `status`; `MixBridge` `mixbridge_context` |
| `get_session` | `bitwig-mcp-rs` `get_project`/`get_track`/`get_song_plan`; `bitwig-agent` `tracks.list`/`launcher.list`/`status`/`project.read`; `agent-bridge` `bitwig_tracks`/`bitwig_launcher`; `control-deck` `bitwig_tracks`/`bitwig_clips`/`bitwig_status`; `LogicCuteGuy` `bitwig_read_project`/`bitwig_files`; `openwig` `bitwig_project`/`bitwig_transport`; `bitwig-api-mcp` `bitwig_get_session_snapshot`/`bitwig_list_tracks`/`bitwig_list_scenes`; `maestro` `list_tracks`/`list_scenes`/`get_transport`/`get_slot_states`; `claude-connector` `get_session`/`project_state`/`project_report`; `WeModulate` `get_project_info`/`get_tracks_info`; `daw-mcp` `get_project_info`/`list_tracks`/`batch_list_clips`; `beat-twin` `bitwig_session_inspect`/`project_get_summary`/`track_list`; `MixBridge` `daw_snapshot`/`daw_project`; `WigAI` `list_tracks`/`list_scenes`/`get_clips_in_scene`; `March7` `project_snapshot`/`list_tracks`/`list_scenes`; `CurePortal` `track.list`/`scene.list`/`cursor.get`; `sebbe` `get_project`; `bedri` `get_state` |
| `inspect_drum_kit` | `bitwig-api-mcp` `bitwig_get_drum_pad_bank`/`bitwig_get_drum_pad_mix_state`; `maestro` `list_drum_pads`; `beat-twin` `drumpad_get_status`/`device_get_status`; `openwig` Drum Machine pads via `bitwig_call`; `MixBridge` `daw_devices` (drum_pad slots in nested chains). No other project documents kit-specific pad-name resolution. |
| `set_drum_params` | `bitwig-mcp-rs` `set_device_param`/`set_device_params`; `bitwig-agent` `chains.set`/`parameters.set`; `agent-bridge` `bitwig_set_device_parameters`; `control-deck` `bitwig_set_device_parameter`/`bitwig_set_remote_control`; `bitwig-api-mcp` `bitwig_set_drum_pad_value`/`bitwig_set_parameter`; `maestro` `set_drum_pad`/`set_param`; `bitwig-claude-connector` `set_param`/`deep_set`; `beat-twin` `drumpad_set_volume`/`drumpad_set_mute`/`drumpad_set_solo`/`device_set_remote_control`; `WigAI` `set_selected_device_parameter(s)`; `March7` `device_set_remote_controls`; `CurePortal` `device.set_param`; `WeModulate` `set_device_parameter`; `openwig` via bridge methods; `LogicCuteGuy` via `bitwig_eval`/`bitwig_describe`. Generic device/pad — no kit-name resolution except DrumsMCP. |
| `read_drum_pattern` | `bitwig-mcp-rs` `read_notes`; `bitwig-agent` `notes.get`/`launcher.list`; `agent-bridge` `bitwig_read_clip`; `control-deck` `bitwig_clip_notes`; `bitwig-api-mcp` `bitwig_get_notes`; `maestro` `get_notes`/`get_step`/`get_playing_step`; `claude-connector` `get_clip_notes`; `beat-twin` `clip_get_notes`/`clip_get_note_expressions`; `daw-mcp` `batch_get_notes`; `March7` `note_read`; `sebbe` `get_selected_clip`; `openwig`/`LogicCuteGuy` via bridge/eval. Generic note/clip reads — no step-grid ASCII grammar except DrumsMCP. |
| `write_drum_pattern` | `bitwig-mcp-rs` `write_drums`/`write_notes`/`transform_clip`; `bitwig-agent` `notes.set`/`clips.insert`/`clips.import`; `agent-bridge` `bitwig_write_clip`/`bitwig_edit_clip`; `control-deck` `bitwig_create_note_clip`; `bitwig-api-mcp` `bitwig_set_notes`/`bitwig_set_absolute_midi_note`/`bitwig_import_midi_notes`/`bitwig_create_note_clip`; `maestro` `set_notes`/`toggle_step`/`set_step`; `claude-connector` `write_drums`/`write_notes`/`edit_clip`; `beat-twin` `clip_set_notes`/`clip_set_note_expressions`; `daw-mcp` `batch_set_notes`/`batch_create_euclid_pattern`; `March7` `note_add`/`note_update`/`create_launcher_clip`; `sebbe` `create_arranger_clip`; `openwig` note/audio events via bridge; `LogicCuteGuy` via `bitwig_eval`. Only DrumsMCP has the step-grid ASCII grammar and dual grid/`.bwmcp` write path. |
| `import_clip` | `bitwig-agent` `clips.import`; `LogicCuteGuy` `bitwig_place_clip`/`bitwig_place_audio`/`bitwig_import_midi`; `bitwig-api-mcp` `bitwig_import_launcher_file`/`bitwig_import_midi_notes`; `openwig` DAWproject/audio import via bridge; `control-deck` `bitwig_insert_sample_file`/`bitwig_insert_sample` (sample/audio placement — different contract). |
| `delete_clip` | `bitwig-agent` `clips.delete`; `daw-mcp` `batch_delete_clips`; `maestro` `delete_clip`; `bitwig-api-mcp` `bitwig_control_clip` (delete action/clear) and clip tools; `beat-twin` `clip_delete`; `bitwig-mcp-rs` `clip_action` (schema unverified); `LogicCuteGuy` via `bitwig_eval`. |
| `transport` | `bitwig-mcp-rs` `transport`/`set_transport`; `bitwig-agent` `transport.get`/`transport.set`; `agent-bridge` `bitwig_transport`; `control-deck` `bitwig_transport`; `LogicCuteGuy` `bitwig_actions`/eval; `openwig` `bitwig_transport`/methods; `bitwig-api-mcp` `bitwig_transport`/`bitwig_continue_transport`/`bitwig_restart_transport`; `maestro` `play`/`stop`/`toggle_play`/`record`/etc.; `claude-connector` `transport`/`get_transport`/`set_transport`; `WeModulate` `play`/`stop`/`set_tempo`; `beat-twin` `transport_*`/`arranger_*`; `MixBridge` `daw_transport`; `WigAI` `transport_start`/`transport_stop`; `March7` `transport_start`/`transport_stop`/`transport_set_tempo`/`transport_set_time_signature`; `CurePortal` `bitwig_transport`/`transport.*`; `bedri` `play`/`stop`/`record`/`set_tempo`/`toggle_loop`/`launch_scene` |
| `print_slot_to_arrangement` | `bitwig-mcp-rs` `record_arrangement`; `bitwig-claude-connector` `record_arrangement`/`perform_plan`; `agent-bridge` `bitwig_arrange_launcher_clips`; `control-deck` `bitwig_arrange_launcher_clips`; `March7` `arrangement_apply_launcher_scenes`; `sebbe` `create_arranger_clip` (real-time launcher→arrangement workaround); `bitwig-agent` arrangement capability (not a single print tool) |
| `restore_snapshot` | `bitwig-claude-connector` `reset_track_states`/`snapshot` (different snapshot scope); `LogicCuteGuy` `bitwig_snapshot` (different snapshot scope) |
| `list_snapshots` | None documented comparable to DrumsMCP's clip-snapshot list |

## 3. Extension support summary

| Extension profile | Projects with documented support / equivalents |
|---|---|
| `bitwig-mcp-ext-dsp/v0` | DrumsMCP; `bitwig-claude-connector`; `LogicCuteGuy/bitwig-mcp`; `MixBridge`; `bitwig-mcp-rs`; `bitwig-api-mcp`; `maestro-bridge` (audio-probe script only) |
| `bitwig-mcp-ext-async/v0` | DrumsMCP; `bitwig-agent`; `bitwig-api-mcp`; `beat-twin` (orchestration/gateway plans) |
| `bitwig-mcp-ext-audio-warp/v0` | DrumsMCP; `LogicCuteGuy/bitwig-mcp`; `openwig`; `bitwig-agent`; `bitwig-claude-connector` |
| `bitwig-mcp-ext-arrangement/v0` | `bitwig-agent`; `bitwig-mcp-rs`; `bitwig-claude-connector`; `openwig`; `LogicCuteGuy/bitwig-mcp`; `bitwig-api-mcp`; `beat-twin`; `March7-code/Bitwig-mcp`; `sebbekarlsson/bitwig-claude`; DrumsMCP (core `print_slot_to_arrangement` only). `daw-mcp` explicitly out of scope. |
| `bitwig-mcp-ext-grid/v0` | `bitwig-agent`; `openwig`; `LogicCuteGuy/bitwig-mcp`; `bitwig-claude-connector` |
| `bitwig-mcp-ext-modulators/v0` | `bitwig-agent`; `openwig`; `maestro-bridge` (partial); `bitwig-api-mcp` (partial). `bitwig-claude-connector` documents inability to read/add/route modulators. |
| `bitwig-mcp-ext-devices/v0` | `bitwig-mcp-rs`; `bitwig-agent`; `agent-bridge-for-bitwig`; `bitwig-control-deck`; `LogicCuteGuy/bitwig-mcp`; `openwig`; `bitwig-api-mcp`; `maestro-bridge`; `bitwig-claude-connector`; `beat-twin`; `MixBridge`; `WigAI`; `March7-code/Bitwig-mcp`; `CurePortal/bitwig-bridge`; `WeModulate/bitwig-mcp-server`; `dadavibe` (dispatcher) |
| `bitwig-mcp-ext-mixing/v0` | `bitwig-mcp-rs`; `bitwig-agent`; `agent-bridge-for-bitwig`; `bitwig-control-deck`; `bitwig-api-mcp`; `maestro-bridge`; `bitwig-claude-connector`; `beat-twin`; `LogicCuteGuy/bitwig-mcp`; `openwig`; `WeModulate`; `bedri`; `CurePortal/bitwig-bridge` |
| `bitwig-mcp-ext-measurement/v0` | `MixBridge`; `bitwig-claude-connector`; `LogicCuteGuy/bitwig-mcp`; `bitwig-mcp-rs`; `bitwig-api-mcp`; DrumsMCP (DSP); `maestro-bridge` (audio-probe script) |
| `bitwig-mcp-ext-midi/v0` | `bitwig-mcp-rs`; `beat-twin`; `bitwig-api-mcp`; `maestro-bridge`; `LogicCuteGuy/bitwig-mcp`; `dadavibe` (dispatcher) |
| `bitwig-mcp-ext-project/v0` | `bitwig-mcp-rs`; `bitwig-agent`; `LogicCuteGuy/bitwig-mcp`; `openwig`; `beat-twin`; `MixBridge`; `bitwig-api-mcp` (partial) |
| `bitwig-mcp-ext-discovery/v0` | `beat-twin`; `bitwig-agent`; `openwig`; `bitwig-api-mcp` (registry search) |
| `bitwig-mcp-ext-escape/v0` | `LogicCuteGuy/bitwig-mcp`; `openwig`; `CurePortal/bitwig-bridge`; `bitwig-api-mcp`; `bitwig-agent` (generic call) |
| `bitwig-mcp-ext-ui/v0` | `bitwig-claude-connector` |
| `bitwig-mcp-ext-verification/v0` | `agent-bridge-for-bitwig`; `bitwig-control-deck`; `bitwig-agent`; `beat-twin`; `MixBridge`; `LogicCuteGuy/bitwig-mcp`; `bitwig-api-mcp`; DrumsMCP |

## 4. What is unique to DrumsMCP

The support matrix shows these capabilities are **not** shared across the surveyed ecosystem as of 2026-12-22:

- Kit-specific pad resolution (`inspect_drum_kit` with live names; never General MIDI).
- The step-grid ASCII grammar (`X`/`x`/`o`/`g`/digits) and dual write path (grid vs `.bwmcp` import for micro-timing).
- `overwrite=false → slot_occupied` + snapshot-before-write/import/delete contract for Drum Machine tracks.
- Clip-snapshot list/restore semantics (`schemaVersion: 1`, 0.0625 beats/step, 1024-step cap, drum tracks only).
- `.bwmcp` notes/audio schema (warps, `warpMode`, `preserveFormants`) and the `align_vocal_track(mode="bwmcp")` Elastique delegation pattern.
- DSP tools: drum extraction, vocal alignment, audio analysis/comparison, and the async job wrapper.

These remain the basis for the focused `bitwig-drum-mcp-profile/v0` fallback if the broad core is not elevated.
