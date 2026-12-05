<div align="center">
  <img src="public/favicon.svg" alt="Formulix icon" width="112" height="112">
  <h1>Formulix</h1>
  <p>
    <strong>Your ultimate F1 companion.</strong><br>
    Drivers, teams and circuits from more than 70 years of Formula 1, in a web app you can install.
  </p>
  <p>
    <a href="https://formulix.baptistemiramont.fr"><strong>Open the app</strong></a>
    ·
    <a href="#features">Features</a>
    ·
    <a href="#getting-started">Getting started</a>
  </p>
  <p>
    <a href="https://github.com/baptistemiramont/formulix-app/actions/workflows/deploy.yml"><img alt="Deploy status" src="https://github.com/baptistemiramont/formulix-app/actions/workflows/deploy.yml/badge.svg"></a>
    <img alt="React" src="https://img.shields.io/badge/React-18-20232A?logo=react&logoColor=61DAFB">
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white">
    <img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white">
    <img alt="Installable PWA" src="https://img.shields.io/badge/PWA-installable-15151E?logo=pwa&logoColor=white">
  </p>
</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/home-dark.webp">
  <img alt="Formulix home page" src=".github/readme/home-light.webp">
</picture>

## Features

- **Home**: the next Grand Prix with its layout, its race start in the device's time zone, a countdown and the reminders at hand, then the leaders of the current championships, Formula 1 since 1950 in numbers and its all-time records.
- **Standings**: the drivers' and constructors' championships of the current season, then of every season before it, back to 1950 for the drivers and 1958 for the constructors, the top three on a podium, then everyone's points after each round, the top five lit up in their team colours and any other a tap away.
- **Drivers**: every driver who started a Grand Prix since 1950, with their stats, identity and teams, a chart of their championship position season by season, and their points after each round of any of their seasons, beside their teammate and against the field. The list searches by name and filters by current team, nationality and world champions.
- **Driver comparison**: two drivers side by side, opened from the drivers' list or a driver's page: their career figures, their championship position season by season and their wins and podiums GP start after GP start, the pair kept in the link to share it.
- **Teams**: every team since 1950 with its titles, successive identities, its current drivers, its former drivers still racing and those who stopped, a page at a time, its constructors' championship position season by season, and its points after each round of any of its seasons, against the field. The list searches by name and filters by status and constructors' champions.
- **Circuits**: the layout and stats of each circuit, with the winner, team and pole position of every Grand Prix it hosted. The list searches by name, city or country and filters by status and country, as cards or on a world map in the app's theme: a dot per circuit, red when it is on the latest calendar, which opens its card. The map zooms with a pinch, the wheel or its buttons, and moves with a drag.
- **Searchable lists**: drivers, teams and circuits come 24 to a page, searched and filtered by the API, with the count of what is left; each list finds its search, filters and page again on the way back.
- **Grand Prix reminders**: a push notification three days before each Grand Prix, at 10 am in the device's time zone.
- **Light, dark or system theme**, in a visual identity drawn from Formula 1: F1 red, carbon, the wide Saira typeface and team colours.
- **Works offline**: from the first visit, every driver, team and circuit page, the standings of every season, the records, the lists as they open and the circuits' map stay on the device, with the teams' logos and the drivers' cutouts; a photo once its page was seen. A search made online stays too; another one waits for the connection.
- **Installable app** on iOS, Android and desktop, edge to edge, with haptic feedback on key gestures: an install button where the browser allows it, the steps to follow on an iPhone, shortcuts to the standings and lists on a long press of the icon.
- **Share** a driver, team or circuit page from the device's share sheet, or copy its link.
- **New versions** wait for a tap on Reload, rather than reloading the app under the visitor's fingers.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/screens-dark.webp">
  <img alt="Drivers list, driver page and circuit page on a phone" src=".github/readme/screens-light.webp">
</picture>

## Tech stack

