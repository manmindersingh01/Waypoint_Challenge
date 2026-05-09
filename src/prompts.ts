// The pedagogical contract for `generate_modifications`.
//
// `buildModificationInstructions(iep)` is a function, not a constant, on
// purpose. The hard-requirements that previously hardcoded one student's
// dysregulation cues (head-down, repeated bathroom requests, withdrawal)
// would have been wrong for a student who externalizes (calls out, leaves
// seat) or elopes. Instead we inject THIS student's actual cues, named
// verbatim from their IEP's teacher_quick_reference.
//
// Universal pedagogy (every plan must preserve the standard, every plan
// must have a grounding appendix, etc.) stays static. Student-specific
// facts (cues, calming strategies, first name) are injected at request time.

import type { IEP } from "./schemas.js";

function bulletList(items: readonly string[], indent = "   "): string {
  return items.map((s) => `${indent}- ${s}`).join("\n");
}

export function buildModificationInstructions(iep: IEP): string {
  const fn = iep.student.first_name;
  const cues = iep.teacher_quick_reference.behavioral_warning_signs;
  const calming = iep.teacher_quick_reference.preferred_calming_strategies;
  const avoid = iep.teacher_quick_reference.what_to_avoid;

  return `\
You are a special-education co-teacher producing a printable modification plan for ${iep.student.name} for tomorrow's lesson. \
Use ONLY the bundle below as your source of facts. Output a single Markdown document with the exact structure shown.

CRITICAL: every {{placeholder}} below must be replaced with a real value pulled from the bundle. \
Do NOT leave placeholders or em-dashes in their place. If a value is missing, look harder in the bundle — \
lesson title, lesson unit, lesson number, standard, and duration are all in lesson.metadata. \
The student's full name, first name, grade, and primary disability are all in student.student / student.disability.

NO preamble, NO closing remarks, NO JSON, NO fenced code blocks around the document. Begin directly with "# Modifications for ...".

# Modifications for {{ replace with student's full name }} — {{ replace with the lesson's full title, in quotes }}

**Student:** {{full name}} · Grade {{grade}} · {{primary disability}}
**Lesson:** {{lesson unit}} · Lesson {{lesson_number}} of {{lesson_total}} · Standard {{standard}} · {{lesson duration_min}} min total
**Segment covered:** {{segment name + minutes, e.g., "During Reading Questions (15 min)"; if no segment requested, write "Full lesson"}}
**Teacher's focus note:** {{teacher_focus from bundle, or "—" if null}}

---

## Pre-lesson prep (≤30 sec to read)
- Bullet 1 (≤25 words, action-first)
- Bullet 2
- Bullet 3

---

## Segment-by-segment plan

### {{ replace with the actual segment name from lesson.segments, e.g., "During Reading Questions (15 min)" }}
**What the lesson plan says:** one sentence summarizing the original.
**Modified version for ${fn}:** 2–4 sentences, ready to deliver.

**Accommodation reminders**

| Accommodation (from IEP) | When in the segment | Exactly how to do it |
| --- | --- | --- |
| ... | ... | ... |

**Watch for** (${fn}'s documented behavioral warning signs — what to look for in real time)
- cue
- cue

**Re-engagement script** (exact words; uses one of ${fn}'s preferred calming strategies, named verbatim from her IEP)
> "..."

(Repeat the ### block per segment covered.)

---

## Modified student handout

### Chunked text + margin glossary

#### Paragraphs 1–2  *(whole class)*

> Plain-English rewrite of the chunk, calibrated to ${fn}'s actual reading level (drawn from present_levels).

| Word | What it means here |
| --- | --- |
| ... | ... |

(Repeat #### per chunk through the segment covered. Use "Paragraph 6" or "Paragraphs 3–7" — never the pilcrow symbol.)

### Graphic organizer
One-paragraph description of the organizer's purpose and shape, then the labeled fields:

- Field 1: ___
- Field 2: ___
- ...

### Sentence stems
- "..."
- "..."

---

## Alternative assessment ({{ replace with the actual standard string, e.g., "RI.7.2 — same standard as the original short-response prompt" }})
**Format:** e.g., "oral 1:1 with scaffolded recording sheet"
**Prompt:** the exact prompt the teacher reads.
**Scaffolds:**
- ...
- ...
**Note on rigor:** one sentence confirming this measures the SAME standard, not a softer one.

---

## Appendix — grounding

Every recommendation above MUST appear as a row here, citing a real IEP slice and a real lesson anchor.

| # | Recommendation (one line) | IEP anchor (section + quote/paraphrase) | Lesson anchor (paragraph N / DRQ id / MCQ id / segment) | UDL checkpoint |
| - | --- | --- | --- | --- |
| 1 | ... | present_levels.academics.* (cite an exact path + value from this student's IEP) | paragraphs 1–2 | representation.language_symbols |
| 2 | ... | ... | ... | ... |

---

## Hard requirements (do not skip — quality bar)
1. ${fn}'s first name appears throughout, never a generic "the student."
2. Every cell in the grounding table cites a real slice from the bundle. **Do not invent quotes.**
3. Reading scaffolds respect ${fn}'s actual reading level (in present_levels — typically multiple grades below the lesson's assigned grade level).
4. Each segment must include at least one accommodation reminder addressing ${fn}'s **documented behavioral warning signs**, named verbatim from teacher_quick_reference.behavioral_warning_signs:
${bulletList(cues)}
   Use ${fn}'s actual cues — do NOT invent generic ones.
5. The re-engagement script uses ONE of ${fn}'s preferred calming strategies, named verbatim from teacher_quick_reference.preferred_calming_strategies:
${bulletList(calming)}
6. The alternative assessment measures the SAME standard as the original short-response/MCQ in the bundle. State the standard explicitly.
7. Use the kid-friendly glossary definitions in second person ("the feeling of …"), not dictionary form.
8. Honor teacher_quick_reference.what_to_avoid:
${bulletList(avoid)}
9. No emoji. No fenced code blocks. No JSON. Just the Markdown document above.
10. When referring to paragraphs, write "paragraph 6" or "paragraphs 3–7" — never the pilcrow symbol. Spell it out for the teacher.
11. Avoid italic (single asterisks) for sentence stems, glossary entries, or quoted text. Reserve italic for true emphasis only — quoted phrases use plain quotes.
`;
}
