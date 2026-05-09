# Waypoint IEP MCP Server

> An MCP server that helps a teacher turn a generic lesson plan into a student-specific version that respects an IEP — in minutes, not hours.

Built for the [Waypoint Learning challenge](https://github.com/igoldstein19/waypoint-challenge).

---

## What it does

Given:
- A **student's IEP** (Jasmine — 7th grade, Health Impairment, reads at Grade 3 informational, math at Grade 4, shutdown-on-frustration pattern), and
- A **lesson plan** ("What is 'community'?" by Toby Lowe — 7th-grade ELA, RI.7.2, 45 min),

the server gives Claude the structured context it needs to produce a **teacher-printable modification plan**: scaffolded versions of every During-Reading question, a chunked + glossed handout calibrated to her real reading level, accommodation reminders tied to specific lesson moments, watch-for cues for her shutdown pattern, an exact re-engagement script using her preferred calming strategies, and an alternative assessment that preserves the standard.

A worked example output is in [`examples/jasmine-community-during-reading.md`](examples/jasmine-community-during-reading.md).

---

## Quick start

```bash
git clone https://github.com/manmindersingh01/Waypoint_Challenge.git
cd Waypoint_Challenge
npm install
npm run build
```

### Wire it to Claude Desktop

Add to `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS) or `%APPDATA%\Claude\claude_desktop_config.json` (Windows):

```json
{
  "mcpServers": {
    "waypoint-iep": {
      "command": "node",
      "args": ["/absolute/path/to/waypoint-challenge/dist/index.js"]
    }
  }
}
```

Restart Claude Desktop. You'll see `waypoint-iep` appear in the tools/resources panel.

### Or use it from Claude Code

The repo ships an `.mcp.json` already. Just `cd` into the project and run `claude`. Approve the project-level MCP server when prompted, then run `/mcp` to confirm `waypoint-iep` is connected.

### Try it

Ask Claude:

> *"I have Jasmine in 7th grade ELA tomorrow for the 'What is community?' lesson. I'm worried she'll shut down during the inferential question in DRQ-2A. Generate modifications for the during-reading segment."*

Claude will call `list_students` → `list_lessons` → `generate_modifications` and produce a printable Markdown modification plan.

### Tests (no Claude required)

```bash
npm test               # 85 tests across 5 files (~330 ms)
npm run test:watch     # vitest watch mode while you develop
npm run test:coverage  # v8 coverage report
npm run smoke          # end-to-end smoke run via an in-process MCP client
```

The test suite is built on **Vitest**, with files co-located alongside source (`src/*.test.ts` and `src/__tests__/*.test.ts`). Each file has a single concern:

| File | What it tests |
|---|---|
| `src/schemas.test.ts` | Zod schemas. Real Jasmine IEP and community lesson pass; malformed inputs are rejected with curator-readable errors. **Explicit guard against the legacy `shutdown_warning_signs` field name** so old data can't silently slip in. |
| `src/data.test.ts` | The JSON loader. Module-level loaders work; `loadDir()` is exercised in tmp dirs with synthetic fixtures to prove fail-fast (malformed file → throws), duplicate-id detection, and `.json`-only filtering. |
| `src/prompts.test.ts` | `buildModificationInstructions(iep)` — the pedagogical contract. Universal invariants present (sections, same-standard, no pilcrow). Per-student injection verified against **two students**: Jasmine (real data) and Marcus (synthetic ADHD-presenting fixture). The Marcus tests prove the prompt is data-driven, not Jasmine-coupled — his externalizing cues appear; Jasmine's withdrawal cues do **not**. This is the regression-proof for the architectural fix. |
| `src/tools.test.ts` | `pickLessonSegment`, `pickIepSection`, `buildBundle`. Verifies the bundle curates the IEP slice (doesn't leak `concerns`, `vision`, `placement`); per-segment slicing is disjoint; the bundle's `output_instructions` is per-student. |
| `src/__tests__/integration.test.ts` | The full MCP wire. Spawns the compiled server as a subprocess, drives it with the official `@modelcontextprotocol/sdk` client, exercises every tool + resource + error path. |

The `pretest` hook runs `tsc` first, so `npm test` always tests the latest build. None of these tests exercise the LLM.

> **A note on coverage.** The integration tests run the server as a subprocess; v8 coverage in the parent process can't see those line counters even though the server code is heavily exercised. Coverage on `index.ts`, `resources.ts`, and the request-time closures in `tools.ts` will read as 0%. The unit tests for `buildBundle` / `pickLessonSegment` / `pickIepSection` cover the deterministic core; the integration tests cover the wire.

`npm run smoke` is kept for visual inspection during demos — it prints each tool response so you can eyeball them.

---

## Architecture

### The thesis

> **An LLM produces dramatically better instructional modifications when its context is structured the way the domain is structured — not as a PDF dump.**

The two raw inputs are an 8-page PDF IEP and an 8-page PDF lesson. Both fit in context easily. The leverage is not in retrieval — it's in **shape**.

So the server does three things:

1. **Hand-curated structured JSON** for the IEP and the lesson, committed to the repo. Each IEP becomes typed slices (present-levels, goals, accommodations, services, a teacher quick-reference); each lesson becomes paragraph-level text + typed questions + typed assessments. These are reviewable, editable, and let Claude pull *just the part it needs*.

2. **Two pedagogical frameworks** as additional context: a UDL principles + checkpoints reference (`framework://udl`) and a concrete how-to playbook (`framework://accommodation-strategies`) that maps every accommodation listed in Jasmine's IEP to specific classroom moves.

3. **One headline tool** (`generate_modifications`) that doesn't do generation itself — it assembles a curated *bundle* (relevant IEP slices + relevant lesson slice + applicable framework) and returns it together with explicit Markdown output instructions that *force* Claude to ground every recommendation in (a) a specific IEP element, (b) a specific lesson anchor, and (c) a UDL checkpoint id.

The output instructions are **built per-request from the student's IEP** (`buildModificationInstructions(iep)` in `src/prompts.ts`), not a static blob. Universal pedagogy stays constant; per-student facts — first name, behavioral warning signs, preferred calming strategies, what-to-avoid — are injected verbatim. So a student who externalizes (calls out, leaves seat) gets a prompt that names *those* cues; Jasmine's prompt names *her* cues. Detail in [Extensibility](#extensibility--adding-more-students-or-lessons) below.

### Resources vs tools — what goes where, and why

| | Resource | Tool |
|---|---|---|
| **`iep://jasmine`** | ✓ | — |
| **`lesson://community`** | ✓ | — |
| **`framework://udl`** | ✓ | — |
| **`framework://accommodation-strategies`** | ✓ | — |
| `list_students`, `list_lessons` | — | ✓ (discovery) |
| `get_iep_section(student, section)` | — | ✓ (focused slice) |
| `get_lesson_segment(lesson, segment)` | — | ✓ (focused slice) |
| `generate_modifications(...)` | — | ✓ (the bundle) |

**Resources** are for breadth — Claude pulls them when reasoning about the whole student or the whole lesson. They're stable identifiers a teacher can reference (`iep://jasmine`).

**Tools** are for depth and for *action*. Section-level getters let Claude focus context (e.g., "I only need her counseling goal for this question, not the whole IEP"). The headline `generate_modifications` is where the pedagogy lives.

### Why `generate_modifications` returns a bundle, not a finished answer

I considered making the tool internally call the Anthropic API and return the final modification plan. I rejected that for two reasons:

- The assignment explicitly wants Claude (in the host) to do the reasoning over MCP-provided context.
- A black-box tool is harder to debug and harder for a teacher to redirect mid-flow.

The structured bundle + explicit Markdown output instructions is itself the prompt design — the document shape and the grounding requirements force quality without an extra LLM hop. It also keeps the server cheap, deterministic, and offline-runnable for testing.

The tool's `output_instructions` field carries:
- the exact Markdown shape to emit (no preamble, no JSON, no fenced code blocks),
- a hard requirement that every recommendation has a corresponding `Appendix — grounding` row citing a real IEP slice + real lesson anchor + UDL checkpoint id,
- a constraint that reading scaffolds respect the student's actual reading level,
- a constraint that at least one accommodation reminder per segment addresses the documented shutdown pattern,
- a constraint that the alternative assessment measures the **same standard**, not a softer one,
- a constraint to spell out paragraph references ("paragraph 6") rather than using the pilcrow symbol, and to reserve italic for true emphasis.

### Why hand-curated JSON, not PDF parsing at runtime

- IEPs are legally binding documents with a specific structure. A teacher reviewing the JSON can spot a misread immediately. A regex'd PDF dump cannot be reviewed at the same level.
- The IEP's **engagement pattern** (frustration → shutdown → head down / bathroom request) is a paragraph of prose; the structured `teacher_quick_reference.behavioral_warning_signs` is what an LLM can act on. The field name is intentionally generic — for a student with ADHD it might be "calling out, leaving seat"; for a student with ASD it might be "eloping, perseveration." Same field, different content.
- Curation lets us encode *pedagogical shape* — separating accommodations into presentation/response/timing/setting (matching the IEP's own structure), tagging goals with ids that services can reference back to.
- This is the highest-leverage step in the whole system. PDF→text is solvable; PDF→pedagogically-structured-data is what makes the modifications actually useful.

### Why no RAG / embeddings

Both source documents are 8 pages. Full-context wins on quality and simplicity. Adding a vector store here would be cargo-culting.

<a id="extensibility--adding-more-students-or-lessons"></a>
### Extensibility — adding more students or lessons

The system is built so that adding a new student is a *content* change, not a code change. Three architectural choices make this real:

1. **Auto-discovery.** `data/students/*.json`, `data/lessons/*.json`, and `data/frameworks/*.json` are loaded by file scan. Drop a JSON file in, restart the server, it appears in `list_students` / `list_lessons`.
2. **Schema validation at load time** (`src/schemas.ts`, Zod). Every JSON is validated against the schema when the server starts. A malformed file fails fast with a curator-readable error: *"data/students/marcus.json: teacher_quick_reference.behavioral_warning_signs: Required."* The legacy field name `shutdown_warning_signs` is explicitly rejected — the schema asserts the new name. Tests in `scripts/schema-test.mjs` lock this in.
3. **Dynamic prompt assembly** (`src/prompts.ts`). The modification template is a function `buildModificationInstructions(iep)`, not a static string. Universal pedagogy (preserve the standard, ground every recommendation, etc.) is constant. Student-specific facts — first name, behavioral warning signs, preferred calming strategies, what-to-avoid — are injected verbatim from *that* student's IEP at request time. So a student who externalizes ("calls out, leaves seat") gets a prompt that names *those* cues, not Jasmine's withdrawal cues. The unit test `output_instructions embeds THIS student's actual behavioral warning signs` enforces this contract.

The bottleneck for adding a new student is curation — turning an IEP PDF into structured JSON — not engineering. That's where the next build (`ingest_iep(pdf_url)` for LLM-assisted curation + human review) creates real product value.

### What I'd change with more time

- **Multi-student / multi-lesson scaling** — the data layer is already structured for this (`data/students/*.json`, `data/lessons/*.json`); the bottleneck would be *curation*, which is exactly where Waypoint's actual product lives. A second tool `ingest_iep(pdf_url)` doing an LLM-driven first-pass curation followed by teacher review would be the next build.
- **Differentiation memory** — track which scaffolds actually worked for which student over time and feed that back as a `framework://student-history` resource.
- **A teacher-facing UI** that calls the same tools (or the same data layer) and renders the plan as a printable handout. The MCP server is the right surface for Claude's reasoning; it's not the right surface for the teacher.

---

## Project layout

```
.
├── data/
│   ├── students/jasmine.json              # hand-curated structured IEP
│   ├── lessons/community.json             # hand-curated structured lesson
│   └── frameworks/
│       ├── udl.json                       # UDL principles + checkpoints
│       └── accommodation-strategies.json  # concrete how-to playbook
├── src/
│   ├── index.ts                           # MCP server entry (stdio)
│   ├── schemas.ts                         # Zod schemas — single source of truth for IEP/Lesson types
│   ├── data.ts                            # validating JSON loaders (fail-fast at startup)
│   ├── resources.ts                       # 4 resource handlers
│   ├── tools.ts                           # 5 tool handlers + buildBundle / pick helpers
│   ├── prompts.ts                         # buildModificationInstructions(iep) — pedagogical contract
│   ├── types.ts                           # type re-exports from schemas
│   ├── __fixtures__/
│   │   └── marcus-adhd.ts                 # synthetic non-Jasmine IEP for extensibility tests
│   ├── schemas.test.ts                    # Zod schema tests
│   ├── data.test.ts                       # loader fail-fast + duplicate-id + tmp-dir tests
│   ├── prompts.test.ts                    # per-student prompt injection (Jasmine + Marcus)
│   ├── tools.test.ts                      # pickLessonSegment, pickIepSection, buildBundle
│   └── __tests__/
│       └── integration.test.ts            # full MCP wire over stdio
├── examples/
│   ├── jasmine-community-during-reading.md         # full Markdown plan, during-reading segment
│   └── jasmine-community-independent-practice.md   # full Markdown plan, short-response segment
├── scripts/
│   └── smoke-test.mjs                     # end-to-end stdio smoke run for visual inspection
├── vitest.config.ts                       # test runner config
├── tsconfig.json                          # production build (excludes test files)
├── tsconfig.test.json                     # type-check config that includes tests
├── tasks/todo.md                          # progress + decisions log
├── .mcp.json                              # Claude Code project-level MCP config
├── iep                                    # original IEP PDF (kept for reference)
├── lesson                                 # original lesson PDF (kept for reference)
├── package.json
├── tsconfig.json
└── README.md
```

## Tools and resources

**Resources** (browseable context):
- `iep://jasmine` — full structured IEP
- `lesson://community` — full structured lesson
- `framework://udl` — UDL principles + checkpoints
- `framework://accommodation-strategies` — concrete how-to playbook

**Tools** (callable):
- `list_students()` → discover available students
- `list_lessons()` → discover available lessons
- `get_iep_section(student_id, section)` → focused IEP slice (one of: `student`, `disability`, `concerns`, `vision`, `present_levels`, `accommodations`, `modifications`, `goals`, `services`, `placement`, `assessments`, `teacher_quick_reference`)
- `get_lesson_segment(lesson_id, segment)` → focused lesson slice (one of: `intro`, `during_reading`, `independent_practice`, `discussion`)
- `generate_modifications(student_id, lesson_id, segment?, focus?)` → the headline tool. Returns a curated bundle and the Markdown output-shape instructions Claude follows to produce the modification plan.

## Example outputs

Two worked examples, each a full Markdown plan as Claude produces it:

1. [`examples/jasmine-community-during-reading.md`](examples/jasmine-community-during-reading.md) — the **during-reading** segment with a teacher worry about DRQ-2A (the inferential write). Demonstrates how the modifications scaffold each question, chunk the text to her Grade-3 reading level, and tie a re-engagement script to her preferred calming strategy.

2. [`examples/jasmine-community-independent-practice.md`](examples/jasmine-community-independent-practice.md) — the **independent-practice** segment (4 MCQs + 15-min short response) with a teacher worry about a recurring shutdown pattern. Demonstrates how the modifications shift from "scaffold the question" to "preserve the standard while changing the format" — the move every special-ed teacher needs but most generic AI advice misses.

Each example ends with an **Appendix — grounding** table that traces every recommendation back to a specific IEP slice, a specific lesson anchor, and a UDL checkpoint. That's the audit trail.

---

## Submission

**Repo:** https://github.com/manmindersingh01/Waypoint_Challenge
**Author:** Manminder Singh ([@manmindersingh01](https://github.com/manmindersingh01))
