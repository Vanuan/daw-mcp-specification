export interface ToolCardInput {
  name: string;
  req: boolean;
  desc: string;
}

export interface ToolCardContent {
  summary: string;
  inputs: ToolCardInput[];
  output: string;
  widget: string;
}

interface MixerStripOptions {
  index: number;
  name: string;
  type?: string;
  volume: number;
  volumeDisplayed: string;
  pan: number;
  panDisplayed: string;
  mute?: boolean;
  solo?: boolean;
  armed?: boolean;
  group?: string | null;
  header?: string;
  status?: string;
  dot?: string;
}

function mixerStripWidget(o: MixerStripOptions): string {
  const panPct = Math.max(0, Math.min(100, (o.pan + 1) * 50));
  const volPct = Math.max(0, Math.min(100, o.volume * 100));
  const panRaw = `${o.pan > 0 ? '+' : ''}${o.pan}`;
  const volRaw = o.volume.toFixed(2);
  const flags = [
    `<span class="w-flag${o.mute ? ' on' : ''}">M</span>`,
    `<span class="w-flag${o.solo ? ' on' : ''}">S</span>`,
    `<span class="w-flag${o.armed ? ' on' : ''}">ARM</span>`,
  ].join('');
  const group = o.group
    ? `<div class="mixer-group">Group · ${o.group}</div>`
    : '<div class="mixer-group mixer-group-none">Top-level track</div>';
  return `
      <div class="w-top"><span><span class="w-dot${o.dot ? ` ${o.dot}` : ''}"></span>${o.header ?? 'mixer strip'}</span><span>${o.status ?? ''}</span></div>
      <div class="mixer-strip">
        <div class="mixer-main">
          <div class="mixer-identity">
            <div class="mixer-name"><strong>${o.index} · ${o.name}</strong> <span class="w-muted">${o.type ?? 'Audio'}</span></div>
            <div class="w-flags">${flags}</div>
          </div>
          ${group}
          <div class="mixer-control">
            <div class="mixer-row-head"><span>Pan</span><span>${o.panDisplayed} <span class="mixer-raw">${panRaw}</span></span></div>
            <div class="mixer-pan-track"><span class="mixer-pan-detent"></span><span class="mixer-pan-knob" style="left:${panPct}%;"></span></div>
          </div>
          <div class="mixer-control">
            <div class="mixer-row-head"><span>Volume</span><span>${o.volumeDisplayed} <span class="mixer-raw">${volRaw}</span></span></div>
            <div class="mixer-fader-track"><span class="mixer-fader-fill" style="width:${volPct}%;"></span><span class="mixer-fader-thumb" style="left:${volPct}%;"></span></div>
          </div>
        </div>
        <div class="mixer-meter" aria-hidden="true"><span style="height:${volPct}%;"></span></div>
      </div>`;
}

interface GroupTreeRow {
  index: number;
  name: string;
  type: string;
  child?: boolean;
  groupHead?: boolean;
  muted?: boolean;
  badge?: string;
}

