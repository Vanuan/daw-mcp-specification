# bitwig-mcp-ext-matching/v0

**Status:** Draft extension contract  
**Date:** 2026-12-27
**Parent:** [`bitwig-mcp-core/v0`](../bitwig-mcp-core/v0.md)  
**Related:** [`bitwig-mcp-ext-arrangement/v0`](../extensions.md#bitwig-mcp-ext-arrangementv0), [`bitwig-mcp-ext-dsp/v0`](../extensions.md#bitwig-mcp-ext-dspv0), [`bitwig-mcp-ext-verification/v0`](../extensions.md#bitwig-mcp-ext-verificationv0-cross-cutting)

This extension closes the workflow gap between locating an existing audio asset, reading its Arrangement placement, rendering a Clip Launcher slot for comparison, and correcting an Arrangement audio clip's placement/source offset without resampling.

It is an **extension**, not part of `bitwig-mcp-core/v0`: the core 8-capability count is unchanged. A server advertises the extension as `bitwig-mcp-ext-matching/v0` in `capabilities().data.extensions`. Extension capability tags are extension-scoped and do not count toward the core capability universe.

> **Implementation status (2026-12-27):** The reference `DrumsMCP`, `bitwig-core-mcp`, and `voice-mcp` `list_audio_files` implementation uses scoped audio roots (`project`, `recordings`, `samples`, `assets`) and short `fileId` handles (`rec:`/`smp:`/`proj:`/`asset:`), plus header-only `soundfile.info` metadata. Multi-root `subdir` resolution and duplicate suppression across `installed-packages` versions are specified in §1 (`Behavior and safety`). `bitwig-core-mcp` exposes the canonical `media` tool `list_project_audio_references` (contract below in §1.1). Normalizing the `list_audio_files` contract below to that scoped-root/`fileId` shape is still a pending spec decision for the remaining input/output fields. `get_arrangement`, `bounce_clip_to_wav`, and `set_audio_clip_offset` are not yet implemented by the reference servers.

| Extension capability tag | Tools |
|---|---|
| `media` | `list_audio_files`, `list_project_audio_references` |
| `arrangement` | `get_arrangement`, `set_audio_clip_offset` |
| `render` | `bounce_clip_to_wav` |

Relationship to other extensions:

- `bitwig-mcp-ext-arrangement/v0` remains the broad Arrangement editing extension. The matching extension defines only the readback and audio-offset-correction surface needed for matching/alignment; it does not replace full arrangement editing.
- `bitwig-mcp-ext-dsp/v0` owns audio analysis and comparison (`analyze_audio`, `compare_tracks`, `extract_drum_pattern`); this extension supplies the asset discovery, render, and placement operations that compose with it.

Servers MUST NOT advertise an extension capability tag unless the corresponding tools are implemented and pass their fixtures. Servers MAY expose a structured `extensionCapabilities` map in `capabilities().data` (for example `{"bitwig-mcp-ext-matching/v0": ["media", "arrangement", "render"]}`) in addition to the `extensions` list.

## Common conventions

- All result envelopes follow the core logical model: success `{ok, backend, verification, data}`; failure `{ok, backend, error, message, details?}`.
- Validation, target resolution, and preconditions complete before any mutation. No partial writes.
- Paths returned in `data` are canonical absolute paths; no personal or unsanitized project paths are required in fixtures.
- Beat values are quarter-note beats. Millisecond conversions use `ms = beats * 60000 / tempo` when tempo is known.
- For write tools, top-level `verification` is authoritative (`verified`, `acknowledged`, `unknown`). A `data.verification` mirror is permitted for compatibility.
- Read tools MUST NOT mutate clips, notes, devices, transport, or files. If a tool changes selection/focus, it MUST document that side effect and restore prior focus when practical.

## 1. `list_audio_files` — capability `media`

**Purpose:** Enumerate audio assets under the configured audio root so a pre-recorded drum/stem WAV can be located without guessing filesystem paths.

### Input

| Field | Type / default | Rules |
|---|---|---|
| `subdir` | string, `""` | Relative path under the configured root(s); MUST NOT be absolute or contain `..`. When multiple configured roots exist, resolve `subdir` against every root and return `not_found` only if it exists in none of them. Escaping any root -> `path_outside_root`. |
| `recursive` | boolean, `false` | Traverse subdirectories when true. |
| `extensions` | string[], default `[".wav", ".flac", ".aiff", ".aif", ".ogg", ".mp3", ".m4a"]` | Matched case-insensitively; normalize a missing leading dot. |
| `name_contains` | string, optional | Case-insensitive substring match on file name. |
| `sort` | enum, default `relativePath` | `relativePath`, `name`, `mtime`, or `duration`; ties broken by `relativePath`. |
| `limit` | integer `1..1000`, default `200` | Out of range -> `bad_request`. |
| `include_metadata` | boolean, `false` | Probe headers/duration only when true; never decode full audio. |

### Output `data`

```json
{
  "audioRoot": "/path/to/project/recordings",
  "subdir": "",
  "count": 2,
  "truncated": false,
  "files": [
    {
      "path": "/path/to/project/recordings/2 Drums.wav",
      "relativePath": "2 Drums.wav",
      "name": "2 Drums.wav",
      "extension": ".wav",
      "sizeBytes": 12345678,
      "modifiedAt": "2026-12-22T10:00:00Z",
      "metadata": {
        "format": "wav",
        "sampleRate": 48000,
        "channels": 2,
        "durationSec": 123.45
      }
    }
  ]
}
```

- `metadata` is omitted or `null` when `include_metadata=false`.
- `sort="duration"` requires a header-only duration probe even when `include_metadata=false`; metadata fields remain omitted and unreadable durations sort after readable ones (ties by `relativePath`).
- A corrupt/unreadable file returns its entry with `metadata: null` and a `metadataError` string; it MUST NOT fail the whole listing.
- `count` is the number of entries returned in `files`; `truncated=true` indicates more matches exist beyond `limit`.

### Behavior and safety

- Strictly read-only; no session or clip side effects.
- Canonicalize paths; symlinks or resolved paths escaping a configured root -> `path_outside_root`.
- **Multi-root resolution:** asset discovery may span multiple configured roots (for example `Library` and versioned `installed-packages/5.0`, `installed-packages/1.0`). `subdir` MUST be resolved across all roots, not failed on the first non-matching root; the returned `root` identifies which configured root supplied each file. Support both direct package layouts (`<root>/<subdir>`) and legacy installed-package layouts (`<root>/samples/<subdir>`).
- **Duplicate suppression:** identical factory sample paths discovered across multiple installed-package versions (for example `5.0` and `1.0`, including the direct vs legacy `samples/` layout) MUST be deduplicated by normalized relative sample path/name, preferring the newest package version (for example `5.0` over `1.0`). Deduplication applies both to filtered `subdir` listings and whole-scope listings. Legacy-unique files not present in the newest package MUST still be returned.
- Deterministic ordering per `sort`, ties broken by `relativePath`; deduplicated entries are ordered after selecting the preferred root.
- No full audio decode; metadata probe is header-only.

### Errors

`bad_request`, `path_outside_root`, `not_found`, `precondition_failed` (no audio root configured/unavailable), `permission_denied`.

### Verification

`verified` (directory listing read back).

## 1.1 `list_project_audio_references` — capability `media`

**Purpose:** Read the saved `.bwproject` for the open project and return audio files referenced by Arrangement/clip content that exist on disk, including external paths dragged into Bitwig, without requiring a full project read or guessing paths. This is distinct from `list_audio_files` (root-scoped enumeration) and from live session/Arrangement readback (`get_arrangement`).

### Input

| Field | Type / default | Rules |
|---|---|---|
| `pattern` | string, optional | Case-insensitive glob matched against file name, relative path, or full path. |
| `limit` | integer `1..1000`, default `200` | Out of range -> `bad_request`. |
| `include_metadata` | boolean, default `true` | Probe headers/duration only; never decode full audio. |

### Output `data`

```json
{
  "project": {
    "name": "example",
    "modified": false,
    "projectBinding": "file",
    "path": "/path/to/example.bwproject",
    "projectDir": "/path/to"
  },
  "modified": false,
  "warning": null,
  "count": 1,
  "totalMatches": 1,
  "truncated": false,
  "missingCount": 0,
  "references": [
    {
      "fileId": "proj:...",
      "path": "/path/to/recordings/2 Drums.wav",
      "relativePath": "2 Drums.wav",
      "name": "2 Drums.wav",
      "extension": ".wav",
      "source": "recordings",
      "sizeBytes": 12345678,
      "modifiedAt": "2026-12-22T10:00:00Z",
      "metadata": {
        "format": "wav",
        "sampleRate": 48000,
        "channels": 2,
        "durationSec": 123.45
      }
    }
  ]
}
```

- `references[].source` is `recordings`, `samples`, `project`, or `external`.
- `fileId` is a short handle (`proj:...`) usable by DSP tools.
- When `modified=true`, `warning` advises saving in Bitwig so newly added clips flush to `.bwproject` before re-running.
- Missing on-disk references are counted in `missingCount` and omitted from `references`.

### Behavior and safety

- Strictly read-only; no session or clip side effects.
- Requires a saved project binding (`projectBinding: file`); unsaved/untitled projects fail with `precondition_failed`.
- `missingCount`/unreadable entries MUST NOT fail the whole listing.
- Deterministic ordering by `source`, then relative path/name.

### Errors

`bad_request`, `precondition_failed`, `not_found`, `path_outside_root`.

### Verification

`verified` (saved project file parsed and references read back).

## 2. `get_arrangement` — capability `arrangement`

**Purpose:** Read Arrangement timeline clips, including audio clip source paths and placement/offset, so a pre-recorded drum track can be discovered, inspected, and checked against the beat grid.

### Input

| Field | Type / default | Rules |
|---|---|---|
| `track_index` / `track_name` | optional selector | Resolve per core track-selection rules. If omitted, return all tracks containing clips unless `include_empty_tracks=true`. |
| `include_empty_tracks` | boolean, `false` | Include tracks with no clips in range. |
| `start_beats` | number `>= 0`, default `0` | Range start. |
| `end_beats` | number `> start_beats`, optional | Range end; default unbounded. Only clips overlapping `[start_beats, end_beats)` are returned. |
| `include_source` | boolean, `true` | Include audio source resolution for audio clips. |

### Output `data`

```json
{
  "transport": { "tempo": 80.0, "timeSignature": "4/4" },
  "range": { "startBeats": 0.0, "endBeats": null },
  "count": 1,
  "tracks": [
    {
      "index": 10,
      "name": "2 Drums",
      "type": "audio",
      "clips": [
        {
          "index": 0,
          "name": "2 Drums",
          "contentType": "audio",
          "startBeats": 0.0,
          "lengthBeats": 64.0,
          "loopEnabled": false,
          "loopStartBeats": 0.0,
          "loopLengthBeats": 64.0,
          "muted": false,
          "source": {
            "path": "/path/to/project/recordings/2 Drums.wav",
            "sourceOffsetBeats": 0.0,
            "sourceDurationBeats": 64.0,
            "gain": 1.0
          }
        }
      ]
    }
  ]
}
```

- `contentType`: `notes`, `audio`, or `unknown`.
- For notes clips, `source` is omitted or `null`.
- When `include_source=false`, `source` is omitted or `null` for all clips.
- For audio clips where the backend cannot resolve the file path, `source` is `null` and `sourceResolved` is `false`; never fabricate a path.
- Beat values are quarter-note beats. Clips are sorted by `(startBeats, index)`; tracks by `index`.
- `count` is the number of tracks returned.

### Behavior and safety

- Strictly read-only; does not mute/solo/move clips.
- Document clip focus/selection side effects; restore prior focus when practical.
- Validate selector/range before reading; invalid range -> `invalid_range`, bad selector -> `bad_request`.
- If arrangement readback support is absent, return `precondition_failed` or `unsupported` (or core `unsupported_capability`) rather than synthesizing data.

### Errors

`track_not_found`, `ambiguous_track`, `invalid_range`, `bad_request`, `precondition_failed`, `unsupported`.

### Verification

`verified` when read back from the host; otherwise `unknown`.

## 3. `bounce_clip_to_wav` — capability `render`

**Purpose:** Render a Clip Launcher slot to a WAV file so a new drum beat can be objectively compared with the pre-recorded reference via `compare_tracks`.

### Input

| Field | Type / default | Rules |
|---|---|---|
| `track_index` / `track_name` | required selector | Resolve per core track-selection rules. |
| `slot` | required non-negative integer | Invalid/out-of-range -> `invalid_slot`. |
| `start_beats` | number `>= 0`, default `0.0` | Offset into the clip's playback loop/timeline. |
| `length_beats` | number `> 0`, default clip loop length if occupied else `4.0` | Render length. |
| `loop` | boolean, `true` | If true, repeat the clip to fill `length_beats`; if false, render once and pad trailing silence. |
| `bpm` | number `20..999`, optional | Default project tempo. If supplied and different from project tempo, render at that tempo; if the backend cannot without invalidating the result, return `unsupported` (or core `unsupported_action`) rather than silently using another tempo. |
| `tail_sec` | number `0..30`, default `0.0` | Extra time after `length_beats` for release/FX tails. |
| `sample_rate` | integer, default `48000` | Allowed: `44100`, `48000`, `96000`. |
| `bit_depth` | enum `"16" \| "24" \| "32f"`, default `"24"` | Output PCM depth. |
| `output_path` | string, optional | If supplied, MUST resolve under configured output roots (`workDir` or `audioRoot`), else `path_outside_root`. If omitted, write under `workDir/bounces/` with a deterministic content-addressed filename. |

### Output `data`

```json
{
  "track": { "index": 0, "name": "Acoustic Drums Kit 3 Clean" },
  "slot": 3,
  "path": "/path/to/workDir/bounces/acoustic-drums-slot3-<hash>.wav",
  "format": {
    "container": "wav",
    "encoding": "pcm_s24le",
    "sampleRate": 48000,
    "channels": 2
  },
  "bpm": 80.0,
  "startBeats": 0.0,
  "lengthBeats": 16.0,
  "durationSec": 12.0,
  "frames": 576000,
  "peak": 0.92,
  "rms": 0.18,
  "silent": false,
  "cached": false,
  "verification": "verified"
}
```

- Top-level envelope `verification` is authoritative; `data.verification` may mirror it for compatibility.
- `cached=true` means a previously rendered file at the deterministic output path was reused after validation; `false` means a new render was written.

### Behavior and safety

- Render the target track's slot output through its device chain (post-FX, pre-master); MUST NOT include other tracks. If isolation is impossible, return `precondition_failed` rather than leaking bleed.
- Non-destructive: does not alter clips, notes, devices, or arrangement.
- Atomic write: temp file then rename; no partial file on failure.
- If real-time rendering is used: stop other launcher tracks as needed, launch only the target slot, restore transport/record/launch state in `finally`, and document the side effect.
- Expected duration `durationSec = length_beats * 60 / bpm + tail_sec`; verify output header, channels, sample rate, frame count (tolerance: max 1 frame or 10 ms), and non-error state.
- Errors: empty slot -> `slot_empty`; invalid range -> `invalid_range`; render timeout -> `timeout`; header/hash mismatch -> `render_failed`.

### Errors

`track_not_found`, `ambiguous_track`, `invalid_slot`, `slot_empty`, `invalid_range`, `bad_request`, `path_outside_root`, `unsupported`, `render_failed`, `timeout`, `precondition_failed`.

### Verification

`verified` only after reading back the written WAV and checking format/frames; otherwise return an error or `unknown`.

## 4. `set_audio_clip_offset` — capability `arrangement`

**Purpose:** Move an Arrangement audio clip and/or adjust its source offset so a pre-recorded drum WAV can be aligned to the project beat grid without re-rendering or time-stretching the audio.

### Input

| Field | Type / default | Rules |
|---|---|---|
| `track_index` / `track_name` | required selector | Resolve per core track-selection rules. |
| `clip_index` / `clip_name` | required selector | At least one required. `clip_index` is the index within the track as returned by `get_arrangement`. If both supplied and they resolve to different clips -> `bad_request`; multiple `clip_name` matches -> `ambiguous_clip`. |
| `start_beats` | number `>= 0`, optional | New Arrangement start position; unchanged if omitted. |
| `source_offset_beats` | number `>= 0`, optional | New position inside the source audio mapped to clip start; increasing trims the head and shifts audible content earlier. Unchanged if omitted. |
| `expected_current` | object, optional | `{ "startBeats": number, "sourceOffsetBeats": number }`; any supplied field that does not match observed state -> `precondition_failed`, no write. Document comparison tolerance (recommended `abs(observed - expected) <= 1e-4` beats). |
| `dry_run` | boolean, `false` | Validate and return predicted state without mutation. |
| `save_snapshot` | boolean, `true` when supported | Save prior state and return `snapshotId`. |

### Output `data`

```json
{
  "track": { "index": 10, "name": "2 Drums" },
  "clip": { "index": 0, "name": "2 Drums", "contentType": "audio" },
  "before": { "startBeats": 0.0, "sourceOffsetBeats": 0.0 },
  "after":  { "startBeats": 0.25, "sourceOffsetBeats": 0.0 },
  "delta":  { "startBeats": 0.25, "sourceOffsetBeats": 0.0 },
  "tempo": 80.0,
  "deltaMs": 187.5,
  "dryRun": false,
  "snapshotId": "…",
  "verification": "verified"
}
```

- `deltaMs` is `delta.startBeats * 60000 / tempo`; `null` if tempo unavailable.
- `after` reflects observed state after write; `verification` is `verified` only when observed values match requested values within tolerance. On mismatch return `unknown` with `after` populated (do not auto-retry).
- Top-level envelope `verification` is authoritative; `data.verification` may mirror it. `snapshotId` in `data` corresponds to the optional `snapshot_id` result field and is omitted/null when snapshot support is unavailable.

### Behavior and safety

- Only modifies clip placement/source offset; never resamples, warps, or rewrites the source audio file.
- Applies all requested fields atomically; if the backend supports only one field, reject the request with `unsupported` (or core `unsupported_action`) rather than partially applying.
- Notes/unknown clip types -> `wrong_clip_type`; missing clip -> `clip_not_found`.
- Validate all inputs and `expected_current` before mutation; no partial writes.
- Document clip/track focus side effects; restore previous focus when possible.
- Changes are made via the host's normal undoable edit path where available; document whether Undo covers them.

### Errors

`track_not_found`, `ambiguous_track`, `clip_not_found`, `ambiguous_clip`, `wrong_clip_type`, `invalid_range`, `bad_request`, `precondition_failed`, `unsupported`, `mutation_failed`.

### Verification

Read back clip state after write; `verified` on match, `unknown` on mismatch.

## Error and naming notes

Extension-specific error codes extend [`../bitwig-mcp-core/v0.md`](../bitwig-mcp-core/v0.md) §4:

- Media: `path_outside_root`, `not_found`, `permission_denied`
- Arrangement/render: `invalid_range`, `slot_empty`, `render_failed`, `wrong_clip_type`, `clip_not_found`, `ambiguous_clip`, `mutation_failed`
- `unsupported` is extension shorthand for an unavailable backend action/capability; servers MAY use core `unsupported_capability` / `unsupported_action` where more precise.

## Safety invariants

1. **Read-only media/arrangement reads.** `list_audio_files` and `get_arrangement` never mutate session or files.
2. **No path escape.** Every user-supplied path resolves inside configured roots; reject escapes with `path_outside_root`.
3. **No partial writes.** `set_audio_clip_offset` applies all requested fields atomically; validation and `expected_current` checks precede mutation.
4. **No silent tempo substitution.** `bounce_clip_to_wav` either renders at the requested BPM or returns `unsupported`/`unsupported_action`.
5. **No fabricated source data.** Missing/unresolvable Arrangement audio sources return `source: null` and `sourceResolved: false`.
6. **No destructive render.** `bounce_clip_to_wav` writes atomically to a managed output root and restores transport/launcher state if real-time rendering is used.
7. **Unknown is sticky.** After `unknown`, clients inspect state before retrying; servers must not auto-retry writes.

## Workflow composition: match new beats to a drum WAV track

1. `dsp_status` -> get `audioRoot`.
2. `list_audio_files` -> locate the pre-recorded drum WAV (for example `2 Drums.wav`).
3. `get_arrangement` -> find the audio clip's `startBeats`, `source.path`, and loop/offset.
4. `analyze_audio(..., precise_beats=true)` -> reference BPM and beat/downbeat phase; `transport setTempo` if project tempo differs.
5. `extract_drum_pattern(wav_path, anchor="first_downbeat", target_bpm=...)` -> `pattern_id`.
6. `inspect_drum_kit` -> real pad names; `push_drum_pattern_to_bitwig(pattern_id, slot, pad_map, quantize_ratio, ...)` -> matched beat in Bitwig.
7. `bounce_clip_to_wav` -> WAV of the new beat (for example 4–16 bars).
8. `compare_tracks(ref_wav, bounced_wav)` -> tempo/groove offset/spectral match; iterate with `quantize_ratio`, `write_drum_pattern`, or `pad_map`.
9. If the reference audio clip itself needs phase correction: `get_arrangement` -> measure offset with `analyze_audio`/`extract_drum_pattern` -> `set_audio_clip_offset` (for example `start_beats`/`source_offset_beats`), then re-verify with `get_arrangement`.
10. `print_slot_to_arrangement` -> place the matched clip in the Arrangement.

No composite `match_drum_pattern_to_wav` tool is required; the existing `extract_drum_pattern`, `push_drum_pattern_to_bitwig`, and `compare_tracks` cover matching/verification. These four tools supply the missing asset discovery, arrangement readback, render, and offset correction.

## Conformance fixtures (minimum)

- `media`: listing with sorted deterministic paths, `subdir`/`recursive`/`name_contains` filters, `limit` + `truncated`, header-only metadata, corrupt-file entry with `metadataError`, absolute/`..` path escape -> `path_outside_root`, missing subdir -> `not_found`.
- `arrangement` read: clip range filtering, notes vs audio clip content types, audio source resolution and unresolved source behavior, clip/track ordering, invalid range -> `invalid_range`, unsupported backend -> `precondition_failed`/`unsupported`.
- `render`: deterministic output path (no `output_path`), explicit safe `output_path`, path escape rejection, format/sample-rate/bit-depth checks, frame-count tolerance, `slot_empty`, timeout/render failure, and transport/launcher state restoration.
- `arrangement` write: `dry_run` no mutation, `expected_current` mismatch -> `precondition_failed` with no write, atomic two-field update or `unsupported` if only one field is supported, `wrong_clip_type`, readback verification and `unknown` on mismatch.
