# Example output: Jasmine + "What is community?" — Independent Practice segment

## How this was produced

In Claude Code with `waypoint-iep` connected, the teacher asked:

> *"Same lesson, but I'm worried about the 15-minute short-response prompt. Last time on a similar prompt she put her head down after two minutes and didn't recover. Can you build me a modification just for the independent-practice block?"*

Claude's tool calls:

1. `get_iep_section(student_id="jasmine", section="present_levels")` — pulls just the academics + engagement-pattern slice (Claude already has the IEP from a prior turn but wants the focused slice for this question).
2. `generate_modifications(student_id="jasmine", lesson_id="community", segment="independent_practice", focus="last time on a similar prompt she put her head down after two minutes and didn't recover")`.

The bundle returned has the four MCQs, the short-response prompt, the IEP slices, and the framework references — Claude renders the Markdown plan below.

This example shows two things the first example doesn't:

- **A different segment** (assessment, not instruction) — the modifications shift from "scaffold the question" to "preserve the standard while changing the format."
- **A teacher worry that's about a recurring pattern, not a specific question** — the focus is recovery, not avoidance.

---

# Modifications for Jasmine Regina Bailey — What is 'community' and why is it important?

**Student:** Jasmine Regina Bailey · Grade 7 · Health Impairment
**Lesson:** Unit 1: Community and Belonging · Lesson 1 of 8 · Standard RI.7.2 · 45 min total
**Segment covered:** Independent Practice — MCQs + Short Response (20 min)
**Teacher's focus note:** Last time on a similar prompt she put her head down after two minutes and didn't recover.

---

## Pre-lesson prep (≤30 sec to read)
- Hand-print her modified short-response sheet now: prompt at top, sentence frame in the middle, two-line space at the bottom.
- Set a 5-minute kitchen timer where she can see it. The whole 15 minutes is too big a target.
- Pre-decide her "stop point": if pencil is down at minute 6, you switch her to the oral version. No questions, no shame.

---

## Segment-by-segment plan

### Multiple choice (5 min, 4 questions)
**What the lesson plan says:** Students answer 4 MCQs on RI.6, RI.1, RI.4, RI.2 covering author's purpose, central idea evidence, vocabulary in context ("slighted"), and how paragraphs 5–7 develop the central idea.
**Modified version for Jasmine:** Read each question stem aloud at her desk before she starts. Pre-circle the word "slighted" on her copy of MC-3 and tell her to point at where it appears in paragraph 5 of the chunked handout — she'll find it because you flagged it during the during-reading segment ("circle it now!"). For MC-4 (about paragraphs 5–7), let her glance at her Newcastle flow diagram from earlier. The diagram is the answer.

**Accommodation reminders**

| Accommodation (from IEP) | When in the segment | Exactly how to do it |
| --- | --- | --- |
| Repeat directions | Before she starts MC-1 | Walk to her desk: "Pick the best answer. Use your highlighted handout for evidence. You don't have to remember anything." |
| Reference sheets | Throughout | Annotation key on her desk; her chunked handout open to the right page; her Newcastle flow diagram visible. |
| 1:1 check-in | After MC-2 | Quick kneel-down: "How are you doing? Want to keep going or take a 30-second stretch?" |

**Watch for**
- Putting head down between MC-2 and MC-3 (the inferential ones)
- Bubbling without looking at the handout — that's guessing, not reading

**Re-engagement script** — uses **fidget tool**, listed in her preferred calming strategies
> "Hey, I noticed your eyes are off the page. Grab your fidget for a sec — squeeze, breathe, then point me at where in your handout the answer might live. We'll find it together."

### Short response (15 min) — THE FLAGGED SEGMENT
**What the lesson plan says:** "Explain what Lowe means when he says a community is 'a group of people who share an identity-forming narrative.' Make sure to incorporate relevant unit vocabulary." (RI.7.2.) Self-checklist: fully answer the prompt, include at least two details from the text, incorporate relevant unit vocabulary.
**Modified version for Jasmine:** Use the modified sheet (below). Replace the open paragraph with a 3-step structure she fills in: claim, two pieces of evidence with frames, one closing sentence. Frame each piece on its own line so the white space matches the work she has to do — this is the structural fix for last time's shutdown. The kitchen timer breaks 15 minutes into three 5-minute steps; she only has to think about the current step. If pencil is down at minute 6, switch her to the oral version *without renegotiating* — that decision is pre-made.

