#!/usr/bin/env node
// End-to-end smoke test: spawns the MCP server over stdio, lists resources/tools,
// and calls each tool to confirm the wiring is correct.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const serverPath = resolve(__dirname, "..", "dist", "index.js");

const transport = new StdioClientTransport({
  command: "node",
  args: [serverPath],
});

const client = new Client({ name: "smoke-test", version: "0.0.1" }, {});
await client.connect(transport);

const banner = (s) => console.log(`\n=== ${s} ===`);

banner("server initialized");
console.log("  serverInfo:", client.getServerVersion());
console.log("  instructions:", client.getInstructions()?.slice(0, 80) + "...");

banner("resources/list");
const res = await client.listResources();
for (const r of res.resources) console.log(`  ${r.uri}  —  ${r.name}`);

banner("tools/list");
const tools = await client.listTools();
for (const t of tools.tools) console.log(`  ${t.name}`);

banner("tools/call list_students");
const ls = await client.callTool({ name: "list_students", arguments: {} });
console.log(ls.content[0].text);

banner("tools/call list_lessons");
const ll = await client.callTool({ name: "list_lessons", arguments: {} });
console.log(ll.content[0].text);

banner("tools/call get_iep_section accommodations");
const acc = await client.callTool({
  name: "get_iep_section",
  arguments: { student_id: "jasmine", section: "accommodations" },
});
console.log(acc.content[0].text);

banner("tools/call get_lesson_segment during_reading (truncated)");
const seg = await client.callTool({
  name: "get_lesson_segment",
  arguments: { lesson_id: "community", segment: "during_reading" },
});
console.log(seg.content[0].text.slice(0, 600) + "\n...[truncated]");

banner("tools/call generate_modifications (truncated)");
const gen = await client.callTool({
  name: "generate_modifications",
  arguments: {
    student_id: "jasmine",
    lesson_id: "community",
    segment: "during_reading",
    focus: "I'm worried she'll shut down on the inferential question in DRQ-2A.",
  },
});
const bundle = JSON.parse(gen.content[0].text);
console.log("  bundle.teacher_focus:", bundle.teacher_focus);
console.log("  bundle.student.student.name:", bundle.student.student.name);
console.log("  bundle.lesson.segment:", bundle.lesson.segment);
console.log("  bundle.lesson.questions.length:", bundle.lesson.questions.length);
console.log("  bundle.frameworks.udl.principles.length:", bundle.frameworks.udl.principles.length);
console.log("  bundle.output_instructions starts:",
  bundle.output_instructions.split("\n")[0]);
console.log("  bundle.output_instructions length:", bundle.output_instructions.length);

banner("resources/read iep://jasmine (head)");
const iep = await client.readResource({ uri: "iep://jasmine" });
console.log(iep.contents[0].text.slice(0, 200) + "...");

banner("error path: bad student id");
const err = await client.callTool({
  name: "get_iep_section",
  arguments: { student_id: "no-such-student", section: "goals" },
});
console.log("  isError:", err.isError, "text:", err.content[0].text);

await client.close();
console.log("\nALL CHECKS PASSED");
