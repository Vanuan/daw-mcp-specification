"""Semantic adapter manifest loading for the executable evaluation suite.

An adapter manifest maps canonical specification tool names and arguments to a
server's native MCP tools. See ``conformance/adapters/README.md`` for the
normative format. The loader here is intentionally small and declarative:
tool/argument renaming and action routing live in the JSON manifest, while
non-trivial output reshaping lives in optional Python ``output_adapters``
modules next to the manifest.
"""

from __future__ import annotations

import importlib.util
import inspect
import json
import math
import re
import sys
from pathlib import Path
from typing import Any

ADAPTER_VERSION = "bitwig-mcp-semantic-adapter/v0"
SPEC_ROOT = Path(__file__).resolve().parents[2]
ADAPTERS_DIR = SPEC_ROOT / "conformance" / "adapters"


class AdapterError(Exception):
    """Raised when an adapter manifest cannot be loaded or applied."""


def camel_to_snake(value: str) -> str:
    """Normalize camelCase action names (for example ``setTempo``) to snake_case."""
    first = re.sub(r"(.)([A-Z][a-z]+)", r"\1_\2", value)
    return re.sub(r"([a-z0-9])([A-Z])", r"\1_\2", first).lower()


def _entry_tools(entry: Any) -> list[str]:
    """Return every server tool name referenced by a tool mapping entry."""
    if isinstance(entry, str):
        return [entry]
    if not isinstance(entry, dict):
        return []
    tools: list[str] = []
    tool = entry.get("tool")
    if isinstance(tool, str) and tool:
        tools.append(tool)
    actions = entry.get("actions")
    if isinstance(actions, dict):
        for action in actions.values():
            if isinstance(action, str):
                if action not in tools:
                    tools.append(action)
            elif isinstance(action, dict):
                action_tool = action.get("tool")
                if isinstance(action_tool, str) and action_tool not in tools:
                    tools.append(action_tool)
    # Preserve order, drop duplicates.
    return list(dict.fromkeys(tools))


def _mapping(value: Any, label: str) -> dict:
    if value is None:
        return {}
    if not isinstance(value, dict):
        raise AdapterError(f"{label} must be an object")
    return value


def _drop_list(value: Any, label: str) -> list[str]:
    if value is None:
        return []
    if not isinstance(value, list) or not all(isinstance(v, str) for v in value):
        raise AdapterError(f"{label} must be a list of strings")
    return list(value)


_TRANSFORM_KEYS = {"map", "scale", "offset", "round", "min", "max"}
_ROUND_MODES = {"nearest", "floor", "ceil", "truncate"}


def _transforms(value: Any, label: str) -> dict[str, dict[str, Any]]:
    if value is None:
        return {}
    if not isinstance(value, dict):
        raise AdapterError(f"{label}.transforms must be an object")
    result: dict[str, dict[str, Any]] = {}
    for arg, spec in value.items():
        if not isinstance(spec, dict):
            raise AdapterError(f"{label}.transforms[{arg!r}] must be an object")
        unknown = sorted(set(spec) - _TRANSFORM_KEYS)
        if unknown:
            raise AdapterError(
                f"{label}.transforms[{arg!r}] has unknown keys: {unknown}"
            )
        if not spec:
            raise AdapterError(f"{label}.transforms[{arg!r}] is empty")
        if "map" in spec and not isinstance(spec["map"], dict):
            raise AdapterError(f"{label}.transforms[{arg!r}].map must be an object")
        if "round" in spec and spec["round"] not in _ROUND_MODES:
            raise AdapterError(
                f"{label}.transforms[{arg!r}].round must be one of {sorted(_ROUND_MODES)}"
            )
        for numeric in ("scale", "offset", "min", "max"):
            if numeric in spec and (
                isinstance(spec[numeric], bool)
                or not isinstance(spec[numeric], (int, float))
            ):
                raise AdapterError(
                    f"{label}.transforms[{arg!r}].{numeric} must be a number"
                )
        result[arg] = spec
    return result


