# Erik Nicolas Gomez

Astro builds the static portfolio for eriknicolasgomez.com.
The page lives in `src/pages/index.astro`. The particle scenes and interactive device demos
live in `src/portfolio.js`, with styles in `src/site.css` and local assets in `public/`.

## Local development

Use Node from `.nvmrc` and the npm version in `package.json` (packageManager), then run `npm ci` and `npm run dev`.
Run `npm run build` and `npm run preview` to check the static output in `dist/`.

The SVGO overrides select the patched css-what parser and matching css-select release.
Recheck them when upgrading Astro or SVGO. The theme preference uses a first-party
cookie shared between the portfolio and blog, with dark mode as the default.

## Publishing

For the initial migration, set the GitHub Pages source to **GitHub Actions**
and confirm the custom domain matches `public/CNAME`.
Pull requests targeting main run the build. Pushes to main and manual workflow runs
on main deploy the built site.

See [icon history and approved artwork](design/icons/README.md) for the design rounds, references and export instructions.
