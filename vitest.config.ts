import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Co-located unit tests (src/**/*.test.ts) and integration tests under src/__tests__/
    include: ["src/**/*.test.ts", "src/__tests__/**/*.test.ts"],
    testTimeout: 10_000,
    // Coverage is opt-in via `npm run test:coverage`.
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["src/**/*.ts"],
      exclude: [
        "src/**/*.test.ts",
        "src/__tests__/**",
        "src/__fixtures__/**",
        "src/types.ts", // pure re-exports
      ],
    },
  },
});
