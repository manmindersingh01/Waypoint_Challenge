// Single source of truth for the data contract.
//
// Why Zod: catches malformed IEP/lesson JSON at server start, not at request
// time. The error message tells the curator which field is wrong, so adding
// a new student is a tight feedback loop: drop a JSON file, run the server,
// fix what it complains about.
//
// Why generic field names: a student with ADHD might dysregulate by calling
// out; a student with ASD might elope; a student with anxiety might withdraw.
// `behavioral_warning_signs` covers all three. `shutdown_warning_signs` would
// imply only the third — wrong for the general case.
//
// Where the schema is loose: vision, present_levels.academics, placement,
// and assessments are intentionally `Record<string, unknown>`. IEPs are rich
// documents with state-by-state and district-by-district variation; locking
// these down would break curation. The fields the modification logic ACTUALLY
// depends on are validated tightly. Everything else is preserved verbatim and
// passed to the LLM as-is.

import { z } from "zod";

// ─── Shared primitive shapes ────────────────────────────────────────────────

const NonEmptyStringArray = z.array(z.string()).min(0);

// ─── IEP ────────────────────────────────────────────────────────────────────

export const TeacherQuickReferenceSchema = z.object({
  what_works: NonEmptyStringArray,
  /**
   * Concrete observable signs that THIS student is dysregulating.
   * Domain-neutral name: works for shutdown (Jasmine), externalizing
   * (calling out, leaving seat), eloping, perseveration, etc.
   */
  behavioral_warning_signs: NonEmptyStringArray,
  preferred_calming_strategies: NonEmptyStringArray,
  what_to_avoid: NonEmptyStringArray,
});

export const IEPGoalSchema = z.object({
  id: z.string(),
  number: z.number(),
  area: z.string(),
  baseline: z.string(),
  annual_goal: z.string(),
  criteria: z.string(),
  method: z.string(),
  schedule: z.string(),
  responsible: z.string(),
  benchmarks: z.array(z.string()),
});

export const IEPServiceSchema = z.object({
  kind: z.string(),
  goal_ids: z.array(z.string()),
  type: z.string(),
  provider: z.string(),
  location: z.string(),
  frequency: z.string(),
  start: z.string(),
  end: z.string(),
});

export const IEPSchema = z.object({
  id: z.string().min(1),
  student: z.object({
    name: z.string(),
    first_name: z.string(),
    preferred_name: z.string(),
    dob: z.string(),
    age: z.number(),
    grade: z.string(),
    sasid: z.string(),
    primary_language: z.string(),
    language_of_instruction: z.string(),
    english_learner: z.boolean(),
    school: z.string(),
    case_manager: z.string(),
    iep_dates: z.object({ from: z.string(), to: z.string() }),
  }),
  disability: z.object({
    primary: z.string(),
    impact_summary: z.string(),
    requires_assistive_technology: z.boolean(),
    requires_aac: z.boolean(),
  }),
  concerns: z.object({ student: z.string(), parent: z.string() }),
  // Loose: rich, varies by district. Passed through to the LLM as-is.
  vision: z.record(z.string(), z.unknown()),
  present_levels: z.object({
    // Loose for the same reason.
    academics: z.record(z.string(), z.unknown()),
    behavioral_social_emotional: z.record(z.string(), z.unknown()),
    communication: z.string(),
    additional_areas: z.string(),
  }),
  accommodations: z.object({
    presentation: NonEmptyStringArray,
    response: NonEmptyStringArray,
    timing: NonEmptyStringArray,
    setting: NonEmptyStringArray,
  }),
  modifications: z.object({
    content: z.string().nullable(),
    instruction: z.string().nullable(),
    output: z.string().nullable(),
  }),
  goals: z.array(IEPGoalSchema).min(1),
  services: z.array(IEPServiceSchema).min(1),
  placement: z.record(z.string(), z.unknown()),
  assessments: z.record(z.string(), z.unknown()),
  teacher_quick_reference: TeacherQuickReferenceSchema,
});

export type IEP = z.infer<typeof IEPSchema>;
export type TeacherQuickReference = z.infer<typeof TeacherQuickReferenceSchema>;

// ─── Lesson ─────────────────────────────────────────────────────────────────

export const LessonParagraphSchema = z.object({
  number: z.number(),
  modality: z.enum(["whole_class", "partner", "independent"]),
  text: z.string(),
});

export const LessonDRQSchema = z.object({
  id: z.string(),
  paragraphs: z.array(z.number()),
  type: z.string(),
  prompt: z.string(),
  sample_answer: z.union([z.string(), z.array(z.string())]),
  optional: z.boolean(),
  optional_note: z.string().optional(),
});

export const LessonMCQSchema = z.object({
  id: z.string(),
  standard: z.string(),
  prompt: z.string(),
  options: z.record(z.string(), z.string()),
});

export const LessonShortResponseSchema = z.object({
  id: z.string(),
  standard: z.string(),
  duration_min: z.number(),
  prompt: z.string(),
  self_checklist: z.array(z.string()),
});

export const LessonSchema = z.object({
  id: z.string().min(1),
  metadata: z.object({
    title: z.string(),
    author: z.string(),
    source_note: z.string(),
    unit: z.string(),
    lesson_number: z.number(),
    lesson_total: z.number(),
    grade: z.string(),
    subject: z.string(),
    duration_min: z.number(),
    standard: z.string(),
    skill_focus: z.string(),
    knowledge_focus: z.string(),
    lesson_type: z.string(),
    facilitation_default: z.string(),
  }),
  purpose_for_reading: z.string(),
  vocabulary: z.array(z.object({ word: z.string(), pronunciation: z.string() })),
  footnoted_terms: z.array(z.object({ term: z.string(), definition: z.string() })),
  pacing: z.array(
    z.object({ part: z.string(), minutes: z.number(), description: z.string() }),
  ),
  text: z.object({ paragraphs: z.array(LessonParagraphSchema).min(1) }),
  during_reading_questions: z.array(LessonDRQSchema),
  independent_practice: z.object({
    multiple_choice: z.array(LessonMCQSchema),
    short_response: LessonShortResponseSchema,
  }),
  discussion: z.object({
    duration_min: z.number(),
    format: z.string(),
    prompts: z.array(z.string()),
  }),
  segments: z
    .array(z.object({ id: z.string(), name: z.string(), minutes: z.number() }))
    .min(1),
  teacher_notes: z.array(z.string()),
});

export type Lesson = z.infer<typeof LessonSchema>;
export type LessonParagraph = z.infer<typeof LessonParagraphSchema>;

// ─── Framework ──────────────────────────────────────────────────────────────

export const FrameworkSchema = z.object({
  id: z.string(),
  name: z.string(),
}).passthrough();

export type Framework = z.infer<typeof FrameworkSchema>;

// ─── Discriminators used by tools ───────────────────────────────────────────

export const IEPSection = z.enum([
  "student",
  "disability",
  "concerns",
  "vision",
  "present_levels",
  "accommodations",
  "modifications",
  "goals",
  "services",
  "placement",
  "assessments",
  "teacher_quick_reference",
]);
export type IEPSectionId = z.infer<typeof IEPSection>;

export const LessonSegmentId = z.enum([
  "intro",
  "during_reading",
  "independent_practice",
  "discussion",
]);
export type LessonSegmentIdT = z.infer<typeof LessonSegmentId>;
