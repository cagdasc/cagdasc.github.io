import fs from 'node:fs';

const daily = JSON.parse(fs.readFileSync('graveyard/lgtm-sh/src/data/daily.json', 'utf8'));
const scenarioFiles = [
  'android',
  'cicd',
  'devops',
  'ios',
  'java',
  'linux',
  'react',
  'rust',
  'security',
  'springboot',
  'typescript',
  'web',
];
const scenarioIds = new Set();
const issues = [];

for (const file of scenarioFiles) {
  const scenarios = JSON.parse(
    fs.readFileSync(`graveyard/lgtm-sh/src/data/scenarios/${file}.json`, 'utf8'),
  );
  for (const scenario of scenarios) {
    scenarioIds.add(scenario.id);
  }
}

const questionUsage = new Map();
const setUsage = new Map();

for (const [mode, byDate] of Object.entries(daily.schedules ?? {})) {
  for (const [date, ids] of Object.entries(byDate ?? {})) {
    const source = `${mode}/${date}`;
    if (!Array.isArray(ids)) {
      issues.push(`${source}: schedule must be an array`);
      continue;
    }

    const setKey = [...ids].sort().join('|');
    const previousSet = setUsage.get(setKey);
    if (previousSet) {
      issues.push(`${source}: duplicate question set already used by ${previousSet}`);
    } else {
      setUsage.set(setKey, source);
    }

    for (const id of ids) {
      if (!scenarioIds.has(id)) {
        issues.push(`${source}: unknown scenario "${id}"`);
      }
      const previousUse = questionUsage.get(id);
      if (previousUse) {
        issues.push(`${source}: scenario "${id}" already used by ${previousUse}`);
      } else {
        questionUsage.set(id, source);
      }
    }
  }
}

if (issues.length > 0) {
  console.error(`Daily schedule check failed with ${issues.length} issue(s):`);
  for (const issue of issues) {
    console.error(`- ${issue}`);
  }
  process.exit(1);
}

console.log(
  `Daily schedule check passed: ${questionUsage.size} unique questions across ${setUsage.size} sets.`,
);
