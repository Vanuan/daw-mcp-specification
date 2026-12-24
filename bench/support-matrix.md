# Support matrix

**Date:** 2026-12-24

**Basis:** Documentation/source-level review of the surveyed servers (see `https://github.com/Vanuan/awesome-bitwig-mcp/tree/main/reviews`), refreshed against the current DrumsMCP reference implementation changes. This is **not** live verification, **not** schema compatibility, and **not** a conformance claim.

See [`../bitwig-mcp-core/v0.md`](../bitwig-mcp-core/v0.md), [`../profiles/drum-machine.md`](../profiles/drum-machine.md), and [`../extensions.md`](../extensions.md) for the normative definitions.

## Legend

| Symbol | Meaning |
|---|---|
| `●` | Canonical/reference behavior documented (DrumsMCP is the reference for the Drum Machine profile; not necessarily a core tool name match) |
| `◐` | Documented semantic equivalent under a different tool name or abstraction; schema/side effects may differ |
| `?` | Possible via a generic dispatcher, escape hatch, or reflection; no dedicated documented contract, or partial support |
| `○` | Not documented in the reviewed material |
| `—` | Explicitly out of scope for that project's positioning |

## 1. Core capability matrix (`bitwig-mcp-core/v0`)

Core capabilities: `capabilities` (meta), `health`, `session`, `transport`, `tracks`, `scenes`, `clip-slots`, `clip-notes`, `devices`, plus optional `track-edit`.

| Project | capabilities | health | session | transport | tracks | scenes | clip-slots | clip-notes | devices |
|---|---|---|---|---|---|---|---|---|---|
| **DrumsMCP** (profile reference) | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| `bitwig-mcp-rs` | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ |
| `bitwig-agent` | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ |
| `agent-bridge-for-bitwig` | ○ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ |
| `bitwig-control-deck` | ○ | ◐ | ◐ | ◐ | ◐ | ◐ | ? | ◐ | ◐ |
| `LogicCuteGuy/bitwig-mcp` | ? | ◐ | ◐ | ? | ◐ | ? | ? | ? | ◐ |
| `openwig` | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ |
| `bitwig-api-mcp` | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ |
| `maestro-bridge` | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ |
| `bitwig-claude-connector` | ○ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ |
| `WeModulate/bitwig-mcp-server` | ○ | ○ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ◐ |
| `daw-mcp` | ○ | ○ | ◐ | ○ | ◐ | ○ | ? | ◐ | ○ |
| `beat-twin` | ? | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ |
| `MixBridge` | ○ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ◐ |
| `WigAI` | ○ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ◐ |
| `March7-code/Bitwig-mcp` | ○ | ○ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ |
| `CurePortal/bitwig-bridge` | ? | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ? | ◐ |
| `sebbekarlsson/bitwig-claude` | ○ | ○ | ◐ | ○ | ◐ | ○ | ? | ◐ | ○ |
| `bedri/bitwig-gemini-mcp` | ○ | ○ | ◐ | ◐ | ◐ | ? | ○ | ○ | ○ |
| `dadavibe/dada-vibe-connector` | ? | ? | ? | ? | ? | ? | ? | ? | ? |

**Reading notes:**

- `capabilities` is a required meta-tool for conformance. Most surveyed servers do not yet expose a dedicated `capabilities` tool; entries marked `◐`/`?` indicate documented status/help/profile mechanisms that can be adapted or added.
- `DrumsMCP` is the reference for the Drum Machine profile and now exposes the full eight core capabilities and canonical tools: `capabilities`, `server_status`, `get_session`, `list_tracks`, `list_scenes`, `launch_clip`, `launch_scene`, `read_clip`, `write_clip`, `list_devices`, and `set_device_param`, plus generic `transport`, `set_track_state` (including normalized volume), and the other `track-edit` tools in `bitwig-core-mcp`. `bitwig-core-mcp` also adds partial Bitwig 5.2 reflection tools for device voicing (`get_device_voicing`/`set_device_voicing`) and modulation inspection/upsert (`inspect_device_modulation`/`assign_device_modulation`). Earlier partial entries in `bench/results/drumsmcp.1.0.0.json` predate those changes.
- `●` does not mean byte/exact schema match; only the reference profile (Drum Machine) has `●` entries.
- Bounded/bank windows (for example 8-track/8-scene views) are semantic support only if the server documents the limit; conformance fixtures must declare the expected window.

## 2. Core tool → documented equivalents

