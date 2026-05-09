// Integration tests: spawn the compiled MCP server as a subprocess and drive it
// via the official MCP stdio client. This exercises the full wire protocol —
// resource registration, tool dispatch, error envelopes — exactly the way
// Claude Desktop / Claude Code talks to it.
//
// Requires `npm run build` first (vitest's `pretest` script handles this).

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SERVER_PATH = resolve(__dirname, "..", "..", "dist", "index.js");

// Reuse one client across all tests in this file — spawning the server is
// expensive (a fresh Node process + JSON load + Zod validation per spawn).
let client: Client;
let transport: StdioClientTransport;

beforeAll(async () => {
  transport = new StdioClientTransport({ command: "node", args: [SERVER_PATH] });
  client = new Client({ name: "vitest-integration", version: "0.0.1" }, {});
  await client.connect(transport);
});

afterAll(async () => {
  await client.close();
});

describe("MCP server — initialization", () => {
  it("advertises the right server identity", () => {
    const v = client.getServerVersion();
    expect(v?.name).toBe("waypoint-iep-mcp");
  });

  it("ships instructions describing the tool flow", () => {
    const instructions = client.getInstructions() ?? "";
    expect(instructions).toMatch(/list_students/);
    expect(instructions).toMatch(/generate_modifications/);
    expect(instructions).toMatch(/Markdown/);
  });
});

describe("MCP server — resources/tools registry", () => {
  it("exposes exactly 5 tools with the expected names", async () => {
    const r = await client.listTools();
    const names = r.tools.map((t) => t.name).sort();
    expect(names).toEqual([
      "generate_modifications",
      "get_iep_section",
      "get_lesson_segment",
      "list_lessons",
      "list_students",
    ]);
  });

  it("exposes 4 resources covering students, lessons, frameworks", async () => {
    const r = await client.listResources();
    const uris = r.resources.map((x) => x.uri).sort();
    expect(uris).toContain("iep://jasmine");
    expect(uris).toContain("lesson://community");
    expect(uris).toContain("framework://udl");
    expect(uris).toContain("framework://accommodation-strategies");
  });
});

describe("tool: list_students", () => {
  it("returns Jasmine with grade and disability summary", async () => {
    const r = await client.callTool({ name: "list_students", arguments: {} });
    const out = JSON.parse((r.content as Array<{ text: string }>)[0].text);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({
      id: "jasmine",
      grade: "7",
      disability: "Health Impairment",
    });
  });
});

describe("tool: list_lessons", () => {
  it("returns the community lesson with all four segment ids", async () => {
    const r = await client.callTool({ name: "list_lessons", arguments: {} });
    const out = JSON.parse((r.content as Array<{ text: string }>)[0].text);
    expect(out).toHaveLength(1);
    expect(out[0].id).toBe("community");
    expect(out[0].standard).toBe("RI.7.2");
    expect(out[0].segments.sort()).toEqual([
      "discussion",
      "during_reading",
      "independent_practice",
      "intro",
    ]);
  });
});

describe("tool: get_iep_section", () => {
  it("returns ONLY the requested section (focused slice)", async () => {
    const r = await client.callTool({
      name: "get_iep_section",
      arguments: { student_id: "jasmine", section: "accommodations" },
    });
    const out = JSON.parse((r.content as Array<{ text: string }>)[0].text);
    expect(Object.keys(out)).toEqual(["accommodations"]);
    expect(out.accommodations.presentation).toBeInstanceOf(Array);
    expect(out.accommodations.timing).toBeInstanceOf(Array);
  });

  it("returns isError on unknown student id", async () => {
    const r = await client.callTool({
      name: "get_iep_section",
      arguments: { student_id: "no-such-student", section: "goals" },
    });
    expect(r.isError).toBe(true);
    expect((r.content as Array<{ text: string }>)[0].text).toMatch(/No student with id/);
  });
});

