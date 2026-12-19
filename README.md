# Erik Nicolas Gomez

Astro builds the static portfolio for eriknicolasgomez.com.
The page lives in `src/pages/index.astro`. The particle scenes and interactive device demos
live in `src/portfolio.js`, with styles in `src/site.css` and local assets in `public/`.

## Local development

Use the Node version in `.nvmrc`, then run `npm ci` and `npm run dev`.
Run `npm run build` and `npm run preview` to check the static output in `dist/`.

## Publishing

For the initial migration, set the GitHub Pages source to **GitHub Actions**
and confirm the custom domain matches `public/CNAME`.
Pull requests targeting main run the build. Pushes to main and manual workflow runs
on main deploy the built site.

See [icon history and approved artwork](design/icons/README.md) for the design rounds, references and export instructions.