function groupTreeWidget(rows: GroupTreeRow[], header: string, status: string, dot = 'blue'): string {
  const body = rows
    .map((row) => {
      const cls = [
        'w-track-row',
        row.child ? 'group-child' : '',
        row.groupHead ? 'selected' : '',
        row.muted ? 'group-ghost' : '',
      ]
        .filter(Boolean)
        .join(' ');
      const badge = row.badge ? `<span class="w-flag on">${row.badge}</span>` : '';
      return `<div class="${cls}"><span><strong>${row.index} · ${row.name}</strong> <span class="w-muted">${row.type}</span></span><span class="w-flags">${badge}</span></div>`;
    })
    .join('\n        ');
  return `
      <div class="w-top"><span><span class="w-dot ${dot}"></span>${header}</span><span>${status}</span></div>
      <div class="w-track-list group-tree">
        ${body}
      </div>`;
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function noteName(key: number): string {
  return `${NOTE_NAMES[((key % 12) + 12) % 12]}${Math.floor(key / 12) - 1}`;
}

function esc(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

interface PadBankPad {
  key: number;
  name: string;
  state?: 'occupied' | 'selected' | 'triggered';
  count?: number;
}

interface PadBankOptions {
  bankStart: number;
  pads: PadBankPad[];
  header?: string;
  status?: string;
  dot?: string;
  footer?: string;
}

function padBankWidget(o: PadBankOptions): string {
  const byKey = new Map(o.pads.map((pad) => [pad.key, pad]));
  const cells = Array.from({ length: 16 }, (_, index) => {
    const key = o.bankStart + index;
    const pad = byKey.get(key);
    const state = pad ? pad.state ?? 'occupied' : 'empty';
    const count = pad?.count ? `<span class="w-pad-count">×${pad.count}</span>` : '';
    return `<div class="w-pad ${state}"><span class="w-pad-top"><span class="w-pad-key">${key}</span><span class="w-pad-note">${noteName(key)}</span></span><span class="w-pad-name">${pad ? esc(pad.name) : '—'}</span>${count}</div>`;
  }).join('\n        ');
  return `
      <div class="w-top"><span><span class="w-dot${o.dot ? ` ${o.dot}` : ''}"></span>${o.header ?? 'Drum Machine pads'}</span><span>${o.status ?? `bank ${o.bankStart}..${o.bankStart + 15}`}</span></div>
      <div class="w-pad-grid" aria-hidden="true">
        ${cells}
      </div>${o.footer ? `\n      ${o.footer}` : ''}`;
}

interface KitListRow {
  name: string;
  pack: string;
  validated?: boolean;
  selected?: boolean;
}

function kitListWidget(
  rows: KitListRow[],
  header = 'Drum Machine kit presets',
  status = '',
  dot = '',
): string {
  const body = rows
    .map((row) => {
      const badge = row.validated
        ? '<span class="w-flag on">VALIDATED</span>'
        : '<span class="w-flag">PACK</span>';
      return `<div class="w-track-row${row.selected ? ' selected' : ''}"><span><strong>${esc(row.name)}</strong> <span class="w-muted">${esc(row.pack)}</span></span><span class="w-flags">${badge}</span></div>`;
    })
    .join('\n        ');
  return `
      <div class="w-top"><span><span class="w-dot${dot ? ` ${dot}` : ''}"></span>${header}</span><span>${status}</span></div>
      <div class="w-track-list">
        ${body}
      </div>`;
}

interface PanelToggleOption {
  label: string;
  on: boolean;
}

interface PanelToggleOptions {
  layout: string;
  displayProfile?: string;
  toggles: PanelToggleOption[];
  header?: string;
  status?: string;
  dot?: string;
  footer?: string;
}

function panelToggleWidget(o: PanelToggleOptions): string {
  const toggles = o.toggles
    .map(
      (toggle) =>
        `<div class="w-toggle${toggle.on ? ' on' : ''}"><span>${esc(toggle.label)}</span><span class="w-toggle-dot" aria-hidden="true"></span></div>`,
    )
    .join('\n        ');
  const profile = o.displayProfile
    ? `<span class="w-pill">${esc(o.displayProfile)}</span>`
    : '';
  return `
      <div class="w-top"><span><span class="w-dot${o.dot ? ` ${o.dot}` : ''}"></span>${o.header ?? 'Bitwig window panels'}</span><span>${o.status ?? ''}</span></div>
      <div class="w-pill-row">
        <span class="w-pill">layout: ${esc(o.layout)}</span>
        ${profile}
      </div>
      <div class="w-toggle-grid">
        ${toggles}
      </div>${o.footer ? `\n      ${o.footer}` : ''}`;
}

interface ViewContextOptions {
  context: string;
  clipLauncherVisible: boolean;
  timelineVisible: boolean;
  layout: string;
  displayProfile?: string;
  track?: string;
  slot?: number;
  header?: string;
  status?: string;
}

function viewContextWidget(o: ViewContextOptions): string {
  const footer = o.track
    ? `<div class="w-track-row selected"><span><strong>${esc(o.track)}</strong> <span class="w-muted">slot ${o.slot ?? 0}</span></span><span class="w-flag on">IN DETAIL EDITOR</span></div>`
    : '';
  return panelToggleWidget({
    layout: o.layout,
    displayProfile: o.displayProfile,
    header: o.header ?? 'view context',
    status: o.status ?? `context: ${o.context}`,
    dot: 'blue',
    toggles: [
      { label: 'Clip Launcher', on: o.clipLauncherVisible },
      { label: 'Arranger timeline', on: o.timelineVisible },
      { label: 'Detail editor', on: Boolean(o.track) },
    ],
    footer,
  });
}

interface DrumStepRow {
  label: string;
  steps: string;
}

function drumPatternWidget(
  rows: DrumStepRow[],
  opts: { header?: string; status?: string; dot?: string; footer?: string } = {},
): string {
  const body = rows
    .map((row) => {
      const cells = row.steps
        .split('')
        .map((char) => {
          const on = !['.', '-', ' '].includes(char);
          const accent = char === 'X' || /[7-9]/.test(char);
          return `<span class="w-step-cell${on ? ' on' : ''}${accent ? ' accent' : ''}"></span>`;
        })
        .join('');
      return `<div class="w-step-row"><span class="w-step-label">${esc(row.label)}</span><div class="w-step-lane">${cells}</div></div>`;
    })
    .join('\n        ');
  return `
      <div class="w-top"><span><span class="w-dot${opts.dot ? ` ${opts.dot}` : ''}"></span>${opts.header ?? 'drum pattern'}</span><span>${opts.status ?? ''}</span></div>
      <div class="w-step-grid">
        ${body}
      </div>${opts.footer ? `\n      ${opts.footer}` : ''}`;
}

export const TOOL_CARDS: Record<string, ToolCardContent> = {
  capabilities: {
    summary:
      'Advertise profile version, backend, capabilities, profiles/extensions. Required meta tool to claim any conformance level.',
    inputs: [{ name: 'no arguments', req: true, desc: 'Takes no arguments.' }],
    output: `{
  "ok": true,
  "data": {
    "spec": "bitwig-mcp-core/v0",
    "server": { "name": "example-mcp", "version": "1.0.0" },
    "backend": "bitwig",
    "capabilities": ["health", "session", "transport", "tracks", "scenes", "clip-slots", "clip-notes", "devices"],
    "profiles": [],
    "extensions": [],
    "conformance": "core/read"
  }
}`,
    widget: `
      <div class="w-top"><span><span class="w-dot"></span>capability advertisement</span><span>core/read</span></div>
      <div class="w-kv-grid">
        <div class="w-kv"><div class="w-kv-label">spec</div><div class="w-kv-val">bitwig-mcp-core/v0</div></div>
        <div class="w-kv"><div class="w-kv-label">backend</div><div class="w-kv-val">bitwig</div></div>
        <div class="w-kv"><div class="w-kv-label">server</div><div class="w-kv-val">example-mcp 1.0</div></div>
        <div class="w-kv"><div class="w-kv-label">conformance</div><div class="w-kv-val">core/read</div></div>
      </div>
      <div class="w-pill-row">
        <span class="w-pill">health</span>
        <span class="w-pill">session</span>
        <span class="w-pill">transport</span>
        <span class="w-pill">tracks</span>
        <span class="w-pill">scenes</span>
        <span class="w-pill">clip-slots</span>
        <span class="w-pill">clip-notes</span>
        <span class="w-pill">devices</span>
      </div>
    `,
  },

  server_status: {
    summary:
      'Reports server/backend readiness: host application/version, API version, connection state, and transport state if available. Must be cheap and read-only.',
    inputs: [
      {
        name: 'no arguments',
        req: true,
        desc: 'Cheap read-only health probe. Returns backend_unavailable if down.',
      },
    ],
    output: `{
  "ok": true,
  "data": {
    "connected": true,
    "host": { "app": "Bitwig Studio", "version": "5.2.1" },
    "backend": "bitwig",
    "transport": { "playing": false, "tempo": 124 }
  }
}`,
    widget: `
      <div class="w-top"><span><span class="w-dot"></span>backend connection</span><span>healthy</span></div>
      <div class="w-kv-grid">
        <div class="w-kv"><div class="w-kv-label">Host App</div><div class="w-kv-val">Bitwig Studio 5.2</div></div>
        <div class="w-kv"><div class="w-kv-label">Connection</div><div class="w-kv-val" style="color:#1f7a54;">● Connected</div></div>
        <div class="w-kv"><div class="w-kv-label">API Version</div><div class="w-kv-val">v19</div></div>
        <div class="w-kv"><div class="w-kv-label">Transport</div><div class="w-kv-val">Stopped · 124 BPM</div></div>
      </div>
    `,
  },

  get_session: {
    summary:
      'Returns a bounded session snapshot: transport state, tracks with index/id/name/type/mixer flags, scenes, and occupied clip slots.',
    inputs: [
      {
        name: 'no arguments',
        req: true,
        desc: 'Returns bounded session snapshot; not a continuous stream.',
      },
    ],
    output: `{
  "ok": true,
  "data": {
    "transport": { "playing": false, "recording": false, "loop": true, "tempo": 124, "positionBeats": 16.0 },
    "tracks": [{ "index": 0, "name": "Drums", "type": "instrument", "mute": false, "solo": false, "arm": true, "volume": 0.78 }],
    "scenes": [{ "index": 0, "name": "Intro", "occupied": true }],
    "occupiedSlots": [{ "trackIndex": 0, "slot": 0, "name": "Kick Loop" }]
  }
}`,
    widget: `
      <div class="w-top"><span><span class="w-dot"></span>session snapshot</span><span>4 tracks · 4 scenes</span></div>
      <div class="transport-strip">
        <div><div class="t-tempo">124.0 BPM</div><div class="t-sub">position: 16.0 beats</div></div>
        <div class="t-sub">STOPPED · LOOP ON · REC OFF</div>
      </div>
      <div class="w-track-list">
        <div class="w-track-row selected">
          <span><strong>0 · Drums</strong> <span class="w-muted">(Instrument)</span></span>
          <span class="w-flags"><span class="w-flag on">ARM</span><span class="w-flag">M</span><span class="w-flag">S</span></span>
        </div>
        <div class="w-track-row">
          <span><strong>1 · Bass</strong> <span class="w-muted">(Instrument)</span></span>
          <span class="w-flags"><span class="w-flag">ARM</span><span class="w-flag">M</span><span class="w-flag">S</span></span>
        </div>
        <div class="w-track-row">
          <span><strong>2 · Vocal Bus</strong> <span class="w-muted">(Group)</span></span>
          <span class="w-flags"><span class="w-flag">ARM</span><span class="w-flag">M</span><span class="w-flag">S</span></span>
        </div>
      </div>
    `,
  },

  transport: {
    summary:
      'Controls playback and global transport state. Canonical actions: play, stop, continue, toggle_play, restart, record, set_tempo, set_position, toggle_loop, undo, redo. Optional launch_clip may accept focus_launcher.',
    inputs: [
      {
        name: 'action',
        req: true,
        desc: 'Canonical snake_case action (e.g. play, stop, set_tempo, set_position, toggle_loop, undo, redo).',
      },
      {
        name: 'bpm / beats',
        req: false,
        desc: 'Required for set_tempo (20..999 BPM) or set_position (quarter-note beats).',
      },
      {
        name: 'focus_launcher',
        req: false,
        desc: 'Optional for the launch_clip alias; aligns Clip Launcher view, track/slot selection, and detail editor.',
      },
    ],
    output: `{
  "ok": true,
  "data": {
    "action": "set_tempo",
    "playing": false,
    "tempo": 128.0,
    "positionBeats": 0.0,
    "loop": true
  }
}`,
    widget: `
      <div class="w-top"><span><span class="w-dot blue"></span>transport state</span><span>action: set_tempo</span></div>
      <div class="transport-strip">
        <div><div class="t-tempo">128.0 BPM</div><div class="t-sub">position: 0.0 beats</div></div>
        <div class="t-sub">PLAYING OFF · LOOP ON</div>
      </div>
      <div class="w-pill-row">
        <span class="w-pill">play</span>
        <span class="w-pill">stop</span>
        <span class="w-pill">continue</span>
        <span class="w-pill">toggle_play</span>
        <span class="w-pill">restart</span>
        <span class="w-pill">record</span>
        <span class="w-pill">set_tempo</span>
        <span class="w-pill">set_position</span>
        <span class="w-pill">toggle_loop</span>
        <span class="w-pill">undo</span>
        <span class="w-pill">redo</span>
      </div>
    `,
  },

  list_tracks: {
    summary:
      'Returns track summaries: stable id, index, name, type, selected flag, parent group, mute/solo/arm, normalized volume/pan.',
    inputs: [
      {
        name: 'type filter',
        req: false,
        desc: 'Optional track type filter (instrument, audio, hybrid, group, effect, master).',
      },
    ],
    output: `{
  "ok": true,
  "data": {
    "count": 2,
    "tracks": [
      { "index": 0, "name": "Drums", "type": "instrument", "selected": true, "mute": false, "solo": false, "arm": true, "volume": 0.78 },
      { "index": 1, "name": "Bass", "type": "instrument", "selected": false, "mute": false, "solo": false, "arm": false, "volume": 0.70 }
    ]
  }
}`,
    widget: `
      <div class="w-top"><span><span class="w-dot"></span>track list</span><span>count: 2</span></div>
      <div class="w-track-list">
        <div class="w-track-row selected">
          <span><strong>0 · Drums</strong> <span class="w-muted">instrument · vol 0.78</span></span>
          <span class="w-flags"><span class="w-flag on">SEL</span><span class="w-flag on">ARM</span></span>
        </div>
        <div class="w-track-row">
          <span><strong>1 · Bass</strong> <span class="w-muted">instrument · vol 0.70</span></span>
          <span class="w-flags"><span class="w-flag">M</span><span class="w-flag">S</span></span>
        </div>
      </div>
    `,
  },

  list_scenes: {
    summary:
      'Returns scenes in the current project/bank with index, name, color (if available), and whether clips are occupied.',
    inputs: [
      {
        name: 'no arguments',
        req: true,
        desc: 'Returns scenes in the current project/bank.',
      },
    ],
    output: `{
  "ok": true,
  "data": {
    "count": 3,
    "scenes": [
      { "index": 0, "name": "Intro", "color": "#4A90D9", "occupied": true },
      { "index": 1, "name": "Verse", "color": "#50B86C", "occupied": true },
      { "index": 2, "name": "Chorus", "color": "#E67E22", "occupied": false }
    ]
  }
}`,
    widget: `
      <div class="w-top"><span><span class="w-dot"></span>scene bank</span><span>3 scenes</span></div>
      <div class="w-scene-grid">
        <div class="w-grid-head">SCENE</div><div>TRK 0</div><div>TRK 1</div><div>TRK 2</div><div>TRK 3</div>
        <div>0 Intro</div><div class="w-slot-cell occupied">CLIP</div><div class="w-slot-cell occupied">CLIP</div><div class="w-slot-cell"></div><div class="w-slot-cell"></div>
        <div>1 Verse</div><div class="w-slot-cell occupied">CLIP</div><div class="w-slot-cell occupied">CLIP</div><div class="w-slot-cell occupied">CLIP</div><div class="w-slot-cell"></div>
        <div>2 Chorus</div><div class="w-slot-cell"></div><div class="w-slot-cell"></div><div class="w-slot-cell"></div><div class="w-slot-cell"></div>
      </div>
    `,
  },

  launch_clip: {
    summary:
      'Launch the clip in (track, slot). Resolves exactly one track and slot. Empty slot returns no_clip by default. focus_launcher=true (default in reference) shows Clip Launcher, selects track/slot, and opens the detail editor.',
    inputs: [
      {
        name: 'track selector',
        req: true,
        desc: 'track_id, track_index, or track_name resolving exactly one track.',
      },
      { name: 'slot', req: true, desc: 'Zero-based Clip Launcher slot index.' },
      {
        name: 'focus_launcher',
        req: false,
        desc: 'Boolean default true in reference; false leaves view/selection unchanged.',
      },
    ],
    output: `{
  "ok": true,
  "data": {
    "track": { "index": 2, "name": "Drums" },
    "slot": 0,
    "launched": true,
    "isPlaying": true,
    "playbackRoute": "clip_launcher",
    "clipLauncherVisible": true,
    "timelineVisible": false,
    "trackSelectedInEditor": true,
    "slotSelected": true,
    "slotShownInEditor": true,
    "detailEditorVisible": true,
    "focusLauncher": true,
    "focusWarnings": [],
    "transport": { "playing": true, "positionBeats": 0.0 }
  },
  "verification": "verified"
}`,
    widget: panelToggleWidget({
      layout: 'ARRANGE',
      header: 'clip launch · Clip Launcher aligned',
      status: 'slot 0 · playing · detail editor open',
      dot: 'blue',
      toggles: [
        { label: 'Clip Launcher', on: true },
        { label: 'Arranger timeline', on: false },
        { label: 'Track selected', on: true },
        { label: 'Slot in editor', on: true },
      ],
      footer: `
      <div class="w-kv-grid">
        <div class="w-kv"><div class="w-kv-label">Track / Slot</div><div class="w-kv-val">2 · Drums / 0</div></div>
        <div class="w-kv"><div class="w-kv-label">Playing</div><div class="w-kv-val" style="color:#1f7a54;">● TRUE</div></div>
        <div class="w-kv"><div class="w-kv-label">Route</div><div class="w-kv-val">clip_launcher</div></div>
        <div class="w-kv"><div class="w-kv-label">Detail editor</div><div class="w-kv-val">visible</div></div>
      </div>
      <div class="w-scene-grid">
        <div class="w-grid-head">SLOT</div><div>TRK 0</div><div>TRK 1</div><div>TRK 2</div><div>TRK 3</div>
        <div>0</div><div class="w-slot-cell occupied">CLIP</div><div class="w-slot-cell"></div><div class="w-slot-cell active">▶ PLAY</div><div class="w-slot-cell"></div>
      </div>`,
    }),
  },

  launch_scene: {
    summary:
      'Launch a scene by index or name. Affects every track in the scene; empty scenes are valid and must not fail. focus_launcher=true (default in reference) focuses a representative playing/populated slot in the scene.',
    inputs: [
      {
        name: 'scene_index / scene_name',
        req: true,
        desc: 'At least one selector is required; if both supplied must resolve to same scene.',
      },
      {
        name: 'focus_launcher',
        req: false,
        desc: 'Boolean default true in reference; false leaves view/selection unchanged.',
      },
    ],
    output: `{
  "ok": true,
  "data": {
    "scene": { "index": 4, "name": "Chorus" },
    "launched": true,
    "clipLauncherVisible": true,
    "timelineVisible": false,
    "focusedTrack": { "index": 2, "name": "Drums" },
    "focusedSlot": 4,
    "slotSelected": true,
    "slotShownInEditor": true,
    "transport": { "playing": true, "positionBeats": 16.0 }
  },
  "verification": "verified"
}`,
    widget: viewContextWidget({
      context: 'clip_launcher',
      clipLauncherVisible: true,
      timelineVisible: false,
      layout: 'ARRANGE',
      track: 'Drums',
      slot: 4,
      header: 'scene launch · #4 Chorus',
      status: 'focused track/slot in editor',
    }) + `
      <div class="w-scene-grid">
        <div class="w-grid-head">SCENE</div><div>TRK 0</div><div>TRK 1</div><div>TRK 2</div><div>TRK 3</div>
        <div>4 Chorus</div><div class="w-slot-cell active">▶ PLAY</div><div class="w-slot-cell active">▶ PLAY</div><div class="w-slot-cell active">▶ PLAY</div><div class="w-slot-cell active">▶ PLAY</div>
      </div>`,
  },

  read_clip: {
    summary:
      'Read a clip slot’s metadata and, for MIDI clips, its notes. Read-only; empty slot returns occupied: false, clip: null, notes: [].',
    inputs: [
      {
        name: 'track selector',
        req: true,
        desc: 'track_id, track_index, or track_name resolving exactly one track.',
      },
      {
        name: 'slot',
        req: true,
        desc: 'Zero-based slot index. Out-of-range → invalid_slot.',
      },
      {
        name: 'include_notes',
        req: false,
        desc: 'Boolean default true. When false, notes omitted or [].',
      },
      { name: 'key_min / key_max', req: false, desc: 'MIDI 0..127 pitch bounds.' },
      { name: 'step_size', req: false, desc: 'Positive beats for quantized step grids.' },
    ],
    output: `{
  "ok": true,
  "data": {
    "track": { "index": 0, "name": "Drums" },
    "slot": 0,
    "occupied": true,
    "contentType": "notes",
    "clip": { "name": "Kick Loop", "loopLengthBeats": 4.0, "loopStartBeats": 0.0 },
    "notes": [
      { "pitch": 36, "startBeats": 0.0, "durationBeats": 0.25, "velocity": 100, "channel": 0 }
    ]
  },
  "verification": "verified"
}`,
    widget: `
      <div class="w-top"><span><span class="w-dot"></span>MIDI clip inspector</span><span>Drums · slot 0 · 4/4</span></div>
      <div class="w-kv-grid">
        <div class="w-kv"><div class="w-kv-label">Clip</div><div class="w-kv-val">Kick Loop</div></div>
        <div class="w-kv"><div class="w-kv-label">Occupied</div><div class="w-kv-val">true (notes)</div></div>
        <div class="w-kv"><div class="w-kv-label">Loop</div><div class="w-kv-val">4.0 beats</div></div>
        <div class="w-kv"><div class="w-kv-label">Notes</div><div class="w-kv-val">4 shown</div></div>
      </div>
      <div class="piano-roll">
        <div class="midi-row"><span class="midi-pitch-label">C2 36</span><div class="midi-lane"><div class="midi-note" style="left:0%; width:6.25%;"></div><div class="midi-note" style="left:25%; width:6.25%;"></div><div class="midi-note" style="left:50%; width:6.25%;"></div><div class="midi-note" style="left:75%; width:6.25%;"></div></div></div>
        <div class="midi-row"><span class="midi-pitch-label">D2 38</span><div class="midi-lane"><div class="midi-note amber" style="left:12.5%; width:6.25%;"></div><div class="midi-note amber" style="left:37.5%; width:6.25%;"></div></div></div>
        <div class="midi-row"><span class="midi-pitch-label">F#2 42</span><div class="midi-lane"><div class="midi-note amber" style="left:25%; width:6.25%;"></div><div class="midi-note amber" style="left:75%; width:6.25%;"></div></div></div>
      </div>
    `,
  },

  write_clip: {
    summary:
      'Write MIDI notes into a clip slot, creating the clip if empty. Validates full batch before mutation. overwrite=false → slot_occupied on occupied slot. focus_launcher=true aligns Clip Launcher + detail editor.',
    inputs: [
      { name: 'track selector', req: true, desc: 'Resolves exactly one track.' },
      { name: 'slot', req: true, desc: 'Target clip slot index.' },
      {
        name: 'notes[]',
        req: true,
        desc: 'Non-empty array: pitch 0..127, startBeats >= 0, durationBeats > 0, velocity 1..127, channel 0..15.',
      },
      {
        name: 'overwrite / mode',
        req: false,
        desc: 'overwrite default false; mode replace (default) or merge.',
      },
      {
        name: 'focus_launcher',
        req: false,
        desc: 'Boolean default true in reference; false leaves view/selection unchanged.',
      },
    ],
    output: `{
  "ok": true,
  "data": {
    "track": { "index": 0, "name": "Drums" },
    "slot": 0,
    "mode": "replace",
    "noteCount": 14,
    "clip": { "name": "Kick Loop", "loopLengthBeats": 4.0, "loopStartBeats": 0.0 },
    "clipLauncherVisible": true,
    "timelineVisible": false,
    "slotSelected": true,
    "slotShownInEditor": true
  },
  "verification": "verified"
}`,
    widget: `
      <div class="w-top"><span><span class="w-dot blue"></span>clip write verified</span><span>14 notes · replace</span></div>
      <div class="w-kv-grid">
        <div class="w-kv"><div class="w-kv-label">Target</div><div class="w-kv-val">Drums · slot 0</div></div>
        <div class="w-kv"><div class="w-kv-label">Mode</div><div class="w-kv-val">replace</div></div>
        <div class="w-kv"><div class="w-kv-label">Note Count</div><div class="w-kv-val">14 written</div></div>
        <div class="w-kv"><div class="w-kv-label">Verification</div><div class="w-kv-val" style="color:#1f7a54;">verified</div></div>
      </div>
      <div class="piano-roll">
        <div class="midi-row"><span class="midi-pitch-label">36</span><div class="midi-lane"><div class="midi-note" style="left:0%; width:5%;"></div><div class="midi-note" style="left:25%; width:5%;"></div><div class="midi-note" style="left:50%; width:5%;"></div><div class="midi-note" style="left:75%; width:5%;"></div></div></div>
        <div class="midi-row"><span class="midi-pitch-label">38</span><div class="midi-lane"><div class="midi-note amber" style="left:12.5%; width:5%;"></div><div class="midi-note amber" style="left:37.5%; width:5%;"></div></div></div>
      </div>
    `,
  },

  list_devices: {
    summary:
      'List devices on a resolved track (or selected track). Optional include_parameters. Bounded view; documents chain limits.',
    inputs: [
      {
        name: 'track selector',
        req: false,
        desc: 'If omitted uses selected track; no selected track → precondition_failed.',
      },
      {
        name: 'include_parameters',
        req: false,
        desc: 'Boolean default false. When true returns active remote-control page params.',
      },
    ],
    output: `{
  "ok": true,
  "data": {
    "track": { "index": 0, "name": "Drums" },
    "count": 1,
    "devices": [
      {
        "index": 0, "name": "Drum Machine", "type": "instrument", "category": "drum",
        "enabled": true, "bypassed": false, "selected": true,
        "parameters": [{ "index": 0, "name": "Gain", "value": 0.7, "displayed": "-3.1 dB", "pageIndex": 0 }]
      }
    ]
  }
}`,
    widget: `
      <div class="w-top"><span><span class="w-dot"></span>device chain</span><span>1 device · page 0</span></div>
      <div class="device-chain">
        <div class="device-card selected">
          <div class="device-top"><span>0 · Drum Machine</span><span class="w-pill">selected</span></div>
          <div class="param-row"><span style="width:46px;">Gain</span><div class="param-bar"><div class="param-fill" style="width:70%;"></div></div><span>-3.1 dB</span></div>
        </div>
      </div>
    `,
  },

  set_device_param: {
    summary:
      'Set one parameter on a resolved device. Normalized value 0.0..1.0. Supports expected_current guard.',
    inputs: [
      {
        name: 'device selector',
        req: true,
        desc: 'device_index or device_name on resolved track.',
      },
      {
        name: 'param selector',
        req: true,
        desc: 'param_index or param_name; optional page_index.',
      },
      { name: 'value', req: true, desc: 'Finite normalized number 0.0..1.0.' },
      {
        name: 'expected_current',
        req: false,
        desc: 'Optional guard; mismatch → precondition_failed and no write.',
      },
    ],
    output: `{
  "ok": true,
  "data": {
    "track": { "index": 0, "name": "Drums" },
    "device": { "index": 0, "name": "Drum Machine" },
    "param": { "index": 0, "name": "Gain", "pageIndex": 0 },
    "value": 0.5,
    "displayed": "-6.0 dB"
  },
  "verification": "verified"
}`,
    widget: `
      <div class="w-top"><span><span class="w-dot blue"></span>parameter write</span><span>verified read-back</span></div>
      <div class="device-chain">
        <div class="device-card selected">
          <div class="device-top"><span>0 · Drum Machine</span><span class="w-pill">page 0</span></div>
          <div class="param-row"><span style="width:46px;">Gain</span><div class="param-bar"><div class="param-fill" style="width:50%;"></div></div><span>0.5 (-6.0 dB)</span></div>
        </div>
      </div>
      <div class="w-top"><span>expected_current guard: passed</span><span>value: 0.50</span></div>
    `,
  },

  create_track: {
    summary:
      'Create a new track. Optional track_type, position, name. Undo-able in Bitwig. Re-query list_tracks before chaining index-based edits.',
    inputs: [
      { name: 'track_type', req: false, desc: 'instrument (default), audio, or effect.' },
      { name: 'position', req: false, desc: 'Integer >= -1; -1 appends.' },
      { name: 'name', req: false, desc: 'Optional non-empty name.' },
    ],
    output: `{
  "ok": true,
  "data": {
    "track": { "index": 2, "name": "Lead Synth", "type": "instrument", "hasDrumPads": false },
    "trackCountBefore": 2,
    "trackCountAfter": 3,
    "nameApplied": true,
    "undoLabel": "Create Track"
  },
  "verification": "verified"
}`,
    widget: `
      <div class="w-top"><span><span class="w-dot blue"></span>track created</span><span>2 → 3 tracks</span></div>
      <div class="w-track-list">
        <div class="w-track-row"><span><strong>0 · Drums</strong> <span class="w-muted">instrument</span></span><span class="w-flag">index stable</span></div>
        <div class="w-track-row"><span><strong>1 · Bass</strong> <span class="w-muted">instrument</span></span><span class="w-flag">index stable</span></div>
        <div class="w-track-row selected"><span><strong>2 · Lead Synth</strong> <span class="w-muted">instrument (new)</span></span><span class="w-flag on">CREATED</span></div>
      </div>
    `,
  },

  duplicate_track: {
    summary:
      'Duplicate a resolved track with devices, clip slots, and arrangement clips. Optional expected_name guard.',
    inputs: [
      { name: 'track selector', req: true, desc: 'Resolves exactly one source track.' },
      {
        name: 'expected_name',
        req: false,
        desc: 'Guard; mismatch → precondition_failed with no mutation.',
      },
      { name: 'name', req: false, desc: 'Optional name for duplicate.' },
    ],
    output: `{
  "ok": true,
  "data": {
    "source": { "index": 0, "name": "Drums" },
    "track": { "index": 1, "name": "Drums Copy", "type": "instrument" },
    "trackCountBefore": 2,
    "trackCountAfter": 3,
    "nameApplied": true,
    "undoLabel": "Duplicate Track"
  },
  "verification": "verified"
}`,
    widget: `
      <div class="w-top"><span><span class="w-dot blue"></span>track duplicated</span><span>source: 0 · Drums</span></div>
      <div class="w-track-list">
        <div class="w-track-row"><span><strong>0 · Drums</strong> <span class="w-muted">source</span></span><span class="w-flag on">SOURCE</span></div>
        <div class="w-track-row selected"><span><strong>1 · Drums Copy</strong> <span class="w-muted">duplicate</span></span><span class="w-flag on">NEW</span></div>
        <div class="w-track-row"><span><strong>2 · Bass</strong> <span class="w-muted">shifted +1</span></span><span class="w-flag">re-query</span></div>
      </div>
    `,
  },

  remove_track: {
    summary:
      'Remove a resolved track. Master protected (precondition_failed). Group tracks require allow_group=true.',
    inputs: [
      { name: 'track selector', req: true, desc: 'Resolves exactly one track to remove.' },
      {
        name: 'expected_name',
        req: false,
        desc: 'Guard; mismatch → precondition_failed.',
      },
      {
        name: 'allow_group',
        req: false,
        desc: 'Boolean default false; must be true for group tracks.',
      },
    ],
    output: `{
  "ok": true,
  "data": {
    "deleted": { "index": 1, "name": "Drums Copy", "type": "instrument" },
    "trackCountBefore": 3,
    "trackCountAfter": 2,
    "undoLabel": "Remove Track"
  },
  "verification": "verified"
}`,
    widget: `
      <div class="w-top"><span><span class="w-dot dark"></span>track removed</span><span>3 → 2 tracks</span></div>
      <div class="w-kv-grid">
        <div class="w-kv"><div class="w-kv-label">Deleted</div><div class="w-kv-val">1 · Drums Copy</div></div>
        <div class="w-kv"><div class="w-kv-label">Master Guard</div><div class="w-kv-val">protected</div></div>
        <div class="w-kv"><div class="w-kv-label">Undo Label</div><div class="w-kv-val">Remove Track</div></div>
      </div>
    `,
  },

  set_track_state: {
    summary:
      'Set track-level mixer state: mute/solo/armed flags, normalized volume (0..1), and pan (-1..1, 0 = center). Validates all values before write and verifies readback.',
    inputs: [
      { name: 'track selector', req: true, desc: 'Resolves exactly one track.' },
      { name: 'mute / solo / armed', req: false, desc: 'Boolean flags.' },
      { name: 'volume', req: false, desc: 'Normalized 0.0..1.0; readback includes volumeDisplayed (dB).' },
      { name: 'pan', req: false, desc: '-1.0 left .. 0.0 center .. +1.0 right; readback includes panDisplayed.' },
    ],
    output: `{
  "ok": true,
  "data": {
    "track": { "index": 0, "name": "Drums", "mute": false, "solo": true, "armed": true, "volume": 0.85, "volumeDisplayed": "+0.0 dB", "pan": -0.25, "panDisplayed": "-25.0 %" },
    "requested": { "solo": true, "armed": true, "volume": 0.85, "pan": -0.25 },
    "warnings": [],
    "undoLabel": "Set Track State"
  },
  "verification": "verified"
}`,
    widget: mixerStripWidget({
      index: 0,
      name: 'Drums',
      type: 'Instrument',
      volume: 0.85,
      volumeDisplayed: '+0.0 dB',
      pan: -0.25,
      panDisplayed: '-25.0 %',
      solo: true,
      armed: true,
      header: 'mixer state updated',
      status: 'verified read-back',
      dot: 'blue',
    }),
  },

  mixer_get_track: {
    summary:
      'Read one track\u2019s mixer state: mute/solo/armed, normalized volume with dB display, pan (-1..1) with percent display, and group membership. Canonical mixing read.',
    inputs: [
      {
        name: 'track selector',
        req: true,
        desc: 'track_name or track_index resolving exactly one track.',
      },
    ],
    output: `{
  "ok": true,
  "data": {
    "trackIndex": 6,
    "trackName": "3 Bass",
    "track": {
      "index": 6,
      "name": "3 Bass",
      "type": "Audio",
      "mute": false,
      "solo": false,
      "armed": false,
      "volume": 0.5719918735600994,
      "volumeDisplayed": "-8.5 dB",
      "pan": -0.25,
      "panDisplayed": "-25.0 %",
      "parentGroupIndex": null,
      "parentGroupName": null
    }
  },
  "verification": "verified"
}`,
    widget: mixerStripWidget({
      index: 6,
      name: '3 Bass',
      type: 'Audio',
      volume: 0.5719918735600994,
      volumeDisplayed: '-8.5 dB',
      pan: -0.25,
      panDisplayed: '-25.0 %',
      header: 'track mixer read',
      status: 'read-only · single track',
      dot: 'blue',
    }),
  },

  mixer_set_track: {
    summary:
      'Set track mixer state: mute/solo/armed, normalized volume (0..1), and pan (-1..1, 0 = center). Validate all values before write and verify readback.',
    inputs: [
      { name: 'track selector', req: true, desc: 'track_name or track_index resolving exactly one track.' },
      { name: 'mute / solo / armed', req: false, desc: 'Boolean flags.' },
      { name: 'volume', req: false, desc: 'Normalized 0.0..1.0.' },
      { name: 'pan', req: false, desc: '-1.0 left .. 0.0 center .. +1.0 right.' },
    ],
    output: `{
  "ok": true,
  "data": {
    "track": { "index": 6, "name": "3 Bass", "mute": false, "solo": false, "armed": false, "volume": 0.65, "volumeDisplayed": "-4.2 dB", "pan": -0.25, "panDisplayed": "-25.0 %" },
    "requested": { "volume": 0.65, "pan": -0.25 },
    "warnings": [],
    "undoLabel": "Set Track State"
  },
  "verification": "verified"
}`,
    widget: mixerStripWidget({
      index: 6,
      name: '3 Bass',
      type: 'Audio',
      volume: 0.65,
      volumeDisplayed: '-4.2 dB',
      pan: -0.25,
      panDisplayed: '-25.0 %',
      header: 'track mixer updated',
      status: 'verified read-back',
      dot: 'blue',
    }),
  },

  mixer_group_tracks: {
    summary:
      'Group one or more tracks sharing the same parent into a new Group track. Optional name renames the new group. Grouping inserts a group track and shifts subsequent indices.',
    inputs: [
      { name: 'track selector(s)', req: true, desc: 'track_name/track_index or track_names/track_indexes list.' },
      { name: 'name', req: false, desc: 'Optional name for the new Group track.' },
    ],
    output: `{
  "ok": true,
  "data": {
    "group": { "index": 20, "name": "Bass Group", "type": "Group" },
    "grouped": [
      { "index": 21, "name": "Bass A" },
      { "index": 22, "name": "Bass B" }
    ],
    "nameApplied": true,
    "trackCountBefore": 23,
    "trackCountAfter": 24,
    "warnings": []
  },
  "verification": "verified"
}`,
    widget: groupTreeWidget(
      [
        { index: 20, name: 'Bass Group', type: 'Group', groupHead: true, badge: 'GROUP' },
        { index: 21, name: 'Bass A', type: 'Instrument', child: true },
        { index: 22, name: 'Bass B', type: 'Instrument', child: true },
        { index: 23, name: 'Drums', type: 'Instrument' },
      ],
      'tracks grouped',
      '23 → 24 tracks · verified',
    ),
  },

  mixer_ungroup_tracks: {
    summary:
      'Ungroup one Group track, moving its children to the parent group and removing the group track. Indices shift after removal.',
    inputs: [
      { name: 'track selector', req: true, desc: 'Group track_name or track_index.' },
    ],
    output: `{
  "ok": true,
  "data": {
    "ungrouped": { "index": 20, "name": "Bass Group", "type": "Group" },
    "children": [
      { "index": 20, "name": "Bass A" },
      { "index": 21, "name": "Bass B" }
    ],
    "trackCountBefore": 24,
    "trackCountAfter": 23,
    "warnings": []
  },
  "verification": "verified"
}`,
    widget: groupTreeWidget(
      [
        { index: 20, name: 'Bass A', type: 'Instrument', badge: 'MOVED' },
        { index: 21, name: 'Bass B', type: 'Instrument', badge: 'MOVED' },
        { index: 22, name: 'Bass Group', type: 'Group', muted: true },
        { index: 23, name: 'Drums', type: 'Instrument' },
      ],
      'group ungrouped',
      '24 → 23 tracks · verified',
    ),
  },

  mixer_move_track: {
    summary:
      'Move one track into an existing Group track. Rejects Master, non-group targets, cycles, and tracks already in the target group.',
    inputs: [
      { name: 'track selector', req: true, desc: 'Source track_name or track_index.' },
      { name: 'target group', req: true, desc: 'target_group_name or target_group_index; must resolve to a Group track.' },
    ],
    output: `{
  "ok": true,
  "data": {
    "moved": { "fromIndex": 23, "name": "Bass C", "index": 22 },
    "group": { "index": 20, "name": "Bass Group", "type": "Group" },
    "trackCount": 24,
    "warnings": []
  },
  "verification": "verified"
}`,
    widget: groupTreeWidget(
      [
        { index: 20, name: 'Bass Group', type: 'Group', groupHead: true, badge: 'TARGET' },
        { index: 21, name: 'Bass A', type: 'Instrument', child: true },
        { index: 22, name: 'Bass C', type: 'Instrument', child: true, badge: 'MOVED' },
        { index: 23, name: 'Drums', type: 'Instrument' },
      ],
      'track moved into group',
      'verified read-back',
    ),
  },

  inspect_drum_kit: {
    summary:
      'Read the Drum Machine kit: populated pads with true absolute MIDI keys 0..127 independent of pad-bank scroll, visible 16-pad bank, live UI pad-grid focus, and remote-control page.',
    inputs: [
      { name: 'track_name / track_index', req: false, desc: 'Resolve the Drum Machine track; omit to use the default drum track.' },
    ],
    output: `{
  "ok": true,
  "data": {
    "track": { "index": 2, "name": "Drums" },
    "presetName": "Legend 606 Multi Kit",
    "pads": [
      { "key": 36, "name": "606 Kick", "mute": false, "solo": false },
      { "key": 37, "name": "606 Snare", "mute": false, "solo": false },
      { "key": 38, "name": "606 HH Closed", "mute": false, "solo": false }
    ],
    "padBankStart": 36,
    "padBankEnd": 51,
    "padScrollPosition": 36,
    "uiPadWidgetFound": true,
    "uiPadBankFocused": true
  },
  "verification": "verified"
}`,
    widget: padBankWidget({
      bankStart: 36,
      header: 'Drum Machine · Legend 606 Multi Kit',
      status: 'C1 bank 36..51 · absolute MIDI keys',
      dot: 'blue',
      pads: [
        { key: 36, name: '606 Kick', state: 'selected' },
        { key: 37, name: '606 Snare' },
        { key: 38, name: '606 HH Closed' },
        { key: 39, name: '606 HH Open' },
        { key: 43, name: '606 Ride' },
        { key: 44, name: '606 Tom1' },
        { key: 45, name: '606 Tom2' },
      ],
    }),
  },

  focus_drum_kit: {
    summary:
      'Bring the played/selected Drum Machine pad bank into the Bitwig window: select track/device, ensure Device panel is visible, scroll both DrumPadBank and the UI pad-grid widget, and select the pad in the editor.',
    inputs: [
      { name: 'track_name / track_index', req: false, desc: 'Resolve the Drum Machine track.' },
      {
        name: 'pad_key',
        req: false,
        desc: 'Absolute MIDI note 0..127. Omitted: first populated pad, else C1 (36).',
      },
    ],
    output: `{
  "ok": true,
  "data": {
    "track": { "index": 2, "name": "Drums" },
    "padKey": 36,
    "bankStart": 36,
    "bankEnd": 51,
    "padScrollPosition": 36,
    "trackSelectedInEditor": true,
    "deviceSelectedInEditor": true,
    "padSelectedInEditor": true,
    "uiPadWidgetFound": true,
    "uiPadBankFocused": true,
    "uiPadScrollBefore": 68,
    "uiPadScrollAfter": 36,
    "devicePanelVisible": true
  },
  "verification": "verified"
}`,
    widget: padBankWidget({
      bankStart: 36,
      header: 'Drum Machine pad bank focused',
      status: 'scrolled 68 → 36 · verified',
      dot: 'blue',
      pads: [
        { key: 36, name: '606 Kick', state: 'selected' },
        { key: 37, name: '606 Snare' },
        { key: 38, name: '606 HH Closed' },
        { key: 39, name: '606 HH Open' },
      ],
      footer: `
      <div class="w-pill-row">
        <span class="w-pill">track selected</span>
        <span class="w-pill">device selected</span>
        <span class="w-pill">pad selected</span>
        <span class="w-pill">device panel visible</span>
      </div>`,
    }),
  },

  load_sample_to_pad: {
    summary:
      'Load an audio file onto an absolute Drum Machine pad. Defaults to the C1 bank (36..51), scrolls and focuses the containing bank + UI pad grid, creates pad+Sampler, and polls until the sample name settles.',
    inputs: [
      { name: 'sample_path', req: true, desc: 'Audio file inside configured read roots or a rec:/smp:/proj:/asset: handle.' },
      { name: 'pad_key / pad_name', req: false, desc: 'Absolute MIDI note 0..127 or kit pad name; omitted picks first free key in C1 and above.' },
      { name: 'overwrite', req: false, desc: 'Boolean default false; occupied pad without overwrite → pad_occupied.' },
    ],
    output: `{
  "ok": true,
  "data": {
    "track": { "index": 2, "name": "Drums" },
    "padKey": 36,
    "bankStart": 36,
    "bankEnd": 51,
    "padScrollPosition": 36,
    "padCreated": true,
    "newPadName": "Kick",
    "sampleNameAfter": "Kick.wav",
    "uiPadBankFocused": true,
    "devicePanelVisible": true,
    "warnings": []
  },
  "verification": "verified"
}`,
    widget: padBankWidget({
      bankStart: 36,
      header: 'sample loaded · C1 bank focused',
      status: 'pad 36 · verified · no warnings',
      dot: 'blue',
      pads: [{ key: 36, name: 'Kick.wav', state: 'selected' }],
      footer: `
      <div class="w-pill-row">
        <span class="w-pill">padCreated: true</span>
        <span class="w-pill">sampleName settled</span>
        <span class="w-pill">bank 36..51</span>
        <span class="w-pill">device panel visible</span>
      </div>`,
    }),
  },

  write_drum_pattern: {
    summary:
      'Write a grid or hits pattern into a Clip Launcher slot. Musical swing_percent 50..75 plus swing_grid_beats, per-pad ms timing offsets, and focus_launcher are supported; micro-timing writes via .bwmcp import.',
    inputs: [
      { name: 'slot', req: true, desc: 'Clip Launcher slot index.' },
      { name: 'grid / hits', req: true, desc: 'Pad-name step grid or explicit hit objects (key/pad, step/startBeats, velocity 0..1, durationBeats).' },
      { name: 'step_beats', req: false, desc: 'Grid step in beats; default 0.25 (16ths), 0.5 for 8ths.' },
      { name: 'swing_percent / swing_grid_beats', req: false, desc: '50..75; 56 = offbeat at 56% of the pair. 0.5 for 8th pairs, 0.25 for 16th pairs.' },
      { name: 'per_pad', req: false, desc: 'Per-pad timing offsets in ms, e.g. {"606 Snare": 14}.' },
      { name: 'focus_launcher', req: false, desc: 'Boolean default true in reference; aligns Clip Launcher and detail editor.' },
    ],
    output: `{
  "ok": true,
  "data": {
    "sync": "import",
    "track": { "index": 2, "name": "Drums" },
    "slot": 0,
    "clipName": "94 BPM Swing Loop",
    "loopBeats": 4.0,
    "notesWritten": 24,
    "microTiming": [
      "swing 56.0% of 1-beat pair (grid 0.5 beats)",
      "per-pad timing: 606 Snare +14.0 ms"
    ],
    "clipLauncherVisible": true,
    "timelineVisible": false,
    "slotShownInEditor": true,
    "snapshotId": "snap-20261227-001"
  },
  "verification": "verified"
}`,
    widget: drumPatternWidget(
      [
        { label: '606 HH Closed', steps: 'x.x.x.x.x.x.x.x.' },
        { label: '606 Snare', steps: '....x.......x...' },
        { label: '606 Kick', steps: 'x.........x.....' },
      ],
      {
        header: 'swing 56% · 8th hats · snare +14 ms',
        status: '0.0, 0.56, 1.0, 1.56 · import',
        dot: 'blue',
        footer: `
      <div class="w-pill-row">
        <span class="w-pill">swing_percent 56</span>
        <span class="w-pill">swing_grid_beats 0.5</span>
        <span class="w-pill">per_pad: 606 Snare +14 ms</span>
        <span class="w-pill">focus_launcher true</span>
      </div>`,
      },
    ),
  },

  list_drum_kits: {
    summary:
      'List installed factory Drum Machine kit presets (.bwpreset) discovered from Bitwig installed-package roots. Optional query filters by name/path. Returns name, path, pack, and header validation.',
    inputs: [
      { name: 'query', req: false, desc: 'Case-insensitive substring filter over kit name and path.' },
    ],
    output: `{
  "ok": true,
  "data": {
    "query": null,
    "count": 3,
    "kits": [
      { "name": "Legend 606 Multi Kit", "pack": "Classic Drum Machines", "validated": true },
      { "name": "Legend 808 Normal Kit", "pack": "Classic Drum Machines", "validated": true },
      { "name": "Legend 909 Normal Kit", "pack": "Classic Drum Machines", "validated": true }
    ]
  },
  "verification": "verified"
}`,
    widget: kitListWidget(
      [
        { name: 'Legend 606 Multi Kit', pack: 'Classic Drum Machines', validated: true, selected: true },
        { name: 'Legend 808 Normal Kit', pack: 'Classic Drum Machines', validated: true },
        { name: 'Legend 909 Normal Kit', pack: 'Classic Drum Machines', validated: true },
        { name: 'Berlin 512 Kit', pack: 'Classic Drum Machines', validated: false },
      ],
      'factory Drum Machine kit presets',
      '4 kits · read-only',
      'blue',
    ),
  },

  load_drum_kit_preset: {
    summary:
      'Load a complete factory Drum Machine kit preset, replacing an existing Drum Machine in place by default. Waits for pads, scrolls/focuses the populated bank, and returns pads + padMap directly.',
    inputs: [
      { name: 'preset_name / kit_name', req: true, desc: 'Kit name from list_drum_kits or a .bwpreset path.' },
      { name: 'track_name / track_index', req: false, desc: 'Target Drum Machine track.' },
      { name: 'position', req: false, desc: 'Optional start/end/before/after/replace; default replaces existing Drum Machine or appends.' },
    ],
    output: `{
  "ok": true,
  "data": {
    "track": { "index": 2, "name": "Drums" },
    "preset": { "name": "Legend 808 Normal Kit", "pack": "Classic Drum Machines" },
    "pads": [
      { "key": 36, "name": "808 Kick" },
      { "key": 37, "name": "808 Snare" },
      { "key": 38, "name": "808 HH Closed" }
    ],
    "padMap": { "36": "808 Kick", "37": "808 Snare", "38": "808 HH Closed" },
    "padCount": 3,
    "bankStart": 36,
    "bankEnd": 51,
    "padScrollPosition": 36,
    "settled": true,
    "uiPadBankFocused": true,
    "devicePanelVisible": true
  },
  "verification": "verified"
}`,
    widget: padBankWidget({
      bankStart: 36,
      header: 'Legend 808 Normal Kit loaded',
      status: 'pads settled · bank 36..51 · focused',
      dot: 'blue',
      pads: [
        { key: 36, name: '808 Kick', state: 'selected' },
        { key: 37, name: '808 Snare' },
        { key: 38, name: '808 HH Closed' },
        { key: 39, name: '808 HH Open' },
      ],
      footer: `
      <div class="w-pill-row">
        <span class="w-pill">preset settled</span>
        <span class="w-pill">padCount 3</span>
        <span class="w-pill">uiPadBankFocused</span>
        <span class="w-pill">No extra inspect needed</span>
      </div>`,
    }),
  },

  assign_drum_machine: {
    summary:
      'Insert a Drum Machine on an Instrument track at start/end/before/after/replace. Passing preset or kit_name loads a factory .bwpreset with populated pads and focused bank instead of an empty init rack.',
    inputs: [
      { name: 'track_name / track_index', req: false, desc: 'Target Instrument track.' },
      { name: 'position', req: false, desc: 'end (default), start, before, after, or replace.' },
      { name: 'preset / kit_name', req: false, desc: 'Optional factory kit name; prefer over empty init rack.' },
    ],
    output: `{
  "ok": true,
  "data": {
    "track": { "index": 2, "name": "Drums" },
    "device": { "index": 0, "name": "Drum Machine", "preset": "Legend 606 Multi Kit", "hasDrumPads": true },
    "preset": { "name": "Legend 606 Multi Kit", "pack": "Classic Drum Machines" },
    "pads": [{ "key": 36, "name": "606 Kick" }, { "key": 37, "name": "606 Snare" }],
    "padMap": { "36": "606 Kick", "37": "606 Snare" },
    "padCount": 2,
    "bankStart": 36,
    "bankEnd": 51,
    "padScrollPosition": 36,
    "settled": true
  },
  "verification": "verified"
}`,
    widget: padBankWidget({
      bankStart: 36,
      header: 'Drum Machine inserted · Legend 606 Multi Kit',
      status: 'preset loaded · C1 bank focused',
      dot: 'blue',
      pads: [
        { key: 36, name: '606 Kick', state: 'selected' },
        { key: 37, name: '606 Snare' },
        { key: 38, name: '606 HH Closed' },
        { key: 39, name: '606 HH Open' },
      ],
      footer: `
      <div class="w-pill-row">
        <span class="w-pill">position: replace</span>
        <span class="w-pill">kit preset preferred</span>
        <span class="w-pill">pads returned inline</span>
      </div>`,
    }),
  },

  get_pad_triggers: {
    summary:
      'Read the Drum Machine note-on trigger latch fed by pad note observers. Optional pad_key filters one absolute note; clear=true resets the latch after reading.',
    inputs: [
      { name: 'pad_key', req: false, desc: 'Absolute MIDI note 0..127 filter.' },
      { name: 'clear', req: false, desc: 'Boolean default false; true resets the latch after read.' },
    ],
    output: `{
  "ok": true,
  "data": {
    "triggered": true,
    "padKey": 36,
    "count": 4,
    "lastVelocity": 102,
    "lastAgeMs": 120,
    "clear": false,
    "triggers": [
      { "padKey": 36, "count": 4, "velocity": 102, "ageMs": 120 },
      { "padKey": 38, "count": 3, "velocity": 96, "ageMs": 145 }
    ]
  },
  "verification": "verified"
}`,
    widget: padBankWidget({
      bankStart: 36,
      header: 'pad note-on trigger latch',
      status: '2 pads fired · triggering verified',
      dot: 'amber',
      pads: [
        { key: 36, name: '606 Kick', state: 'triggered', count: 4 },
        { key: 37, name: '606 Snare' },
        { key: 38, name: '606 HH Closed', state: 'triggered', count: 3 },
      ],
      footer: `
      <div class="w-pill-row">
        <span class="w-pill">triggered: true</span>
        <span class="w-pill">padKey 36 ×4</span>
        <span class="w-pill">lastVelocity 102</span>
        <span class="w-pill">clear: false</span>
      </div>`,
    }),
  },

  get_view_context: {
    summary:
      'Read current Bitwig view context: Clip Launcher visibility, Arranger timeline visibility, derived context, panel layout preset, and display profile.',
    inputs: [{ name: 'no arguments', req: true, desc: 'Read-only view context snapshot.' }],
    output: `{
  "ok": true,
  "data": {
    "context": "clip_launcher",
    "clipLauncherVisible": true,
    "timelineVisible": false,
    "panelLayout": "ARRANGE",
    "displayProfile": "Single Display (Large)"
  },
  "verification": "verified"
}`,
    widget: viewContextWidget({
      context: 'clip_launcher',
      clipLauncherVisible: true,
      timelineVisible: false,
      layout: 'ARRANGE',
      displayProfile: 'Single Display (Large)',
      header: 'view context read',
      status: 'Clip Launcher visible · timeline hidden',
    }),
  },

  set_view_context: {
    summary:
      'Switch cleanly between Clip Launcher and Arranger views. Optional clip_launcher/timeline overrides, panel layout, and track/slot focus in the detail editor. Returns verified before/after state.',
    inputs: [
      { name: 'context', req: false, desc: 'clip_launcher, arranger, or both.' },
      { name: 'clip_launcher / timeline', req: false, desc: 'Optional individual boolean overrides.' },
      { name: 'layout', req: false, desc: 'arrange, mix, or edit.' },
      { name: 'track + slot', req: false, desc: 'Optional track selector and Clip Launcher slot to show in the detail editor.' },
    ],
    output: `{
  "ok": true,
  "data": {
    "context": "clip_launcher",
    "requestedContext": "clip_launcher",
    "clipLauncherVisibleBefore": false,
    "timelineVisibleBefore": true,
    "clipLauncherVisible": true,
    "timelineVisible": false,
    "panelLayoutAfter": "ARRANGE",
    "trackSelectedInEditor": true,
    "trackSelectedInMixer": true,
    "slotSelected": true,
    "slotShownInEditor": true,
    "track": { "index": 2, "name": "Drums" },
    "slot": 0
  },
  "verification": "verified"
}`,
    widget: viewContextWidget({
      context: 'clip_launcher',
      clipLauncherVisible: true,
      timelineVisible: false,
      layout: 'ARRANGE',
      displayProfile: 'Single Display (Large)',
      track: 'Drums',
      slot: 0,
      header: 'view context switched',
      status: 'visible: true · track + slot focused',
    }),
  },

  get_panels: {
    summary:
      'Read the panel layout preset (ARRANGE / MIX / EDIT) and every document-panel toggle: devices, detail/mixer/automation editor, inspector, browser, mappings, keyboard, project, output monitoring, Clip Launcher, and Arranger.',
    inputs: [{ name: 'no arguments', req: true, desc: 'Read-only panel visibility and layout readback.' }],
    output: `{
  "ok": true,
  "data": {
    "panelLayout": "ARRANGE",
    "displayProfile": "Single Display (Large)",
    "panels": {
      "devices": false,
      "inspector": true,
      "mixer": false,
      "detailEditor": true,
      "automationEditor": false,
      "browser": false,
      "mappings": false,
      "onscreenKeyboard": false,
      "project": false,
      "outputMonitoring": false,
      "clipLauncher": true,
      "arranger": false
    }
  },
  "verification": "verified"
}`,
    widget: panelToggleWidget({
      layout: 'ARRANGE',
      displayProfile: 'Single Display (Large)',
      header: 'Bitwig panel layout and toggles',
      status: '12 panels read back',
      toggles: [
        { label: 'Device panel', on: false },
        { label: 'Detail editor', on: true },
        { label: 'Mixer', on: false },
        { label: 'Automation', on: false },
        { label: 'Inspector', on: true },
        { label: 'Browser', on: false },
        { label: 'Mappings', on: false },
        { label: 'Clip Launcher', on: true },
        { label: 'Arranger', on: false },
        { label: 'On-screen keys', on: false },
        { label: 'Project', on: false },
        { label: 'Output monitoring', on: false },
      ],
    }),
  },

  set_panels: {
    summary:
      'Set the panel layout preset and/or explicit panel boolean toggles. Only supplied fields change; the active editor type is mutually exclusive and each change is verified by document-widget readback.',
    inputs: [
      { name: 'layout', req: false, desc: 'arrange, mix, or edit panel preset.' },
      { name: 'panel booleans', req: false, desc: 'devices, inspector, mixer, detail_editor, automation_editor, browser, mappings, onscreen_keyboard, project, output_monitoring, clip_launcher, arranger.' },
    ],
    output: `{
  "ok": true,
  "data": {
    "requestedLayout": null,
    "panelLayoutBefore": "ARRANGE",
    "panelLayoutAfter": "ARRANGE",
    "requestedPanels": { "devices": true },
    "panelsBefore": { "devices": false, "detailEditor": true, "clipLauncher": true },
    "panels": { "devices": true, "detailEditor": false, "clipLauncher": true },
    "warnings": []
  },
  "verification": "verified"
}`,
    widget: panelToggleWidget({
      layout: 'ARRANGE',
      displayProfile: 'Single Display (Large)',
      header: 'panel toggle applied · verified',
      status: 'devices ON · detail editor OFF',
      dot: 'blue',
      toggles: [
        { label: 'Device panel', on: true },
        { label: 'Detail editor', on: false },
        { label: 'Mixer', on: false },
        { label: 'Automation', on: false },
        { label: 'Inspector', on: true },
        { label: 'Clip Launcher', on: true },
        { label: 'Arranger', on: false },
      ],
      footer: '<div class="w-pill-row"><span class="w-pill">requested devices: true</span><span class="w-pill">warnings: []</span></div>',
    }),
  },

  list_audio_files: {
    summary:
      'Enumerate audio assets under project/recordings/samples/assets roots. subdir resolves across every configured root; duplicates across installed-package versions are deduplicated preferring the newest package. Returns fileId handles and header-only metadata.',
    inputs: [
      { name: 'scope', req: false, desc: 'project, recordings, samples, or assets.' },
      { name: 'subdir', req: false, desc: 'Relative directory; resolved across all roots, not_found only when absent from every root.' },
      { name: 'pattern / recursive / limit', req: false, desc: 'Glob filter, recursion, page limit.' },
    ],
    output: `{
  "ok": true,
  "data": {
    "scope": "assets",
    "subdir": "Bitwig/Drums",
    "count": 3,
    "truncated": false,
    "files": [
      { "fileId": "asset:Bitwig/Drums/Kick.wav", "name": "Kick.wav", "root": "installed-packages/5.0" },
      { "fileId": "asset:Bitwig/Drums/Snare.wav", "name": "Snare.wav", "root": "installed-packages/5.0" },
      { "fileId": "asset:samples/Bitwig/Drums/Legacy.wav", "name": "Legacy.wav", "root": "installed-packages/1.0" }
    ]
  },
  "verification": "verified"
}`,
    widget: `
      <div class="w-top"><span><span class="w-dot blue"></span>audio asset listing</span><span>3 files · multi-root + dedupe</span></div>
      <div class="w-pill-row">
        <span class="w-pill">scope: assets</span>
        <span class="w-pill">subdir: Bitwig/Drums</span>
        <span class="w-pill">newest package wins</span>
      </div>
      <div class="w-track-list">
        <div class="w-track-row"><span><strong>Kick.wav</strong> <span class="w-muted">installed-packages/5.0</span></span><span class="w-flag on">ASSET</span></div>
        <div class="w-track-row"><span><strong>Snare.wav</strong> <span class="w-muted">installed-packages/5.0</span></span><span class="w-flag on">ASSET</span></div>
        <div class="w-track-row"><span><strong>Legacy.wav</strong> <span class="w-muted">installed-packages/1.0</span></span><span class="w-flag">UNIQUE</span></div>
      </div>`,
  },
};