| Core tool | Documented semantic equivalents (examples, not exhaustive) |
|---|---|
| `capabilities` | `bitwig-api-mcp` `bitwig_get_capabilities`; `bitwig-agent` `help`/profiles/`status`; `openwig` `bitwig_methods`/bridge info; `beat-twin` discovery/profile mechanisms; `bitwig-mcp-rs` protocol resource/`status`; `CurePortal` `bitwig_call`/`bitwig_methods`; `dadavibe` dispatcher |
| `server_status` | `bitwig-mcp-rs` `status`; `bitwig-agent` `status`/`context.get`/`diagnostics.get`; `agent-bridge` `bitwig_status`; `control-deck` `bitwig_status`; `LogicCuteGuy` `bitwig_describe`; `openwig` bridge info; `bitwig-api-mcp` `bitwig_get_capabilities`/health; `maestro` `bridge_info`/`bridge_ping`; `claude-connector` `health_check`; `MixBridge` `mixbridge_context`; `WigAI` `status`; `CurePortal` `bitwig_ping`; `beat-twin` `bitwig_session_inspect`; `bitwig-claude`/`March7` no dedicated health |
| `get_session` | `bitwig-mcp-rs` `get_project`/`get_track`/`get_song_plan`; `bitwig-agent` `tracks.list`/`launcher.list`/`status`/`project.read`; `agent-bridge` `bitwig_tracks`/`bitwig_launcher`; `control-deck` `bitwig_tracks`/`bitwig_clips`/`bitwig_status`; `LogicCuteGuy` `bitwig_read_project`/`bitwig_files`; `openwig` `bitwig_project`/methods; `bitwig-api-mcp` `bitwig_get_session_snapshot`; `maestro` `list_tracks`/`list_scenes`/`get_transport`/`get_slot_states`; `claude-connector` `get_session`/`project_state`; `WeModulate` `get_project_info`/`get_tracks_info`; `daw-mcp` `get_project_info`/`list_tracks`/`batch_list_clips`; `beat-twin` `bitwig_session_inspect`/`project_get_summary`/`track_list`; `MixBridge` `daw_snapshot`/`daw_project`; `WigAI` `list_tracks`/`list_scenes`/`get_clips_in_scene`; `March7` `project_snapshot`; `CurePortal` `track.list`/`scene.list`/`cursor.get`/`transport.get`; `sebbe` `get_project`; `bedri` `get_state` |
| `transport` | `bitwig-mcp-rs` `transport`/`set_transport`; `bitwig-agent` `transport.get`/`transport.set`; `agent-bridge` `bitwig_transport`; `control-deck` `bitwig_transport`; `bitwig-api-mcp` `bitwig_transport`/`bitwig_continue_transport`/`bitwig_restart_transport`; `maestro` `play`/`stop`/`toggle_play`/`record`/`set_tempo`; `claude-connector` `transport`/`get_transport`/`set_transport`; `WeModulate` `play`/`stop`/`set_tempo`; `beat-twin` `transport_*`; `MixBridge` `daw_transport`; `WigAI` `transport_start`/`transport_stop`; `March7` `transport_start`/`transport_stop`/`transport_set_tempo`/`transport_set_time_signature`; `CurePortal` `bitwig_transport`/`transport.*`; `bedri` `play`/`stop`/`record`/`set_tempo`/`toggle_loop`/`launch_scene`; `openwig` `bitwig_transport`; `LogicCuteGuy` via `bitwig_actions`/eval |
| `list_tracks` | `bitwig-mcp-rs` `get_track`/`get_project`; `bitwig-agent` `tracks.list`/`tracks.get`; `agent-bridge` `bitwig_tracks`; `control-deck` `bitwig_tracks`; `bitwig-api-mcp` `bitwig_list_tracks`/`bitwig_get_track`; `maestro` `list_tracks`/`get_track`; `claude-connector` `get_session`/`get_track`; `WeModulate` `get_tracks_info`; `daw-mcp` `list_tracks`; `beat-twin` `track_list`/`track_bank_get_status`; `MixBridge` `daw_snapshot`/`daw_devices`; `WigAI` `list_tracks`/`get_track_details`; `March7` `list_tracks`/`get_track_details`; `CurePortal` `track.list`; `sebbe` `get_project`; `bedri` `get_state`; `openwig` methods; `LogicCuteGuy` `bitwig_read_project` |
| `set_track_state` (optional `track-edit`) | DrumsMCP/`bitwig-core-mcp` `set_track_state` (mute/solo/armed and normalized `volume` `0..1`, `expected_name` guard, readback verification); `bitwig-mcp-rs` `set_track`; `bitwig-agent` `tracks.set`; `agent-bridge` `bitwig_set_track`; `control-deck` `bitwig_set_track_mix`; `bitwig-api-mcp` `bitwig_set_track_property`; `maestro` `set_track_volume`/`set_track_pan`/`set_track_mute`/`set_track_solo`/`set_track_arm`; `bitwig-claude-connector` `set_track`; `beat-twin` `track_selected_set_*`/`track_bank_set_*`; `WeModulate`/`bedri` basic track volume/pan/mute/solo; `CurePortal` `track.set` |
| `list_scenes` / `launch_scene` | `bitwig-mcp-rs` `create_scene`/`scene_action`; `bitwig-agent` `scenes.list`/`scenes.launch`; `agent-bridge` `bitwig_launcher`/`bitwig_edit_scene`/`bitwig_launch`; `control-deck` `bitwig_launch_scene`; `bitwig-api-mcp` `bitwig_list_scenes`/`bitwig_launch_scene`; `maestro` `list_scenes`/`launch_scene`; `claude-connector` `launch`/`set_scene_name`/`scene_from_playing_clips`; `beat-twin` `scene_list`/`scene_launch`/`scene_create`; `WigAI` `list_scenes`/`session_launchSceneByIndex`/`session_launchSceneByName`; `March7` `list_scenes`/`scene_manage`; `CurePortal` `scene.list`/`scene.launch`; `bedri` `launch_scene`; `openwig` methods; `LogicCuteGuy` via eval/actions |
| `launch_clip` | `bitwig-mcp-rs` `clip_action`/`create_clip`; `bitwig-agent` `clips.launch`; `agent-bridge` `bitwig_launch`/`bitwig_launcher`; `bitwig-api-mcp` `bitwig_launch_clip`; `maestro` `launch_clip`; `claude-connector` `launch`/`stop_clips`; `beat-twin` `clip_launch`; `WigAI` `launch_clip`; `March7` `launch_launcher_clip`; `CurePortal` `clip.launch`; `openwig` launcher methods; `LogicCuteGuy` via eval; `control-deck` not clearly documented |
| `read_clip` / `write_clip` | `bitwig-mcp-rs` `read_notes`/`write_notes`/`write_drums`; `bitwig-agent` `notes.get`/`notes.set`; `agent-bridge` `bitwig_read_clip`/`bitwig_write_clip`/`bitwig_edit_clip`; `control-deck` `bitwig_clip_notes`/`bitwig_create_note_clip`; `bitwig-api-mcp` `bitwig_get_notes`/`bitwig_set_notes`/`bitwig_set_absolute_midi_note`; `maestro` `get_notes`/`set_notes`/`toggle_step`/`set_step`; `claude-connector` `get_clip_notes`/`write_notes`/`write_drums`/`edit_clip`; `beat-twin` `clip_get_notes`/`clip_set_notes`; `daw-mcp` `batch_get_notes`/`batch_set_notes`; `March7` `note_read`/`note_add`/`note_update`; `sebbe` `get_selected_clip`/`create_arranger_clip`; `CurePortal` `clip.write`/`clip.clear` (write only; no read); `openwig` note/event methods; `LogicCuteGuy` via eval |
| `list_devices` / `set_device_param` | `bitwig-mcp-rs` `list_devices`/`set_device_param(s)`; `bitwig-agent` `devices.list`/`parameters.set`; `agent-bridge` `bitwig_devices`/`bitwig_device_parameters`/`bitwig_set_device_parameters`; `control-deck` `bitwig_devices`/`bitwig_set_device_parameter`/`bitwig_remote_controls`; `LogicCuteGuy` `bitwig_plugin_params`/`bitwig_plugin_state`; `openwig` plugin/device methods; `bitwig-api-mcp` `bitwig_list_devices`/`bitwig_get_parameter`/`bitwig_set_parameter`; `maestro` `list_devices`/`set_param`; `claude-connector` `list_devices`/`get_device`/`set_param`/`deep_set`; `beat-twin` `device_list`/`device_set_remote_control`; `MixBridge` `daw_devices`/`daw_parameters`/`daw_set_parameter`; `WigAI` `get_selected_device_parameters`/`set_selected_device_parameter`; `March7` `get_device_details`/`device_set_remote_controls`; `CurePortal` `device.remotes`/`device.set_param`; `WeModulate` `get_device_parameters`/`set_device_parameter` |

