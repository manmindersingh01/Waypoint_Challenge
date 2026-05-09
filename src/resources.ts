import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { students, lessons, frameworks } from "./data.js";

export function registerResources(server: McpServer): void {
  for (const [id, iep] of students) {
    server.registerResource(
      `iep-${id}`,
      `iep://${id}`,
      {
        title: `IEP — ${iep.student.name}`,
        description: `Structured IEP for ${iep.student.name} (Grade ${iep.student.grade}, ${iep.disability.primary}). Includes present levels, accommodations, modifications, goals, services, and a teacher quick reference.`,
        mimeType: "application/json",
      },
      async (uri) => ({
        contents: [
          {
            uri: uri.href,
            mimeType: "application/json",
            text: JSON.stringify(iep, null, 2),
          },
        ],
      }),
    );
  }

  for (const [id, lesson] of lessons) {
    server.registerResource(
      `lesson-${id}`,
      `lesson://${id}`,
      {
        title: `Lesson — ${lesson.metadata.title}`,
        description: `${lesson.metadata.unit}, Lesson ${lesson.metadata.lesson_number}/${lesson.metadata.lesson_total}. Grade ${lesson.metadata.grade} ${lesson.metadata.subject}. Standard ${lesson.metadata.standard}. ${lesson.metadata.duration_min} minutes.`,
        mimeType: "application/json",
      },
      async (uri) => ({
        contents: [
          {
            uri: uri.href,
            mimeType: "application/json",
            text: JSON.stringify(lesson, null, 2),
          },
        ],
      }),
    );
  }

  for (const [id, fw] of frameworks) {
    server.registerResource(
      `framework-${id}`,
      `framework://${id}`,
      {
        title: `Framework — ${fw.name}`,
        description: `Pedagogical framework reference: ${fw.name}. Use to ground modification suggestions in established practice.`,
        mimeType: "application/json",
      },
      async (uri) => ({
        contents: [
          {
            uri: uri.href,
            mimeType: "application/json",
            text: JSON.stringify(fw, null, 2),
          },
        ],
      }),
    );
  }
}
