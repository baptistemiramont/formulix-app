import {
	createRootRoute,
	createRoute,
	createRouter,
	lazyRouteComponent,
} from "@tanstack/react-router";

import { App } from "@/App";
import type { TCompareSearch } from "@/types/compare";
import { ROUTES } from "@/utils/constants";

const rootRoute = createRootRoute({
	component: () => <App />,
});

// Each page is a chunk of its own, loaded when its route is reached: the first visit only downloads the page it opens
const routeTree = rootRoute.addChildren([
	createRoute({
		getParentRoute: () => rootRoute,
		path: ROUTES.HOME,
		component: lazyRouteComponent(() => import("@/pages/Home"), "Home"),
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: ROUTES.STANDINGS,
		component: lazyRouteComponent(() => import("@/pages/Standings"), "Standings"),
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: ROUTES.TEAMS,
		component: lazyRouteComponent(() => import("@/pages/Teams"), "Teams"),
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: ROUTES.TEAM,
		component: lazyRouteComponent(() => import("@/pages/Team"), "Team"),
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: ROUTES.DRIVERS,
		component: lazyRouteComponent(() => import("@/pages/Drivers"), "Drivers"),
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: ROUTES.COMPARE,
		// Any other parameter, or one that is not a slug, is dropped
		validateSearch: (search: Record<string, unknown>): TCompareSearch => ({
			a: typeof search.a === "string" ? search.a : undefined,
			b: typeof search.b === "string" ? search.b : undefined,
		}),
		component: lazyRouteComponent(() => import("@/pages/Compare"), "Compare"),
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: ROUTES.DRIVER,
		component: lazyRouteComponent(() => import("@/pages/Driver"), "Driver"),
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: ROUTES.CIRCUITS,
		component: lazyRouteComponent(() => import("@/pages/Circuits"), "Circuits"),
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: ROUTES.CIRCUIT,
		component: lazyRouteComponent(() => import("@/pages/Circuit"), "Circuit"),
	}),
	createRoute({
		getParentRoute: () => rootRoute,
		path: "*",
		component: lazyRouteComponent(() => import("@/pages/NotFound"), "NotFound"),
	}),
]);

export const router = createRouter({
	routeTree,
	scrollRestoration: true,
	// Overrides the smooth scroll of the page, the new page shows up already in place
	scrollRestorationBehavior: "instant",
	defaultViewTransition: true,
	// A page's chunk loads as soon as a link to it is hovered or touched: navigating never waits for it
	defaultPreload: "intent",
});

declare module "@tanstack/react-router" {
	interface Register {
		router: typeof router;
	}
}