## 3. Drum Machine profile matrix (`bitwig-drum-mcp-profile/v0`)

| Project | kit-inspect | kit-params | drum-grid | import | delete | snapshots | arrangement-print | pad-devices | pad-params | pattern-edit | clip-properties |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **DrumsMCP** (reference) | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● | ● |
| `bitwig-mcp-rs` | ○ | ◐ | ◐ | ○ | ? | ○ | ◐ | ○ | ○ | ○ | ○ |
| `bitwig-agent` | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ◐ | ○ | ○ | ○ | ○ |
| `agent-bridge-for-bitwig` | ○ | ◐ | ◐ | ○ | ? | ○ | ◐ | ○ | ○ | ○ | ○ |
| `bitwig-control-deck` | ○ | ◐ | ◐ | ◐ | ○ | ○ | ◐ | ○ | ○ | ○ | ○ |
| `LogicCuteGuy/bitwig-mcp` | ? | ? | ? | ◐ | ? | ◐ | ◐ | ○ | ○ | ○ | ○ |
| `openwig` | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ |
| `bitwig-api-mcp` | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ |
| `maestro-bridge` | ◐ | ◐ | ◐ | ○ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ |
| `bitwig-claude-connector` | ? | ◐ | ◐ | ◐ | ◐ | ◐ | ◐ | ○ | ○ | ○ | ○ |
| `MixBridge` | ◐ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ |
| `WigAI` | ○ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ |
| `March7-code/Bitwig-mcp` | ○ | ◐ | ◐ | ○ | ○ | ○ | ◐ | ○ | ○ | ○ | ○ |
| `CurePortal/bitwig-bridge` | ◐ | ◐ | ? | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ |
| `daw-mcp` | ○ | ○ | ◐ | ○ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ |
| `beat-twin` | ◐ | ◐ | ◐ | ○ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ |
| `WeModulate/bitwig-mcp-server` | ○ | ◐ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ |
| `sebbekarlsson/bitwig-claude` | ○ | ○ | ◐ | ○ | ○ | ○ | ◐ | ○ | ○ | ○ | ○ |
| `bedri/bitwig-gemini-mcp` | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ | ○ |
| `dadavibe/dada-vibe-connector` | ? | ? | ? | ? | ? | ○ | ? | ○ | ○ | ○ | ○ |