describe("tool: get_lesson_segment", () => {
  it("returns the right shape per segment", async () => {
    const dr = await client.callTool({
      name: "get_lesson_segment",
      arguments: { lesson_id: "community", segment: "during_reading" },
    });
    const drOut = JSON.parse((dr.content as Array<{ text: string }>)[0].text);
    expect(drOut.segment).toBe("during_reading");
    expect(drOut.minutes).toBe(15);
    expect(drOut.paragraphs).toBeInstanceOf(Array);
    expect(drOut.questions).toBeInstanceOf(Array);

    const ip = await client.callTool({
      name: "get_lesson_segment",
      arguments: { lesson_id: "community", segment: "independent_practice" },
    });
    const ipOut = JSON.parse((ip.content as Array<{ text: string }>)[0].text);
    expect(ipOut.segment).toBe("independent_practice");
    expect(ipOut.multiple_choice).toBeInstanceOf(Array);
    expect(ipOut.short_response).toBeDefined();
  });
});

describe("tool: generate_modifications — bundle assembly", () => {
  it("includes student + lesson + frameworks + per-student output_instructions", async () => {
    const r = await client.callTool({
      name: "generate_modifications",
      arguments: {
        student_id: "jasmine",
        lesson_id: "community",
        segment: "during_reading",
        focus: "DRQ-2A shutdown risk",
      },
    });
    const bundle = JSON.parse((r.content as Array<{ text: string }>)[0].text);

    // Teacher focus passes through
    expect(bundle.teacher_focus).toBe("DRQ-2A shutdown risk");

    // Student slice has curated keys (not the whole IEP)
    expect(Object.keys(bundle.student).sort()).toEqual([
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

    // Lesson slice is the requested segment
    expect(bundle.lesson.segment).toBe("during_reading");

    // Both frameworks present
    expect(bundle.frameworks.udl).toBeDefined();
    expect(bundle.frameworks.accommodation_strategies).toBeDefined();

    // Per-student output instructions: every cue is embedded verbatim
    for (const cue of bundle.student.teacher_quick_reference.behavioral_warning_signs) {
      expect(bundle.output_instructions).toContain(cue);
    }
    for (const s of bundle.student.teacher_quick_reference.preferred_calming_strategies) {
      expect(bundle.output_instructions).toContain(s);
    }
  });

  it("returns the FULL lesson when no segment is provided", async () => {
    const r = await client.callTool({
      name: "generate_modifications",
      arguments: { student_id: "jasmine", lesson_id: "community" },
    });
    const bundle = JSON.parse((r.content as Array<{ text: string }>)[0].text);
    expect(bundle.lesson.segment).toBe("full");
    expect(bundle.lesson.metadata).toBeDefined();
    expect(bundle.lesson.paragraphs).toBeInstanceOf(Array);
    expect(bundle.lesson.discussion).toBeDefined();
  });

  it("returns isError on unknown lesson id", async () => {
    const r = await client.callTool({
      name: "generate_modifications",
      arguments: { student_id: "jasmine", lesson_id: "no-such-lesson" },
    });
    expect(r.isError).toBe(true);
    expect((r.content as Array<{ text: string }>)[0].text).toMatch(/No lesson/);
  });
});

describe("resource: iep://jasmine", () => {
  it("returns the full structured IEP as JSON", async () => {
    const r = await client.readResource({ uri: "iep://jasmine" });
    const text = (r.contents[0] as { text: string }).text;
    const parsed = JSON.parse(text);
    expect(parsed.id).toBe("jasmine");
    expect(parsed.student.first_name).toBe("Jasmine");
    expect(parsed.teacher_quick_reference.behavioral_warning_signs).toBeInstanceOf(Array);
  });
});

describe("resource: lesson://community", () => {
  it("returns the full structured lesson as JSON", async () => {
    const r = await client.readResource({ uri: "lesson://community" });
    const parsed = JSON.parse((r.contents[0] as { text: string }).text);
    expect(parsed.id).toBe("community");
    expect(parsed.metadata.standard).toBe("RI.7.2");
    expect(parsed.text.paragraphs.length).toBeGreaterThan(0);
  });
});
