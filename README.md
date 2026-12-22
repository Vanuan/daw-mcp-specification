# Bitwig MCP shared specification (draft)

**Profile:** `bitwig-mcp-core/v0`  
**Status:** Draft, in-repo contract (follows ADR-0003; not yet an external standard)  
**Date:** 2026-12-22  
**Reference implementation:** DrumsMCP (`mcp-server/server.py` + `extension/`)

This directory is the shared specification base for Bitwig MCP servers. It separates the small, transport-neutral **core profile** from workflow-specific **extensions**, and tracks where the surveyed implementations provide (or semantically approximate) each tool.

## Documents

| Document | Purpose |
|---|---|
| [`bitwig-mcp-core/v0.md`](bitwig-mcp-core/v0.md) | Core profile: 12 canonical tools, capability vocabulary, error taxonomy, safety/verification rules, fixture format, and conformance definition |
| [`extensions.md`](extensions.md) | Extension MCP tool catalog: DSP, async jobs, Grid, modulators, arrangement, devices, measurement, MIDI hardware, project files, discovery, escape hatches |
| [`support-matrix.md`](support-matrix.md) | Where the core tools and extension areas are supported across the surveyed Bitwig MCP servers |
| [`fixtures/README.md`](fixtures/README.md) | Conformance fixture format and replay rules |

The per-project reviews that feed the support matrix live in the companion awesome list repository: `https://github.com/Vanuan/awesome-bitwig-mcp/tree/main/reviews`.

## The model in one page

Bitwig is already an externally controlled engine: MIDI controllers, control-surface scripts, OSC, and project files are all control surfaces. MCP is a higher-semantic-layer controller protocol. Servers translate MCP intent into Bitwig's observable state machine; clients do not need to know MIDI mappings, device internals, or transport details.

The specification therefore defines:

1. **Tool semantics** — what an operation does, what it requires, and what it returns.
2. **State and target contract** — how tracks, pads, clips, and devices are resolved; what must be checked first; which side effects are visible.
3. **Verification contract** — acknowledged vs read-back-verified vs unknown; snapshot/precondition semantics.
4. **Capability declaration** — servers advertise partial conformance and reject unsupported capabilities explicitly.
5. **Conformance fixtures** — replayable input/output pairs and state checks against a live Bitwig session or a mock.

### Rules

- **Transport neutrality.** Do not bake HTTP `:8182`, TCP `:8417`, `:61172`, `:7779`, OSC, embedded HTTP, or controller-script details into the specification. Those are backend details.
- **Small core, rich extensions.** Keep the core tool count small (~12). Workflow-specific features belong to extensions and are discovered through `tools/list`.
- **Observable behavior is the contract.** The reference target is Bitwig's observable external behavior (state + audio + safety side effects), not its internal object model.
- **Coexistence is supported, not isolation.** Bitwig allows multiple controllers, but they share selection, cursor, UI focus, undo history, and transport state. Tools must declare target resolution and side effects; claiming zero MIDI ports does not by itself make two controllers side-effect-free.
- **No silent backend fallback.** If a requested capability is unsupported or the backend is unavailable, return a structured error instead of silently serving a different backend's semantics.
- **Additive evolution.** Tool names and required input fields are stable within `v0`. New optional fields are additive; breaking changes bump the profile version.

## Conformance levels

Conformance is **capability-scoped**, not all-or-nothing:

| Level | Claim | Requirement |
|---|---|---|
| `core/read` | Read-only core subset | Advertise capabilities for read tools; pass fixtures for `health`, `tracks`, `clip-slots`, `drum-grid`, `kit-inspect`, `snapshots` as applicable |
| `core/safe-write` | Core writes with safety contract | All read requirements plus preconditions, snapshot/confirmation behavior, and fixture coverage for write capabilities |
| `core/full` | Complete v0 core universe | All 12 canonical core tools implemented or explicitly advertised as unsupported with structured errors |
| `extension/<area>` | Optional extension area | Advertise the extension area and pass fixtures for the canonical tools it exposes |

A server claiming `bitwig-mcp-core/v0` conformance **must** advertise its capability set (for example in a `capabilities()` method or a `bitwig://capabilities` resource) and **must not** advertise a capability whose fixtures fail. The reference implementation is DrumsMCP; the Rust router after Phase 1 is the reference adapter.

## Status and versioning

- `v0` is a draft published in-repo for the migration and for external comparison. It is not a claimed ecosystem standard.
- Elevation to a separate project follows ADR-0003's mid-term criterion: at least two external servers with semantic equivalents for at least eight core tools.
- A breaking change to a tool name, required input, or safety contract increments the profile version (`v1`, ...). Additive fields and new extension areas do not.
- The support matrix is a documentation-level snapshot from the 2026-12-22 review pass, not live verification of every server.
