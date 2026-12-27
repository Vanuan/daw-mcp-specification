#!/usr/bin/env python3
"""Executable benchmark/evaluation suite for bitwig-mcp-core/v0.

Connects to a stdio MCP server, checks the core discovery/capability/tool contract,
and writes a benchmark result record compatible with bench/results/README.md.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import os
import platform
import shlex
import statistics
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from adapters import AdapterError, SemanticAdapter, load_adapter

SPEC = "bitwig-mcp-core/v0"
VALID_VERIFICATION = {"verified", "acknowledged", "unknown"}

CORE_CAPABILITIES = [
    "health",
    "session",
    "transport",
    "tracks",
    "scenes",
    "clip-slots",
    "clip-notes",
    "devices",
    "track-edit",
]

CANONICAL_CORE_TOOLS = [
    "capabilities",
    "server_status",
    "get_session",
    "transport",
    "list_tracks",
    "list_scenes",
    "launch_clip",
    "launch_scene",
    "read_clip",
    "write_clip",
    "list_devices",
    "set_device_param",
]

TOOLS_BY_CAPABILITY = {
    "health": ["server_status"],
    "session": ["get_session"],
    "transport": ["transport"],
    "tracks": ["list_tracks"],
    "scenes": ["list_scenes", "launch_scene"],
    "clip-slots": ["launch_clip"],
    "clip-notes": ["read_clip", "write_clip"],
    "devices": ["list_devices", "set_device_param"],
    "track-edit": ["create_track", "duplicate_track", "remove_track", "set_track_state"],
}

READ_CAPABILITIES = {"health", "session", "tracks", "scenes", "clip-notes", "devices"}

REGISTRY_PATH = Path(__file__).resolve().parents[2] / "conformance" / "tool-matrix.json"


class _AdaptedResult:
    """Minimal result handle needed by the checks after adapter output mapping."""

    def __init__(self, is_error: bool):
        self.isError = is_error

CORE_TOOL_DEFS = [
    {"tool": "capabilities", "capability": "meta", "tier": "required", "kind": "read"},
    {"tool": "server_status", "capability": "health", "tier": "required", "kind": "read"},
    {"tool": "get_session", "capability": "session", "tier": "required", "kind": "read"},
    {"tool": "transport", "capability": "transport", "tier": "required", "kind": "read-write"},
    {"tool": "list_tracks", "capability": "tracks", "tier": "required", "kind": "read"},
    {"tool": "list_scenes", "capability": "scenes", "tier": "required", "kind": "read"},
    {"tool": "launch_clip", "capability": "clip-slots", "tier": "required", "kind": "write"},
    {"tool": "launch_scene", "capability": "scenes", "tier": "required", "kind": "write"},
    {"tool": "read_clip", "capability": "clip-notes", "tier": "required", "kind": "read"},
    {"tool": "write_clip", "capability": "clip-notes", "tier": "required", "kind": "write"},
    {"tool": "list_devices", "capability": "devices", "tier": "required", "kind": "read"},
    {"tool": "set_device_param", "capability": "devices", "tier": "required", "kind": "write"},
    {"tool": "create_track", "capability": "track-edit", "tier": "optional", "kind": "write"},
    {"tool": "duplicate_track", "capability": "track-edit", "tier": "optional", "kind": "write"},
    {"tool": "remove_track", "capability": "track-edit", "tier": "optional", "kind": "write"},
    {"tool": "set_track_state", "capability": "track-edit", "tier": "optional", "kind": "write"},
]


def parse_json_text(text: str | None) -> Any:
    if not text:
        return None
    stripped = text.strip()
    try:
        return json.loads(stripped)
    except (ValueError, TypeError):
        pass
    start = stripped.find("{")
    if start < 0:
        return None
    try:
        obj, _ = json.JSONDecoder().raw_decode(stripped[start:])
        return obj
    except ValueError:
        return None


def envelope_errors(obj: Any, expected_backend: str = "bitwig") -> list[str]:
    errors: list[str] = []
    if not isinstance(obj, dict):
        return ["output is not a JSON object"]
    if obj.get("ok") is not True:
        errors.append("ok != true")
    if obj.get("backend") != expected_backend:
        errors.append(f"backend != {expected_backend}")
    if obj.get("verification") not in VALID_VERIFICATION:
        errors.append(f"verification invalid ({obj.get('verification')!r})")
    if not isinstance(obj.get("data"), dict):
        errors.append("data missing or not an object")
    return errors


def tool_schema(tool: Any) -> Any:
    schema = getattr(tool, "inputSchema", None)
    if schema is None:
        schema = getattr(tool, "input_schema", None)
    return schema


def latency_stats(values: list[float]) -> dict | None:
    if not values:
        return None
    rounded = [round(v, 2) for v in values]
    return {
        "calls": len(rounded),
        "minMs": round(min(rounded), 2),
        "medianMs": round(statistics.median(rounded), 2),
        "maxMs": round(max(rounded), 2),
        "totalMs": round(sum(rounded), 2),
    }


def load_tool_registry() -> dict:
    """Load conformance/tool-matrix.json, falling back to the core-only registry."""
    if REGISTRY_PATH.is_file():
        try:
            data = json.loads(REGISTRY_PATH.read_text(encoding="utf-8"))
            if isinstance(data, dict) and isinstance(data.get("profiles"), list):
                return data
        except (OSError, ValueError):
            pass
    return {
        "registry": "bitwig-mcp-tool-matrix/v0",
        "profiles": [
            {"id": SPEC, "type": "core", "tools": CORE_TOOL_DEFS},
        ],
    }


def percent(numerator: int, denominator: int) -> float | None:
    if denominator <= 0:
        return None
    return round(100.0 * numerator / denominator, 2)


def build_tool_matrix(
    declared_capabilities: list[str],
    declared_profiles: list[str],
    declared_extensions: list[str],
    tool_names: set[str],
    checks: list[dict],
    registry: dict,
    adapter: SemanticAdapter | None = None,
) -> dict:
    """Build the granular per-profile / per-tool conformance matrix.

    Only the core evaluator's checks exist here; declared profiles/extensions are
    included as advertised-but-not-run unless the dedicated fixture runner adds
    their tool statuses.
    """
    profiles = registry.get("profiles", [])
    mapping_aliases: dict[str, list[str]] = {}
    for ref_tool, mapping in registry.get("mappings", {}).items():
        if not isinstance(mapping, dict) or mapping.get("match") == "server-specific":
            continue
        canonical = mapping.get("canonical")
        if isinstance(canonical, str):
            mapping_aliases.setdefault(canonical, []).append(ref_tool)
    checks_by_tool: dict[str, list[dict]] = {}
    for check in checks:
        tool = check.get("tool")
        if isinstance(tool, str):
            checks_by_tool.setdefault(tool, []).append(check)
    checks_by_id = {c["id"]: c for c in checks}
    mapping_ok = checks_by_id.get("capabilities.tool-mapping", {}).get("status") == "pass"

    profile_matrix: dict[str, dict] = {}
    for profile in profiles:
        pid = profile.get("id")
        if not isinstance(pid, str):
            continue
        if pid != SPEC:
            if pid not in declared_profiles and pid not in declared_extensions:
                continue
        tools = profile.get("tools", [])
        by_tool: dict[str, dict] = {}
        applicable = 0
        implemented = 0
        passed = 0
        for tool_def in tools:
            tool = tool_def.get("tool")
            if not isinstance(tool, str):
                continue
            capability = tool_def.get("capability")
            tier = tool_def.get("tier")
            if adapter is not None:
                adapter_tools = adapter.server_tools(tool)
                alias_hits = [a for a in adapter_tools if a in tool_names]
                present = bool(adapter_tools) and len(alias_hits) == len(adapter_tools)
                resolved_by = alias_hits
            else:
                alias_hits = [a for a in mapping_aliases.get(tool, []) if a in tool_names]
                present = tool in tool_names or bool(alias_hits)
                resolved_by = [tool] if tool in tool_names else alias_hits
            if pid == SPEC:
                is_optional_unadvertised = (
                    tier == "optional" and capability not in declared_capabilities
                )
                if is_optional_unadvertised:
                    status = "not_applicable"
                    applicable_flag = False
                else:
                    applicable_flag = True
                    if present:
                        implemented += 1
                        tool_checks = checks_by_tool.get(tool, [])
                        if tool_checks:
                            statuses = {c.get("status") for c in tool_checks}
                            if statuses & {"fail", "error"}:
                                status = "fail"
                            elif "pass" in statuses:
                                status = "pass"
                            else:
                                status = "not_run"
                        else:
                            status = "not_run" if mapping_ok else "fail"
                    else:
                        if tool == "capabilities" or capability in declared_capabilities:
                            status = "fail"
                        else:
                            status = "unsupported"
                    # capabilities meta is not a capability tag; its presence is required
                    if tool == "capabilities" and present and status == "not_run":
                        status = "pass" if mapping_ok else "fail"
            else:
                # Non-core profile/extension: no fixture checks in this runner.
                if present:
                    applicable_flag = True
                    implemented += 1
                    status = "not_run"
                elif tier == "baseline":
                    applicable_flag = True
                    status = "unsupported"
                else:
                    applicable_flag = False
                    status = "not_applicable"
            if applicable_flag:
                applicable += 1
                if status == "pass":
                    passed += 1
            entry = {
                "capability": capability,
                "tier": tier,
                "kind": tool_def.get("kind"),
                "status": status,
            }
            if resolved_by and (tool not in tool_names or any(r != tool for r in resolved_by)):
                entry["resolvedBy"] = resolved_by
            if adapter is not None and adapter.match(tool) != "exact":
                entry["adapterMatch"] = adapter.match(tool)
            by_tool[tool] = entry
        evaluated = pid == SPEC
        profile_matrix[pid] = {
            "applicableTools": applicable,
            "implementedTools": implemented,
            "passedTools": passed,
            "toolPercent": percent(passed, applicable) if evaluated else None,
            "catalogPercent": percent(passed, len(tools)) if evaluated else None,
            "implementationPercent": percent(implemented, applicable),
            "evaluated": evaluated,
            "byTool": by_tool,
        }

    # Aggregate each tool across every applicable profile that defines it.
    defining: dict[str, list[str]] = {}
    for profile in profiles:
        pid = profile.get("id")
        if not isinstance(pid, str):
            continue
        for tool_def in profile.get("tools", []):
            tool = tool_def.get("tool")
            if isinstance(tool, str):
                defining.setdefault(tool, []).append(pid)

    tool_matrix: dict[str, dict] = {}
    for tool, pids in sorted(defining.items()):
        applicable_pids = [pid for pid in pids if pid in profile_matrix]
        if not applicable_pids:
            continue
        statuses = {
            pid: profile_matrix[pid]["byTool"].get(tool, {}).get("status", "not_run")
            for pid in applicable_pids
        }
        passed = sum(1 for status in statuses.values() if status == "pass")
        tool_matrix[tool] = {
            "profilesDefining": len(pids),
            "profilesApplicable": len(applicable_pids),
            "profilesPassed": passed,
            "toolProfilePercent": percent(passed, len(applicable_pids)),
            "statusByProfile": statuses,
        }

    return {
        "registry": registry.get("registry", "bitwig-mcp-tool-matrix/v0"),
        "profiles": profile_matrix,
        "tools": tool_matrix,
    }


async def evaluate(args: argparse.Namespace) -> int:
    from mcp import ClientSession, StdioServerParameters
    from mcp.client.stdio import stdio_client

    command_parts = shlex.split(args.command)
    if not command_parts:
        print("error: --command is empty", file=sys.stderr)
        return 2

    adapter: SemanticAdapter | None = None
    expected_backend = "bitwig"
    if getattr(args, "adapter", None) is not None:
        try:
            adapter = load_adapter(args.adapter)
        except AdapterError as exc:
            print(f"error: {exc}", file=sys.stderr)
            return 2
        expected_backend = adapter.backend

    env = {**os.environ}
    for item in args.env:
        if "=" not in item:
            print(f"error: --env expects KEY=VALUE, got {item!r}", file=sys.stderr)
            return 2
        key, value = item.split("=", 1)
        env[key] = value

    checks: list[dict] = []
    timings: dict[str, list[float]] = {}
    observations: list[str] = []

    def add_check(
        check_id: str,
        tool: str,
        capability: str | None,
        status: str,
        message: str | None = None,
        duration_ms: float | None = None,
        write: bool = False,
    ) -> dict:
        entry = {
            "id": check_id,
            "tool": tool,
            "capability": capability,
            "status": status,
            "message": message,
            "durationMs": round(duration_ms, 2) if duration_ms is not None else None,
        }
        if write:
            entry["write"] = True
        checks.append(entry)
        return entry

    params = StdioServerParameters(
        command=command_parts[0],
        args=command_parts[1:],
        env=env,
        cwd=str(args.cwd) if args.cwd else None,
    )

    async with stdio_client(params) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()

            async def call(name: str, arguments: dict) -> tuple[Any, str, float]:
                actual_name = name
                actual_args = arguments
                if adapter is not None:
                    try:
                        actual_name, actual_args = adapter.resolve(name, arguments)
                    except AdapterError as exc:
                        return _AdaptedResult(True), f"adapter error: {exc}", 0.0
                started = time.perf_counter()
                result = await session.call_tool(actual_name, actual_args)
                elapsed_ms = (time.perf_counter() - started) * 1000
                timings.setdefault(actual_name, []).append(elapsed_ms)
                text = result.content[0].text if result.content else ""
                is_error = bool(getattr(result, "isError", False))
                if adapter is not None:
                    try:
                        text = adapter.output(
                            name,
                            text,
                            is_error=is_error,
                            tool=actual_name,
                            args=actual_args,
                        )
                    except AdapterError as exc:
                        return _AdaptedResult(True), f"adapter output error: {exc}", elapsed_ms
                return _AdaptedResult(is_error), text, elapsed_ms

            # ---------------- discovery ----------------
            tools_result = await session.list_tools()
            tool_list = tools_result.tools
            tool_names = {t.name for t in tool_list}

            def has_tool(canonical: str) -> bool:
                if adapter is not None:
                    return adapter.present(canonical, tool_names)
                return canonical in tool_names

            schemas_ok = [bool(t.name) and isinstance(tool_schema(t), dict) for t in tool_list]
            described = [bool(getattr(t, "description", None)) for t in tool_list]
            if not tool_list:
                add_check("tools.list", "tools/list", None, "fail", "server returned no tools")
            else:
                bad = [t.name for t, ok in zip(tool_list, schemas_ok) if not ok]
                if bad:
                    add_check(
                        "tools.list",
                        "tools/list",
                        None,
                        "fail",
                        f"tools missing parseable inputSchema: {', '.join(bad)}",
                    )
                else:
                    add_check(
                        "tools.list",
                        "tools/list",
                        None,
                        "pass",
                        f"{len(tool_list)} tools; {sum(described)} with descriptions",
                    )

            # ---------------- capabilities ----------------
            declared = {"capabilities": [], "profiles": [], "extensions": []}
            server_name = args.label
            server_version = None
            capabilities_ok = False

            if not has_tool("capabilities"):
                add_check(
                    "capabilities.present",
                    "capabilities",
                    None,
                    "fail",
                    "required meta-tool capabilities is missing",
                )
            else:
                res, text, elapsed = await call("capabilities", {})
                obj = parse_json_text(text) if not res.isError else None
                errors: list[str] = []
                if res.isError:
                    errors.append(f"tool error: {text[:160]}")
                elif not isinstance(obj, dict):
                    errors.append("output is not JSON")
                else:
                    errors.extend(envelope_errors(obj, expected_backend))
                    data = obj.get("data") if isinstance(obj.get("data"), dict) else {}
                    if data.get("spec") != SPEC:
                        errors.append(f"data.spec != {SPEC} ({data.get('spec')!r})")
                    caps = data.get("capabilities")
                    if not isinstance(caps, list):
                        errors.append("data.capabilities missing or not a list")
                    else:
                        invalid = [c for c in caps if c not in CORE_CAPABILITIES]
                        if invalid:
                            errors.append(f"invalid capability tags: {invalid}")
                        if len(caps) != len(set(caps)):
                            errors.append("duplicate capability tags")
                    server_info = data.get("server")
                    if not isinstance(server_info, dict) or not server_info.get("name"):
                        errors.append("data.server.name missing")
                    else:
                        server_name = str(server_info.get("name"))
                        server_version = server_info.get("version")
                    profiles = data.get("profiles", [])
                    extensions = data.get("extensions", [])
                    if not isinstance(profiles, list):
                        errors.append("data.profiles not a list")
                    if not isinstance(extensions, list):
                        errors.append("data.extensions not a list")
                    declared = {
                        "capabilities": list(caps) if isinstance(caps, list) else [],
                        "profiles": list(profiles) if isinstance(profiles, list) else [],
                        "extensions": list(extensions) if isinstance(extensions, list) else [],
                    }
                status = "pass" if not errors else "fail"
                add_check(
                    "capabilities.present",
                    "capabilities",
                    None,
                    status,
                    "; ".join(errors) or f"spec={SPEC}",
                    elapsed,
                )
                capabilities_ok = status == "pass"

            if not capabilities_ok:
                add_check(
                    "capabilities.tool-mapping",
                    "tools/list",
                    None,
                    "skip",
                    "capabilities unavailable",
                )
            else:
                missing: list[str] = []
                if not has_tool("capabilities"):
                    missing.append("capabilities (meta)")
                for cap in declared["capabilities"]:
                    for tool in TOOLS_BY_CAPABILITY.get(cap, []):
                        if not has_tool(tool):
                            missing.append(f"{cap}->{tool}")
                add_check(
                    "capabilities.tool-mapping",
                    "tools/list",
                    None,
                    "fail" if missing else "pass",
                    ("missing tools: " + ", ".join(missing)) if missing else
                    f"all advertised capabilities map to exposed tools",
                )

            def tool_check_availability(tool: str, capability: str | None) -> str | None:
                """Return skip/fail status when a tool is unavailable, else None."""
                if has_tool(tool):
                    return None
                if capability is not None and capability not in declared["capabilities"]:
                    return "skip"
                return "fail"

            # ---------------- server_status ----------------
            status_data: dict = {}
            status_state = tool_check_availability("server_status", "health")
            if status_state:
                add_check(
                    "server_status",
                    "server_status",
                    "health",
                    status_state,
                    "tool not exposed" + ("" if status_state == "fail" else "; capability not advertised"),
                )
            else:
                res, text, elapsed = await call("server_status", {})
                errors = []
                if res.isError:
                    errors.append(f"tool error: {text[:160]}")
                else:
                    obj = parse_json_text(text)
                    errors.extend(envelope_errors(obj, expected_backend))
                    if isinstance(obj, dict) and isinstance(obj.get("data"), dict):
                        status_data = obj["data"]
                        if status_data.get("connected") is not True:
                            errors.append("data.connected != true")
                        for key in ("hostVersion", "apiVersion"):
                            if status_data.get(key) is None:
                                errors.append(f"data.{key} missing")
                    elif not errors:
                        errors.append("data missing")
                add_check(
                    "server_status",
                    "server_status",
                    "health",
                    "fail" if errors else "pass",
                    "; ".join(errors) or f"apiVersion={status_data.get('apiVersion')}",
                    elapsed,
                )

            # ---------------- get_session ----------------
            session_format = None
            session_state = tool_check_availability("get_session", "session")
            if session_state:
                add_check(
                    "get_session",
                    "get_session",
                    "session",
                    session_state,
                    "tool not exposed; capability not advertised",
                )
            else:
                res, text, elapsed = await call("get_session", {})
                errors = []
                if res.isError:
                    errors.append(f"tool error: {text[:160]}")
                else:
                    obj = parse_json_text(text)
                    if isinstance(obj, dict) and ("ok" in obj or "error" in obj):
                        session_format = "json"
                        errors.extend(envelope_errors(obj, expected_backend))
                        data = obj.get("data") if isinstance(obj.get("data"), dict) else {}
                        if not isinstance(data.get("transport"), dict):
                            errors.append("data.transport missing")
                        if not isinstance(data.get("tracks"), list):
                            errors.append("data.tracks missing")
                    else:
                        session_format = "formatted-text"
                        if "Transport:" not in text or "Tracks:" not in text:
                            errors.append("formatted session missing Transport/Tracks sections")
                add_check(
                    "get_session",
                    "get_session",
                    "session",
                    "fail" if errors else "pass",
                    "; ".join(errors) or f"wire={session_format}",
                    elapsed,
                )

            # ---------------- list_tracks ----------------
            first_track_name: str | None = None
            tracks_state = tool_check_availability("list_tracks", "tracks")
            if tracks_state:
                add_check(
                    "list_tracks",
                    "list_tracks",
                    "tracks",
                    tracks_state,
                    "tool not exposed; capability not advertised",
                )
            else:
                res, text, elapsed = await call("list_tracks", {})
                errors = []
                if res.isError:
                    errors.append(f"tool error: {text[:160]}")
                else:
                    obj = parse_json_text(text)
                    errors.extend(envelope_errors(obj, expected_backend))
                    if isinstance(obj, dict) and isinstance(obj.get("data"), dict):
                        data = obj["data"]
                        tracks = data.get("tracks")
                        if not isinstance(tracks, list) or not tracks:
                            errors.append("data.tracks missing or empty")
                        else:
                            for i, track in enumerate(tracks):
                                if not isinstance(track, dict):
                                    errors.append(f"tracks[{i}] not an object")
                                    break
                                required = ("index", "name", "type", "hasDrumPads", "mute", "solo", "volume")
                                missing_fields = [k for k in required if k not in track]
                                if missing_fields:
                                    errors.append(f"tracks[{i}] missing {missing_fields}")
                                    break
                                if not isinstance(track.get("index"), int):
                                    errors.append(f"tracks[{i}].index not int")
                                    break
                                if not isinstance(track.get("name"), str):
                                    errors.append(f"tracks[{i}].name not str")
                                    break
                                if not isinstance(track.get("hasDrumPads"), bool):
                                    errors.append(f"tracks[{i}].hasDrumPads not bool")
                                    break
                            if data.get("count") is not None and data.get("count") != len(tracks):
                                errors.append("data.count != len(data.tracks)")
                            if not errors:
                                first_track_name = tracks[0].get("name")
                track_count = None
                if isinstance(obj, dict) and isinstance(obj.get("data"), dict):
                    tracks_value = obj["data"].get("tracks")
                    if isinstance(tracks_value, list):
                        track_count = len(tracks_value)
                add_check(
                    "list_tracks",
                    "list_tracks",
                    "tracks",
                    "fail" if errors else "pass",
                    "; ".join(errors) or f"tracks={track_count}",
                    elapsed,
                )

            # ---------------- list_scenes ----------------
            scenes_state = tool_check_availability("list_scenes", "scenes")
            if scenes_state:
                add_check(
                    "list_scenes",
                    "list_scenes",
                    "scenes",
                    scenes_state,
                    "tool not exposed; capability not advertised",
                )
            else:
                res, text, elapsed = await call("list_scenes", {})
                errors = []
                if res.isError:
                    errors.append(f"tool error: {text[:160]}")
                else:
                    obj = parse_json_text(text)
                    errors.extend(envelope_errors(obj, expected_backend))
                    if isinstance(obj, dict) and isinstance(obj.get("data"), dict):
                        data = obj["data"]
                        scenes = data.get("scenes")
                        if not isinstance(scenes, list):
                            errors.append("data.scenes missing or not a list")
                        else:
                            for i, scene in enumerate(scenes):
                                if not isinstance(scene, dict):
                                    errors.append(f"scenes[{i}] not an object")
                                    break
                                if not isinstance(scene.get("index"), int):
                                    errors.append(f"scenes[{i}].index not int")
                                    break
                                if not isinstance(scene.get("name"), str):
                                    errors.append(f"scenes[{i}].name not str")
                                    break
                                if not isinstance(scene.get("occupied"), bool):
                                    errors.append(f"scenes[{i}].occupied not bool")
                                    break
                                if not isinstance(scene.get("occupiedTrackCount"), int):
                                    errors.append(f"scenes[{i}].occupiedTrackCount not int")
                                    break
                            if data.get("count") is not None and data.get("count") != len(scenes):
                                errors.append("data.count != len(data.scenes)")
                scene_count = None
                if isinstance(obj, dict) and isinstance(obj.get("data"), dict):
                    scenes_value = obj["data"].get("scenes")
                    if isinstance(scenes_value, list):
                        scene_count = len(scenes_value)
                add_check(
                    "list_scenes",
                    "list_scenes",
                    "scenes",
                    "fail" if errors else "pass",
                    "; ".join(errors) or f"scenes={scene_count}",
                    elapsed,
                )

            # ---------------- launch_clip negative validation ----------------
            launch_state = tool_check_availability("launch_clip", "clip-slots")
            if launch_state:
                add_check(
                    "launch_clip.invalid-slot",
                    "launch_clip",
                    "clip-slots",
                    launch_state,
                    "tool not exposed; capability not advertised",
                )
            else:
                call_args: dict[str, Any] = {"slot": -1}
                if first_track_name is not None:
                    call_args["track_name"] = first_track_name
                else:
                    call_args["track_index"] = 0
                res, text, elapsed = await call("launch_clip", call_args)
                errors = []
                if not res.isError:
                    errors.append("expected error for negative slot, got success")
                else:
                    obj = parse_json_text(text)
                    if isinstance(obj, dict) and obj.get("ok") is False:
                        if obj.get("backend") != expected_backend:
                            errors.append(f"error envelope backend != {expected_backend}")
                        if obj.get("error") != "bad_request":
                            errors.append(f"error != bad_request ({obj.get('error')!r})")
                        if "slot >= 0" not in str(obj.get("message", "")):
                            errors.append("message missing slot >= 0 validation")
                    else:
                        if "bad_request" not in text or "slot >= 0" not in text:
                            errors.append("error does not expose bad_request + slot validation")
                add_check(
                    "launch_clip.invalid-slot",
                    "launch_clip",
                    "clip-slots",
                    "fail" if errors else "pass",
                    "; ".join(errors) or "bad_request (negative slot)",
                    elapsed,
                )

                # Unknown track must fail with canonical track_not_found before any launch.
                res, text, elapsed = await call(
                    "launch_clip",
                    {"track_name": "__nonexistent_track__", "slot": 0},
                )
                errors = []
                if not res.isError:
                    errors.append("expected error for unknown track, got success")
                else:
                    obj = parse_json_text(text)
                    if isinstance(obj, dict) and obj.get("ok") is False:
                        if obj.get("backend") != expected_backend:
                            errors.append(f"error envelope backend != {expected_backend}")
                        if obj.get("error") != "track_not_found":
                            errors.append(f"error != track_not_found ({obj.get('error')!r})")
                    else:
                        if "track_not_found" not in text and "not found" not in text.lower():
                            errors.append("error does not expose track_not_found")
                add_check(
                    "launch_clip.track-not-found",
                    "launch_clip",
                    "clip-slots",
                    "fail" if errors else "pass",
                    "; ".join(errors) or "track_not_found (unknown track)",
                    elapsed,
                )

            # ---------------- transport validation / safe write roundtrip ----------------
            transport_state = tool_check_availability("transport", "transport")
            if transport_state:
                add_check(
                    "transport.validation",
                    "transport",
                    "transport",
                    transport_state,
                    "tool not exposed; capability not advertised",
                )
                add_check(
                    "transport.setPosition.roundtrip",
                    "transport",
                    "transport",
                    "skip" if transport_state == "skip" else "fail",
                    "tool not exposed; capability not advertised",
                    write=True,
                )
            else:
                res, text, elapsed = await call(
                    "transport", {"action": "setTempo", "tempo": 1}
                )
                errors = []
                error_wire = "unknown"
                if not res.isError:
                    errors.append("expected validation error for out-of-range tempo")
                else:
                    obj = parse_json_text(text)
                    if isinstance(obj, dict) and obj.get("ok") is False:
                        error_wire = "json"
                        if obj.get("error") != "bad_request":
                            errors.append(f"error != bad_request ({obj.get('error')!r})")
                        if "tempo" not in str(obj.get("message", "")).lower():
                            errors.append("error message missing tempo validation")
                    else:
                        error_wire = "text"
                        if "tempo" not in text.lower():
                            errors.append("error message missing tempo validation")
                add_check(
                    "transport.validation",
                    "transport",
                    "transport",
                    "fail" if errors else "pass",
                    "; ".join(errors) or f"tempo range validation (wire={error_wire})",
                    elapsed,
                )
                if error_wire == "text":
                    observations.append(
                        "transport validation errors use formatted text rather than the canonical JSON "
                        "failure envelope (v0 allows formatted-text wire encoding)."
                    )

                if not args.include_writes:
                    add_check(
                        "transport.setPosition.roundtrip",
                        "transport",
                        "transport",
                        "skip",
                        "write checks skipped (pass --include-writes)",
                        write=True,
                    )
                else:
                    position = None
                    transport_info = status_data.get("transport")
                    if isinstance(transport_info, dict) and isinstance(
                        transport_info.get("positionBeats"), (int, float)
                    ):
                        position = float(transport_info["positionBeats"])
                    if position is None:
                        add_check(
                            "transport.setPosition.roundtrip",
                            "transport",
                            "transport",
                            "skip",
                            "server_status did not report transport.positionBeats",
                            write=True,
                        )
                    else:
                        target = 1.0 if abs(position - 1.0) > 0.25 else 1.5
                        errors = []
                        duration = 0.0
                        try:
                            res, text, elapsed = await call(
                                "transport", {"action": "setPosition", "beats": target}
                            )
                            duration += elapsed
                            if res.isError:
                                errors.append(f"setPosition failed: {text[:140]}")
                            else:
                                obj = parse_json_text(text)
                                if not isinstance(obj, dict) or obj.get("ok") is not True:
                                    errors.append("setPosition output missing ok=true")
                                else:
                                    info = obj.get("transport", {})
                                    pos = info.get("positionBeats") if isinstance(info, dict) else None
                                    if not isinstance(pos, (int, float)) or abs(float(pos) - target) > 0.5:
                                        errors.append(
                                            f"position readback mismatch (wanted {target}, got {pos!r})"
                                        )
                        finally:
                            res_r, text_r, elapsed_r = await call(
                                "transport", {"action": "setPosition", "beats": position}
                            )
                            duration += elapsed_r
                            if res_r.isError:
                                errors.append(f"restore failed: {text_r[:140]}")
                        add_check(
                            "transport.setPosition.roundtrip",
                            "transport",
                            "transport",
                            "fail" if errors else "pass",
                            "; ".join(errors) or f"setPosition({target}) -> readback -> restore({position})",
                            duration,
                            write=True,
                        )

    # ---------------- summaries and benchmark metrics ----------------
    summary = {
        status: sum(1 for c in checks if c["status"] == status)
        for status in ("pass", "fail", "skip", "error")
    }
    by_capability: dict[str, list[dict]] = {}
    for check in checks:
        if check.get("capability"):
            by_capability.setdefault(check["capability"], []).append(check)
    checks_by_id = {c["id"]: c for c in checks}

    levels: list[str] = []
    declared_ok = (
        checks_by_id.get("tools.list", {}).get("status") == "pass"
        and checks_by_id.get("capabilities.present", {}).get("status") == "pass"
    )
    if declared_ok:
        levels.append("declared")

    advertised_read = [
        c for c in declared["capabilities"] if c in READ_CAPABILITIES
    ]
    read_ok = bool(advertised_read) and all(
        by_capability.get(cap)
        and all(c["status"] == "pass" for c in by_capability[cap])
        for cap in advertised_read
    )
    if "declared" in levels and read_ok:
        levels.append("core/read")

    # core/full requires all 12 required canonical tools (or explicit unsupported
    # handling, which this evaluator cannot infer from tools/list alone). Optional
    # capabilities such as track-edit are validated only when advertised.
    if all(has_tool(t) for t in CANONICAL_CORE_TOOLS):
        levels.append("core/full")

    benchmark = {
        "toolInventory": {
            "count": len(tool_names),
            "withDescriptions": sum(described),
            "withInputSchema": sum(schemas_ok),
            "canonicalCoreToolsPresent": sorted(t for t in CANONICAL_CORE_TOOLS if has_tool(t)),
            "canonicalCoreToolsMissing": sorted(t for t in CANONICAL_CORE_TOOLS if not has_tool(t)),
        },
        "capabilityCoverage": {
            "advertised": declared["capabilities"],
            "advertisedCount": len(declared["capabilities"]),
            "validCoreCapabilities": [c for c in declared["capabilities"] if c in CORE_CAPABILITIES],
            "fraction": round(
                len([c for c in declared["capabilities"] if c in CORE_CAPABILITIES])
                / len(CORE_CAPABILITIES),
                4,
            ),
        },
        "latencyMs": {
            tool: stats
            for tool, values in sorted(timings.items())
            if (stats := latency_stats(values)) is not None
        },
        "sessionWireFormat": session_format,
    }

    if not args.include_writes:
        observations.append("Write checks were skipped; pass --include-writes to exercise safe write round-trips.")
    if adapter is not None:
        observations.append(
            f"Semantic adapter applied: {adapter.manifest_ref()} "
            f"({len(adapter.tools)} explicit tool mappings)."
        )
        if expected_backend != "bitwig":
            observations.append(
                f"Semantic adapter declares native backend {expected_backend!r}; "
                "canonical envelope checks accept that backend id."
            )
    if declared["profiles"] or declared["extensions"]:
        observations.append(
            "Advertised profiles/extensions are not scored by this core evaluation suite; "
            "run their dedicated profile/extension fixtures."
        )
    missing_tools = benchmark["toolInventory"]["canonicalCoreToolsMissing"]
    if missing_tools:
        observations.append(
            "Core tools not exposed (and not scored as failures when their capability is not advertised): "
            + ", ".join(missing_tools)
        )
    if session_format == "formatted-text":
        observations.append(
            "get_session uses formatted-text wire output (allowed by v0; logical fields are checked)."
        )

    registry = load_tool_registry()
    matrix = build_tool_matrix(
        declared["capabilities"],
        declared["profiles"],
        declared["extensions"],
        set(tool_names),
        checks,
        registry,
        adapter,
    )
    core_matrix = matrix["profiles"].get(SPEC, {})
    if core_matrix:
        observations.append(
            "Core tool matrix: "
            f"{core_matrix.get('passedTools')}/{core_matrix.get('applicableTools')} fixture-passed "
            f"({core_matrix.get('toolPercent')}%), "
            f"{core_matrix.get('implementedTools')}/{core_matrix.get('applicableTools')} implemented "
            f"({core_matrix.get('implementationPercent')}%)."
        )

    record = {
        "suite": {
            "core": SPEC,
            "profiles": declared["profiles"],
            "extensions": declared["extensions"],
        },
        "server": {
            "name": server_name or args.label or "unknown",
            "version": server_version,
            "repository": args.repository,
            "commit": args.commit,
            "transport": "stdio",
            "bitwigVersion": status_data.get("hostVersion"),
            "apiVersion": status_data.get("apiVersion"),
            "os": platform.platform(),
        },
        "evaluatedAt": datetime.now(timezone.utc).date().isoformat(),
        "method": "evaluation-suite",
        "declared": declared,
        "adapter": adapter.summary() if adapter is not None else None,
        "results": {
            "fixtures": checks,
            "levels": levels,
            "summary": summary,
            "benchmark": benchmark,
            "matrix": matrix,
        },
        "notes": observations,
    }

    if args.result:
        args.result.parent.mkdir(parents=True, exist_ok=True)
        args.result.write_text(json.dumps(record, indent=2) + "\n", encoding="utf-8")

    print(
        f"Evaluated {record['server']['name']} {record['server']['version'] or ''}".strip()
    )
    print(
        f"tools={benchmark['toolInventory']['count']} "
        f"core tools present={len(benchmark['toolInventory']['canonicalCoreToolsPresent'])}/"
        f"{len(CANONICAL_CORE_TOOLS)} "
        f"capabilities={len(declared['capabilities'])}/{len(CORE_CAPABILITIES)}"
    )
    print(
        "checks: "
        + " ".join(f"{k}={v}" for k, v in summary.items())
        + f" | levels: {', '.join(levels) if levels else '(none)'}"
    )
    for check in checks:
        suffix = f" :: {check['message']}" if check.get("message") else ""
        duration = f" ({check['durationMs']} ms)" if check.get("durationMs") is not None else ""
        print(f"{check['status'].upper():5} {check['id']:<34}{duration}{suffix}")

    failed = [c for c in checks if c["status"] in ("fail", "error")]
    return 1 if failed else 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--command",
        required=True,
        help="stdio MCP server command (for example '/abs/path/run.sh' or 'python server.py')",
    )
    parser.add_argument("--cwd", type=Path, default=None, help="working directory for the server")
    parser.add_argument("--label", default=None, help="fallback server name when capabilities omits it")
    parser.add_argument("--result", type=Path, default=None, help="write a benchmark result record here")
    parser.add_argument(
        "--include-writes",
        action="store_true",
        help="run safe write round-trips (currently transport setPosition with restore)",
    )
    parser.add_argument("--repository", default=None, help="server repository URL for the record")
    parser.add_argument("--commit", default=None, help="server commit/tag for the record")
    parser.add_argument(
        "--adapter",
        type=Path,
        default=None,
        help=(
            "semantic adapter manifest (JSON) mapping canonical tools/arguments "
            "to this server; see conformance/adapters/README.md"
        ),
    )
    parser.add_argument(
        "--env",
        action="append",
        default=[],
        metavar="KEY=VALUE",
        help="extra environment variable for the server process (repeatable)",
    )
    args = parser.parse_args()
    return asyncio.run(evaluate(args))


if __name__ == "__main__":
    sys.exit(main())
