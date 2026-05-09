import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { students, lessons, frameworks } from "./data.js";
import { buildModificationInstructions } from "./prompts.js";
import type { IEP, Lesson, IEPSection, LessonSegmentId } from "./types.js";

function jsonResult(payload: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text:
          typeof payload === "string"
            ? payload
            : JSON.stringify(payload, null, 2),
      },
    ],
  };
}

function errorResult(message: string) {
  return {
    isError: true,
    content: [{ type: "text" as const, text: message }],
  };
}

/** Exported for testing. Returns a focused slice of a lesson by segment id. */
export function pickLessonSegment(lesson: Lesson, segment: LessonSegmentId) {
  switch (segment) {
    case "intro":
      return {
        segment: "intro",
        minutes: 5,
        purpose_for_reading: lesson.purpose_for_reading,
        vocabulary: lesson.vocabulary,
        knowledge_focus: lesson.metadata.knowledge_focus,
        skill_focus: lesson.metadata.skill_focus,
        standard: lesson.metadata.standard,
      };
    case "during_reading":
      return {
        segment: "during_reading",
        minutes: 15,
        paragraphs: lesson.text.paragraphs,
        questions: lesson.during_reading_questions,
        footnoted_terms: lesson.footnoted_terms,
      };
    case "independent_practice":
      return {
        segment: "independent_practice",
        minutes: 20,
        multiple_choice: lesson.independent_practice.multiple_choice,
        short_response: lesson.independent_practice.short_response,
      };
    case "discussion":
      return {
        segment: "discussion",
        minutes: 5,
        discussion: lesson.discussion,
      };
  }
}

/** Exported for testing. Returns `{ [section]: iep[section] }`. */
export function pickIepSection(iep: IEP, section: IEPSection) {
  return { [section]: (iep as unknown as Record<string, unknown>)[section] };
}

/**
 * Build the bundle returned by `generate_modifications`. Pulled out of the
 * tool handler so it's unit-testable without spawning the MCP server.
 *
 * The bundle is what the host LLM sees. Its shape IS the contract:
 *   - student: a curated slice of the IEP (NOT the whole IEP — see iepSlice)
 *   - lesson: either a single segment or the full lesson
 *   - frameworks: UDL + accommodation playbook
 *   - output_instructions: the per-student Markdown template
 *   - teacher_focus: free-text context the teacher passed in
 */
export function buildBundle(
  iep: IEP,
  lesson: Lesson,
  frameworksMap: Map<string, unknown>,
  segment?: LessonSegmentId,
  focus?: string,
) {
  const lessonSlice = segment
    ? pickLessonSegment(lesson, segment)
    : {
        segment: "full",
        metadata: lesson.metadata,
        purpose_for_reading: lesson.purpose_for_reading,
        vocabulary: lesson.vocabulary,
        footnoted_terms: lesson.footnoted_terms,
        paragraphs: lesson.text.paragraphs,
        during_reading_questions: lesson.during_reading_questions,
        independent_practice: lesson.independent_practice,
        discussion: lesson.discussion,
        segments: lesson.segments,
        teacher_notes: lesson.teacher_notes,
      };

  const iepSlice = {
    student: iep.student,
    disability: iep.disability,
    present_levels: iep.present_levels,
    accommodations: iep.accommodations,
    modifications: iep.modifications,
    goals: iep.goals,
    services: iep.services,
    teacher_quick_reference: iep.teacher_quick_reference,
    assessments_accommodations: iep.assessments,
  };

  return {
    teacher_focus: focus ?? null,
    student: iepSlice,
    lesson: lessonSlice,
    frameworks: {
      udl: frameworksMap.get("udl"),
      accommodation_strategies: frameworksMap.get("accommodation-strategies"),
    },
    output_instructions: buildModificationInstructions(iep),
  };
}

