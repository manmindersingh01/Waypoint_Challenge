import { describe, it, expect } from "vitest";
import { buildModificationInstructions } from "./prompts.js";
import { students } from "./data.js";
import { MARCUS_ADHD } from "./__fixtures__/marcus-adhd.js";
import type { IEP } from "./schemas.js";

const jasmine = students.get("jasmine");
if (!jasmine) throw new Error("Test setup failure: jasmine not found in data");

// ─── Universal pedagogy invariants — present for any student ────────────────

describe("buildModificationInstructions — universal contract", () => {
  it.each([
    ["jasmine", jasmine],
    ["marcus (ADHD fixture)", MARCUS_ADHD],
  ])("%s: contains all required document sections", (_name, iep) => {
    const out = buildModificationInstructions(iep as IEP);
    expect(out).toMatch(/# Modifications for/);
    expect(out).toMatch(/## Pre-lesson prep/);
    expect(out).toMatch(/## Segment-by-segment plan/);
    expect(out).toMatch(/## Modified student handout/);
    expect(out).toMatch(/## Alternative assessment/);
    expect(out).toMatch(/## Appendix — grounding/);
    expect(out).toMatch(/## Hard requirements/);
  });

  it.each([
    ["jasmine", jasmine],
    ["marcus", MARCUS_ADHD],
  ])("%s: contains the same-standard requirement", (_name, iep) => {
    const out = buildModificationInstructions(iep as IEP);
    expect(out).toMatch(/SAME standard/);
  });

  it.each([
    ["jasmine", jasmine],
    ["marcus", MARCUS_ADHD],
  ])("%s: contains the no-pilcrow rule", (_name, iep) => {
    const out = buildModificationInstructions(iep as IEP);
    expect(out).toMatch(/never the pilcrow/);
    // and the pilcrow itself must not appear in the prompt body
    expect(out.includes("¶")).toBe(false);
  });
});

// ─── Per-student injection — the root-cause regression test ─────────────────
//
// These are the tests that prove the prompt is NOT Jasmine-coupled.
// If anyone ever reverts buildModificationInstructions to a static blob,
// the marcus assertions fail.

describe("buildModificationInstructions — per-student data injection", () => {
  describe("Jasmine (real production data)", () => {
    const out = buildModificationInstructions(jasmine);

    it("embeds Jasmine's first name throughout (≥5 occurrences)", () => {
      const matches = out.match(/\bJasmine\b/g) ?? [];
      expect(matches.length).toBeGreaterThanOrEqual(5);
    });

    it("embeds every behavioral_warning_sign verbatim", () => {
      for (const cue of jasmine.teacher_quick_reference.behavioral_warning_signs) {
        expect(out, `expected to contain cue: "${cue}"`).toContain(cue);
      }
    });

    it("embeds every preferred_calming_strategy verbatim", () => {
      for (const s of jasmine.teacher_quick_reference.preferred_calming_strategies) {
        expect(out, `expected to contain calming strategy: "${s}"`).toContain(s);
      }
    });

    it("embeds every what_to_avoid item verbatim", () => {
      for (const a of jasmine.teacher_quick_reference.what_to_avoid) {
        expect(out, `expected to contain what_to_avoid: "${a}"`).toContain(a);
      }
    });
  });

  describe("Marcus (synthetic ADHD fixture, completely different presentation)", () => {
    const out = buildModificationInstructions(MARCUS_ADHD);

    it("embeds Marcus's first name throughout", () => {
      const matches = out.match(/\bMarcus\b/g) ?? [];
      expect(matches.length).toBeGreaterThanOrEqual(5);
    });

    it("embeds Marcus's externalizing cues — NOT Jasmine's withdrawal cues", () => {
      // Affirmative: Marcus's cues are present
      expect(out).toContain("Calling out / blurting answers");
      expect(out).toContain("Leaving seat without permission");
      expect(out).toContain("Drumming on desk");

      // Negative: Jasmine-specific cues that don't apply to Marcus must NOT appear
      expect(out).not.toContain("Putting head down");
      expect(out).not.toContain("Repeated requests to use the restroom");
    });

    it("embeds Marcus's calming strategies — NOT Jasmine's", () => {
      expect(out).toContain("Wall push-ups (10 reps)");
      expect(out).toContain("Squeeze ball at desk");
      // Jasmine's specific phrasing must not leak in
      expect(out).not.toContain("Deep breathing");
      expect(out).not.toContain("Movement break");
    });

    it("embeds Marcus's what_to_avoid — different from Jasmine's", () => {
      expect(out).toContain("Public correction (escalates the behavior)");
      expect(out).toContain("Removing recess as consequence (counterproductive — he needs it)");
    });

    it("does NOT mention Jasmine anywhere", () => {
      expect(out.includes("Jasmine")).toBe(false);
    });
  });
});

// ─── Structural quality ─────────────────────────────────────────────────────

describe("buildModificationInstructions — structure", () => {
  it("returns a non-trivial string", () => {
    const out = buildModificationInstructions(jasmine);
    expect(out.length).toBeGreaterThan(2000); // sanity: real prompt is ~5kb
  });

  it("starts with the student-facing instructions, not boilerplate", () => {
    const out = buildModificationInstructions(jasmine);
    expect(out.startsWith("You are a special-education co-teacher")).toBe(true);
  });

  it("references the bundle's keys so the LLM knows where to look", () => {
    const out = buildModificationInstructions(jasmine);
    expect(out).toMatch(/lesson\.metadata/);
    expect(out).toMatch(/teacher_quick_reference/);
    expect(out).toMatch(/present_levels/);
  });
});
