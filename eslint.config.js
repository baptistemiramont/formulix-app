import js from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import { defineConfig, globalIgnores } from "eslint/config";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig([
	// Built or generated: what is linted is their source
	globalIgnores(["dist", "dev-dist", "styled-system"]),
	js.configs.recommended,
	tseslint.configs.recommended,
	{
		plugins: {
			"@stylistic": stylistic,
			"react-hooks": reactHooks,
			"react-refresh": reactRefresh,
			"simple-import-sort": simpleImportSort,
		},
		rules: {
			"react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
			// Not yet the plugin's preset: its React Compiler rules wait for the pages to stop copying their queries into state
			"react-hooks/exhaustive-deps": "error",
			"react-hooks/rules-of-hooks": "error",
			"@typescript-eslint/no-unused-vars": [
				"error",
				{
					argsIgnorePattern: "^_",
					varsIgnorePattern: "^_",
				},
			],
			"@typescript-eslint/explicit-function-return-type": [
				"error",
				{
					allowExpressions: true,
				},
			],
			"@typescript-eslint/no-explicit-any": "error",
			"@typescript-eslint/no-non-null-assertion": "error",
			"@stylistic/quotes": ["error", "double"],
			"@stylistic/semi": ["error", "always"],
			"no-console": ["warn", { allow: ["warn", "error"] }],
			"no-debugger": "error",
			eqeqeq: ["error", "always"],
			"no-var": "error",
			"prefer-const": "error",
			"no-duplicate-imports": "error",
			"simple-import-sort/imports": [
				"error",
				{
					groups: [
						// Side effects first: the settings they make apply to the modules imported after them
						["^\\u0000"],
						["^react$", "^react-dom$"],
						["^@?\\w"],
						["^@/"],
						["^\\.\\.(?!/?$)", "^\\.\\./?$"],
						["^\\./(?=.*/)(?!/?$)", "^\\.(?!/?$)", "^\\./?$"],
						["^.+\\.css$"],
					],
				},
			],
			"sort-imports": [
				"error",
				{
					ignoreCase: true,
					ignoreDeclarationSort: true,
					ignoreMemberSort: false,
				},
			],
		},
	},
	{
		// Only the app runs in a browser: elsewhere, a browser global would hide an undeclared variable
		files: ["src/**"],
		languageOptions: {
			globals: globals.browser,
		},
	},
	{
		// Read by Node.js when the tools start, never bundled
		files: ["*.config.{js,cjs,ts}"],
		languageOptions: {
			globals: globals.node,
		},
	},
	{
		// One-off Node scripts, run by hand and not bundled: plain JavaScript, without type annotations
		files: ["scripts/**/*.js"],
		languageOptions: {
			globals: globals.node,
		},
		rules: {
			"@typescript-eslint/explicit-function-return-type": "off",
			"no-console": "off",
		},
	},
	{
		// Served as is, not bundled: the reminders the service worker imports, and the theme script, which declares the page's globals it reads
		// Plain JavaScript, without type annotations
		files: ["public/**/*.js"],
		languageOptions: {
			globals: globals.serviceworker,
		},
		rules: {
			"@typescript-eslint/explicit-function-return-type": "off",
		},
	},
]);