| Area | Tools |
| --- | --- |
| UI | [React](https://react.dev), [TypeScript](https://www.typescriptlang.org) |
| Routing and data | [TanStack Router](https://tanstack.com/router), [TanStack Query](https://tanstack.com/query), [Zod](https://zod.dev) |
| Styling | [Panda CSS](https://panda-css.com), [Saira](https://fonts.google.com/specimen/Saira) |
| Animation | [GSAP](https://gsap.com) |
| Build and PWA | [Vite](https://vite.dev), [Vite PWA](https://vite-pwa-org.netlify.app) |
| Quality | [ESLint](https://eslint.org), TypeScript in strict mode, [Vitest](https://vitest.dev) |
| Delivery | GitHub Actions, nginx |

## Getting started

The app reads its data from the [Formulix API](https://github.com/baptistemiramont/formulix-api), a separate service: running it locally takes the API's URL and its key.

Requirements: Node.js 24, as `.nvmrc` gives it, and npm.

1. Set the environment variables:

    ```sh
    cp .env.example .env
    ```

    | Variable | Description |
    | --- | --- |
    | `VITE_API_URL` | Base URL of the Formulix API |
    | `VITE_API_KEY` | Key sent with every API request |

2. Install the dependencies:

    ```sh
    npm install
    ```

3. Start the development server:

    ```sh
    npm run dev
    ```

    The app runs at [http://localhost:1111](http://localhost:1111).

4. Add the pre-commit hook, which runs ESLint on staged files:

    ```sh
    cp git/pre-commit .git/hooks
    ```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check, then production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint over the whole project |
| `npm run prepare` | Generate Panda CSS's `styled-system/`, as `npm install` does on its own |
| `npm test` | The tests of the pure functions in `src/utils`, with Vitest |
| `npm run build-circuit-layouts` | Redraw the circuit layouts in `src/assets/circuits` |
| `npm run build-world-map` | Redraw the land and borders of the circuits' map in `src/assets/world-map.json`, from Natural Earth |

## Project structure

```text
src/
├── api/          Requests to the Formulix API, validated with Zod
├── assets/       Circuit layouts, world map, the Saira typeface and the default team image
├── components/   Reusable components: cards, form fields, charts, theme switcher…
├── contexts/     Reminders context
├── hooks/        Data fetching, theme, reminders, media queries
├── layouts/      Header, footer and page shell
├── pages/        One component per route
├── providers/    Reminders provider
├── router/       Route tree
├── styles/       Shared style objects
├── types/        Types of the API's answers and their Zod schemas
├── utils/        Helpers and constants, with the tests of the pure functions
└── sw.ts         Service worker: the app, the API's answers and images kept for offline
public/           Icon source, theme script, reminders for the service worker, install screenshots and shortcut icons
scripts/          Circuit layout and world map generation, and the pre-commit lint
git/              Pre-commit hook
```

## Deployment

Every pull request and every push to `main` run the checks: an audit that turns down any known vulnerability of the production dependencies, moderate ones included, ESLint, the tests, and the build, type-checked in strict mode. Once they pass, a push to `main` builds the app with its production settings and publishes `dist/` to the server over rsync, then installs the nginx virtual host, [`site.nginx`](site.nginx), and reloads nginx.

- The deployment builds the app with the `.env` the `ENV_VARS` repository variable holds, and reaches the server as `ubuntu` with the `SERVER_SSH_KEY` and `SERVER_IP` repository secrets.
- The workflows get a read-only token and use actions pinned to a commit. Dependabot only opens pull requests for security updates, of the dependencies and of the actions, the deployment's own included. The deployment checks the server's host key against the `SERVER_HOST_KEY` repository secret, the line `cat /etc/ssh/ssh_host_ed25519_key.pub` prints on the server; without it, it trusts the key the server presents and warns about it.
- The virtual host goes to the path the `NGINX_SITE_PATH` repository variable gives, the file nginx reads on the server; without it, the step is skipped with a warning. Should `nginx -t` turn the new one down, the previous one comes back and the deployment fails. The `ubuntu` user needs `sudo` without a password for `cp`, `rm`, `test`, `nginx -t` and `systemctl reload nginx`.
- nginx sends the security headers on every answer, among them a content security policy that only lets the page load from the app itself, the API and Iconify, for the flags and icons. No script runs inline: the theme is set by `public/theme.js`, and Zod validates without probing for `eval` (`src/utils/zod.ts`).
- Vite's hashed files in `/assets/` are kept for a year as immutable, every other file is checked again on each load.

## Credits

- Circuit layouts drawn from [bacinger/f1-circuits](https://github.com/bacinger/f1-circuits) (MIT, see [`src/assets/circuits/LICENSE.md`](src/assets/circuits/LICENSE.md)).
- [Saira](https://fonts.google.com/specimen/Saira) typeface by Omnibus-Type, under the SIL Open Font License.
- World map drawn from [Natural Earth](https://www.naturalearthdata.com), in the public domain.
- Icons from [Material Design Icons](https://pictogrammers.com/library/mdi/) and flags from [flag-icons](https://github.com/lipis/flag-icons) (MIT), through [Iconify](https://iconify.design).

## Licence

The code is released under the [MIT License](LICENSE). It does not cover:

- the circuit layouts, under bacinger/f1-circuits' MIT licence, and the Saira typeface, under the SIL Open Font License ([`src/assets/fonts/Saira/OFL.txt`](src/assets/fonts/Saira/OFL.txt));
- the default team image, a tyre bearing Pirelli's marks;
- the Formulix name and icon, and the screenshots, which show logos and photos of their owners.

## Disclaimer

Formulix is an independent fan project. It is not affiliated with, endorsed by, or associated with Formula One, the FIA, or any official Formula 1 team, sponsor, driver or organisation. All logos, names, images and brand references belong to their respective owners.

---

<p align="center">Made by <a href="https://baptistemiramont.fr">Baptiste Miramont</a></p>
