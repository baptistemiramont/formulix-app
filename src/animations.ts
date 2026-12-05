const commonSettings = {
	duration: 1.5,
	ease: "power3.out",
	opacity: 0,
};

export const fromSettings = {
	left: {
		...commonSettings,
		x: "-100vw",
	},
	right: {
		...commonSettings,
		x: "100vw",
	},
	top: {
		...commonSettings,
		y: "-200px",
	},
	bottom: {
		...commonSettings,
		y: "200px",
	},
};
