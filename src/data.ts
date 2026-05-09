import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";
import type { z } from "zod";
import {
  IEPSchema,
  LessonSchema,
  FrameworkSchema,
  type IEP,
  type Lesson,
  type Framework,
} from "./schemas.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_DATA_ROOT = resolve(__dirname, "..", "data");

/**
 * Load + validate every .json file in a directory against `schema`.
 *
 * Invariant: a successful return means every file matched the schema. A
 * malformed file throws at startup with a precise path → reason. This is the
 * fail-fast contract that lets a curator add a new student JSON, restart the
 * server, and immediately see what's missing.
 *
 * Exported (in addition to the module-level Maps below) so tests can drive it
 * with synthetic fixtures in tmp directories without polluting production data.
 */
export function loadDir<T extends { id: string }>(
  dir: string,
  schema: z.ZodType<T>,
  /** Used only in error messages so curators see something familiar like 'data/students/' */
  errorLabel?: string,
): Map<string, T> {
  const label = errorLabel ?? dir;
  const map = new Map<string, T>();
  for (const file of readdirSync(dir)) {
    if (!file.endsWith(".json")) continue;
    const path = join(dir, file);
    const raw = JSON.parse(readFileSync(path, "utf-8"));
    const result = schema.safeParse(raw);
    if (!result.success) {
      const issues = result.error.issues
        .map((i) => `  - ${i.path.join(".") || "(root)"}: ${i.message}`)
        .join("\n");
      throw new Error(
        `Invalid data in ${label}/${file}:\n${issues}\nFix the JSON and restart.`,
      );
    }
    if (map.has(result.data.id)) {
      throw new Error(
        `Duplicate id '${result.data.id}' in ${label}/. ` +
          `Each file's "id" field must be unique.`,
      );
    }
    map.set(result.data.id, result.data);
  }
  return map;
}

// ─── Module-level production data ──────────────────────────────────────────
// Loaded once at server startup. Throws if any data file is malformed.

export const students: Map<string, IEP> = loadDir<IEP>(
  join(DEFAULT_DATA_ROOT, "students"),
  IEPSchema,
  "data/students",
);
export const lessons: Map<string, Lesson> = loadDir<Lesson>(
  join(DEFAULT_DATA_ROOT, "lessons"),
  LessonSchema,
  "data/lessons",
);
export const frameworks: Map<string, Framework> = loadDir<Framework>(
  join(DEFAULT_DATA_ROOT, "frameworks"),
  FrameworkSchema,
  "data/frameworks",
);

if (students.size === 0) throw new Error("No students loaded from data/students/");
if (lessons.size === 0) throw new Error("No lessons loaded from data/lessons/");
if (frameworks.size === 0) throw new Error("No frameworks loaded from data/frameworks/");
