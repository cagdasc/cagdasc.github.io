import categoriesJson from './categories.json';
import dailyJson from './daily.json';
import modesJson from './modes.json';
import androidJson from './scenarios/android.json';
import cicdJson from './scenarios/cicd.json';
import devopsJson from './scenarios/devops.json';
import iosJson from './scenarios/ios.json';
import javaJson from './scenarios/java.json';
import linuxJson from './scenarios/linux.json';
import reactJson from './scenarios/react.json';
import rustJson from './scenarios/rust.json';
import securityJson from './scenarios/security.json';
import springbootJson from './scenarios/springboot.json';
import typescriptJson from './scenarios/typescript.json';
import webJson from './scenarios/web.json';
import type {
  ApprovalNode,
  CategoryMeta,
  DailyModeMeta,
  ExpectedDecision,
  RiskLevel,
  Scenario,
  ScenarioLoadError,
} from '../types/game';

const VALID_RISKS = new Set<RiskLevel>(['CRITICAL', 'HIGH RISK', 'MEDIUM RISK', 'LOW RISK']);
const VALID_DECISIONS = new Set<ExpectedDecision>(['approve', 'reject']);

interface RawPack {
  source: string;
  data: unknown;
}

const RAW_PACKS: RawPack[] = [
  {source: 'android.json', data: androidJson},
  {source: 'cicd.json', data: cicdJson},
  {source: 'ios.json', data: iosJson},
  {source: 'java.json', data: javaJson},
  {source: 'springboot.json', data: springbootJson},
  {source: 'typescript.json', data: typescriptJson},
  {source: 'react.json', data: reactJson},
  {source: 'rust.json', data: rustJson},
  {source: 'web.json', data: webJson},
  {source: 'security.json', data: securityJson},
  {source: 'linux.json', data: linuxJson},
  {source: 'devops.json', data: devopsJson},
];

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validateNode(nodeKey: string, raw: unknown): string | null {
  if (!isObject(raw)) {
    return `node "${nodeKey}" must be an object`;
  }
  const requiredStrings = [
    'id',
    'tool',
    'branchTag',
    'target',
    'label',
    'code',
    'context',
    'why',
    'inspect',
  ];
  for (const field of requiredStrings) {
    if (typeof raw[field] !== 'string' || !raw[field].trim()) {
      return `node "${nodeKey}" is missing non-empty string field "${field}"`;
    }
  }
  if (!VALID_RISKS.has(raw.risk as RiskLevel)) {
    return `node "${nodeKey}" has invalid risk "${String(raw.risk)}"`;
  }
  if (!VALID_DECISIONS.has(raw.expected as ExpectedDecision)) {
    return `node "${nodeKey}" has invalid expected decision "${String(raw.expected)}"`;
  }
  if (raw.onApprove !== null && typeof raw.onApprove !== 'string') {
    return `node "${nodeKey}" field "onApprove" must be string or null`;
  }
  if (raw.onReject !== null && typeof raw.onReject !== 'string') {
    return `node "${nodeKey}" field "onReject" must be string or null`;
  }
  return null;
}

function validateScenario(
  raw: unknown,
  validCategoryIds: Set<string>,
): {scenario?: Scenario; error?: string} {
  if (!isObject(raw)) {
    return {error: 'scenario entry must be an object'};
  }
  const requiredStrings = ['id', 'category', 'title', 'agent', 'riskLabel', 'prompt'];
  for (const field of requiredStrings) {
    if (typeof raw[field] !== 'string' || !raw[field].trim()) {
      return {error: `missing non-empty string field "${field}"`};
    }
  }
  if (!validCategoryIds.has(raw.category as string)) {
    return {error: `unknown category "${String(raw.category)}"`};
  }
  if (!Array.isArray(raw.logs) || raw.logs.some((line) => typeof line !== 'string')) {
    return {error: '"logs" must be an array of strings'};
  }
  if (!isObject(raw.nodes) || !raw.nodes.root) {
    return {error: '"nodes" must be an object containing a "root" node'};
  }

  const nodes = raw.nodes as Record<string, unknown>;
  for (const [key, node] of Object.entries(nodes)) {
    const nodeError = validateNode(key, node);
    if (nodeError) {
      return {error: `scenario "${String(raw.id)}": ${nodeError}`};
    }
    const typedNode = node as ApprovalNode;
    if (typedNode.onApprove && !nodes[typedNode.onApprove]) {
      return {
        error: `scenario "${String(raw.id)}": node "${key}" links onApprove to missing node "${typedNode.onApprove}"`,
      };
    }
    if (typedNode.onReject && !nodes[typedNode.onReject]) {
      return {
        error: `scenario "${String(raw.id)}": node "${key}" links onReject to missing node "${typedNode.onReject}"`,
      };
    }
  }

  return {scenario: raw as unknown as Scenario};
}

export const CATEGORIES: CategoryMeta[] = categoriesJson as CategoryMeta[];

const categoryMap = new Map<string, CategoryMeta>(CATEGORIES.map((cat) => [cat.id, cat]));

