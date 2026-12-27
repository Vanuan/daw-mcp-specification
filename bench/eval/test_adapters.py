"""Unit tests for the semantic adapter loader and manifests.

Run from the specification repository root:

    python3 -m unittest discover -s bench/eval -p 'test_*.py'
"""

from __future__ import annotations

import importlib.util
import json
import sys
import tempfile
import unittest
from pathlib import Path

EVAL_DIR = Path(__file__).resolve().parent
if str(EVAL_DIR) not in sys.path:
    sys.path.insert(0, str(EVAL_DIR))

from adapters import (  # noqa: E402
    ADAPTERS_DIR,
    AdapterError,
    SemanticAdapter,
    load_adapter,
)


def load_run_eval_module():
    path = EVAL_DIR / "run_eval.py"
    spec = importlib.util.spec_from_file_location("bw_run_eval_under_test", path)
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


class AdapterManifestTests(unittest.TestCase):
    def test_reference_manifests_load(self) -> None:
        expected = {
            "drumsmcp.json",
            "bitwig-core-mcp.json",
            "voice-mcp.json",
            "bass-mcp.json",
            "ramiwebdaw.json",
        }
        manifests = {path.name for path in ADAPTERS_DIR.glob("*.json") if path.name != "schema.json"}
        self.assertTrue(expected.issubset(manifests), f"missing manifests: {expected - manifests}")
        for name in sorted(expected):
            adapter = load_adapter(ADAPTERS_DIR / name)
            self.assertEqual(adapter.manifest["spec"], "bitwig-mcp-core/v0")
            self.assertTrue(adapter.server)
            self.assertIsInstance(adapter.tools, dict)
            self.assertTrue(adapter.server_tools("capabilities"))
            expected_backend = "rdaw" if name == "ramiwebdaw.json" else "bitwig"
            self.assertEqual(adapter.backend, expected_backend)

    def test_identity_fallback_and_presence(self) -> None:
        adapter = load_adapter(ADAPTERS_DIR / "drumsmcp.json")
        self.assertEqual(adapter.resolve("capabilities", {}), ("capabilities", {}))
        self.assertEqual(adapter.server_tools("unlisted_tool"), ["unlisted_tool"])
        self.assertTrue(adapter.present("capabilities", {"capabilities"}))
        self.assertFalse(adapter.present("capabilities", set()))

    def test_fixed_args_and_argument_renames(self) -> None:
        adapter = load_adapter(ADAPTERS_DIR / "drumsmcp.json")
        tool, args = adapter.resolve(
            "clear_pad_mutes", {"track_name": "Drums", "track_index": 0}
        )
        self.assertEqual(tool, "set_drum_params")
        self.assertEqual(
            args, {"track_name": "Drums", "track_index": 0, "clear_pad_mutes": True}
        )
        self.assertEqual(adapter.match("clear_pad_mutes"), "partial")

        tool, args = adapter.resolve(
            "select_pad_bank", {"start_key": 36, "track_name": "Drums"}
        )
        self.assertEqual(tool, "scroll_drum_pad_bank")
        self.assertEqual(args, {"pad_key": 36, "track_name": "Drums"})

    def test_partial_alias_mapping(self) -> None:
        adapter = load_adapter(ADAPTERS_DIR / "bitwig-core-mcp.json")
        tool, args = adapter.resolve("arranger_list", {"track_name": "Drums"})
        self.assertEqual(tool, "list_arranger_clips")
        self.assertEqual(args, {"track_name": "Drums"})
        self.assertEqual(adapter.match("arranger_list"), "partial")
        self.assertTrue(adapter.present("arranger_list", {"list_arranger_clips"}))
        self.assertFalse(adapter.present("arranger_list", {"clips_set"}))

    def test_action_routing(self) -> None:
        manifest = {
            "adapter": "bitwig-mcp-semantic-adapter/v0",
            "spec": "bitwig-mcp-core/v0",
            "server": "example",
            "tools": {
                "transport": {
                    "actions": {
                        "set_tempo": {
                            "tool": "set_tempo",
                            "args": {"tempo": "bpm"},
                            "fixed": {"source": "adapter-test"},
                        },
                        "play": "play",
                    }
                }
            },
        }
        adapter = SemanticAdapter(manifest, ADAPTERS_DIR / "example.json")
        self.assertEqual(
            adapter.resolve("transport", {"action": "play"}),
            ("play", {}),
        )
        self.assertEqual(
            adapter.resolve("transport", {"action": "setTempo", "tempo": 120}),
            ("set_tempo", {"bpm": 120, "source": "adapter-test"}),
        )
        self.assertEqual(
            adapter.server_tools("transport"),
            ["set_tempo", "play"],
        )
        with self.assertRaises(AdapterError):
            adapter.resolve("transport", {"action": "stop", "tempo": 120})

    def test_output_adapter_module(self) -> None:
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / "example_adapter.py").write_text(
                "def extract(text, *, is_error=False):\n"
                "    return {'ok': True, 'is_error': is_error, 'raw': text}\n\n"
                "def with_context(text, *, tool=None, args=None):\n"
                "    return {'tool': tool, 'args': args, 'raw': text}\n",
                encoding="utf-8",
            )
            manifest = {
                "adapter": "bitwig-mcp-semantic-adapter/v0",
                "spec": "bitwig-mcp-core/v0",
                "server": "example",
                "tools": {},
                "output_adapters": {
                    "get_session": "example_adapter.extract",
                    "transport": "example_adapter.with_context",
                },
            }
            adapter = SemanticAdapter(manifest, root / "example.json")
            adapted = adapter.output("get_session", "raw text", is_error=False)
            self.assertEqual(
                json.loads(adapted),
                {"ok": True, "is_error": False, "raw": "raw text"},
            )
            adapted_error = adapter.output("get_session", "boom", is_error=True)
            self.assertTrue(json.loads(adapted_error)["is_error"])
            adapted_ctx = adapter.output(
                "transport",
                "raw",
                tool="set_tempo",
                args={"bpm": 90},
            )
            self.assertEqual(
                json.loads(adapted_ctx),
                {"tool": "set_tempo", "args": {"bpm": 90}, "raw": "raw"},
            )
            self.assertEqual(adapter.output("other", "unchanged"), "unchanged")

    def test_ramiwebdaw_transport_transforms(self) -> None:
        adapter = load_adapter(ADAPTERS_DIR / "ramiwebdaw.json")
        self.assertEqual(adapter.backend, "rdaw")
        self.assertEqual(
            adapter.resolve("transport", {"action": "setTempo", "tempo": 90}),
            ("set_tempo", {"bpm": 90}),
        )
        self.assertEqual(
            adapter.resolve("transport", {"action": "setPosition", "beats": 1.5}),
            ("set_playhead", {"ticks": 1440}),
        )
        self.assertEqual(
            adapter.resolve(
                "create_track",
                {"track_type": "audio", "position": -1, "name": "Bass"},
            ),
            ("add_track", {"kind": "audio", "index": None, "name": "Bass"}),
        )
        self.assertEqual(
            adapter.resolve("remove_track", {"track_id": "t1"}),
            ("remove_track", {"track": "t1"}),
        )
        with self.assertRaises(AdapterError):
            adapter.resolve(
                "remove_track", {"track_id": "t1", "expected_name": "Drums"}
            )
        with self.assertRaises(AdapterError):
            adapter.resolve("remove_track", {"track_name": "Drums"})
        self.assertEqual(adapter.match("transport"), "partial")
        self.assertFalse(adapter.present("capabilities", set()))
        self.assertTrue(adapter.present("get_session", {"get_context"}))
        self.assertTrue(
            adapter.present(
                "transport",
                {
                    "play",
                    "stop",
                    "set_tempo",
                    "set_playhead",
                    "undo",
                    "redo",
                },
            )
        )
        self.assertFalse(adapter.present("transport", {"play", "stop"}))

    def test_ramiwebdaw_output_adapters(self) -> None:
        adapter = load_adapter(ADAPTERS_DIR / "ramiwebdaw.json")
        context = json.dumps(
            {
                "project": {
                    "schema_version": 1,
                    "name": "Untitled",
                    "tempo_bpm": 90.0,
                    "key": {"root": "C", "scale": "major"},
                    "tracks": [
                        {
                            "id": "t1",
                            "name": "Drums",
                            "role": "drums",
                            "kind": {
                                "type": "instrument",
                                "instrument": {
                                    "type": "sampler",
                                    "mode": {"type": "kit", "pads": []},
                                },
                            },
                            "clips": [],
                            "strip": {"volume_db": 0.0, "pan": 0.0},
                            "mute": False,
                            "solo": False,
                        },
                        {
                            "id": "t2",
                            "name": "Audio",
                            "role": "other",
                            "kind": {"type": "audio", "arm": True, "monitor": False},
                            "clips": [],
                            "strip": {"volume_db": -120.0, "pan": 0.0},
                            "mute": True,
                            "solo": True,
                        },
                    ],
                },
                "project_path": None,
            }
        )
        session = adapter.output("get_session", context)
        self.assertIn("Transport:", session)
        self.assertIn("Tracks:", session)
        tracks = json.loads(adapter.output("list_tracks", context))
        self.assertEqual(tracks["backend"], "rdaw")
        self.assertEqual(tracks["data"]["count"], 2)
        first, second = tracks["data"]["tracks"]
        self.assertTrue(first["hasDrumPads"])
        self.assertEqual(first["type"], "instrument")
        self.assertFalse(second["hasDrumPads"])
        self.assertEqual(second["type"], "audio")
        self.assertTrue(second["armed"])
        self.assertEqual(second["volume"], 0.0)

        error = adapter.output(
            "transport",
            "bpm must be between 40 and 300 (got 1)",
            is_error=True,
            tool="set_tempo",
            args={"bpm": 1},
        )
        self.assertIn("tempo", error.lower())
        position = json.loads(
            adapter.output(
                "transport",
                json.dumps({"playhead_ticks": 1440}),
                tool="set_playhead",
                args={"ticks": 1440},
            )
        )
        self.assertTrue(position["ok"])
        self.assertAlmostEqual(position["transport"]["positionBeats"], 1.5)
        project = json.loads(adapter.output("get_project", context))
        self.assertEqual(project["backend"], "rdaw")
        self.assertEqual(project["data"]["projectBinding"], "untitled")

    def test_envelope_backend_follows_adapter(self) -> None:
        run_eval = load_run_eval_module()
        env = {
            "ok": True,
            "backend": "rdaw",
            "verification": "verified",
            "data": {},
        }
        self.assertEqual(run_eval.envelope_errors(env, "rdaw"), [])
        self.assertIn("backend != bitwig", run_eval.envelope_errors(env))

    def test_evaluator_matrix_uses_adapter(self) -> None:
        run_eval = load_run_eval_module()
        adapter = load_adapter(ADAPTERS_DIR / "bitwig-core-mcp.json")
        tool_names = {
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
            "create_track",
            "duplicate_track",
            "remove_track",
            "set_track_state",
            "list_arranger_clips",
            "rename_track",
        }
        registry = run_eval.load_tool_registry()
        checks = [
            {"id": "capabilities.present", "tool": "capabilities", "status": "pass"},
            {"id": "capabilities.tool-mapping", "tool": "tools/list", "status": "pass"},
        ]
        matrix = run_eval.build_tool_matrix(
            ["health", "session", "transport", "tracks", "scenes", "clip-slots", "clip-notes", "devices", "track-edit"],
            [],
            ["bitwig-mcp-ext-arrangement/v0", "bitwig-mcp-ext-mixing/v0"],
            tool_names,
            checks,
            registry,
            adapter,
        )
        core = matrix["profiles"]["bitwig-mcp-core/v0"]
        self.assertEqual(core["applicableTools"], 16)
        self.assertEqual(core["implementedTools"], 16)
        arrangement = matrix["profiles"]["bitwig-mcp-ext-arrangement/v0"]
        self.assertEqual(
            arrangement["byTool"]["arranger_list"].get("resolvedBy"),
            ["list_arranger_clips"],
        )
        self.assertEqual(
            arrangement["byTool"]["arranger_list"].get("adapterMatch"),
            "partial",
        )
        mixing = matrix["profiles"]["bitwig-mcp-ext-mixing/v0"]
        self.assertEqual(mixing["byTool"]["mixer_set_track"].get("resolvedBy"), ["set_track_state"])


if __name__ == "__main__":
    unittest.main()
