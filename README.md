# DAW MCP Specification

**Independent specification and conformance benchmark for MCP servers that control Bitwig Studio.**

**Profile version:** `bitwig-mcp-core/v0`  
**Status:** Draft for implementation and review  
**Date:** 2026-12-27

This repository is an independent project. It is not owned by, or derived from the requirements of, any single MCP server. Servers SHOULD look at this specification, implement a clearly advertised subset, and run the conformance suite. DrumsMCP is one implementation and the reference for the optional Drum Machine profile, not the definition of the core.

The specification is transport-neutral: HTTP, TCP, OSC, controller scripts, embedded servers, and stdio wrappers are backend details. What is standardized is the **observable MCP contract** — tool semantics, target resolution, verification, safety, errors, and capability declaration.

## Why

The Bitwig MCP ecosystem has diverged into different workflow orientations (full DAW control, Grid authoring, read-back verification, deep project access, Clip Launcher, measurement, drum machine/DSP). A single monolithic server would bloat tool lists and force conflicting write-safety philosophies to compromise.

This project codifies the useful convergence:

- a **small, generic core** that most Bitwig MCP servers can implement;
- optional **profiles** for specialized domains (for example Drum Machine semantics);
- optional **extensions** for workflow-specific tools;
- a **conformance suite and benchmark** that evaluates each server's advertised tools instead of assuming compatibility.

## Documents

| Document | Purpose |
|---|---|
| [`bitwig-mcp-core/v0.md`](bitwig-mcp-core/v0.md) | Normative core profile: generic Bitwig MCP tools, capabilities, error taxonomy, result/verification model, safety rules, fixtures |
| [`profiles/drum-machine.md`](profiles/drum-machine.md) | Optional Drum Machine profile: kit resolution, step-grid grammar, `.bwmcp` import, clip snapshots, arrangement print |
| [`extensions.md`](extensions.md) | Optional workflow extensions: DSP, bass forensics/transcription/AB, async jobs, arrangement, matching, Grid, modulators, devices, mixing, measurement, MIDI, project files, settings, actions, composition, performance, session snapshots, scenes, library, discovery, escape hatches, UI, polymer/Poly Grid, modding, protocol, governance |
| [`extensions/matching.md`](extensions/matching.md) | `bitwig-mcp-ext-matching/v0`: audio asset listing, Arrangement readback/audio offset correction, and slot bounce render contracts |
| [`extensions/bass.md`](extensions/bass.md) | `bitwig-mcp-ext-bass/v0`: bass harmonic/stereo forensics, pitch tracking, transcription QA gates, and render-backed A/B tuning contracts |
| [`extensions/polymer-polygrid.md`](extensions/polymer-polygrid.md) | `bitwig-mcp-ext-polymer-polygrid/v0`: Polymer Inspector voicing/modulation reflection and Poly Grid module-graph inspect/edit and declarative patch-build contracts |
| [`conformance/README.md`](conformance/README.md) | Conformance suite: certification levels, granular scoring, fixture execution, how a server claims conformance |
| [`conformance/tool-matrix.md`](conformance/tool-matrix.md) | Granular canonical tool registry per profile/extension (`conformance/tool-matrix.json`), scoring formulas, and cross-profile tool ownership |
| [`conformance/adapters/README.md`](conformance/adapters/README.md) | Per-server semantic adapter manifests (`tool-matrix` → native tool/argument/action mapping and optional output normalizers) used by the executable evaluator |
| [`bench/README.md`](bench/README.md) | Benchmark/evaluation methodology and scoreboard for surveyed servers |
| [`bench/eval/README.md`](bench/eval/README.md) | Executable `bitwig-mcp-core/v0` evaluation runner, checks, and benchmark metrics |
| [`bench/support-matrix.md`](bench/support-matrix.md) | Tool-level documented support matrices and per-tool coverage percentages across the surveyed ecosystem |
| [`bench/prior-art.md`](bench/prior-art.md) | Deduplicated matching-workflow prior art categorized by specification extension |
| [`bench/capability-gaps.md`](bench/capability-gaps.md) | Ecosystem-wide register of capabilities documented in surveyed projects that are not yet canonized, with proposed extension homes |
| [`fixtures/README.md`](fixtures/README.md) | Conformance fixture format and replay rules |

