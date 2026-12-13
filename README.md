# Sarth Yambal — Developer Portfolio

A one-page developer portfolio built with React, Vite, Tailwind CSS, and Framer Motion. It includes a light/dark theme, responsive navigation, project previews and case studies, proof-backed skills, a filterable credential ledger, and a Formspree-ready contact form.

## Run locally

1. Install Node.js 20 or newer.
2. Install dependencies with `npm install`.
3. Start the development server with `npm run dev`.
4. Create a production build with `npm run build`.

## Edit portfolio content

All profile and portfolio data lives in `src/data/portfolio.js`. Update text, social links, project descriptions and case studies, skill proofs, timeline entries, credential metadata, and placeholder links there. Components read from this file, so routine content edits do not require component changes.

Add these personal assets when ready:

- `public/sarth.jpg` — your portrait, used in the hero, About section, Skills profile card, navbar, and Open Graph preview.
- `public/resume.pdf` — your supplied resume, served by the Resume buttons. Replace this file when you update your resume.
- Credential images and verification URLs — set `image` and `url` for each entry under `certs` in `src/data/portfolio.js`.
- Project live demo URLs — set `demo` for each project in the same data file. Project preview panels are conceptual until real screenshots are available.
- Formspree endpoint — replace `formspreeEndpoint` in `src/data/portfolio.js` with your form endpoint.

The social preview graphic is `public/og-image.svg` (1200 × 630).

## Deploy on GitHub Pages

This project ships with a ready-to-use workflow at `.github/workflows/deploy.yml`. Pushing to `main` builds the site and publishes it to GitHub Pages.

1. Create a repository on GitHub (for example `sarth-portfolio`) and push this project to it, with `main` as the default branch. Commit `package-lock.json` — the workflow installs with `npm ci`.
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to `main` (or run the workflow manually from the **Actions** tab). The site goes live at `https://<user>.github.io/<repo>/`.
4. To serve at the domain root (`https://<user>.github.io`), name the repository `<user>.github.io`. `vite.config.js` detects both cases automatically.

`vite.config.js` rewrites the asset base path from the repository name during the Actions build, so links and assets work under the `/repo/` sub-path. Everything under `public/` is referenced through `import.meta.env.BASE_URL` in `src/data/portfolio.js` to keep those paths correct.

After the first deploy, consider replacing the `og:image` values in `index.html` with the full live URL (for example `https://<user>.github.io/<repo>/og-image.svg`) so social previews resolve absolutely.

## Deploy on Vercel

1. Push the project to a Git provider and import that repository in Vercel.
2. Keep the detected Vite defaults: build command `npm run build`, output directory `dist`.
3. Add the portrait, resume, credential images, and any project screenshots to `public/` before deploying.
4. Replace the Formspree endpoint and credential/demo placeholders in `src/data/portfolio.js`.
5. Deploy. Vercel will rebuild the site on later commits.

You can also deploy with the Vercel CLI by running `npx vercel` in the project directory.
