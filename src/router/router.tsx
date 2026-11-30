import {
	createRootRoute,
	createRoute,
	createRouter,
} from "@tanstack/react-router";

import { App } from "@/App";
import { Circuit } from "@/pages/Circuit";
import { Circuits } from "@/pages/Circuits";
import { Compare } from "@/pages/Compare";
import { Driver } from "@/pages/Driver";
import { Drivers } from "@/pages/Drivers";
import { Home } from "@/pages/Home";
import { NotFound } from "@/pages/NotFound";
import { Standings } from "@/pages/Standings";
import { Team } from "@/pages/Team";
import { Teams } from "@/pages/Teams";
import type { TCompareSearch } from "@/types/compare";
import { ROUTES } from "@/utils/constants";

const rootRoute = createRootRoute({
	component: () => <App />,
});

const routeTree = rootRoute.addChildren([
	createRoute({
		getParentRoute: () => rootRoute,
		path: ROUTES.HOME,
		component: () => <Home />,
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: ROUTES.STANDINGS,
		component: () => <Standings />,
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: ROUTES.TEAMS,
		component: () => <Teams />,
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: ROUTES.TEAM,
		component: () => <Team />,
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: ROUTES.DRIVERS,
		component: () => <Drivers />,
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: ROUTES.COMPARE,
		// Any other parameter, or one that is not a slug, is dropped
		validateSearch: (search: Record<string, unknown>): TCompareSearch => ({
			a: typeof search.a === "string" ? search.a : undefined,
			b: typeof search.b === "string" ? search.b : undefined,
		}),
		component: () => <Compare />,
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: ROUTES.DRIVER,
		component: () => <Driver />,
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: ROUTES.CIRCUITS,
		component: () => <Circuits />,
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: ROUTES.CIRCUIT,
		component: () => <Circuit />,
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: "*",
		component: () => <NotFound />,
	}),
]);

export const router = createRouter({
	routeTree,
	scrollRestoration: true,
	// Overrides the smooth scroll of the page, the new page shows up already in place
	scrollRestorationBehavior: "instant",
	defaultViewTransition: true,
});

declare module "@tanstack/react-router" {
	interface Register {
		router: typeof router;
	}
}
