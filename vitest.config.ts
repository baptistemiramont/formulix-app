import * as path from "path";
import { defineConfig } from "vitest/config";

// The tests cover pure functions: Vite's alias without its plugins, which only the app needs
export default defineConfig({
	resolve: {
		alias: [{ find: "@", replacement: path.resolve(import.meta.dirname, "src") }],
	},
	test: {
		include: ["src/**/*.test.ts"],
		env: {
			// Behind UTC, where a calendar day read as a local date would slip to the day before
			TZ: "America/Los_Angeles",
		},
	},
});
