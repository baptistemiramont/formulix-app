/* global window, document, localStorage */
// Sets the theme before the first paint to avoid a flash, mirrors useTheme.
// A file of its own rather than inline: the content security policy runs no inline script.
(function () {
	let stored = null;
	try {
		stored = localStorage.getItem("formulix-theme");
	} catch {
		// Storage unavailable: the system's theme applies
	}
	const isDark =
		stored === "dark" ||
		(stored !== "light" &&
			window.matchMedia("(prefers-color-scheme: dark)").matches);
	document.documentElement.dataset.theme = isDark ? "dark" : "light";
	document
		.querySelector("meta[name=theme-color]")
		.setAttribute("content", isDark ? "#0D0D12" : "#F2F2F4");
})();
