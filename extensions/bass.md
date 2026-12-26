# bitwig-mcp-ext-bass/v0

**Status:** Draft extension contract  
**Date:** 2026-12-26  
**Parent:** [`bitwig-mcp-core/v0`](../bitwig-mcp-core/v0.md)  
**Related:** [`bitwig-mcp-ext-dsp/v0`](../extensions.md#bitwig-mcp-ext-dspv0), [`bitwig-mcp-ext-measurement/v0`](../extensions.md#bitwig-mcp-ext-measurementv0), [`bitwig-mcp-ext-async/v0`](../extensions.md#bitwig-mcp-ext-asyncv0), [`bitwig-mcp-ext-polymer-polygrid/v0`](../extensions.md#bitwig-mcp-ext-polymer-polygridv0), [`bitwig-mcp-ext-matching/v0`](../extensions.md#bitwig-mcp-ext-matchingv0), [`bitwig-mcp-ext-verification/v0`](../extensions.md#bitwig-mcp-ext-verificationv0-cross-cutting)

This extension covers bass-specific audio forensics, bass-stem transcription plus quality-assurance gates, and render-backed A/B tuning against a bass reference. It is an **extension**, not part of `bitwig-mcp-core/v0`: the core 8-capability count is unchanged. A server advertises the extension as `bitwig-mcp-ext-bass/v0` in `capabilities().data.extensions`. Extension capability tags are extension-scoped and do not count toward the core capability universe.

> **Implementation status (2026-12-26):** The reference `bass-mcp` server implements all seven bass-extension tools plus the shared canonical `dsp_status` diagnostic (owned by `bitwig-mcp-ext-dsp/v0`; not double-counted here). Offline tools (`bass_harmonic_forensics`, `bass_stereo_forensics`, `bass_pitchtrack`, `bass_transcribe`, `bass_transcribe_qa`) decode through `ffmpeg` at 48 kHz and run without a Bitwig bridge. Render-backed tools (`bass_ab_measure`, `bass_ab_compare`) depend on `bitwig-core-mcp`'s `render_audio_to_wav` realtime monitor capture, which maps partially to `capture_audio_range` in `bitwig-mcp-ext-measurement/v0`. Reference wrappers return pretty-printed JSON payloads directly rather than the core `{ok, backend, verification, data}` envelope, and surface script failures as `ToolError` containing `{returncode, stdout, stderr}`; normalizing those payloads to the core envelope is a pending spec decision. Reference `bass_ab_*` defaults also embed project-specific track indices, beat ranges, cached WAV names, and a cached harmonic-reference JSON path; conformant implementations MUST expose these as parameters and MUST NOT depend on user-specific absolute paths.

| Extension capability tag | Tools |
|---|---|
| `forensics` | `bass_harmonic_forensics`, `bass_stereo_forensics`, `bass_pitchtrack` |
| `transcription` | `bass_transcribe`, `bass_transcribe_qa` |
| `ab` | `bass_ab_measure`, `bass_ab_compare` |

Servers MUST NOT advertise an extension capability tag unless its tools are implemented and pass fixtures. They MAY advertise only one tag, for example only `forensics`, or any subset. A server MAY expose additional server-specific tools; those still follow the common path, safety, and verification rules here.

Relationship to other extensions:

- **`bitwig-mcp-ext-dsp/v0`** owns the shared `dsp_status` diagnostic and generic offline DSP tools (`analyze_audio`, `compare_tracks`, `match_audio`, `search_samples`, beat-wave analysis/synthesis). `bass-mcp` reuses the canonical `dsp_status` contract (its payload may list bass `dsp/` modules) and adds bass-specialized tools here; `dsp_status` is **not** a second canonical tool.
- **`bitwig-mcp-ext-measurement/v0`** owns live signal measurement and bounded capture (`capture_audio`, `capture_audio_range`). The `ab` tools use range-capture semantics via `render_audio_to_wav` / `capture_audio_range` for realtime playback capture and MUST NOT claim offline render or bypass capture availability. They are analysis workflows over captured audio, not a second capture contract.
- **`bitwig-mcp-ext-polymer-polygrid/v0`** and `bitwig-core-mcp` own Polymer/Poly Grid patch authoring and device parameter/modulation control (`polygrid_*`, `polymer_voicing_*`, `inspect_device_modulation`, `assign_device_modulation`, `set_device_param`). `bass-mcp` does not expose device writes; bass tuning composes those tools with `bass_ab_*`.
- **`bitwig-mcp-ext-async/v0`** may wrap heavy transcription or render-comparison jobs with `start_job`/`get_job_status`; synchronous calls remain the normative tool contract.
- **`bitwig-mcp-ext-matching/v0`** and the core path contract own media discovery, `fileId` handles, and render/asset roots. Bass inputs use the same path resolution rules.

## Common conventions

- All result payloads follow the core logical model: success is `{ok, backend, verification, data}`; failure is `{ok, backend, error, message, details?}`. Reference servers currently return the analysis payload directly and `ToolError` on script failure; conformance fixtures SHOULD accept either the core envelope or the documented direct payload fields, and SHOULD normalize reference `ToolError` bodies to the extension error codes below.
- Validation, note-spec parsing, path resolution, and preconditions complete before analysis/rendering. No partial writes; no silent fallback to another file, reference, or tempo.
- **Paths.** Inputs may be absolute paths inside configured read roots, relative paths resolved in the shared ordered roots (`recordings`, `samples`, managed samples, project, discovered Bitwig asset roots), or `fileId` handles (`rec:`, `smp:`, `proj:`, `asset:`). Relative paths MUST NOT use the process CWD as a fallback; escapes return `path_outside_root`. The reference `bass-mcp` additionally accepts an existing absolute input file outside the strict read roots as a permissive fallback; conformant servers MUST document such a fallback explicitly if present. Outputs (`out`, `json_out`) resolve under allowed persistent/work roots; default artifacts live under `workDir/bass/`.
- **Note specs.** Unless stated otherwise, a note spec is `"label:beat:f_guess"` where `label` is a free-form note label, `beat` is a quarter-note beat on the requested `bpm` grid, and `f_guess` is the expected fundamental in Hz. Missing/malformed specs or missing `f_guess` where required -> `bad_request`. Servers MAY also accept object specs `{label, beat, f_guess}`; string specs are the required v0 form. `bass_stereo_forensics` uses `"label:beat"` (no `f_guess`); its label is mapped to a known pitch table in the reference implementation (unknown labels fall back to 55 Hz).
- **Offline vs render.** Offline analysis tools require only local decoding (`ffmpeg`/soundfile) and write JSON side artifacts. Render-backed `ab` tools require a running bridge, transport control, and a capture backend; if capture is unavailable they MUST fail closed with `capture_unavailable`/`precondition_failed` rather than substituting a stale WAV unless the caller explicitly selected `no_render` or supplied `wav`.
- **Side artifacts.** Analysis output JSON files are diagnostic artifacts, not DAW state. Servers MUST NOT mutate clips, notes, devices, or project files. Explicit output paths are overwrite destinations for their own artifact; failure must not leave a partial artifact.
- **Units and missing values.** Frequencies are Hz, timing is seconds/ms/quarter-note beats, harmonic levels are dB re H1, detuning is cents, HNR is dB, and band energy is percent of energy up to 3.5 kHz. Non-finite measurements SHOULD be `null` (or a documented sentinel); servers MUST NOT fabricate measurements when audio is silent/too short. Notes shorter than the required attack/sustain windows may be omitted from results.
- **Verification.** Read-only analysis returns `verified` when the decoded source and output payload/artifact are read back; render-backed tools return `verified` only when the rendered WAV(s) exist and the requested analysis readback completed — otherwise `unknown` with warnings. Reference wrappers return `returncode` and `json_path` without a core `verification` field (pending normalization).

## 0. `dsp_status` — shared diagnostic (owner `bitwig-mcp-ext-dsp/v0`)

**Purpose:** Report server work/samples roots, bridge base URL/health, installed modules, and disk space. This tool is defined and owned by `bitwig-mcp-ext-dsp/v0`; `bitwig-mcp-ext-bass/v0` references it and MUST NOT define a second canonical `dsp_status` or count it again.

### Input

None.

### Output `data`

```json
{
  "workDir": "/tmp/drumsmcp-dsp",
  "managedSamplesDir": "/path/to/project/samples/drumsmcp",
  "bridgeBase": "http://127.0.0.1:8182",
  "modules": ["bass_ab_compare", "bass_harmonic_forensics", "..."],
  "workDirDiskFreeGb": 42.1,
  "bridge": { "ok": true, "host": "...", "apiVersion": "..." }
}
```

- `modules` lists the server's installed DSP module stems; `bridge` is an object containing either health fields or `{ok: false, error}` when the bridge is unreachable.
- Missing bridge/disk information MUST NOT fail the whole status call; report the unavailable field with an error/warning.

### Behavior and safety

- Strictly read-only; no bridge mutation. A bridge health probe is the only external call.

### Errors

`bad_request` (unexpected input), `precondition_failed` (work root unavailable), `permission_denied`.

### Verification

`verified` (work dir/sample roots and module listing read back).

## 1. `bass_harmonic_forensics` — capability `forensics`

**Purpose:** Measure monophonic bass harmonic/inharmonicity behavior per note so a synth patch or sample can be compared numerically with a reference bass.

### Input

| Field | Type / default | Rules |
|---|---|---|
| `wav` | string, required | Audio source path or `fileId` handle. Missing/unreadable -> `not_found`/`decode_failed`; escapes -> `path_outside_root`. |
| `notes` | array of `"label:beat:f_guess"`, required | At least one note spec; `f_guess` is required for every note -> missing -> `bad_request`. `beat >= 0` on the `bpm` grid. |
| `bpm` | number `> 0`, default `72` | Grid tempo used to convert beats to seconds. |
| `out` | string, optional | JSON output path; default `workDir/bass/harmonic_forensics.json`. Must resolve under allowed output roots. |

### Output `data`

```json
{
  "source": "/path/to/bass.wav",
  "json": "/tmp/drumsmcp-dsp/bass/harmonic_forensics.json",
  "notes": [
    {
      "label": "bar2 C2",
      "beat": 4.25,
      "t_grid": 3.5417,
      "onset_sec": 3.539,
      "onset_offset_ms": -2.7,
      "f0_attack": 65.41,
      "f0_sustain": 65.40,
      "f0_grid": 65.40,
      "f0_attack_window_cents": 0.3,
      "f0_drift_cents": 0.0,
      "table": [
        {
          "k": 1,
          "f_att": 65.41,
          "cents_att": 0.1,
          "db_att": 0.0,
          "snr_att": 42.1,
          "f_sus": 65.40,
          "cents_sus": 0.0,
          "db_sus": 0.0,
          "snr_sus": 45.3,
          "a_to_s": 0.0
        }
      ],
      "hnr_attack": {
        "500-1200": { "median": 18.2, "n": 11, "n_gt10": 9, "floor_db": -71.2 },
        "1200-3500": { "median": 12.1, "n": 30, "n_gt10": 20, "floor_db": -74.8 }
      },
      "hnr_sustain": { "500-1200": { "median": 20.4, "n": 11, "n_gt10": 11, "floor_db": -73.0 } },
      "bands_attack": { "20-120": 88.1, "120-400": 9.3, "400-1200": 2.2, "1200-3500": 0.4 },
      "bands_sustain": { "20-120": 86.5, "120-400": 10.0, "400-1200": 2.9, "1200-3500": 0.6 }
    }
  ]
}
```

- Attack window is `0–60 ms` and sustain window is `120–350 ms` relative to a detected onset within `[grid − 80 ms, grid + 60 ms]` using the 400 Hz high-pass envelope.
- `f0_attack` is the standalone attack-window estimate; `f0_sustain`/`f0_grid` use the robust sustain harmonic-sum f0. `f0_attack_window_cents` compares attack-window vs sustain f0; `f0_drift_cents` compares sustain f0 against the grid f0 (the reference defines `f0_grid = f0_sustain`, so it reports `0.0`; conformant servers MUST document which drift definition they report).
- `table` contains harmonic rows `k = 1..20` when peaks are measurable: frequency, cents vs `k*f0`, level re H1 (`db_*`), per-harmonic SNR, and `a_to_s = db_sus − db_att`.
- `hnr_*` covers bands `500-1200` and `1200-3500` Hz with median peak-above-floor, harmonic count, count `> 10 dB`, and noise floor. `bands_*` keys are `20-120`, `120-400`, `400-1200`, `1200-3500` and are percentages of energy up to 3.5 kHz.
- The JSON artifact is `{source, bpm, notes}` (reference CLI writes the bare note list; wrapper writes the object shape shown).

### Behavior and safety

- Strictly offline; decodes with `ffmpeg` to 48 kHz mono, uses zero-padded FFT + parabolic interpolation for f0/peaks. No bridge or Bitwig mutation.
- Writes the JSON artifact to `out` (or the default work-dir path); explicit path must be within allowed output roots. Results are independent of other tool calls.
- Notes whose windows fall outside the audio are skipped or reported with `null`/missing rows; do not fabricate data.

### Errors

`bad_request` (missing/invalid note spec or `f_guess`), `not_found`, `path_outside_root`, `temp_or_persistent_path_violation`/`temporary_path`, `decode_failed`, `analysis_failed`, `output_write_failed`, `permission_denied`.

### Verification

`verified` when the JSON artifact is written and the response `notes` array is read back; `unknown` if the artifact cannot be re-read.

## 2. `bass_stereo_forensics` — capability `forensics`

**Purpose:** Measure native-stereo behavior of a bass phrase without mono downmix: L/R correlation, Side/Mid ratio by band, attack vs tail width, sustain decay/RT60, stereo modulation (chorus/vibrato), and pitch vibrato.

### Input

| Field | Type / default | Rules |
|---|---|---|
| `source` | string, required | Audio source path or `fileId` handle. |
| `notes` | array of `"label:beat"`, optional | Reference default set: `["F2:6.0", "A1:8.25", "G1:10.0", "E2:12.25"]`. `label` is mapped to a pitch table in the reference (`C2`, `E2`, `F2`, `G1`, `A1`, `E1`, `F1`, `D2`, `G2`; unknown -> 55 Hz). `f_guess` is not accepted here. |
| `bpm` | number `> 0`, default `72` | Beat-to-seconds grid. |
| `json_out` | string, optional | JSON output path; default `workDir/bass/stereo_forensics.json`. |

### Output `data`

Reference wrapper payload: `{returncode, stdout, stderr, json_path, json}`. The JSON artifact shape:

```json
{
  "source": "/path/to/bass.wav",
  "notes": [
    {
      "note": "F2",
      "beat": 6.0,
      "onsetSec": 4.998,
      "onsetOffsetMs": -2.0,
      "attack": {
        "t0": 4.998,
        "t1": 5.198,
        "durationMs": 200.0,
        "corr": 0.91,
        "sideMidDb": -28.4,
        "sideMidDbBands": {
          "<180": { "corr": 0.98, "sideMidDb": -38.2 },
          "180-1200": { "corr": 0.72, "sideMidDb": -19.5 },
          ">1200": { "corr": 0.31, "sideMidDb": -10.2 }
        }
      },
      "tail": { "t0": 5.398, "t1": 6.398, "durationMs": 1000.0, "corr": 0.85, "sideMidDb": -24.1, "sideMidDbBands": { "<180": {}, "180-1200": {}, ">1200": {} } },
      "decay": {
        "peak": 0.21,
        "tPeakMs": 40.0,
        "drops": { "T5ms": 0.12, "T10ms": 0.25, "T20ms": 0.55, "T30ms": 0.9 },
        "fitSeconds": [0.15, 1.45],
        "slopeDbPerSec": -42.1,
        "fitR2": 0.96,
        "rt60Sec": 1.43,
        "curve": [{ "t": 0.05, "db": -3.2 }, { "t": 0.1, "db": -5.6 }]
      },
      "stereoModulation": {
        "rangeSec": [5.398, 6.398],
        "freqResHz": 1.0,
        "peakHz": 0.8,
        "prominence": 4.2,
        "widthStdDb": 0.31,
        "widthRangeDb": 1.2
      },
      "vibrato": { "peakHz": 4.8, "prominence": 3.1, "stdCents": 2.2, "rangeCents": 8.0 }
    }
  ],
  "aggregateTail": {
    "<180": { "corrMean": 0.97, "sideMidDbMean": -36.5 },
    "180-1200": { "corrMean": 0.7, "sideMidDbMean": -18.2 },
    ">1200": { "corrMean": 0.4, "sideMidDbMean": -11.0 }
  }
}
```

- Attack window is onset to `onset + 200 ms` (clamped before the next note); tail is `onset + 400 ms` to `min(onset + 1400 ms, next onset − 50 ms)`. Decay uses 10 ms RMS frames and reports `T5ms`/`T10ms`/`T20ms`/`T30ms` crossing times, linear fit over `0.15..min(1.45, max_t)`, `slopeDbPerSec`, `fitR2`, and `rt60Sec` when the slope is sufficiently negative.
- Band keys are `<180`, `180-1200`, and `>1200`; `sideMidDb` is `20*log10(RMS(side)/RMS(mid))`; `corr` is L/R correlation. `aggregateTail` averages clean long notes (`tail.durationMs >= 900`).
- `stereoModulation` analyzes 50 ms Side/Mid width frames above 180 Hz, reporting the dominant width-modulation rate `0.15–12 Hz`; `vibrato` tracks fast f0 in the tail and reports the dominant pitch-modulation rate `0.5–10 Hz` with cents spread.
- Missing/too-short windows yield empty objects/`null`, never fabricated zeros.

### Behavior and safety

- Offline native-stereo decode (`ffmpeg -ac 2`), no mono downmix; no bridge or DAW mutation.
- Writes the JSON artifact; stdout is diagnostic and MAY vary. Servers SHOULD expose the parsed JSON in `data` as the reference wrapper does.

### Errors

`bad_request` (invalid note spec/bpm), `not_found`, `path_outside_root`, `temporary_path`, `decode_failed`, `analysis_failed`, `output_write_failed`.

### Verification

`verified` when `json_path` exists and parses, and response includes the same `notes`/`aggregateTail`; `unknown` if only stdout is available.

## 3. `bass_pitchtrack` — capability `forensics`

**Purpose:** Inspect the attack pitch trajectory and broadband transient texture around bass note onsets (pitch scoop, pick/pluck energy, spectral flatness).

### Input

| Field | Type / default | Rules |
|---|---|---|
| `source` | string, required | Audio source path or `fileId` handle. |
| `notes` | array of `"label:beat:f_guess"`, required | `f_guess` required for every note. |
| `bpm` | number `> 0`, default `72` | Beat-to-seconds grid. |

### Output `data`

```json
{
  "source": "/path/to/bass.wav",
  "bpm": 72.0,
  "notes": [
    {
      "label": "bar2 C2",
      "beat": 4.25,
      "onset_sec": 3.54,
      "pitch_track_ms_hz": [[-10, 64.9], [0, 65.2], [10, 65.4], [100, 65.41]],
      "hf_energy_flatness": [
        { "t_ms": 0, "rms_db": -18.4, "flatness": 0.21 },
        { "t_ms": 10, "rms_db": -22.1, "flatness": 0.16 }
      ]
    }
  ]
}
```

- `pitch_track_ms_hz` is a list of `[t_ms, hz]` pairs from `-10 ms` to `+310 ms` in 10 ms steps, using a 60 ms Hann-window fine DTFT around `f_guess`.
- `hf_energy_flatness` is a list of `{t_ms, rms_db, flatness}` objects from `0 ms` to `190 ms` in 10 ms steps; `rms_db` is short-time RMS and `flatness` is spectral flatness over `500–4000 Hz` (higher indicates a broadband pick/pluck).
- Pairs are only emitted where the full window fits inside the source.

### Behavior and safety

- Offline; no file artifact is written and no DAW mutation. No bridge required.

### Errors

`bad_request` (invalid note spec/missing `f_guess`), `not_found`, `path_outside_root`, `decode_failed`, `analysis_failed`.

### Verification

`verified` when each note row has the requested onset, pitch track, and HF probe shape; `unknown` if the source was decoded but a requested window was fully outside the audio.

## 4. `bass_ab_measure` — capability `ab`

**Purpose:** Render or load candidate and reference bass ranges and compare whole-range RMS, bar2-vs-riff level balance, and per-note harmonic forensics so a bass patch can be tuned toward the reference.

### Input

| Field | Type / default | Rules |
|---|---|---|
| `cand_track` | integer track index, default `20` | Candidate track to solo/capture. Invalid/missing -> `track_not_found`/`bad_request`. |
| `ref_track` | integer track index, default `5` | Reference track to solo/capture. |
| `bar2` | `"start:end"` beats, default `"4:8"` | Candidate/reference bar2 comparison range; `end > start >= 0`. Invalid -> `bad_request`/`invalid_range`. |
| `riff` | `"start:end"` beats, default `"20:36"` | Riff comparison range; `end > start >= 0`. |
| `bar2_note` | note spec, default `"C2:4.25:65.3"` | Absolute beat within `bar2`; `f_guess` required. |
| `riff_note` | note spec, default `"G1:26.0:49.2"` | Absolute beat within `riff`; `f_guess` required. |
| `bar2_first` | number, default `4.25` | First note beat in the bar2 render for capture-latency estimation. |
| `riff_first` | number, default `20.25` | First note beat in the riff render for capture-latency estimation. |
| `no_render` | boolean, default `false` | When true, skip capture and analyze existing/cached WAVs only. |
| `reuse_ref` | boolean, default `false` | When rendering, render only the candidate and reuse cached reference WAVs. |
| `json_out` | string, optional | JSON artifact path; default `workDir/bass/bass_ab_measure.json`. |

### Output `data`

Reference wrapper payload: `{returncode, stdout, stderr, json_path}`. The JSON artifact shape is `{rms, files}`:

```json
{
  "rms": {
    "cand_bar2": -14.2,
    "ref_bar2": -13.8,
    "cand_riff": -15.1,
    "ref_riff": -14.0
  },
  "files": {
    "cand_bar2": "bass-ab-bar2.wav",
    "ref_bar2": "bass-ref-bar2.wav",
    "cand_riff": "bass-ab-riff.wav",
    "ref_riff": "bass-ref-riff.wav"
  }
}
```

- `stdout` reports the RMS table, `bar2 − riff` delta for candidate and reference, `riff` level difference (`cand − ref`), and per-note forensics: `f0`, onset/latency, H2/H3/H4 attack/sustain, H5–H12 decay, `400-1200`/`1200-3500` attack/sustain band percentages, and HNR. Normative implementations SHOULD expose those as structured `deltas`/`notes` fields in `data`; the reference emits them on stdout.
- Candidate/reference WAV paths should be returned (reference `files` uses basenames under its managed samples base; implementations SHOULD return canonical paths or expose a `baseDir`).

### Behavior and safety

- With `no_render=false`, capture is realtime via `render_audio_to_wav` (`capture_audio_range` semantics): solo the target track, unmute if needed, return to Arrangement playback, set the start position, capture, trim to range duration, and restore mute/solo/transport in `finally`. Capture latency is expected and should be measured/reported, not hidden.
- `reuse_ref=true` MUST NOT capture the reference tracks; it requires the cached reference WAVs to exist, otherwise `not_found`/`precondition_failed`. `no_render=true` skips all capture and requires all four WAVs (candidate and reference) to exist.
- Render failure or missing bridge/capture backend MUST fail closed with `capture_unavailable`/`render_timeout`/`capture_failed`; do not substitute empty audio or a different range. The analysis step is offline after WAVs exist.
- Writes only its JSON artifact and rendered WAVs in allowed roots; no clip/note/device mutation. Reference assumes fixed 72 BPM and a managed-samples base directory; conformant implementations MUST parameterize and surface those assumptions.

### Errors

`bad_request`, `invalid_range`, `track_not_found`, `ambiguous_track`, `capture_unavailable`, `capture_timeout`, `capture_failed`, `render_timeout`, `timeout`, `not_found`, `path_outside_root`, `temporary_path`, `precondition_failed`, `analysis_failed`, `output_write_failed`.

### Verification

`verified` only when all required WAVs exist (candidate/reference ranges as requested or reused), JSON artifact is written, and RMS/forensics were read back; otherwise `unknown` with warnings. Report temporary solo/mute/transport side effects and any restore warnings.

## 5. `bass_ab_compare` — capability `ab`

**Purpose:** Score a candidate bass track's two-note rendered test clip (C2 then G1) or an existing WAV against a cached harmonic-forensics reference, giving a compact tuned-vs-reference error score.

### Input

| Field | Type / default | Rules |
|---|---|---|
| `wav` | string, optional | Existing audio path or `fileId` handle to analyze instead of rendering. When provided, no capture/bridge is required. |
| `track_index` | integer, default `-1` | Candidate track when `wav` is omitted. Reference default `-1` is a placeholder that does not resolve to a track; clients SHOULD pass an explicit track index. Missing/invalid -> `track_not_found`/`bad_request`. |
| `out_name` | string, default `"bass-ab-candidate.wav"` | Output WAV name when rendering; must resolve in allowed output roots. |
| `bpm` | number `> 0`, default `72` | Test-clip tempo and analysis grid. |
| `c2_beat` | number, default `0.25` | Expected beat of the C2 note. |
| `g1_beat` | number, default `2.25` | Expected beat of the G1 note. |
| `json_out` | string, optional | JSON artifact path; default `workDir/bass/bass_ab_compare.json`. |

### Output `data`

Reference wrapper payload: `{returncode, stdout, stderr, json_path}`. The JSON artifact shape:

```json
{
  "wav": "/path/to/bass-ab-candidate.wav",
  "results": [
    {
      "label": "C2",
      "onset_sec": 0.21,
      "expected_beat": 0.25,
      "latency_ms": 2.0,
      "f0_sustain": 65.4,
      "table": [],
      "bands_attack": {},
      "bands_sustain": {},
      "hnr_attack": {},
      "hnr_sustain": {}
    }
  ],
  "summary": [
    {
      "label": "C2",
      "f0": 65.4,
      "h2_att": -18.0,
      "h2_sus": -20.1,
      "h3_att": -22.0,
      "h3_sus": -24.0,
      "h4_att": -27.0,
      "h4_sus": -28.0,
      "decay_5_12": -6.2,
      "att_400_1200": 4.1,
      "att_1200_3500": 2.0,
      "sus_400_1200": 3.8,
      "sus_1200_3500": 1.4,
      "hnr_att_500_1200": 18.0,
      "hnr_att_1200_3500": 11.0
    }
  ],
  "ref": { "bar2 C2": {}, "bar18 C2": {}, "G1@26.0": {} },
  "score": 2.34
}
```

- `results` contains full `bass_harmonic_forensics` note rows plus `onset_sec`, `expected_beat`, and `latency_ms` anchored on the 400 Hz high-pass envelope.
- `summary` is a compact per-note table with H2/H3/H4 attack/sustain, H5–H12 decay, attack/sustain band percentages, and HNR. `ref` is the same summary for the cached reference notes (`bar2 C2`, `bar18 C2`, `G1@26.0` in the reference cache).
- `score` is the mean absolute dB error over H2/H3/H4 attack/sustain and H5–H12 decay against the reference (lower is better); report the number of error terms used (`n`) for transparency.

### Behavior and safety

- If `wav` is supplied, analysis is strictly offline and MUST NOT require the bridge or transport. Validate the file exists and is readable; missing -> `not_found`; escapes -> `path_outside_root`.
- If `wav` is omitted, render range `0..3.75` beats (including both test notes) with `render_audio_to_wav` (`capture_audio_range` semantics) from `track_index`; write `out_name` under allowed output roots; restore mute/solo/transport in `finally`. Capture failure -> `capture_unavailable`/`render_timeout`/`capture_failed`; never silently analyze a different clip.
- The candidate clip is expected to contain two sustained notes (C2 then G1) and the reference cache is expected to contain matching harmonic-forensics rows. If the reference cache is missing or incompatible, fail closed with `precondition_failed`/`not_found` rather than scoring against an empty reference. The reference reads its cache from a fixed work path; conformant servers MUST make the reference source configurable or document the cache provisioning step.
- Writes only `json_out` and, when rendering, the candidate WAV; no DAW content mutation. Onset detection tolerances and target expectations MUST be documented (reference searches HF onset regions within ~0.45 s of expected beats).

### Errors

`bad_request`, `not_found`, `path_outside_root`, `temporary_path`, `capture_unavailable`, `capture_timeout`, `capture_failed`, `render_timeout`, `track_not_found`, `precondition_failed`, `analysis_failed`, `output_write_failed`.

### Verification

`verified` when the candidate WAV (supplied or rendered) exists, the JSON artifact parses, and both C2 and G1 summaries are present with a finite `score`; otherwise `unknown` with warnings. Report restore side effects/warnings for rendered captures.

## 6. `bass_transcribe` — capability `transcription`

**Purpose:** Transcribe a monophonic bass stem onto a sixteenth-note grid with harmonic-comb pitch scoring, octave checking, pitch-class snapping, and envelope-derived note durations/velocities.

### Input

| Field | Type / default | Rules |
|---|---|---|
| `source` | string, required | Audio source path or `fileId` handle. |
| `out` | string, optional | Notes JSON output path; default `workDir/bass/bass_notes.json`. Must resolve under allowed output roots. |
| `beat_offset` | number `>= 0`, default `0.25` | First grid beat; 16th-note grid step is `0.25` beat. |
| `end_beat` | number `> beat_offset`, default `208` | Exclusive end beat. Invalid -> `bad_request`/`invalid_range`. |
| `bpm` | number `> 0`, default `72` | Grid tempo. |
| `onset_delta` | number, default `0.07` | Onset-detection tuning parameter accepted for compatibility; implementations MUST document its effect (reference passes it through as a reserved tuning value). |

### Output `data`

```json
{
  "returncode": 0,
  "stdout": "Wrote 204 notes to /tmp/drumsmcp-dsp/bass/bass_notes.json\n...",
  "stderr": "",
  "out": "/tmp/drumsmcp-dsp/bass/bass_notes.json",
  "note_count": 204,
  "notes": [
    {
      "key": 41,
      "startBeats": 20.25,
      "durationBeats": 0.75,
      "velocity": 0.72,
      "note": "F2",
      "lvl": -21.3
    }
  ]
}
```

- The JSON artifact is a list of note objects: `key` (MIDI number), `startBeats`, `durationBeats`, `velocity` (`0.18..0.98`, P98-anchored `rms50` mapping), `note` (name), `lvl` (mean level dB), plus audit fields `rms50Db`, `trigger`, and `onset` (`corroborated`, `flux`, `fluxLow`, `fluxMid`, `os`, `hbProm`, `bassDb`, `restFloorDb`, `bassMarginDb`, `attackDb`). Clients consume the artifact for `bass_transcribe_qa`.
- Reference wrapper returns `returncode`, `stdout`, `stderr`, `out`, `note_count`, and may omit parsed `notes` (present in the JSON file). Servers SHOULD also return the parsed list.
- Notes are quantized to the 16th grid from `beat_offset`. Note existence is onset-driven: emit on a verified pitch change, a legacy Hilbert amplitude attack (`>= 2.0 dB` intro / `>= 3.0 dB` riff), or a corroborated legato re-pluck (normalized band flux `>= 0.40` on `30-130` + `250-4000 Hz`, librosa onset strength `>= 1.0` on `40-1200 Hz`, `2-8 kHz` pluck prominence `>= 0.004`), gated by active bass (`lvl > -33 dB` and `30-350 Hz` margin `>= 4 dB` above the clamped local rest floor). A riff-only ghost guard rejects non-corroborated pitch-change/post-dip candidates with weak attack and quiet `rms50`. Pitch-class snapping targets `C D E F G A`; an odd-harmonic check and a `D2->D1` low-octave comb check (`>= 1.08x`) prefer the lower octave, and H2 readings fold only downward onto a held note. Durations use a 25 ms Hann-smoothed Hilbert peak -20 dB decay with a 0.45-beat sustained run, a 4.0-beat cap, and `next_onset - 0.03` when still ringing; velocities are `clip(0.96*sqrt(10^((rms50Db - p98)/20)), 0.18, 0.98)`.

### Behavior and safety

- Strictly offline; decodes with `ffmpeg`, no bridge or DAW mutation. Does not import notes into Bitwig; a separate clip/write tool is required.
- Writes only the notes JSON artifact. If the source is shorter than `end_beat` at `bpm`, processing stops at available audio; do not fail solely for trailing silence.
- No partial write: validate paths/ranges before decoding/writing.

### Errors

`bad_request`, `invalid_range`, `not_found`, `path_outside_root`, `temporary_path`, `decode_failed`, `analysis_failed`, `output_write_failed`.

### Verification

`verified` when the notes JSON exists, parses as a list, and `note_count` matches its length; `unknown` if the artifact cannot be re-read.

## 7. `bass_transcribe_qa` — capability `transcription`

**Purpose:** Run quality-assurance gates against a bass transcription and source audio: grid phase/timing (`G1`), pitch-class/octave confidence (`G2`), phrasing/segmentation (`G3`), activity/envelope/dynamics (`G4`), and onset recall/precision (`G5`).

### Input

| Field | Type / default | Rules |
|---|---|---|
| `source` | string, required | Audio source path or `fileId` handle. |
| `notes` | string, optional | Path or `fileId` handle to the transcription JSON. When omitted, resolves `workDir/bass/bass_notes.json` (the default `bass_transcribe` output). Missing/unreadable -> `not_found`. |
| `bpm` | number `> 0`, default `72` | Grid tempo. |
| `beat_offset` | number `>= 0`, default `0.25` | Grid offset used for the quantization check. |

### Output `data`

```json
{
  "returncode": 0,
  "stdout": "Notes: 204  range 0.25..208.00 beats\n\n[G1] Grid phase & timing\n  ...\n  -> PASS\n\n[G2] Pitch / octave confidence\n  ...\n  -> PASS\n\n[G3] Phrasing / segmentation\n  ...\n  -> PASS\n\n[G4] Activity / envelope / dynamics\n  ...\n  -> PASS\n\n[G5] Onset recall / precision\n  ...\n  -> PASS\n\nRESULT: ALL GATES PASS\n",
  "stderr": "",
  "gates": { "G1": "PASS", "G2": "PASS", "G3": "PASS", "G4": "PASS", "G5": "PASS" },
  "result": "ALL GATES PASS"
}
```

- Reference wrapper returns `{returncode, stdout, stderr}`; normative implementations SHOULD parse and expose `gates`/`result` while preserving stdout.
- Gate summaries:
  - `G1`: note-start vs nearest detected onset median offset (`|median| <= 0.02` beat) and percentage within `±0.125` beat (`>= 80%`, precision `>= 85%`).
  - `G2`: pitch-class agreement `>= 93%` against per-note comb scoring, with octave disambiguation by odd-harmonic ratio (`H3/max >= 0.04` when octave-up candidates occur).
  - `G3`: no weak unsupported same-pitch re-triggers in the main section (same-pitch riff starts must be onset-corroborated or have `att >= 3 dB`); held notes (`>= 1` beat) active for `>= 90%` of frames above `-45 dB` for `>= 85%` of held notes; diagnostic per-bar counts, bar2 note list, and pre-attack legato pairs.
  - `G4`: coverage uses `-45 dB` (notes ring to `peak - 20 dB`); active-audio uncovered `<= 5%`, gate-on-silence `<= 5%`, velocity-vs-`rms50` correlation `>= 0.9`, flat-at-ceiling `<= 2%`, `max(velocity) < 1.0`; reports grid fraction, correlation, and velocity range.
  - `G5`: onset recall/precision: independently detected strong corroborated onsets (active bass + flux + `os` + 2-8 kHz prominence) must each have a note start within `±1/32 beat` (`0` missed) and every note must be explained by a corroborated onset, attack threshold, or pitch change (`0` unsupported).
- Gate failures are reported in stdout/structured `gates`; the reference script exits `0` even when gates fail. A `ToolError`/non-zero return code indicates a request/analysis error (for example missing notes file or decode failure), not a gate failure.

### Behavior and safety

- Offline; reads the transcription artifact and audio, performs no writes and no DAW mutation. No bridge required.
- `notes` resolves via the input resolver; if absent, only the default work-dir `bass_notes.json` is consulted. Malformed JSON or missing note fields -> `bad_request`/`analysis_failed`.
- Report gate results honestly; clients MUST NOT treat `returncode=0` as “all gates pass” without checking `RESULT`/`result` or `gates`.

### Errors

`bad_request` (malformed notes JSON), `not_found` (missing source/notes), `path_outside_root`, `decode_failed`, `analysis_failed`.

### Verification

`verified` when stdout contains exactly one `RESULT:` line covering `G1`–`G4` and all four gate verdicts; `unknown` if parsing is partial. Keep stdout diagnostics available for debugging.

## Error and naming notes

Extension-specific error codes extend [`../bitwig-mcp-core/v0.md`](../bitwig-mcp-core/v0.md) §4. Servers MAY use core `unsupported_capability`/`unsupported_action` where more precise:

- Paths: `path_outside_root`, `not_found`, `temporary_path`, `permission_denied`, `bad_request`
- Analysis: `bad_note_spec`, `missing_f_guess`, `decode_failed`, `analysis_failed`, `output_write_failed`, `invalid_range`
- Capture/render: `track_not_found`, `ambiguous_track`, `capture_unavailable`, `capture_timeout`, `capture_failed`, `render_timeout`, `timeout`, `precondition_failed`
- Reference script wrapper failures: `returncode != 0` with `{returncode, stdout, stderr}` in details; map to the closest code above.

Naming/normalization:

- `dsp_status` is owned by `bitwig-mcp-ext-dsp/v0` and referenced by this extension; do not create a bass-specific duplicate.
- Note labels are diagnostic strings; beat values are quarter-note beats; `f_guess` is Hz. Never silently substitute a different `f_guess`, tempo, or beat range.
- `bass_ab_*` output field names (`cand_bar2`, `ref_bar2`, `cand_riff`, `ref_riff`, `files`, `results`, `summary`, `ref`, `score`) are the reference vocabulary; implementations SHOULD preserve those keys in the direct payload or normalized `data`.

## Safety invariants

1. **Offline analysis is inert.** `bass_harmonic_forensics`, `bass_stereo_forensics`, `bass_pitchtrack`, `bass_transcribe`, and `bass_transcribe_qa` MUST NOT require the bridge and MUST NOT mutate session, clips, notes, devices, transport, or project files.
2. **Path confinement and atomic artifacts.** Resolve every input/output through the shared path contract; reject escapes with `path_outside_root`; never write outside allowed roots. Analysis artifacts are written atomically or not at all.
3. **No fabricated audio analysis.** Missing/undecodable audio, too-short windows, silent regions, or absent reference caches produce errors or `null`/omitted measurements — never invented f0, harmonic levels, HNR, stereo width, RT60, notes, or scores.
4. **Render capture is explicit and restored.** `bass_ab_measure`/`bass_ab_compare` may temporarily solo/unmute tracks and start/stop transport for capture only; they MUST restore mute/solo/transport in `finally` and report restore warnings. `no_render=true`/`wav` paths are strictly offline.
5. **Fail closed on missing capture/bridge.** If realtime capture is unavailable, timing out, or missing a required reference/cached WAV, return a structured error instead of substituting stale or partial audio.
6. **Note-spec validation is total.** Parse all specs, require `f_guess` for harmonic/pitchtrack/AB notes, validate ranges/BPM, and reject before analysis or render.
7. **QA honesty.** Do not convert gate failures into success; preserve per-gate verdicts and `RESULT`. Exit-code success does not imply gates passed.
8. **Reference/cache assumptions are visible.** Implementations MUST document reference track/range defaults, cached WAV/reference JSON provisioning, and tempo assumptions; MUST NOT depend on user-specific absolute paths.
9. **Unknown is sticky.** After `unknown`/partial analysis or an unverified render, re-read/re-render explicitly; do not auto-retry writes or claim `verified`.

## Workflow composition: tune a bass patch against a reference

1. **Discover/validate inputs.** Use `list_audio_files`/`list_project_audio_references` (matching `media`) or project paths to locate the reference bass stem and note anchors; confirm tempo (for example 72 BPM) and note beats. `dsp_status` confirms work/sample roots and bridge health.
2. **Reference forensics.** `bass_harmonic_forensics(wav, notes=[...], bpm=72)` -> per-note f0, H1..H20 table, attack/sustain balance, HNR, band energy. Optionally `bass_stereo_forensics` -> stereo width/decay/vibrato, and `bass_pitchtrack` -> attack scoop/pluck probe.
3. **Reference transcription (optional).** `bass_transcribe(source, ...)` -> notes JSON; `bass_transcribe_qa(source, notes, ...)` -> G1–G5 gates; adjust `bpm`/`beat_offset`/grid range and rerun until gates and bar counts look right (bar 6 of `3 Bass` at 72 BPM must have 9 notes; see `bass-mcp/PLAYBOOK.md`).
4. **Patch authoring (outside this extension).** Use `bitwig-core-mcp` / `bitwig-mcp-ext-polymer-polygrid/v0`: `polygrid_inspect` -> `polygrid_build_patch`/`polygrid_set_param`/`polygrid_connect`, `get_device_voicing`/`set_device_voicing`, `inspect_device_modulation`/`assign_device_modulation`, `set_device_param` to shape harmonic content, envelope, and stereo behavior.
5. **Candidate A/B.** `bass_ab_compare(track_index=..., ...)` renders the two-note C2→G1 test clip (or pass `wav=` to compare an existing render) and returns the score, per-note summary, and reference comparison. For longer musical ranges use `bass_ab_measure(cand_track=..., ref_track=..., bar2=..., riff=..., ...)`; use `reuse_ref=true` to keep reference renders cached and `no_render=true` for strictly offline re-analysis.
6. **Iterate and verify.** Adjust patch parameters from the delta table (H2/H3/H4, decay, HNR, bands) and rerun `bass_ab_*`; persist only the winning candidate. If a heavy job is wrapped via `bitwig-mcp-ext-async/v0`, poll `get_job_status` and treat incomplete jobs as `unknown`.

## Conformance fixtures (minimum)

- **Capabilities/ownership:** extension advertised only when implemented tags pass; subsets allowed; `dsp_status` counted only under `bitwig-mcp-ext-dsp/v0`; `ab` tools refuse missing capture backend with `capture_unavailable` and do not require it when `wav`/`no_render` is supplied.
- **`forensics`:** valid `"label:beat:f_guess"` (and optional object spec) parsing; missing `f_guess`/malformed spec -> `bad_request`; missing input -> `not_found`; escaping path -> `path_outside_root`; harmonic fixture reproduces `table` H1..H20 key/shape, `db_*` relative to H1, `a_to_s`, `hnr_*` bands, `bands_*` percentages, onset offset; stereo fixture preserves native stereo bands, decay/RT60, modulation/vibrato shape; pitch-track fixture returns `pitch_track_ms_hz` and `hf_energy_flatness` time grids; silent/short windows omit or `null` values instead of fabricating.
- **`transcription`:** deterministic 16th-grid output list schema (`key`, `startBeats`, `durationBeats`, `velocity`, `note`, `lvl`), `beat_offset`/`end_beat`/`bpm` validation, default vs explicit output path, missing output parent handling; QA fixture reports `G1`–`G4` verdicts and `RESULT` with `returncode=0` even on gate FAIL, while missing/malformed notes JSON raises an analysis error; gate verdicts are preserved verbatim.
- **`ab`:** `no_render=true` with missing cached WAV -> `not_found`/`precondition_failed`; render with missing bridge/capture -> `capture_unavailable`; `wav` supplied -> offline path without bridge; invalid ranges/note specs -> `bad_request`/`invalid_range`; JSON artifact contains `rms`/`files` (measure) or `results`/`summary`/`ref`/`score` (compare); `reuse_ref=true` does not re-render reference; temporary solo/mute/transport restore verified after capture; finite score only when both notes and reference cache are present; missing reference cache -> `precondition_failed`/`not_found`.
- **Paths/artifacts:** default artifacts under `workDir/bass/`; explicit persistent output path validation (`path_outside_root`, `temporary_path`); no partial artifact on failure; no CWD relative-path fallback.
