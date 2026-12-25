export interface ScoreboardRow {
  project: string;
  coreTools: number;
  corePct: number;
  drumTools: number;
  drumPct: number;
  fixtureVerified: string;
  notes: string;
}

export interface FixtureResult {
  id: string;
  tool: string;
  capability: string | null;
  status: string;
  message: string;
  durationMs: number | null;
}

export interface ResultRecord {
  file: string;
  server: string;
  version: string;
  repository: string | null;
  evaluatedAt: string;
  method: string;
  levels: string[];
  fixturesTotal: number;
  fixturesPassed: number;
  capabilities: string[];
  profiles: string[];
  extensions: string[];
  fixtures: FixtureResult[];
}

export interface ProfileSummary {
  id: string;
  type: 'core' | 'profile' | 'extension' | string;
  capabilities: number;
  tools: number;
  required: number;
  scoped: number;
}

export interface ConformanceProfile {
  id: string;
  type: 'core' | 'profile' | 'extension' | string;
  capabilities: number;
  tools: number;
  required: number;
  baseline: number;
  optional: number;
  kinds: {
    read: number;
    'read-write': number;
    write: number;
    'write-async': number;
  };
}

export interface ConformanceSummary {
  registry: string;
  sources: string[];
  totals: {
    entries: number;
    uniqueTools: number;
    sharedTools: string[];
    profiles: number;
    profileTypes: Record<string, number>;
    capabilities: number;
    mappings: number;
    mappingsByMatch: Record<string, number>;
    bridgeEndpoints: number;
    kinds: Record<string, number>;
    tiers: Record<string, number>;
  };
  profiles: ConformanceProfile[];
}

export interface SiteStats {
  generatedAt: string;
  core: {
    id: string;
    tools: number;
    required: number;
    optional: number;
    capabilities: number;
    optionalCapabilities: number;
  };
  drum: {
    id: string;
    tools: number;
    capabilities: number;
  };
  totals: {
    toolEntries: number;
    uniqueTools: number;
    profiles: number;
    extensions: number;
  };
  profiles: ProfileSummary[];
  conformance: ConformanceSummary;
  scoreboard: ScoreboardRow[];
  results: ResultRecord[];
}
