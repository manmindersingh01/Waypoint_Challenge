#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerResources } from "./resources.js";
import { registerTools } from "./tools.js";

async function main() {
  const server = new McpServer(
    {
      name: "waypoint-iep-mcp",
      version: "0.1.0",
    },
    {
      instructions: [
        "This server helps a teacher turn a generic lesson plan into a student-specific version that respects an IEP.",
        "",
        "Typical flow:",
        "  1. list_students / list_lessons (discovery)",
        "  2. Read the iep:// and lesson:// resources for full context, OR",
        "     use get_iep_section / get_lesson_segment to pull focused slices.",
        "  3. Call generate_modifications(student_id, lesson_id, segment?, focus?) — this",
        "     returns a curated bundle (relevant IEP slices + lesson slice + UDL framework",
        "     + accommodation playbook) plus Markdown output instructions BUILT FROM THIS",
        "     STUDENT'S IEP. Their actual behavioral warning signs, preferred calming",
        "     strategies, and what-to-avoid list are injected verbatim. Produce the",
        "     Markdown teacher-handout document described in the bundle's",
        "     'output_instructions' as your reply — no preamble, no JSON, no fenced code",
        "     blocks around the document.",
        "",
        "Every modification you produce MUST be grounded in (a) a specific IEP element,",
        "(b) a specific lesson anchor (paragraph N / DRQ id / MCQ id / segment), and",
        "(c) a UDL checkpoint from framework://udl. The output template enforces this with",
        "a final 'Appendix — grounding' table.",
      ].join("\n"),
    },
  );

  registerResources(server);
  registerTools(server);

  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("[waypoint-iep-mcp] fatal:", err);
  process.exit(1);
});
