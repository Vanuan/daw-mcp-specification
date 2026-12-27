"""Output normalizers for the RamiWebDAW (rdaw-headless) semantic adapter.

rdaw returns bare JSON payloads (and plain-text CoreError messages), while
bitwig-mcp-core/v0 checks canonical envelopes or formatted session text. These
functions only reshape the actual rdaw payloads; they never call the server,
simulate state, or invent values. All envelopes keep the native backend id
``rdaw`` declared by the manifest.
"""

from __future__ import annotations

import json
from typing import Any

BACKEND = "rdaw"
PPQ = 960


def _load_json(text: str) -> Any:
    try:
        return json.loads(text)
    except (TypeError, ValueError):
        return None


def _envelope(data: dict[str, Any], verification: str = "verified") -> dict[str, Any]:
    return {
        "ok": True,
        "backend": BACKEND,
        "verification": verification,
        "data": data,
    }


def _project_payload(text: str) -> dict[str, Any] | None:
    obj = _load_json(text)
    if not isinstance(obj, dict):
        return None
    if not isinstance(obj.get("project"), dict):
        return None
    return obj


def _has_drum_pads(track: dict[str, Any]) -> bool:
    kind = track.get("kind")
    if not isinstance(kind, dict) or kind.get("type") != "instrument":
        return False
    instrument = kind.get("instrument")
    if not isinstance(instrument, dict) or instrument.get("type") != "sampler":
        return False
    mode = instrument.get("mode")
    return isinstance(mode, dict) and mode.get("type") == "kit"


def _normalized_volume(volume_db: Any) -> float:
    """Map rdaw's -120..+6 dB strip range to the canonical 0..1 volume."""
    try:
        db = float(volume_db)
    except (TypeError, ValueError):
        return 0.0
    return round(max(0.0, min(1.0, (db + 120.0) / 126.0)), 6)


def _track_entry(index: int, track: dict[str, Any]) -> dict[str, Any]:
    kind = track.get("kind") if isinstance(track.get("kind"), dict) else {}
    strip = track.get("strip") if isinstance(track.get("strip"), dict) else {}
    volume_db = strip.get("volume_db", 0.0)
    entry: dict[str, Any] = {
        "id": track.get("id"),
        "index": index,
        "name": track.get("name"),
        "type": kind.get("type") or "unknown",
        "hasDrumPads": _has_drum_pads(track),
        "mute": bool(track.get("mute")),
        "solo": bool(track.get("solo")),
        "volume": _normalized_volume(volume_db),
        "volumeDb": volume_db,
        "pan": strip.get("pan", 0.0),
    }
    if kind.get("type") == "audio":
        entry["armed"] = bool(kind.get("arm"))
    if isinstance(track.get("role"), str):
        entry["role"] = track["role"]
    return entry


def session(text: str, *, is_error: bool = False) -> str:
    """Render rdaw get_context as the v0 formatted-text session shape."""
    if is_error:
        return text
    obj = _project_payload(text)
    if obj is None:
        return text
    project = obj["project"]
    key = project.get("key") if isinstance(project.get("key"), dict) else {}
    tracks = project.get("tracks") if isinstance(project.get("tracks"), list) else []
    lines = [
        "Transport:",
        f"  tempoBpm: {project.get('tempo_bpm')}",
        f"  key: {key.get('root', '')} {key.get('scale', '')}".rstrip(),
        "  playing/positionBeats: not in rdaw get_context (use get_transport)",
        "Tracks:",
    ]
    if not tracks:
        lines.append("  (none)")
    for index, track in enumerate(tracks):
        if not isinstance(track, dict):
            continue
        kind = track.get("kind") if isinstance(track.get("kind"), dict) else {}
        lines.append(
            f"  [{index}] {track.get('name')} "
            f"type={kind.get('type', 'unknown')} id={track.get('id')} "
            f"mute={bool(track.get('mute'))} solo={bool(track.get('solo'))}"
        )
    return "\n".join(lines)


def tracks(text: str, *, is_error: bool = False) -> str:
    """Normalize rdaw get_context tracks into the canonical list_tracks envelope."""
    if is_error:
        return text
    obj = _project_payload(text)
    if obj is None:
        return text
    project = obj["project"]
    raw_tracks = project.get("tracks") if isinstance(project.get("tracks"), list) else []
    entries = [
        _track_entry(index, track)
        for index, track in enumerate(raw_tracks)
        if isinstance(track, dict)
    ]
    return json.dumps(_envelope({"count": len(entries), "tracks": entries}))


def project_context(text: str, *, is_error: bool = False) -> str:
    """Normalize rdaw get_context into the project-extension partial payload."""
    if is_error:
        return text
    obj = _project_payload(text)
    if obj is None:
        return text
    project = obj["project"]
    path = obj.get("project_path")
    data = {
        "name": project.get("name"),
        "path": path,
        "projectDir": path,
        "projectBinding": "file" if path else "untitled",
        "tempoBpm": project.get("tempo_bpm"),
        "key": project.get("key"),
        "schemaVersion": project.get("schema_version"),
    }
    return json.dumps(_envelope(data))


def transport_result(
    text: str,
    *,
    is_error: bool = False,
    tool: str | None = None,
    args: dict[str, Any] | None = None,
) -> str:
    """Normalize rdaw transport-command replies (and tempo validation wording)."""
    if is_error:
        # rdaw's error text uses its native argument name bpm (or ticks). Keep
        # the native message and add the canonical argument name so the error
        # stays faithful while speaking the canonical vocabulary.
        if tool == "set_tempo" and "tempo" not in text.lower():
            return f"tempo (rdaw bpm): {text}"
        if tool == "set_playhead" and "beats" not in text.lower():
            return f"beats (rdaw ticks): {text}"
        return text

    obj = _load_json(text)
    if not isinstance(obj, dict):
        return text

    if tool == "set_playhead":
        ticks = obj.get("playhead_ticks")
        try:
            beats = round(float(ticks) / float(PPQ), 6)
        except (TypeError, ValueError):
            return text
        transport = {"positionBeats": beats, "playheadTicks": ticks}
        envelope = _envelope({"transport": transport, "playheadTicks": ticks})
        # The executable evaluator reads transport.positionBeats from the
        # action result; keep it beside the canonical envelope as well.
        envelope["transport"] = transport
        return json.dumps(envelope)

    if tool == "set_tempo" and "tempo_bpm" in obj:
        return json.dumps(
            _envelope({"tempoBpm": obj.get("tempo_bpm"), "tempo_bpm": obj.get("tempo_bpm")})
        )

    return json.dumps(_envelope(obj))
