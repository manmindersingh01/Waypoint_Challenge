import { describe, it, expect } from "vitest";
import { pickLessonSegment, pickIepSection, buildBundle } from "./tools.js";
import { lessons, students, frameworks } from "./data.js";
import { MARCUS_ADHD } from "./__fixtures__/marcus-adhd.js";

const community = lessons.get("community")!;
const jasmine = students.get("jasmine")!;

describe("pickLessonSegment", () => {
  it("returns the intro segment with vocabulary + standard", () => {
    const out = pickLessonSegment(community, "intro");
    expect(out.segment).toBe("intro");
    expect(out.minutes).toBe(5);
    if (out.segment === "intro") {
      expect(out.standard).toBe("RI.7.2");
      expect(out.vocabulary).toBeInstanceOf(Array);
    }
  });

  it("returns the during_reading segment with paragraphs and questions", () => {
    const out = pickLessonSegment(community, "during_reading");
    expect(out.segment).toBe("during_reading");
    expect(out.minutes).toBe(15);
    if (out.segment === "during_reading") {
      expect(out.paragraphs.length).toBeGreaterThan(0);
      expect(out.questions.length).toBeGreaterThan(0);
    }
  });

  it("returns the independent_practice segment with mcqs and short_response", () => {
    const out = pickLessonSegment(community, "independent_practice");
    expect(out.segment).toBe("independent_practice");
    if (out.segment === "independent_practice") {
      expect(out.multiple_choice.length).toBe(4);
      expect(out.short_response.standard).toBe("RI.7.2");
    }
  });

  it("returns the discussion segment with the prompts", () => {
    const out = pickLessonSegment(community, "discussion");
    expect(out.segment).toBe("discussion");
    if (out.segment === "discussion") {
      expect(out.discussion.prompts.length).toBeGreaterThan(0);
    }
  });

  it("returns disjoint slices — pulling intro doesn't include questions", () => {
    // Confirms the slicing is actually narrowing context, not just relabeling.
    const intro = pickLessonSegment(community, "intro");
    expect("paragraphs" in intro).toBe(false);
    expect("questions" in intro).toBe(false);
    expect("multiple_choice" in intro).toBe(false);
  });
});

describe("pickIepSection", () => {
  it.each([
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
  ] as const)("returns ONLY the '%s' key", (section) => {
    const out = pickIepSection(jasmine, section);
    expect(Object.keys(out)).toEqual([section]);
    expect(out[section]).toBeDefined();
  });

  it("does not deep-clone — returns a reference to the underlying field", () => {
    // Documenting current behavior: callers receive a reference. If this
    // becomes a problem (mutation), switch to structuredClone here.
    const out = pickIepSection(jasmine, "accommodations");
    expect(out.accommodations).toBe(jasmine.accommodations);
  });
});

describe("buildBundle", () => {
  it("assembles all four parts: teacher_focus, student, lesson, frameworks, output_instructions", () => {
    const bundle = buildBundle(jasmine, community, frameworks, "during_reading", "DRQ-2A risk");
    expect(bundle.teacher_focus).toBe("DRQ-2A risk");
    expect(bundle.student).toBeDefined();
    expect(bundle.lesson).toBeDefined();
    expect(bundle.frameworks.udl).toBeDefined();
    expect(bundle.frameworks.accommodation_strategies).toBeDefined();
    expect(bundle.output_instructions).toMatch(/Modifications for/);
  });

  it("curates the student slice — does NOT leak the whole IEP", () => {
    // The IEP includes fields like 'concerns' and 'vision' that we deliberately
    // omit from the bundle to keep context tight. Regression guard.
    const bundle = buildBundle(jasmine, community, frameworks);
    const keys = Object.keys(bundle.student).sort();
    expect(keys).toEqual([
      "accommodations",
      "assessments_accommodations",
      "disability",
      "goals",
      "modifications",
      "present_levels",
      "services",
      "student",
      "teacher_quick_reference",
    ]);
    // Explicit non-leak assertions
    expect("concerns" in bundle.student).toBe(false);
    expect("vision" in bundle.student).toBe(false);
    expect("placement" in bundle.student).toBe(false);
  });

  it("when no segment is provided, includes the full lesson", () => {
    const bundle = buildBundle(jasmine, community, frameworks);
    expect(bundle.lesson.segment).toBe("full");
    if (bundle.lesson.segment === "full") {
      expect(bundle.lesson.metadata).toBeDefined();
      expect(bundle.lesson.paragraphs).toBeInstanceOf(Array);
      expect(bundle.lesson.discussion).toBeDefined();
    }
  });

  it("when a segment is provided, includes only that segment", () => {
    const bundle = buildBundle(jasmine, community, frameworks, "intro");
    expect(bundle.lesson.segment).toBe("intro");
    expect("paragraphs" in bundle.lesson).toBe(false);
  });

  it("teacher_focus is null when not provided", () => {
    const bundle = buildBundle(jasmine, community, frameworks);
    expect(bundle.teacher_focus).toBe(null);
  });

  it("output_instructions are PER STUDENT — Marcus gets Marcus's cues, not Jasmine's", () => {
    // The keystone test: prove the bundle builder threads the per-student
    // prompt through correctly. If anyone re-couples this to a static blob,
    // this fails.
    const jasmineBundle = buildBundle(jasmine, community, frameworks);
    const marcusBundle = buildBundle(MARCUS_ADHD, community, frameworks);

    expect(jasmineBundle.output_instructions).toContain("Putting head down");
    expect(jasmineBundle.output_instructions).not.toContain("Calling out / blurting answers");

    expect(marcusBundle.output_instructions).toContain("Calling out / blurting answers");
    expect(marcusBundle.output_instructions).not.toContain("Putting head down");
  });
});
