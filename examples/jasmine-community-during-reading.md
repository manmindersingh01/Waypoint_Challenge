# Example output: Jasmine + "What is community?" — During Reading segment

## How this was produced

In Claude Code (or Claude Desktop) with `waypoint-iep` connected, the teacher asked:

> *"I have Jasmine in 7th grade ELA tomorrow for the 'What is community?' lesson. I'm worried she'll shut down during the inferential question in DRQ-2A. Generate modifications for the during-reading segment."*

Claude's tool calls:

1. `list_students` → confirms `jasmine` is available.
2. `list_lessons` → confirms `community` is available.
3. `generate_modifications(student_id="jasmine", lesson_id="community", segment="during_reading", focus="worried she'll shut down on DRQ-2A")` — returns a curated bundle (relevant IEP slices + the during-reading segment + UDL framework + accommodation playbook) plus the Markdown output template described in `src/prompts.ts`.

Claude then renders the Markdown plan below per the bundle's `output_instructions`. The "Appendix — grounding" table at the bottom is the audit trail: every recommendation traces back to a specific IEP slice, a specific lesson anchor, and a UDL checkpoint.

---

# Modifications for Jasmine Regina Bailey — What is 'community' and why is it important?

**Student:** Jasmine Regina Bailey · Grade 7 · Health Impairment
**Lesson:** Unit 1: Community and Belonging · Lesson 1 of 8 · Standard RI.7.2 · 45 min total
**Segment covered:** During Reading Questions (15 min)
**Teacher's focus note:** Worried she'll shut down on DRQ-2A (the inferential write about Newcastle).

---

## Pre-lesson prep (≤30 sec to read)
- Print Jasmine's chunked handout (below) — this text is Grade 7; she reads at Grade 3 informational.
- Have a fidget tool and the "Pause-Plan-Proceed" sticky on her desk before she walks in.
- Pre-agree the private break signal at the door: pencil flipped sideways = 60-second reset, no audience.

---

## Segment-by-segment plan

### Paragraphs 1–2 — whole-class read + DRQ-1A/B/C
**What the lesson plan says:** Read paragraphs 1–2 aloud as a class. Run DRQ-1A (Think-Share), optional DRQ-1B (Write), and DRQ-1C (Turn-Talk: summarize three traits of a community).
**Modified version for Jasmine:** Read paragraph 1 aloud yourself while Jasmine follows along on the chunked handout — the central-idea sentence is already highlighted. For DRQ-1A, hand her the sentence stem on her desk: "Lowe says community is a word that ___, but people often ___." Skip optional DRQ-1B for her — it duplicates DRQ-1C with extra writing load. For DRQ-1C, give her the 2-column "Trait | My example" organizer and ask for ONE trait + ONE example. She can build to three with her partner.

**Accommodation reminders**

| Accommodation (from IEP) | When in the segment | Exactly how to do it |
| --- | --- | --- |
| Copy of teacher's notes | Before she sits down | Hand her the chunked handout; central-idea sentence pre-highlighted; the six community-traits pre-listed in her organizer's left column. |
| Sit in the front of the room | Lesson start | Front + center, in your line of sight; next to her usual focused peer (not the talkative table). |
| Reminder to remain engaged | If she goes quiet during paragraph 2 | Walk over, tap the next bullet on her organizer. Do not call across the room. |
| Reminders to pause-plan-proceed | When she opens DRQ-1A | Tap the sticky: "Pause: re-read the prompt. Plan: which highlighted sentence answers it? Proceed: use the stem." |

**Watch for** (her documented shutdown cues)
- Putting head down
- Asking to use the restroom
- Tense body, faster breathing, lowered head

**Re-engagement script** — uses **deep breathing**, listed in her preferred calming strategies
> "Jasmine, I see you went quiet. That's a sign your brain needs a reset, not that you can't do it. Let's take three deep breaths together — in for four, out for four. Then we'll fill in just box one of the organizer together."

