# 📁 Project Structure (Feature-based / Modular Architecture)

The frontend (`src/`) is organised **by feature**: everything a feature needs (pages, components,
hooks, services, utils, styles) lives in one folder. Code used by many features lives in `shared/`.
App wiring (root component, router, page layouts) lives in `app/`.

```
src/
├── app/
│   ├── layouts/
│   ├── router/
│   ├── App.css
│   ├── App.js
│   └── App.test.js
├── features/
│   ├── about/
│   │   ├── components/   (11 files)
│   │   └── pages/   (1 files)
│   ├── admin/
│   │   ├── components/   (12 files)
│   │   ├── hooks/   (1 files)
│   │   ├── layout/   (1 files)
│   │   └── pages/   (10 files)
│   ├── auth/
│   │   ├── components/   (5 files)
│   │   ├── context/   (1 files)
│   │   ├── pages/   (3 files)
│   │   ├── services/   (1 files)
│   │   └── utils/   (1 files)
│   ├── blog/
│   │   ├── components/   (25 files)
│   │   ├── docs/   (2 files)
│   │   ├── hooks/   (3 files)
│   │   ├── pages/   (3 files)
│   │   ├── services/   (2 files)
│   │   └── styles/   (2 files)
│   ├── chat/
│   │   ├── components/   (9 files)
│   │   ├── context/   (2 files)
│   │   └── services/   (1 files)
│   ├── contact/
│   │   ├── components/   (2 files)
│   │   └── pages/   (1 files)
│   ├── gallery/
│   │   ├── components/   (5 files)
│   │   ├── data/   (1 files)
│   │   └── pages/   (2 files)
│   ├── home/
│   │   ├── components/   (8 files)
│   │   ├── pages/   (2 files)
│   │   └── styles/   (1 files)
│   ├── my-services/
│   │   └── components/   (2 files)
│   ├── navigation/
│   │   └── components/   (2 files)
│   ├── portfolio/
│   │   ├── components/   (15 files)
│   │   ├── data/   (1 files)
│   │   ├── docs/   (1 files)
│   │   ├── hooks/   (1 files)
│   │   ├── pages/   (6 files)
│   │   └── utils/   (1 files)
│   ├── resume/
│   │   ├── components/   (5 files)
│   │   └── pages/   (2 files)
│   ├── skills/
│   │   └── components/   (5 files)
│   └── testimonials/
│       ├── components/   (3 files)
│       ├── hooks/   (1 files)
│       ├── pages/   (1 files)
│       └── services/   (1 files)
├── shared/
│   ├── assets/
│   ├── components/
│   │   ├── editor/   (4 files)
│   │   ├── ui/   (4 files)
│   │   └── viewers/   (1 files)
│   ├── config/
│   ├── hooks/
│   ├── performance/
│   ├── services/
│   ├── theme/
│   └── utils/
├── index.css
├── index.js
├── reportWebVitals.js
├── serviceWorker.js
├── serviceWorkerRegistration.js
└── setupTests.js
```

(See `MIGRATION_MAP.md` for the exact old → new path of every file.)

## Layers & dependency rule

```
app  ──►  features  ──►  shared
```

- **`shared/`** – generic, feature-agnostic code (UI primitives, editors, hooks, API client, theme, config, utils).
  It must **never** import from `features/` or `app/`.
- **`features/<name>/`** – one business feature. A feature may import from `shared/` and (when really needed)
  from another feature's public files, but never from `app/`.
- **`app/`** – composes everything: `App.js`, the router, and the page layouts (`MainLayout`, `Footer`).

Current cross-feature dependencies (checked automatically, no circular imports):
`admin → auth, blog, testimonials` · `blog → auth` · `chat → auth` · `testimonials → auth` ·
`gallery → portfolio` · `home → contact, my-services, portfolio, resume, skills` · `navigation → auth, admin`.

## Inside a feature

```
features/<name>/
├── pages/        # routed screens (what the router renders)
├── components/   # UI pieces used by that feature's pages
├── hooks/        # feature-specific React hooks
├── services/     # API calls / business logic
├── context/      # React context providers
├── utils/        # helpers
├── styles/       # CSS files
├── data/         # static data / json
└── docs/         # feature notes (md)
```

Only create the sub-folders you need.

## Import conventions

`jsconfig.json` sets `"baseUrl": "src"`, so:

```js
// across features / from shared  → absolute (never breaks when a file moves inside its own feature)
import { useAuth } from "/src/features/auth/context/AuthContext.js";
import { useDataFetching } from "shared/hooks/useDataFetching";

// inside the same feature        → relative
import BlogCard from "../components/BlogCard";
```

## Adding a new feature

1. Create `src/features/<new-feature>/pages|components|services|...`.
2. Import `shared/...` freely; import other features only if needed.
3. Register the page in `src/app/router/router.js`.

## Notes

- `src/index.js` stays at the `src/` root (required by Create React App) together with `index.css`,
  `reportWebVitals.js`, `serviceWorker*.js`, `setupTests.js`.
- `legacy/` sub-folders hold duplicate files that used to share a name with another file.
- Files marked **unused** in `MIGRATION_MAP.md` are not imported by the running app. They were kept
  (nothing was deleted) so you can review and remove them yourself.
- `public/` is unchanged (apart from the added Bangla/English Google Fonts in `index.html`) because
  its files are referenced by URL strings (`/files/...`, `/pdf.worker.min.js`, …).

## Other project files

Backend notes, deployment guides and tooling files (`firebase.json`, `tailwind.config.js`,
`postcss.config.js`, `jest.config.js`, …) are unchanged except `jest.config.js` (`modulePaths`) and the
new `jsconfig.json`.