export function registerTools(server: McpServer): void {
  // 1. list_students
  server.registerTool(
    "list_students",
    {
      title: "List students",
      description:
        "List all students whose IEPs are available on this server. Returns id, name, grade, and a one-line disability summary.",
      inputSchema: {},
    },
    async () => {
      const out = [...students.values()].map((iep) => ({
        id: iep.id,
        name: iep.student.name,
        grade: iep.student.grade,
        disability: iep.disability.primary,
        case_manager: iep.student.case_manager,
      }));
      return jsonResult(out);
    },
  );

  // 2. list_lessons
  server.registerTool(
    "list_lessons",
    {
      title: "List lessons",
      description:
        "List all lessons available on this server with their grade, standard, and pacing.",
      inputSchema: {},
    },
    async () => {
      const out = [...lessons.values()].map((l) => ({
        id: l.id,
        title: l.metadata.title,
        unit: l.metadata.unit,
        grade: l.metadata.grade,
        subject: l.metadata.subject,
        standard: l.metadata.standard,
        duration_min: l.metadata.duration_min,
        segments: l.segments.map((s) => s.id),
      }));
      return jsonResult(out);
    },
  );

  // 3. get_iep_section
  const iepSections = [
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
  ] as const;

  server.registerTool(
    "get_iep_section",
    {
      title: "Get one IEP section",
      description:
        "Pull a single section of a student's IEP for focused reasoning. Use this instead of reading the full IEP resource when you only need one part (e.g., just goals or just accommodations).",
      inputSchema: {
        student_id: z
          .string()
          .describe(
            "The student id (e.g., 'jasmine'). Use list_students to discover.",
          ),
        section: z.enum(iepSections).describe("Which IEP section to return."),
      },
    },
    async ({ student_id, section }) => {
      const iep = students.get(student_id);
      if (!iep)
        return errorResult(
          `No student with id '${student_id}'. Try list_students.`,
        );
      return jsonResult(pickIepSection(iep, section));
    },
  );

  // 4. get_lesson_segment
  const segmentIds = [
    "intro",
    "during_reading",
    "independent_practice",
    "discussion",
  ] as const;

  server.registerTool(
    "get_lesson_segment",
    {
      title: "Get one lesson segment",
      description:
        "Pull one segment of a lesson (intro / during_reading / independent_practice / discussion) along with the materials needed for that segment. Use this when modifying just one part of the lesson.",
      inputSchema: {
        lesson_id: z
          .string()
          .describe(
            "The lesson id (e.g., 'community'). Use list_lessons to discover.",
          ),
        segment: z.enum(segmentIds).describe("Which segment to return."),
      },
    },
    async ({ lesson_id, segment }) => {
      const lesson = lessons.get(lesson_id);
      if (!lesson)
        return errorResult(
          `No lesson with id '${lesson_id}'. Try list_lessons.`,
        );
      return jsonResult(pickLessonSegment(lesson, segment));
    },
  );

  // 5. generate_modifications — the headline tool.
  // Returns a curated context bundle plus explicit output instructions. The host model
  // (Claude in Claude Desktop) does the actual generation, grounded in this bundle.
  server.registerTool(
    "generate_modifications",
    {
      title: "Generate IEP-grounded lesson modifications",
      description:
        "Headline tool. Assembles a curated bundle of (a) the relevant slices of THIS student's IEP, (b) the relevant slice of the lesson, (c) applicable UDL principles, and (d) concrete accommodation strategies — and returns it together with output instructions BUILT FROM THIS STUDENT'S IEP (their actual behavioral warning signs, preferred calming strategies, and what-to-avoid list are injected verbatim into the hard-requirement section). Call this when a teacher asks for student-specific modifications. After this tool returns, produce the Markdown document described in the bundle's 'output_instructions' as your reply — no preamble, no JSON, no fenced code blocks around the document.",
      inputSchema: {
        student_id: z.string().describe("The student id (e.g., 'jasmine')."),
        lesson_id: z.string().describe("The lesson id (e.g., 'community')."),
        segment: z
          .enum(segmentIds)
          .optional()
          .describe(
            "Optional. If provided, modify only this segment. If omitted, modify the full lesson.",
          ),
        focus: z
          .string()
          .optional()
          .describe(
            "Optional teacher note, e.g., 'I'm worried about her shutting down during the short response.'",
          ),
      },
    },
    async ({ student_id, lesson_id, segment, focus }) => {
      const iep = students.get(student_id);
      if (!iep)
        return errorResult(
          `No student with id '${student_id}'. Try list_students.`,
        );
      const lesson = lessons.get(lesson_id);
      if (!lesson)
        return errorResult(
          `No lesson with id '${lesson_id}'. Try list_lessons.`,
        );

      const bundle = buildBundle(iep, lesson, frameworks, segment, focus);
      return jsonResult(bundle);
    },
  );
}