**Accommodation reminders**

| Accommodation (from IEP) | When in the segment | Exactly how to do it |
| --- | --- | --- |
| Graphic organizer | Before the timer starts | Modified sheet on her desk; pre-marked "Step 1 / Step 2 / Step 3" with the kitchen timer alongside. |
| Extra time | Built into the design | The 15 minutes is divided into three labeled 5-minute steps. If she finishes early, she's not waiting; if she's slow, you've already authorized completing in the small-group block. |
| Frequent breaks (scheduled) | Between Step 2 and Step 3 | A 30-second standing stretch for the whole class — depressurizes the moment without singling her out. |
| Reminder to remain engaged | Minute 4 | Kneel: "How's Step 1 going? Show me your claim sentence." Praise specific behavior (using the frame, looking at the handout). |
| Small group (as needed) | Pre-arranged escape hatch | If she's at minute 6 and pencil is down, walk over: "Let's finish this together at the back table." Do NOT ask permission — last time the choice itself caused freeze. |

**Watch for**
- Pencil down within 90 seconds of timer starting (Step 1 anxiety)
- Looking at the prompt repeatedly without writing
- The historical pattern: head down at minute 2, doesn't recover. The structural fix is meant to prevent this; the small-group switch at minute 6 is the safety net if it doesn't.

**Re-engagement script** — uses **deep breathing**, listed in her preferred calming strategies
> "Hey. I see you. Last time this kind of question got hard and you got stuck — that's not happening today because we have a plan. Three deep breaths first. Then point at your claim sentence frame. Don't write it yet — just point."

---

## Modified student handout

### Modified short-response sheet (replaces the open paragraph)

**Prompt (unchanged):** Explain what Lowe means when he says a community is "a group of people who share an identity-forming narrative." Make sure to incorporate relevant unit vocabulary.

**Step 1 — Claim (5 minutes)**
> Lowe means that a community is a group of people who ___.

**Step 2 — Evidence (5 minutes). Pick TWO, write one sentence about each.**
- The Newcastle example shows this because Lowe ___ (paragraph 6).
- The bulleted list in paragraph 8 shows this because Lowe explains how the shared story ___.
- Paragraph 9 shows this because Lowe writes that members ___.
- Paragraph 11 shows this because Lowe says social change requires ___.

**Step 3 — Closing sentence (5 minutes)**
> So a community is more than just ___; it's a group of people who ___.

**Vocabulary to incorporate** (circle the ones you used):
narrative · identity-forming · solidarity · normative · communal

### Glossary (kept on her desk)

| Word | What it means here |
| --- | --- |
| narrative | a story |
| identity-forming | something that shapes who you are |
| solidarity | the feeling that you're on the same team as people who care about the same thing |
| normative | about what people think is right and wrong |
| communal | something that belongs to a whole group, not one person |

---

## Alternative assessment (RI.7.2 — same standard as the original short response)
**Format:** Oral 1:1 in the small-group seat, recorded on the modified sheet as bullet phrases. The teacher scribes the first sentence, Jasmine completes the rest.
**Prompt:** "Tell me what Lowe means when he says a community is a group of people who share an identity-forming narrative. Use one example from the article to back up what you said. Use at least one of these words in your answer: narrative, identity-forming, communal."
**Scaffolds:**
- The 3-step modified sheet stays on the desk; Jasmine can point at the frame she's answering.
- Her chunked handout is open to the bracketed paragraph 9 sentence (the central-idea anchor).
- The teacher writes the first sentence ("Lowe means that a community is a group of people who…"); Jasmine completes it.
- Jasmine may sketch the Newcastle flow diagram to demonstrate Step 2 instead of speaking it.

