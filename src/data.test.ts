import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import { loadDir, students, lessons, frameworks } from "./data.js";
import { IEPSchema } from "./schemas.js";

// ─── Module-level loaders (production data) ─────────────────────────────────

describe("module-level data load", () => {
  it("loads at least one student, lesson, and framework", () => {
    expect(students.size).toBeGreaterThanOrEqual(1);
    expect(lessons.size).toBeGreaterThanOrEqual(1);
    expect(frameworks.size).toBeGreaterThanOrEqual(2);
  });

  it("indexes students by their declared id", () => {
    expect(students.has("jasmine")).toBe(true);
    expect(students.get("jasmine")?.student.first_name).toBe("Jasmine");
  });

  it("indexes the community lesson", () => {
    expect(lessons.has("community")).toBe(true);
    expect(lessons.get("community")?.metadata.standard).toBe("RI.7.2");
  });

  it("loads both UDL and accommodation-strategies frameworks", () => {
    expect(frameworks.has("udl")).toBe(true);
    expect(frameworks.has("accommodation-strategies")).toBe(true);
  });
});

// ─── loadDir() — fail-fast contract ─────────────────────────────────────────

const TINY_SCHEMA = z.object({ id: z.string(), value: z.number() });

describe("loadDir() — fail-fast invariants", () => {
  let dir: string;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "loaddir-test-"));
  });
  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it("loads valid files and indexes them by id", () => {
    writeFileSync(join(dir, "a.json"), JSON.stringify({ id: "alpha", value: 1 }));
    writeFileSync(join(dir, "b.json"), JSON.stringify({ id: "bravo", value: 2 }));
    const map = loadDir(dir, TINY_SCHEMA);
    expect(map.size).toBe(2);
    expect(map.get("alpha")?.value).toBe(1);
    expect(map.get("bravo")?.value).toBe(2);
  });

  it("ignores non-.json files", () => {
    writeFileSync(join(dir, "a.json"), JSON.stringify({ id: "alpha", value: 1 }));
    writeFileSync(join(dir, "README.md"), "# notes");
    writeFileSync(join(dir, ".DS_Store"), "binary garbage");
    const map = loadDir(dir, TINY_SCHEMA);
    expect(map.size).toBe(1);
  });

  it("throws on a malformed file with a curator-readable message", () => {
    writeFileSync(join(dir, "good.json"), JSON.stringify({ id: "good", value: 5 }));
    writeFileSync(join(dir, "broken.json"), JSON.stringify({ id: "bad", value: "not a number" }));
    expect(() => loadDir(dir, TINY_SCHEMA, "data/test")).toThrowError(
      /Invalid data in data\/test\/broken\.json[\s\S]*value/,
    );
  });

  it("throws on duplicate id with a clear pointer", () => {
    writeFileSync(join(dir, "a.json"), JSON.stringify({ id: "duplicate", value: 1 }));
    writeFileSync(join(dir, "b.json"), JSON.stringify({ id: "duplicate", value: 2 }));
    expect(() => loadDir(dir, TINY_SCHEMA, "data/test")).toThrowError(
      /Duplicate id 'duplicate'/,
    );
  });

  it("returns an empty Map for an empty directory (caller is responsible for emptiness checks)", () => {
    const map = loadDir(dir, TINY_SCHEMA);
    expect(map.size).toBe(0);
  });

  it("validates against the real IEPSchema when given a real-shape file", () => {
    // End-to-end: tmp dir, real schema, JSON we author here. Proves the loader
    // composes with the production schema.
    const tinyIEP = {
      id: "test-student",
      student: {
        name: "Test Student",
        first_name: "Test",
        preferred_name: "T",
        dob: "2010-01-01",
        age: 14,
        grade: "8",
        sasid: "FAKE",
        primary_language: "English",
        language_of_instruction: "English",
        english_learner: false,
        school: "Test",
        case_manager: "Test",
        iep_dates: { from: "2025-01-01", to: "2026-01-01" },
      },
      disability: { primary: "Test", impact_summary: "Test", requires_assistive_technology: false, requires_aac: false },
      concerns: { student: "", parent: "" },
      vision: {},
      present_levels: { academics: {}, behavioral_social_emotional: {}, communication: "", additional_areas: "" },
      accommodations: { presentation: ["a"], response: ["b"], timing: ["c"], setting: ["d"] },
      modifications: { content: null, instruction: null, output: null },
      goals: [
        {
          id: "g1",
          number: 1,
          area: "Test",
          baseline: "Test",
          annual_goal: "Test",
          criteria: "Test",
          method: "Test",
          schedule: "Test",
          responsible: "Test",
          benchmarks: ["b1"],
        },
      ],
      services: [
        {
          kind: "test",
          goal_ids: ["g1"],
          type: "Test",
          provider: "Test",
          location: "Test",
          frequency: "Test",
          start: "2025-01-01",
          end: "2026-01-01",
        },
      ],
      placement: {},
      assessments: {},
      teacher_quick_reference: {
        what_works: ["a"],
        behavioral_warning_signs: ["b"],
        preferred_calming_strategies: ["c"],
        what_to_avoid: ["d"],
      },
    };
    writeFileSync(join(dir, "test.json"), JSON.stringify(tinyIEP));
    const map = loadDir(dir, IEPSchema);
    expect(map.size).toBe(1);
    expect(map.get("test-student")?.student.first_name).toBe("Test");
  });
});
