import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { IEPSchema, LessonSchema, FrameworkSchema } from "./schemas.js";

const REPO_ROOT = resolve(__dirname, "..");
const realIep = JSON.parse(readFileSync(resolve(REPO_ROOT, "data/students/jasmine.json"), "utf-8"));
const realLesson = JSON.parse(readFileSync(resolve(REPO_ROOT, "data/lessons/community.json"), "utf-8"));
const realUdl = JSON.parse(readFileSync(resolve(REPO_ROOT, "data/frameworks/udl.json"), "utf-8"));

describe("IEPSchema — happy path", () => {
  it("accepts the real Jasmine IEP", () => {
    const result = IEPSchema.safeParse(realIep);
    if (!result.success) {
      throw new Error(`Jasmine's IEP failed validation:\n${result.error.message}`);
    }
    expect(result.success).toBe(true);
    expect(result.data.id).toBe("jasmine");
  });
});

describe("IEPSchema — required field rejection", () => {
  // Each of these fields is something the modification logic actually depends on.
  // Removing any of them must fail validation with a path that mentions the field.
  it.each([
    ["teacher_quick_reference"],
    ["accommodations"],
    ["goals"],
    ["services"],
    ["disability"],
    ["student"],
  ])("rejects an IEP missing '%s'", (field) => {
    const broken = structuredClone(realIep);
    delete broken[field];
    const result = IEPSchema.safeParse(broken);
    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((i) => i.path.join("."));
      expect(paths.some((p) => p.startsWith(field))).toBe(true);
    }
  });

  it("rejects an IEP missing teacher_quick_reference.behavioral_warning_signs", () => {
    const broken = structuredClone(realIep);
    delete broken.teacher_quick_reference.behavioral_warning_signs;
    const result = IEPSchema.safeParse(broken);
    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((i) => i.path.join("."));
      expect(paths.some((p) => p.includes("behavioral_warning_signs"))).toBe(true);
    }
  });

  it("rejects the legacy field name 'shutdown_warning_signs'", () => {
    // Important regression guard: when we renamed shutdown_warning_signs to
    // behavioral_warning_signs, an old data file with the legacy name must
    // not silently pass. The schema asserts the new name.
    const broken = structuredClone(realIep);
    broken.teacher_quick_reference.shutdown_warning_signs =
      broken.teacher_quick_reference.behavioral_warning_signs;
    delete broken.teacher_quick_reference.behavioral_warning_signs;
    const result = IEPSchema.safeParse(broken);
    expect(result.success).toBe(false);
  });

  it("rejects an IEP with no goals", () => {
    const broken = structuredClone(realIep);
    broken.goals = [];
    const result = IEPSchema.safeParse(broken);
    expect(result.success).toBe(false);
  });

  it("rejects a goal missing benchmarks", () => {
    const broken = structuredClone(realIep);
    delete broken.goals[0].benchmarks;
    const result = IEPSchema.safeParse(broken);
    expect(result.success).toBe(false);
  });

  it("rejects an IEP with the wrong type on student.age", () => {
    const broken = structuredClone(realIep);
    broken.student.age = "twelve";
    const result = IEPSchema.safeParse(broken);
    expect(result.success).toBe(false);
  });
});

describe("LessonSchema", () => {
  it("accepts the real community lesson", () => {
    const result = LessonSchema.safeParse(realLesson);
    if (!result.success) {
      throw new Error(`Lesson failed validation:\n${result.error.message}`);
    }
    expect(result.success).toBe(true);
    expect(result.data.metadata.standard).toBe("RI.7.2");
  });

  it("rejects a lesson with no paragraphs", () => {
    const broken = structuredClone(realLesson);
    broken.text.paragraphs = [];
    const result = LessonSchema.safeParse(broken);
    expect(result.success).toBe(false);
  });

  it("rejects an unknown paragraph modality", () => {
    const broken = structuredClone(realLesson);
    broken.text.paragraphs[0].modality = "remote_carrier_pigeon";
    const result = LessonSchema.safeParse(broken);
    expect(result.success).toBe(false);
  });

  it("rejects a lesson with no segments", () => {
    const broken = structuredClone(realLesson);
    broken.segments = [];
    const result = LessonSchema.safeParse(broken);
    expect(result.success).toBe(false);
  });
});

describe("FrameworkSchema", () => {
  it("accepts the UDL framework", () => {
    const result = FrameworkSchema.safeParse(realUdl);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.id).toBe("udl");
    }
  });

  it("preserves unknown framework fields (passthrough)", () => {
    // The schema is intentionally loose because frameworks have varied shapes.
    // It must NOT strip fields like `principles` that aren't in the schema.
    const result = FrameworkSchema.safeParse(realUdl);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.principles).toBeDefined();
    }
  });

  it("rejects a framework missing id", () => {
    const broken = { ...realUdl };
    delete broken.id;
    const result = FrameworkSchema.safeParse(broken);
    expect(result.success).toBe(false);
  });
});
