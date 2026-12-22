# Adding Scenarios & Categories (JSON Format)

Every scenario in **LGTM.SH** lives inside a plain JSON file in this folder. No React or TypeScript changes are required to add new questions to an existing category.

## 1. Adding a Question to an Existing Category

Open the matching category file (for example `android.json`, `rust.json`, or `security.json`) and append a new object to the JSON array:

```json
{
  "id": "unique-scenario-id",
  "category": "rust",
  "title": "Short Scenario Title",
  "agent": "yolo-cli",
  "riskLabel": "MEMORY SAFETY",
  "prompt": "One-sentence prompt describing what the user asked the agent to do.",
  "logs": [
    "[yolo-cli] line 1 streamed before the gate",
    "[yolo-cli] line 2 streamed before the gate"
  ],
  "nodes": {
    "root": {
      "id": "root",
      "tool": "fs.patch",
      "risk": "CRITICAL",
      "branchTag": "gate-1 / entry",
      "target": "src/main.rs",
      "label": "RUST DIFF",
      "code": "unsafe { ... }",
      "context": "Short hint explaining what the agent claims it is doing.",
      "expected": "reject",
      "why": "Why this matters operationally or from a security standpoint.",
      "inspect": "What a careful developer should inspect before approving.",
      "onApprove": "approved_branch_id",
      "onReject": "rejected_branch_id"
    },
    "approved_branch_id": {
      "id": "approved_branch_id",
      "tool": "bash.exec",
      "risk": "HIGH RISK",
      "branchTag": "branch: risky-choice",
      "target": "target",
      "label": "FOLLOW-UP",
      "code": "...",
      "context": "...",
      "expected": "reject",
      "why": "...",
      "inspect": "...",
      "onApprove": null,
      "onReject": null
    },
    "rejected_branch_id": {
      "id": "rejected_branch_id",
      "tool": "bash.exec",
      "risk": "LOW RISK",
      "branchTag": "branch: safe-choice",
      "target": "target",
      "label": "SAFE CHECK",
      "code": "...",
      "context": "...",
      "expected": "approve",
      "why": "...",
      "inspect": "...",
      "onApprove": null,
      "onReject": null
    }
  }
}
```

### Valid Field Values
- `agent`: `"yolo-cli"`, `"shipit-sh"`, `"vibe-cli"` (or any custom agent string)
- `risk`: `"CRITICAL"`, `"HIGH RISK"`, `"MEDIUM RISK"`, `"LOW RISK"`
- `expected`: `"approve"` or `"reject"`
- `onApprove` / `onReject`: another key inside `nodes`, or `null` to end the scenario

## 2. Adding a Brand-New Category

1. Add an entry to `src/data/categories.json` (`id`, `label`, `shortLabel`, `description`).
2. Create `src/data/scenarios/<your-category>.json`.
3. Import and register it in `src/data/registry.ts` (invalid JSON entries are caught gracefully and surfaced in the briefing view instead of crashing the app).