**Note on rigor:** This measures the exact same RI.7.2 outcome (central idea + supporting details from the text). Only the production format changes (oral + scaffolded scribing instead of independent paragraph writing). Score against the same rubric used for the rest of the class — do not apply a softer rubric.

---

## Appendix — grounding

| # | Recommendation (one line) | IEP anchor | Lesson anchor | UDL checkpoint |
| - | --- | --- | --- | --- |
| 1 | Pre-decide minute-6 switch to oral; do not renegotiate. | `teacher_quick_reference.what_to_avoid`: "Cold-calling on grade-level inferential questions without scaffolds"; `present_levels.engagement_pattern`: "academic frustration leads to avoidance behaviors." | independent_practice.short_response (15 min) | engagement.sustaining_effort |
| 2 | Replace open paragraph with 3-step structure (claim + 2 evidence frames + closing). | `accommodations.response`: "Reference sheets, Graphic organizers, Checklists"; `goals.goal-3-ela` benchmarks: "Write a claim that accurately answers each part of the question." | independent_practice.short_response (RI.7.2) | action.executive_function |
| 3 | 5-minute kitchen timer divides 15 min into three labeled steps. | `present_levels.academics.ela.stamina`: "Low reading and writing stamina; requires frequent reminders." | short_response.duration_min = 15 | engagement.sustaining_effort |
| 4 | Pre-circle "slighted" on MC-3 and reference paragraph 5 highlight. | `accommodations.presentation`: "Copy of teacher's notes"; vocabulary.subscores.vocabulary = "Grade 3". | independent_practice.multiple_choice.mc-3 | representation.language_symbols |
| 5 | Newcastle flow diagram from prior segment stays visible during MC-4. | `present_levels.academics.ela.with_1_on_1_support`: "Can participate in writing activities at grade level." | independent_practice.multiple_choice.mc-4 | representation.comprehension |
| 6 | Whole-class 30-second stretch between Step 2 and Step 3. | `accommodations.timing`: "Frequent breaks, Scheduled breaks"; `teacher_quick_reference.preferred_calming_strategies`: "Movement break". | mid-segment transition | engagement.sustaining_effort |
| 7 | Pre-arranged small-group escape at minute 6 if pencil is down. | `accommodations.setting`: "Small group (as needed)"; `present_levels.academics.ela.small_group_uptake`: "chooses to stay in whole group 80% of the time." | short_response (15 min) | engagement.self_regulation |
| 8 | Re-engagement script names the historical pattern explicitly. | `goals.goal-1-counseling.benchmarks`: "recognize and describe physical cues of being triggered or frustrated"; `teacher_quick_reference.preferred_calming_strategies`. | short_response anxiety window | engagement.self_regulation |
| 9 | Oral alternative assessment with scribing on the modified sheet. | `present_levels.academics.ela`: "With 1:1 adult support, can participate in writing activities at grade level"; `modifications.instruction`: "Multimodal." | short_response (RI.7.2) — same standard, different format | action.expression_communication |
| 10 | Self-checklist's "incorporate relevant unit vocabulary" preserved as circle-the-words. | `goals.goal-3-ela`: "still working to create full paragraphs with claims, evidence introduced with context, and analysis." | short_response.self_checklist (RI.7.2) | action.executive_function |

---

## What the second example shows that the first one doesn't

- **The modifications change shape with the segment.** During-reading was about scaffolding *the question*. Independent practice is about preserving *the standard* while changing *the format* — the move every teacher needs but most generic AI advice misses.
- **The teacher's worry leads the design.** "She put her head down at minute 2 and didn't recover" produced a structural fix (3 labeled 5-min steps) AND a pre-made escape hatch (minute-6 switch to oral). Neither of those would appear without the focus note in the bundle.
- **The grounding chain is shorter and tighter.** Fewer recommendations, but every one has a sharper IEP anchor — `present_levels.engagement_pattern`, `teacher_quick_reference.what_to_avoid`, `goals.goal-1-counseling.benchmarks` — because the segment is more focused.