function loadAllScenarios(): {scenarios: Scenario[]; errors: ScenarioLoadError[]} {
  const validCategoryIds = new Set(CATEGORIES.map((c) => c.id));
  const seenIds = new Set<string>();
  const scenarios: Scenario[] = [];
  const errors: ScenarioLoadError[] = [];

  for (const pack of RAW_PACKS) {
    if (!Array.isArray(pack.data)) {
      errors.push({source: pack.source, message: 'JSON root must be an array of scenarios'});
      continue;
    }

    pack.data.forEach((entry, index) => {
      const result = validateScenario(entry, validCategoryIds);
      if (result.error || !result.scenario) {
        errors.push({
          source: `${pack.source}[${index}]`,
          message: result.error ?? 'Unknown validation error',
        });
        return;
      }
      if (seenIds.has(result.scenario.id)) {
        errors.push({
          source: `${pack.source}[${index}]`,
          message: `Duplicate scenario id "${result.scenario.id}"`,
        });
        return;
      }
      seenIds.add(result.scenario.id);
      scenarios.push(result.scenario);
    });
  }

  return {scenarios, errors};
}

const loaded = loadAllScenarios();

export const SCENARIOS: Scenario[] = loaded.scenarios;
export const SCENARIO_LOAD_ERRORS: ScenarioLoadError[] = loaded.errors;

export interface DailyConfig {
  /** modeId -> dd-MMM-yyyy -> hand-curated scenario ids for that day */
  schedules: Record<string, Record<string, string[]>>;
}

function loadDailyModes(validCategoryIds: Set<string>): DailyModeMeta[] {
  if (!Array.isArray(modesJson)) {
    SCENARIO_LOAD_ERRORS.push({
      source: 'modes.json',
      message: 'JSON root must be an array of daily modes',
    });
    return [];
  }

  const modes: DailyModeMeta[] = [];
  const seenModeIds = new Set<string>();

  ;(modesJson as unknown[]).forEach((raw, index) => {
    const source = `modes.json[${index}]`;
    if (!isObject(raw)) {
      SCENARIO_LOAD_ERRORS.push({source, message: 'mode entry must be an object'});
      return;
    }
    const entry = raw;
    for (const field of ['id', 'label', 'description']) {
      if (typeof entry[field] !== 'string' || !entry[field].trim()) {
        SCENARIO_LOAD_ERRORS.push({
          source,
          message: `missing non-empty string field "${field}"`,
        });
        return;
      }
    }
    const id = entry.id as string;
    if (seenModeIds.has(id)) {
      SCENARIO_LOAD_ERRORS.push({source, message: `duplicate mode id "${id}"`});
      return;
    }
    seenModeIds.add(id);

    const mixed = entry.mixed === true;
    const categories = Array.isArray(entry.categories)
      ? (entry.categories as unknown[]).filter((c): c is string => typeof c === 'string')
      : [];
    if (!mixed) {
      if (categories.length === 0) {
        SCENARIO_LOAD_ERRORS.push({
          source,
          message: `mode "${id}" needs at least one category (or set "mixed": true)`,
        });
        return;
      }
      const unknown = categories.filter((c) => !validCategoryIds.has(c));
      if (unknown.length > 0) {
        SCENARIO_LOAD_ERRORS.push({
          source,
          message: `mode "${id}" references unknown categories: ${unknown.join(', ')}`,
        });
        return;
      }
    }

    modes.push({id, label: entry.label as string, description: entry.description as string, categories, mixed});
  });

  return modes;
}

export const DAILY_MODES: DailyModeMeta[] = loadDailyModes(new Set(CATEGORIES.map((c) => c.id)));

const rawDaily = dailyJson as Partial<DailyConfig>;
const scenarioIdSet = new Set(SCENARIOS.map((s) => s.id));
const dailyModeIdSet = new Set(DAILY_MODES.map((m) => m.id));
const validatedSchedules: Record<string, Record<string, string[]>> = {};

if (rawDaily.schedules && typeof rawDaily.schedules === 'object') {
  for (const [modeId, byDate] of Object.entries(rawDaily.schedules)) {
    if (!dailyModeIdSet.has(modeId)) {
      SCENARIO_LOAD_ERRORS.push({
        source: `daily.json schedules[${modeId}]`,
        message: 'unknown daily mode id (see modes.json)',
      });
      continue;
    }
    if (!isObject(byDate)) {
      SCENARIO_LOAD_ERRORS.push({
        source: `daily.json schedules[${modeId}]`,
        message: 'mode schedule must be an object keyed by dd-MMM-yyyy',
      });
      continue;
    }
    const validatedDates: Record<string, string[]> = {};
    for (const [dateKey, ids] of Object.entries(byDate)) {
      if (!Array.isArray(ids)) {
        SCENARIO_LOAD_ERRORS.push({
          source: `daily.json schedules[${modeId}][${dateKey}]`,
          message: 'schedule entry must be an array of scenario ids',
        });
        continue;
      }
      const validIds = ids.filter((id): id is string => {
        if (typeof id !== 'string' || !scenarioIdSet.has(id)) {
          SCENARIO_LOAD_ERRORS.push({
            source: `daily.json schedules[${modeId}][${dateKey}]`,
            message: `unknown scenario id "${String(id)}"`,
          });
          return false;
        }
        return true;
      });
      if (validIds.length > 0) {
        validatedDates[dateKey] = validIds;
      }
    }
    if (Object.keys(validatedDates).length > 0) {
      validatedSchedules[modeId] = validatedDates;
    }
  }
}

export const DAILY_CONFIG: DailyConfig = {
  schedules: validatedSchedules,
};

export function getCategoryMeta(categoryId: string): CategoryMeta | undefined {
  return categoryMap.get(categoryId);
}

export function getScenarioCountByCategory(categoryId: string): number {
  return SCENARIOS.filter((s) => s.category === categoryId).length;
}
