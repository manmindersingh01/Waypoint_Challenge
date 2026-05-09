// Types are derived from Zod schemas in schemas.ts so the runtime contract
// (validation) and the compile-time contract (TypeScript) cannot drift.
// Importers should prefer `./schemas.js` directly; this re-export exists for
// stability and readability at call sites.

export type {
  IEP,
  Lesson,
  Framework,
  TeacherQuickReference,
  LessonParagraph,
} from "./schemas.js";

export type IEPSection =
  | "student"
  | "disability"
  | "concerns"
  | "vision"
  | "present_levels"
  | "accommodations"
  | "modifications"
  | "goals"
  | "services"
  | "placement"
  | "assessments"
  | "teacher_quick_reference";

export type LessonSegmentId =
  | "intro"
  | "during_reading"
  | "independent_practice"
  | "discussion";