### Paragraphs 3–7 — partner read + DRQ-2A (the flagged question) + DRQ-2B
**What the lesson plan says:** Partner-read paragraphs 3–7 (Lowe's definition + the Newcastle example). DRQ-2A asks students to write how the Newcastle example supports Lowe's definition. DRQ-2B is a Turn-Talk on a community the student belongs to.
**Modified version for Jasmine:** Pair her with the focused peer model. Before partners begin, walk her through the 3-box flow diagram on her handout: Newcastle's stories → Stories Lowe adopts → Actions he takes. Model filling in box one (paragraph 5) together — 30 seconds, unblocks initiation. **Replace open DRQ-2A with a fill-in version anchored to paragraph 6:** "The Newcastle example supports Lowe's definition because Lowe ___ (action from paragraph 6), which shows he has built Newcastle's stories into ___." If she still freezes, switch to oral: she tells you the answer, you scribe the first sentence, she completes it. For DRQ-2B, let her discuss with her partner only — collect orally during your check-in, not in writing.

**Accommodation reminders**

| Accommodation (from IEP) | When in the segment | Exactly how to do it |
| --- | --- | --- |
| Graphic organizer | Before partner reading begins | "Newcastle Story Map" on her desk; model row one together so the entry is unblocked. |
| 1:1 check-in | Two minutes into partner work | Kneel beside her: "Show me your first arrow — what story does Lowe adopt about Newcastle?" Specific positive praise on whatever she has so far. |
| Frequent breaks (scheduled) | Right before DRQ-2A | Plan a 60-second movement break for the whole class between paragraphs 3–7 reading and the DRQ-2A write — depressurizes the moment without singling her out. |
| Reminders to pause-plan-proceed | When she opens DRQ-2A | Tap the sticky: "Pause: read the prompt. Plan: which box on your diagram answers it? Proceed: use the sentence frame." |

**Watch for**
- Pencil down within 15 seconds of seeing DRQ-2A
- Restlessness or head-down once she sees the inferential prompt
- Repeated bathroom request after paragraph 5 — likely avoiding the upcoming inferential lift

**Re-engagement script** — uses **movement break**, listed in her preferred calming strategies
> "I noticed your pencil went down when you saw this question. That's your brain telling you it needs a reset, not that you can't do it. Take a quick movement break — walk to the back board and tap it twice. When you come back, I'll do the first sentence with you out loud."

### Paragraph 8 + paragraphs 10–11 — whole class + DRQ-3A/B + DRQ-4
**What the lesson plan says:** Whole-class read of paragraph 8 (Lowe testing his definition) and paragraphs 10–11 (why this matters). DRQ-3A Turn-Talk; DRQ-3B Write (≥3 reasons why his definition works); DRQ-4 Find-Evidence (highlight 2 quotes).
**Modified version for Jasmine:** For DRQ-3B, replace "explain at least three reasons" with "pick TWO reasons from the list below and write one sentence about each" — give her a 4-item checklist of candidate reasons drawn from paragraph 8. For DRQ-4, instead of finding evidence open-ended, hand her the handout where paragraphs 9 and 11 are pre-bracketed — her task becomes "highlight inside the brackets." This still hits RI.7.2 (central idea + supporting details) but the lift matches her independent reading level.

**Accommodation reminders**

| Accommodation (from IEP) | When in the segment | Exactly how to do it |
| --- | --- | --- |
| Reference sheets | Before DRQ-3B | Central-idea card on her desk: "Topic + What the author says about it = Central Idea." |
| Extra time | If DRQ-3B isn't done at the 20-min mark | Mark it "finish in our small-group block." Do not penalize. The unit-critical idea is in paragraph 9, which she'll have already engaged with. |
| Reminder to remain engaged | If she's about to skip straight to MCQs | Touch the corner of her desk and point to DRQ-3B. Private redirection only. |

**Watch for**
- Skipping DRQ-3B straight to multiple choice (avoidance, not laziness)

**Re-engagement script** — uses **grounding exercise**, listed in her preferred calming strategies
> "You don't need all four reasons today, just the two that make most sense to you. Put both feet flat on the floor, take one breath, and pick whichever two stick out. Your brain has already done a lot."

---

## Modified student handout

### Chunked text + margin glossary

#### Paragraphs 1–2  *(whole class)*

> The word "community" is powerful — but almost nobody ever explains what they mean by it. A good definition has to explain SIX things: (1) different KINDS of community (a place vs. an idea like "the academic community"); (2) why community feels GOOD; (3) why we feel proud or hurt when our community is praised or attacked; (4) how a community tells us what's RIGHT and WRONG; (5) why community is different from family or just a group; (6) why we can be in MORE THAN ONE community at the same time.

| Word | What it means here |
| --- | --- |
| solidarity | the feeling that you're on the same team as people who care about the same thing |
| dispersed | spread out (not all in one place) |
| Mafia | an organized criminal group — Lowe uses it as an example of a community that isn't "good" |
| normative | about what people think is right and wrong |

#### Paragraphs 3–4  *(partner)*

> ★ **Lowe's definition:** A community is a group of people who share a story so important that it becomes part of who they are. Members put the community's characters into themselves. They put its history into their own life. They see the world through that story.

| Word | What it means here |
| --- | --- |
| narrative | a story |
| identity-forming | something that shapes who you are |
| archetype | a typical kind of character (like "the friendly Geordie") |

#### Paragraphs 5–7  *(partner)* — anchor for DRQ-2A

> Lowe is from Newcastle, a city in England. He shows it off to visitors. He gets upset when people insult it. He hears the Geordie accent and feels at home — even though he doesn't have the accent himself. **Why?** Because he CHOSE to make Newcastle's story part of his own story: he acts the way Newcastle people are supposed to act, goes to Newcastle United football matches, and cares about the city's future like it's his own future. **Living there isn't enough — you have to take part in the STORY.**

| Word | What it means here |
| --- | --- |
| Geordie | someone from Newcastle / their accent |
| manifestation | a sign that something is real (Lowe lists the things he does that show he's part of Newcastle) |
| slighted | insulted (this also shows up on your MCQ — circle it now!) |

#### Paragraphs 8–11  *(whole class)*

> Lowe checks his definition against the six things from paragraph 2 — it explains all of them. Then in paragraph 9 he repeats his answer: **[Community is a group of people who share a story so important that it defines who they are.]** And in paragraph 11 he tells us why it matters: **[Community is important for social change because changing society means changing the stories we tell ourselves.]** *(The brackets are your DRQ-4 evidence — highlight inside them.)*

| Word | What it means here |
| --- | --- |
| essence | the thing that makes something what it is |
| moral framing | the way our community decides what's right and wrong |

### Graphic organizer

A two-part organizer that mirrors the structure of DRQ-1C and DRQ-2A — the two questions that put Jasmine at highest shutdown risk. The shape directly matches the text: a list (paragraph 2's traits) and a flow (paragraphs 5–7's example), so she can fill in by pointing-and-copying rather than generating from blank.

- Trait #1 of community (from paragraph 2): ___
- My example: ___
- Trait #2: ___
- My example: ___
- Trait #3: ___
- My example: ___
- Newcastle's stories are about: ___
- Lowe puts those stories into himself by ___ (paragraph 6)
- Three actions Lowe takes that show this: ___, ___, ___

### Sentence stems
- "Lowe says a community is ___ because ___."
- "I think Lowe's Newcastle example shows his definition because he ___."
- "One community I belong to is ___. The shared story is ___."
- "This connects to the central idea because ___."

---

## Alternative assessment (RI.7.2 — same standard as the original short-response prompt)
**Format:** Oral 1:1 with a scaffolded recording sheet. Replaces the written DRQ-3B and DRQ-2A; preserves the standard.
**Prompt:** "Tell me Lowe's definition of community in your own words. Then give me one example from the article that shows the definition is true. Last: tell me one community YOU are part of and what the shared story is."
**Scaffolds:**
- Show her the highlighted paragraph 9 sentence on her handout before she answers part 1.
- Let her point at the Newcastle flow diagram while answering part 2.
- For part 3, the sentence stem "One community I belong to is ___. The shared story is ___." is on her desk.
- Scribe her first sentence; she completes the rest. Specific positive praise on what she said, not how she said it.

**Note on rigor:** This still measures RI.7.2 — central idea + supporting details. Only the format changes (oral instead of written). Score against the same RI.7.2 rubric used for the rest of the class.

---

## Appendix — grounding

| # | Recommendation (one line) | IEP anchor (section + quote/paraphrase) | Lesson anchor | UDL checkpoint |
| - | --- | --- | --- | --- |
| 1 | Pre-print the chunked handout. | `present_levels.academics.ela.current_reading_level`: "Grade 3 (iReady Fall 2025)"; informational text comprehension at Grade 2. | paragraphs 1–11 (Grade-7 RI.7.2 text) | representation.language_symbols |
| 2 | Pre-agree the private break signal at the door. | `goals.goal-1-counseling`: "use a taught calming strategy … to calm her body and re-engage"; `teacher_quick_reference.behavioral_warning_signs`. | segments.during_reading | engagement.self_regulation |
| 3 | Hand her the chunked handout with central-idea sentence pre-highlighted. | `accommodations.presentation`: "Copy of teacher's notes"; `modifications.instruction`: "Multimodal". | paragraphs 3, 9 | representation.comprehension |
| 4 | Sentence stem for DRQ-1A. | `accommodations.response`: "Reference sheets, Graphic organizers, Checklists"; `goals.goal-3-ela` benchmark: "Write a claim that accurately answers each part of the question." | during_reading_questions.drq-1a | action.expression_communication |
| 5 | Skip optional DRQ-1B for her. | `present_levels.academics.ela.stamina`: "Low reading and writing stamina". | during_reading_questions.drq-1b (already optional in source) | engagement.sustaining_effort |
| 6 | Replace open DRQ-2A with a fill-in version anchored to paragraph 6. | `present_levels.academics.ela.comprehension`: "reading homework with comprehension questions ranges 0–50% accuracy when completed independently." | during_reading_questions.drq-2a (paragraphs 3–7) | action.expression_communication |
| 7 | Plan a 60-second movement break right before DRQ-2A. | `accommodations.timing`: "Frequent breaks, Scheduled breaks"; `teacher_quick_reference.preferred_calming_strategies`: "Movement break". | transition between paragraphs 3–7 reading and DRQ-2A write | engagement.sustaining_effort |
| 8 | Pair her with the focused peer model for partner reading. | `accommodations.setting`: "Small group (as needed), Sit in the front of the room"; `teacher_quick_reference.what_works`: "1:1 check-ins and small-group settings." | paragraphs 3–7 (modality=partner) | engagement.recruiting_interest |
| 9 | 1:1 kneel-down check-in two minutes into partner work. | `accommodations.timing`: "1:1 check ins"; `present_levels.engagement_pattern`: "successful 1:1." | during_reading partner segment | engagement.sustaining_effort |
| 10 | Pre-bracket paragraphs 9 and 11 for DRQ-4. | `present_levels.academics.ela`: "0–50% accuracy" on independent comprehension; `goals.goal-3-ela` benchmark: "Accurately annotate a given text for the prompt." | during_reading_questions.drq-4 (paragraphs 10–11) | action.executive_function |
| 11 | Offer oral 1:1 alternative assessment that preserves RI.7.2. | `present_levels.academics.ela`: "With 1:1 adult support, can participate in writing activities at grade level, but independent performance remains below grade-level expectations with 50% accuracy." | independent_practice.short_response (RI.7.2) — same standard, different format | action.expression_communication |
| 12 | Re-engagement scripts use deep breathing / movement break / grounding. | `teacher_quick_reference.preferred_calming_strategies`: "Deep breathing, Movement break, Fidget tool, Sensory tool, Grounding exercise"; `goals.goal-1-counseling`. | during_reading segment, contingent on shutdown cues | engagement.self_regulation |

---

## Why this output is grounded, not generic

Three things to notice when reading the plan above:

1. **Reading scaffolds are calibrated to her actual data.** Not "she struggles with reading" — *Grade 3 informational, ¶2 informational comprehension*, drawn from her iReady scores in `present_levels.academics.ela`. Every chunk in the handout is rewritten at that level.

2. **The break before DRQ-2A is preventive, not reactive.** It's planned for the whole class so it doesn't single Jasmine out, and it's timed *before* the inferential lift — matching the language in her counseling goal: "use a taught calming strategy … to calm her body and re-engage" before shutdown happens, not after.

3. **The alternative assessment preserves the standard, only changes the format.** RI.7.2 rubric still applies. This is the move teachers want — modification, not lowered expectations — and it's anchored in the IEP's own framing: "With 1:1 adult support, can participate in writing activities at grade level."

The grounding table above lets a special-ed coordinator audit every recommendation in 30 seconds: which IEP element drove it, which moment in the lesson it lands at, and which UDL principle it serves.
