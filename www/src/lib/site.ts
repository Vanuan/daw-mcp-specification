export const SITE = {
  name: 'DAW MCP Specification',
  shortName: 'DAW MCP',
  tagline: 'Independent human-computer interface specification for DAWs on the go.',
  description:
    'The independent open specification bridging generative AI, tactile ultra-portable controllers, and mobile DAWs into professional timelines. Core profile: bitwig-mcp-core/v0.',
  profileVersion: 'bitwig-mcp-core/v0',
  status: 'Draft',
  date: '2026-12-24',
  repo: 'https://github.com/Vanuan/daw-mcp-specification',
  repoBranch: 'main',
  repoFile(path: string) {
    return `${this.repo}/blob/${this.repoBranch}/${path}`;
  },
};

/** Normalized trailing-slash Astro base path (always starts and ends with `/`). */
export const BASE = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

/** Prefix an absolute site-relative path with the configured Astro base. */
export function href(path: string): string {
  if (!path.startsWith('/')) return path;
  return `${BASE.replace(/\/$/, '')}${path}`;
}