**Reading notes:**

- `●` for the Drum Machine profile means the reference DrumsMCP behavior; other servers are marked `◐`/`?` even when generic notes/device tools overlap.
- `drum-grid` `◐` means generic note/clip read/write; only DrumsMCP documents the step-grid ASCII grammar and dual grid/`.bwmcp` write path.
- `kit-inspect`/`kit-params` `◐` means a generic device/pad API; no other server documents kit-specific pad-name resolution.
- `snapshots` in non-reference projects refers to snapshot-like tools with different scope (`bitwig_snapshot`, `snapshot`/`reset_track_states`).
- `arrangement-print` `◐` means a documented arrangement recording/apply workflow, not necessarily the real-time/offline launcher-print contract.
- `pad-devices`, `pad-params`, `pattern-edit`, and `clip-properties` are new optional profile capabilities exercised by the reference implementation; other servers' generic device/note tools are not counted as support without kit-specific pad semantics.

## 4. Extension support summary

Tool-level prior art for the matching workflow is categorized by canonical extension ownership and deduplicated in [`prior-art.md`](prior-art.md).

| Extension profile | Projects with documented support / equivalents |
|---|---|
| `bitwig-mcp-ext-dsp/v0` | DrumsMCP (extraction, analysis, comparison, matching, sample search, beat-wave analyze/synthesize); `voice-mcp` (vocal offset/alignment); `bitwig-claude-connector`; `LogicCuteGuy/bitwig-mcp`; `MixBridge`; `bitwig-mcp-rs`; `bitwig-api-mcp`; `maestro-bridge` (audio-probe script only) |
| `bitwig-mcp-ext-async/v0` | DrumsMCP; `voice-mcp`; `bitwig-agent`; `bitwig-api-mcp`; `beat-twin` (orchestration/gateway plans) |
| `bitwig-mcp-ext-audio-warp/v0` | DrumsMCP; `voice-mcp`; `LogicCuteGuy/bitwig-mcp`; `openwig`; `bitwig-agent`; `bitwig-claude-connector` |
| `bitwig-mcp-ext-matching/v0` | `list_audio_files` implemented by DrumsMCP, `bitwig-core-mcp`, and `voice-mcp` (scoped roots + `fileId` handles); `bitwig-core-mcp` also exposes `list_project_audio_references`. `get_arrangement`, `bounce_clip_to_wav`, and `set_audio_clip_offset` have no reference implementation yet; adjacent support in `bitwig-agent`, `bitwig-mcp-rs`, `bitwig-claude-connector`, `LogicCuteGuy/bitwig-mcp`, `openwig`, `MixBridge`. |
| `bitwig-mcp-ext-arrangement/v0` | `bitwig-agent`; `bitwig-mcp-rs`; `bitwig-claude-connector`; `openwig`; `LogicCuteGuy/bitwig-mcp`; `bitwig-api-mcp`; `beat-twin`; `March7-code/Bitwig-mcp`; `sebbekarlsson/bitwig-claude`; DrumsMCP/`bitwig-core-mcp` (5.2 reflection clip/container/audio-event read+edit, clip-length analysis/trim, offline/realtime `print_slot_to_arrangement`). `daw-mcp` explicitly out of scope. |
| `bitwig-mcp-ext-grid/v0` | `bitwig-agent`; `openwig`; `LogicCuteGuy/bitwig-mcp`; `bitwig-claude-connector`; DrumsMCP (experimental 5.2 pad-grid reflection only) |
| `bitwig-mcp-ext-modulators/v0` | `bitwig-agent`; `openwig`; `maestro-bridge` (partial); `bitwig-api-mcp` (partial); DrumsMCP/`bitwig-core-mcp` (partial 5.2 reflection: `inspect_device_modulation` sources/mappings/parameter table, `assign_device_modulation` mapping upsert and `amount=0` zeroing; no insert/delete/unmap/steps). `bitwig-claude-connector` documents inability to read/add/route modulators. |
| `bitwig-mcp-ext-devices/v0` | `bitwig-mcp-rs`; `bitwig-agent`; `agent-bridge-for-bitwig`; `bitwig-control-deck`; `LogicCuteGuy/bitwig-mcp`; `openwig`; `bitwig-api-mcp`; `maestro-bridge`; `bitwig-claude-connector`; `beat-twin`; `MixBridge`; `WigAI`; `March7-code/Bitwig-mcp`; `CurePortal/bitwig-bridge`; `WeModulate/bitwig-mcp-server`; `dadavibe` (dispatcher); DrumsMCP (pad-scoped devices and `list_native_devices`); DrumsMCP/`bitwig-core-mcp` (partial: active-page remote-control discovery via `set_device_param(page_index=…, param_name=nonmatching)`, 5.2 reflection `get_device_voicing`/`set_device_voicing`; generic native track-device insertion is bridge HTTP `POST /v1/track/device` only) |
| `bitwig-mcp-ext-mixing/v0` | `bitwig-mcp-rs`; `bitwig-agent`; `agent-bridge-for-bitwig`; `bitwig-control-deck`; `bitwig-api-mcp`; `maestro-bridge`; `bitwig-claude-connector`; `beat-twin`; `LogicCuteGuy/bitwig-mcp`; `openwig`; `WeModulate`; `bedri`; `CurePortal/bitwig-bridge`; DrumsMCP/`bitwig-core-mcp` (`set_track_state` mute/solo/armed/volume; aligned track volume via bridge `POST /v1/track/state`) |
| `bitwig-mcp-ext-measurement/v0` | `MixBridge`; `bitwig-claude-connector`; `LogicCuteGuy/bitwig-mcp`; `bitwig-mcp-rs`; `bitwig-api-mcp`; DrumsMCP/`bitwig-core-mcp` (`render_audio_to_wav` realtime Arrangement-range capture; DSP belongs to DSP extension); `maestro-bridge` (audio-probe script) |
| `bitwig-mcp-ext-midi/v0` | `bitwig-mcp-rs`; `beat-twin`; `bitwig-api-mcp`; `maestro-bridge`; `LogicCuteGuy/bitwig-mcp`; `dadavibe` (dispatcher) |
| `bitwig-mcp-ext-project/v0` | `bitwig-mcp-rs`; `bitwig-agent`; `LogicCuteGuy/bitwig-mcp`; `openwig`; `beat-twin`; `MixBridge`; `bitwig-api-mcp` (partial); DrumsMCP/`bitwig-core-mcp`/`voice-mcp` (`get_project`) |
| `bitwig-mcp-ext-discovery/v0` | `beat-twin`; `bitwig-agent`; `openwig`; `bitwig-api-mcp` (registry search) |
| `bitwig-mcp-ext-escape/v0` | `LogicCuteGuy/bitwig-mcp`; `openwig`; `CurePortal/bitwig-bridge`; `bitwig-api-mcp`; `bitwig-agent` (generic call) |
| `bitwig-mcp-ext-ui/v0` | `bitwig-claude-connector` |
| `bitwig-mcp-ext-verification/v0` | `agent-bridge-for-bitwig`; `bitwig-control-deck`; `bitwig-agent`; `beat-twin`; `MixBridge`; `LogicCuteGuy/bitwig-mcp`; `bitwig-api-mcp`; DrumsMCP |
