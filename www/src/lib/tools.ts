import { href } from './site';

export interface ToolEntry {
  tool: string;
  capability?: string | null;
  tier: string;
  kind: string;
  sharedWith?: string[];
}

export interface ToolProfile {
  id: string;
  type: 'core' | 'profile' | 'extension' | string;
  capabilities?: string[];
  tools: ToolEntry[];
}

export interface ToolAlias {
  alias: string;
  canonical: string;
  viaAdditional?: boolean;
  match: string;
  profile: string;
  note: string;
}

export interface ToolBridgeEndpoint {
  endpoint: string;
  canonical: string;
  match: string;
  note: string;
}

export interface ToolsData {
  generatedAt: string;
  registry: string;
  tierSemantics: Record<string, string>;
  profiles: ToolProfile[];
  aliasesByCanonical: Record<string, ToolAlias[]>;
  bridgeEndpointsByCanonical: Record<string, ToolBridgeEndpoint[]>;
}

const PROFILE_SLUGS: Record<string, string> = {
  'bitwig-mcp-core/v0': 'core',
  'bitwig-drum-mcp-profile/v0': 'drum-machine',
};

const EXTENSION_NAMES: Record<string, string> = {
  dsp: 'DSP',
  midi: 'MIDI',
  ui: 'UI',
};

export function profileSlug(id: string): string {
  if (PROFILE_SLUGS[id]) return PROFILE_SLUGS[id];
  return id.replace(/^bitwig-mcp-ext-/, 'ext-').replace(/\/v0$/, '');
}

export function profileLabel(id: string): string {
  if (id === 'bitwig-mcp-core/v0') return 'Core';
  if (id === 'bitwig-drum-mcp-profile/v0') return 'Drum Machine';
  const raw = id.replace(/^bitwig-mcp-ext-/, '').replace(/\/v0$/, '');
  if (EXTENSION_NAMES[raw]) return EXTENSION_NAMES[raw];
  return raw
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function profileTypeLabel(type: string): string {
  if (type === 'core') return 'Core';
  if (type === 'profile') return 'Profile';
  if (type === 'extension') return 'Extension';
  return type;
}

export function profilePageTitle(profile: Pick<ToolProfile, 'id' | 'type'>): string {
  const label = profileLabel(profile.id);
  if (profile.type === 'profile') return `${label} profile`;
  if (profile.type === 'extension') return `${label} extension`;
  return label;
}

export function profileAccent(type: string): string {
  if (type === 'core') return 'cyan';
  if (type === 'profile') return 'violet';
  return 'green';
}

export function profileDocHref(id: string): string {
  if (id === 'bitwig-mcp-core/v0') return href('/docs/bitwig-mcp-core/v0/');
  if (id === 'bitwig-drum-mcp-profile/v0') return href('/docs/profiles/drum-machine/');
  return href('/docs/extensions/');
}

export function matrixHubHref(): string {
  return href('/docs/conformance/tool-matrix/');
}

export function profileHref(id: string): string {
  return href(`/docs/conformance/tool-matrix/${profileSlug(id)}/`);
}

export function toolHref(profileId: string, toolName: string): string {
  return href(`/docs/conformance/tool-matrix/${profileSlug(profileId)}/${toolName}/`);
}

export function kindClass(kind: string): string {
  switch (kind) {
    case 'read':
      return 'is-read';
    case 'write':
      return 'is-write';
    case 'read-write':
      return 'is-rw';
    case 'write-async':
      return 'is-async';
    default:
      return '';
  }
}

export function tierClass(tier: string): string {
  if (tier === 'required') return 'is-required';
  if (tier === 'baseline') return 'is-baseline';
  return '';
}
