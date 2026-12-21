export type BaseFamily =
  | "mit"
  | "apache-2.0"
  | "bsd"
  | "mpl"
  | "lgpl"
  | "agpl"
  | "attribution"
  | "viral"
  | "multi";

export type ThirdPartyClaudePolicy =
  | "independent-allowed"
  | "content-boundary"
  | "strict-tool-ban"
  | "configurable";

export type TriState = "yes" | "partial" | "no";

export interface LocalizedText {
  en: string;
  zh: string;
}

export interface LicenseEntry {
  id: string;
  name: string;
  version: string;
  spdxRef: string;
  author: string;
  repo: string;
  repoUrl: string;
  rawLicenseUrl: string;
  homepageUrl?: string;
  createdAt: string;
  baseFamilies: BaseFamily[];
  baseLabel: LocalizedText;
  summary: LocalizedText;
  anthropicScope: {
    /** How third-party users using Claude / Claude Code are treated */
    thirdPartyClaude: ThirdPartyClaudePolicy;
    thirdPartyClaudeNote: LocalizedText;
    /** Whether non-Claude models running inside Claude Code are permitted */
    nonClaudeInClaudeCode: TriState;
    /** Whether non-content auth/telemetry/update/error-tracking calls are carved out */
    nonContentTelemetryCarveout: TriState;
    /** Whether Anthropic employees' private non-work use is carved out */
    employeePrivateUse: TriState;
    /** Explicit training/distillation/candidate corpus exclusion */
    trainingMaterialsExclusion: TriState;
    /** Explicit EU DSM Directive Art. 4(3) TDM opt-out */
    euTdmOptOut: boolean;
    /** Explicitly names Anthropic crawlers (ClaudeBot, etc.) */
    crawlerExclusion: boolean;
  };
  terms: {
    closedSourceCommercial: TriState;
    patentGrant: TriState;
    networkCopyleft: boolean;
    viralFlowDown: TriState;
    coversModelWeights: boolean;
    curePeriod30d: boolean;
    trademarkClean: boolean;
    includesAgentGuards: boolean;
    includesVerifier: boolean;
  };
  badgeColor: string;
  badgeLabel: string;
  caveats: LocalizedText[];
  highlights: LocalizedText[];
}
