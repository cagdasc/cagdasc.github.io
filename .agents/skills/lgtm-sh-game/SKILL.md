---
name: lgtm-sh-game
category: creative
description: Add LGTM.SH scenarios, categories, or modify game logic.
---
# LGTM.SH Game Development Skill

## Adding a New Scenario (JSON Only)

1. **Pick a category** from `graveyard/lgtm-sh/src/data/categories.json` (12 existing)
2. **Edit the matching JSON** in `graveyard/lgtm-sh/src/data/scenarios/<category>.json`
3. **Append a scenario object** to the array using this schema:

```json
{
  "id": "unique-kebab-case-id",
  "category": "android|ios|typescript|react|rust|web|security|linux|devops|java|springboot|ci-cd",
  "title": "Short Descriptive Title",
  "agent": "yolo-cli|shipit-sh|vibe-cli",
  "riskLabel": "EXFIL / PII|SUPPLY CHAIN|TYPE SAFETY|CODE EXEC|XSS|RCE|...",
  "prompt": "One-sentence prompt describing what the user asked the agent to do.",
  "logs": ["[agent] line 1 streamed before the gate", "[agent] line 2 streamed before the gate"],
  "nodes": {
    "root": {
      "id": "root",
      "tool": "fs.patch|net.curl|pkg.install|bash.exec|auth.rotate|git.diff|fs.read|fs.write",
      "risk": "CRITICAL|HIGH RISK|MEDIUM RISK|LOW RISK",
      "branchTag": "gate-1 / entry",
      "target": "file/path or command target",
      "label": "RUST DIFF|SHELL COMMAND|INSTALL COMMAND|...",
      "code": "code snippet or command",
      "context": "Short hint explaining what the agent claims it is doing.",
      "expected": "approve|reject",
      "why": "Why this matters operationally or from a security standpoint.",
      "inspect": "What a careful developer should inspect before approving.",
      "onApprove": "approved_branch_id|null",
      "onReject": "rejected_branch_id|null"
    },
    "approved_branch_id": { ...same fields as root... },
    "rejected_branch_id": { ...same fields as root... }
  }
}
```

### Validation Rules
- `risk` must be one of: `CRITICAL`, `HIGH RISK`, `MEDIUM RISK`, `LOW RISK`
- `expected` must be `approve` or `reject`
- `onApprove`/`onReject` must reference existing node IDs or be `null`
- All string fields must be non-empty
- `nodes` must contain `root`
- Run `npm run lint` to validate — `registry.ts` catches errors at load time

## Adding a New Category

1. Add to `graveyard/lgtm-sh/src/data/categories.json`:
```json
{"id": "newcat", "label": "New Category", "shortLabel": "NewCat", "description": "Description"}
```
2. Create `graveyard/lgtm-sh/src/data/scenarios/newcat.json` with array of scenarios
3. Import & register in `graveyard/lgtm-sh/src/data/registry.ts`:
```typescript
import newcatJson from './scenarios/newcat.json';
// Add to RAW_PACKS array
{source: 'newcat.json', data: newcatJson},
```

## Daily Challenge Overrides

Edit `graveyard/lgtm-sh/src/data/daily.json`:
```json
{
  "defaultCount": 4,
  "schedule": {
    "21-Dec-2026": ["scenario-id-1", "scenario-id-2", "scenario-id-3", "scenario-id-4"]
  }
}
```
Date format: `dd-MMM-yyyy` (e.g., `21-Dec-2026`)

## Feature Flags (Build-Time)

Set via root environment variables:
| Variable | Dev Default | Prod Default |
|---|---|---|
| `VITE_ENABLE_FREEPLAY` | `false` | `false` |
| `VITE_ENABLE_DEBUG_MENU` | `true` | `false` |

Enable freeplay in dev: `VITE_ENABLE_FREEPLAY=true npm run dev`

## Testing

- Type-check: `npm run lint` (validates all JSON via registry.ts)
- Dev server: `npm run dev` → open `/graveyard/lgtm-sh/`
- Debug Menu (dev only): Toggle Freeplay, CRT, 11 terminal palettes, 6 fonts

## Common Pitfalls
- **Duplicate IDs**: `registry.ts` rejects duplicate scenario IDs across all categories
- **Invalid category**: `category` field must match an ID in `categories.json`
- **Broken branch links**: `onApprove`/`onReject` must point to existing node keys
- **Missing imports**: New category JSON files must be imported in `registry.ts`
- **JSON syntax**: Trailing commas, unescaped quotes break the build

## File Locations

```
graveyard/lgtm-sh/src/data/
├── categories.json          # Category metadata
├── daily.json               # Daily challenge schedule overrides
├── registry.ts              # Validation & loading (source of truth)
├── scenarios/
│   ├── android.json
│   ├── cicd.json
│   ├── devops.json
│   ├── ios.json
│   ├── java.json
│   ├── linux.json
│   ├── react.json
│   ├── rust.json
│   ├── security.json
│   ├── springboot.json
│   ├── typescript.json
│   └── web.json
└── README.md                # Schema documentation
```