## Specification layers

```
┌──────────────────────────────────────────────────────────┐
│ bitwig-mcp-core/v0  (generic, small, required base)      │
│ capabilities · status · session · transport · tracks     │
│ scenes · clip-slots · clip-notes · devices · track-edit  │
└──────────────────┬───────────────────────────────────────┘
                   │ optional profiles
       ┌───────────▼────────────┐
       │ bitwig-drum-mcp-profile│   kit/pads, step grid, .bwmcp,
       │         /v0            │   snapshots, arrangement print
       └────────────────────────┘
                   │ optional extensions
       ┌───────────▼────────────────────────────────────────┐
       │ bitwig-mcp-ext-*  (DSP, async, arrangement, Grid,  │
       │ modulators, devices, mixing, measurement, MIDI,    │
       │ project files, discovery, escape hatches, UI)      │
       └────────────────────────────────────────────────────┘
```

### Layer rules

- **Core is generic.** It must not require drum-machine-specific concepts such as kit pad names or step-grid ASCII.
- **Profiles are domain contracts.** A profile narrows and extends core semantics for a workflow domain. Servers implement profiles optionally and advertise them.
- **Extensions are workflow capabilities.** They are independent of core and of each other; clients discover them through `tools/list` and capability metadata.
- **Capabilities are the conformance unit.** A server advertises a subset. It MUST NOT claim a capability whose fixtures fail.
- **No silent fallback.** If a capability or backend is unavailable, return a structured error; never serve a different backend's semantics silently.
- **Observable behavior is the target.** Conformance is defined by state, outputs, safety side effects, and audio where applicable — not internal implementation.

## Normative language

- **MUST / MUST NOT** — required for a conformance claim at the stated level.
- **SHOULD / SHOULD NOT** — expected; deviations should be documented.
- **MAY** — optional.
- **Reference implementation** — an implementation used to generate/validate fixtures; not privileged in the standard itself.

## Conformance in one page

Conformance is capability-scoped and evaluated by the suite in [`conformance/`](conformance/README.md):

1. **Declared** — the server exposes machine-readable capabilities and tool schemas.
2. **Core conformant** — passes core fixtures for every advertised core capability.
3. **Profile conformant** — passes the core requirements plus the fixtures for an advertised profile (for example `bitwig-drum-mcp-profile/v0`).
4. **Extension conformant** — passes fixtures for every advertised extension.

A server does not need to implement every tool to participate. It must be honest about what it advertises and must treat unsupported capabilities as structured errors.

The benchmark in [`bench/`](bench/README.md) evaluates the surveyed servers against this suite. It records semantic support where exact tool names differ, and clearly distinguishes **documented support**, **fixture-verified support**, and **unverified/missing support**.

## Product independence and governance

- This repository is not governed by the DrumsMCP project or any single vendor. Changes are versioned here.
- Tool names and required fields are stable within a profile version. Additive optional fields and new extensions do not require a version bump; breaking changes do.
- The conformance suite and benchmark are the source of truth for claims. A server's own documentation is evidence for the benchmark, not a substitute for fixture execution.
- External implementation review and adoption are tracked in the benchmark; a profile remains in-repo until independently adopted, per the migration strategy that seeded it.

## Quick start for server authors

1. Read [`bitwig-mcp-core/v0.md`](bitwig-mcp-core/v0.md).
2. Expose a `capabilities` tool (or equivalent machine-readable capability metadata) and implement a core subset.
3. Add the reference fixtures under `fixtures/tools/` and run the suite; for a quick core checklist run `bench/eval/run_eval.py` (see [`bench/eval/README.md`](bench/eval/README.md)).
4. If you implement Drum Machine semantics, implement [`profiles/drum-machine.md`](profiles/drum-machine.md).
5. Submit or link your conformance result in the benchmark.
