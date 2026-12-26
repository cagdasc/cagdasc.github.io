export type CategoryId =
  | 'android'
  | 'ios'
  | 'typescript'
  | 'react'
  | 'rust'
  | 'web'
  | 'security'
  | 'linux'
  | 'devops'
  | 'java'
  | 'springboot'
  | 'ci-cd';

export type AgentName = 'yolo-cli' | 'vibe-cli' | 'shipit-sh' | string;

export type RiskLevel = 'CRITICAL' | 'HIGH RISK' | 'MEDIUM RISK' | 'LOW RISK';

export type ExpectedDecision = 'approve' | 'reject';

export type UserDecision = ExpectedDecision | 'timeout';

export type GameMode = 'daily' | 'freeplay';

export type GamePhase = 'briefing' | 'streaming' | 'approval' | 'debrief' | 'summary';

export type TileEmoji = '🟩' | '🟨' | '🟥' | '⬛';

export interface CategoryMeta {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
}

export interface DailyModeMeta {
  id: string;
  label: string;
  description: string;
  /** Category ids this mode draws from. Ignored when `mixed` is true. */
  categories: string[];
  /** Mixed modes (e.g. Brave) draw from every scenario not served to other modes that day. */
  mixed: boolean;
}

export interface ApprovalNode {
  id: string;
  tool: string;
  risk: RiskLevel;
  branchTag: string;
  target: string;
  label: string;
  code: string;
  context: string;
  expected: ExpectedDecision;
  why: string;
  inspect: string;
  onApprove: string | null;
  onReject: string | null;
}

export interface Scenario {
  id: string;
  category: string;
  title: string;
  agent: AgentName;
  riskLabel: string;
  prompt: string;
  logs: string[];
  nodes: Record<string, ApprovalNode>;
}

export interface ScenarioLoadError {
  source: string;
  message: string;
}

export interface DecisionRecord {
  scenarioId: string;
  category: string;
  scenarioTitle: string;
  agent: AgentName;
  nodeId: string;
  branchTag: string;
  decision: UserDecision;
  expected: ExpectedDecision;
  correct: boolean;
  timeout: boolean;
  reactionMs: number;
  points: number;
  emoji: TileEmoji;
}

export interface Archetype {
  title: string;
  tagline: string;
}

export interface UserPreferences {
  crtEnabled: boolean;
  soundEnabled: boolean;
  themeId: string;
  fontId: string;
  themeFollowsSystem: boolean;
  /** Selected daily mode id; empty string means "first mode in modes.json". */
  dailyModeId: string;
}

export const REACTION_WINDOW_MS = 12000;
export const FAST_THRESHOLD_MS = 2500;
export const FREEPLAY_MIX_SIZE = 4;
export const FREEPLAY_CATEGORY_LIMIT = 4;