def _transform_value(value: Any, spec: dict[str, Any], label: str) -> Any:
    """Apply one declarative argument transform (map, then numeric ops)."""
    if "map" in spec:
        mapping = spec["map"]
        if value is None:
            key = "null"
        elif isinstance(value, bool):
            key = "true" if value else "false"
        else:
            key = str(value)
        if key in mapping:
            value = mapping[key]

    numeric_keys = [k for k in ("scale", "offset", "round", "min", "max") if k in spec]
    if not numeric_keys:
        return value
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise AdapterError(f"{label}: numeric transform requires a number, got {value!r}")
    result: float = float(value)
    if "scale" in spec:
        result *= float(spec["scale"])
    if "offset" in spec:
        result += float(spec["offset"])
    if "round" in spec:
        mode = spec["round"]
        if mode == "nearest":
            result = float(round(result))
        elif mode == "floor":
            result = float(math.floor(result))
        elif mode == "ceil":
            result = float(math.ceil(result))
        else:
            result = float(int(result))
    if "min" in spec:
        result = max(result, float(spec["min"]))
    if "max" in spec:
        result = min(result, float(spec["max"]))
    if "round" in spec or float(result).is_integer():
        return int(result)
    return result


class SemanticAdapter:
    """A loaded per-server semantic adapter manifest."""

    def __init__(self, manifest: dict, path: Path):
        if not isinstance(manifest, dict):
            raise AdapterError("adapter manifest must be a JSON object")
        declared_spec = manifest.get("spec")
        if declared_spec not in (None, "bitwig-mcp-core/v0"):
            raise AdapterError(f"unsupported adapter spec {declared_spec!r}")
        tools = manifest.get("tools", {})
        if not isinstance(tools, dict):
            raise AdapterError("'tools' must be an object")
        outputs = manifest.get("output_adapters", {})
        if not isinstance(outputs, dict):
            raise AdapterError("'output_adapters' must be an object")
        for canonical, target in outputs.items():
            if not isinstance(target, str) or "." not in target:
                raise AdapterError(
                    f"output_adapters[{canonical!r}] must be 'module.function'"
                )
        self.manifest = manifest
        self.path = path
        self.tools = tools
        self.output_adapters = outputs
        self._modules: dict[str, Any] = {}

    @property
    def server(self) -> str | None:
        value = self.manifest.get("server")
        return value if isinstance(value, str) else None

    @property
    def version(self) -> str | None:
        value = self.manifest.get("adapter")
        return value if isinstance(value, str) else None

    @property
    def backend(self) -> str:
        """Native backend id declared by the manifest (default: bitwig)."""
        value = self.manifest.get("backend")
        return value if isinstance(value, str) and value else "bitwig"

    def manifest_ref(self) -> str:
        """Repository-relative manifest path when possible."""
        try:
            return str(self.path.resolve().relative_to(SPEC_ROOT))
        except ValueError:
            return str(self.path)

    def server_tools(self, canonical: str) -> list[str]:
        """Server tools that implement a canonical tool.

        An unmapped canonical tool resolves to itself (identity fallback), so
        manifests only need to declare non-identity or partial mappings.
        """
        entry = self.tools.get(canonical)
        if entry is None:
            return [canonical]
        return _entry_tools(entry)

    def match(self, canonical: str) -> str:
        entry = self.tools.get(canonical)
        if isinstance(entry, dict):
            kind = entry.get("match")
            if kind in ("exact", "partial", "server-specific"):
                return kind
        return "exact"

    def present(self, canonical: str, tool_names: set[str]) -> bool:
        """True when every server tool backing ``canonical`` is exposed."""
        names = self.server_tools(canonical)
        return bool(names) and all(name in tool_names for name in names)

    def resolved_by(self, canonical: str, tool_names: set[str]) -> list[str]:
        return [name for name in self.server_tools(canonical) if name in tool_names]

    def resolve(self, canonical: str, args: dict[str, Any]) -> tuple[str, dict[str, Any]]:
        """Resolve a canonical tool call to ``(server_tool, server_args)``."""
        entry = self.tools.get(canonical)
        if entry is None:
            return canonical, dict(args)
        if isinstance(entry, str):
            if not entry:
                raise AdapterError(f"{canonical}: empty tool mapping")
            return entry, dict(args)
        if not isinstance(entry, dict):
            raise AdapterError(
                f"{canonical}: tool mapping must be a string or object"
            )

        remaining = dict(args)
        actions = entry.get("actions")
        if actions is not None:
            if not isinstance(actions, dict):
                raise AdapterError(f"{canonical}: 'actions' must be an object")
            action = remaining.pop("action", None)
            if not isinstance(action, str) or not action:
                raise AdapterError(
                    f"{canonical}: missing string 'action' argument"
                )
            action_key = camel_to_snake(action)
            action_entry = actions.get(action_key)
            if action_entry is None:
                action_entry = actions.get(action)
            if action_entry is None:
                raise AdapterError(
                    f"{canonical}: no mapping for action {action!r}"
                )
            if isinstance(action_entry, str):
                action_entry = {"tool": action_entry}
            elif not isinstance(action_entry, dict):
                raise AdapterError(
                    f"{canonical}.{action_key}: action mapping must be a string or object"
                )
            target = action_entry.get("tool") or entry.get("tool")
            if not isinstance(target, str) or not target:
                raise AdapterError(
                    f"{canonical}.{action_key}: missing target 'tool'"
                )
            merged = {
                "args": {
                    **_mapping(entry.get("args"), f"{canonical}.args"),
                    **_mapping(action_entry.get("args"), f"{canonical}.{action_key}.args"),
                },
                "fixed": {
                    **_mapping(entry.get("fixed"), f"{canonical}.fixed"),
                    **_mapping(action_entry.get("fixed"), f"{canonical}.{action_key}.fixed"),
                },
                "drop": [
                    *_drop_list(entry.get("drop"), f"{canonical}.drop"),
                    *_drop_list(
                        action_entry.get("drop"),
                        f"{canonical}.{action_key}.drop",
                    ),
                ],
                "reject": [
                    *_drop_list(entry.get("reject"), f"{canonical}.reject"),
                    *_drop_list(
                        action_entry.get("reject"),
                        f"{canonical}.{action_key}.reject",
                    ),
                ],
                "transforms": {
                    **_transforms(entry.get("transforms"), canonical),
                    **_transforms(
                        action_entry.get("transforms"), f"{canonical}.{action_key}"
                    ),
                },
            }
            return target, self._apply_args(canonical, remaining, merged)

        target = entry.get("tool", canonical)
        if not isinstance(target, str) or not target:
            raise AdapterError(f"{canonical}: 'tool' must be a non-empty string")
        return target, self._apply_args(
            canonical,
            remaining,
            {
                "args": entry.get("args"),
                "fixed": entry.get("fixed"),
                "drop": entry.get("drop"),
                "reject": entry.get("reject"),
                "transforms": entry.get("transforms"),
            },
        )

    @staticmethod
    def _apply_args(
        canonical: str,
        args: dict[str, Any],
        spec: dict[str, Any],
    ) -> dict[str, Any]:
        arg_map = _mapping(spec.get("args"), f"{canonical}.args")
        fixed = _mapping(spec.get("fixed"), f"{canonical}.fixed")
        drop = set(_drop_list(spec.get("drop"), f"{canonical}.drop"))
        reject = set(_drop_list(spec.get("reject"), f"{canonical}.reject"))
        transforms = _transforms(spec.get("transforms"), canonical)

        mapped: dict[str, Any] = {}
        for key, value in args.items():
            if key in drop:
                continue
            if key in reject and value is not None:
                raise AdapterError(
                    f"{canonical}: argument {key!r} is not supported by this mapping"
                )
            target = arg_map.get(key, key)
            if isinstance(target, str):
                if key in transforms:
                    value = _transform_value(
                        value, transforms[key], f"{canonical}.{key}"
                    )
                mapped[target] = value
            elif target is not None:
                raise AdapterError(
                    f"{canonical}: argument mapping for {key!r} must be a string"
                )
        mapped.update(fixed)
        return mapped

    def output(
        self,
        canonical: str,
        text: str,
        *,
        is_error: bool = False,
        tool: str | None = None,
        args: dict[str, Any] | None = None,
    ) -> str:
        """Apply the configured output adapter for ``canonical``, if any."""
        dotted = self.output_adapters.get(canonical)
        if dotted is None:
            return text
        module_name, _, function_name = dotted.rpartition(".")
        if not module_name or not function_name:
            raise AdapterError(
                f"output_adapters[{canonical!r}] must be 'module.function'"
            )
        module = self._load_module(module_name)
        function = getattr(module, function_name, None)
        if not callable(function):
            raise AdapterError(
                f"output adapter {dotted!r} is not callable"
            )
        try:
            signature = inspect.signature(function)
            params = signature.parameters
            accepts_kwargs = any(p.kind == p.VAR_KEYWORD for p in params.values())
            kwargs: dict[str, Any] = {}
            if "is_error" in params or accepts_kwargs:
                kwargs["is_error"] = is_error
            if "tool" in params or accepts_kwargs:
                kwargs["tool"] = tool
            if "args" in params or accepts_kwargs:
                kwargs["args"] = args
            result = function(text, **kwargs) if kwargs else function(text)
        except AdapterError:
            raise
        except Exception as exc:  # noqa: BLE001 - surface adapter failure
            raise AdapterError(f"output adapter {dotted!r} failed: {exc}") from exc
        if result is None:
            return text
        if isinstance(result, str):
            return result
        return json.dumps(result)

    def _load_module(self, module_name: str):
        if module_name in self._modules:
            return self._modules[module_name]
        relative = Path(*module_name.split(".")).with_suffix(".py")
        module_path = self.path.parent / relative
        if not module_path.is_file():
            raise AdapterError(
                f"adapter module {module_name!r} not found next to manifest "
                f"({module_path})"
            )
        parent = str(self.path.parent.resolve())
        if parent not in sys.path:
            sys.path.insert(0, parent)
        unique_name = f"_bw_adapter_{self.server or 'server'}_{module_name.replace('.', '_')}_{abs(hash(str(module_path.resolve())))}"
        spec = importlib.util.spec_from_file_location(unique_name, module_path)
        if spec is None or spec.loader is None:
            raise AdapterError(f"could not load adapter module {module_path}")
        module = importlib.util.module_from_spec(spec)
        try:
            spec.loader.exec_module(module)
        except Exception as exc:  # noqa: BLE001 - surface adapter failure
            raise AdapterError(f"adapter module {module_name!r} failed to load: {exc}") from exc
        self._modules[module_name] = module
        return module

    def summary(self) -> dict[str, Any]:
        summary: dict[str, Any] = {
            "manifest": self.manifest_ref(),
            "adapter": self.version,
            "server": self.server,
            "toolsMapped": len(self.tools),
            "outputAdapters": sorted(self.output_adapters),
        }
        if isinstance(self.manifest.get("backend"), str):
            summary["backend"] = self.backend
        partial = sorted(
            canonical for canonical in self.tools if self.match(canonical) == "partial"
        )
        if partial:
            summary["partialTools"] = partial
        return summary


def load_adapter(path: str | Path) -> SemanticAdapter:
    """Load an adapter manifest relative to the cwd or repository root."""
    candidate = Path(path)
    if not candidate.is_absolute():
        cwd_candidate = (Path.cwd() / candidate).resolve()
        spec_candidate = (SPEC_ROOT / candidate).resolve()
        if cwd_candidate.is_file():
            candidate = cwd_candidate
        elif spec_candidate.is_file():
            candidate = spec_candidate
        else:
            raise AdapterError(f"adapter manifest not found: {path}")
    elif not candidate.is_file():
        raise AdapterError(f"adapter manifest not found: {path}")
    try:
        manifest = json.loads(candidate.read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        raise AdapterError(f"could not read adapter manifest {candidate}: {exc}") from exc
    return SemanticAdapter(manifest, candidate)
