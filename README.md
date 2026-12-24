# Yoon Jang

A statically generated Next.js portfolio. The homepage and case studies use short illustrations without playback controls. They start in view, pause off screen and finish on a still frame. The wheel uses Three.js on desktop and a static render on narrow screens. Reduced motion keeps the figures still.

## Run locally

Use Node 24 and npm. Run these commands from the extracted project directory.

```sh
npm ci
npm run dev -- -H 127.0.0.1
```

Open http://127.0.0.1:3000. To refresh the social image while the dev server runs on port 3100, run node social.mjs with Chromium installed at /usr/bin/chromium.

## Check a production build

```sh
npm run lint
npm test
npm run build
npm run check
npm run start -- -H 127.0.0.1 -p 3200
```

In a second terminal run the browser tests with an installed Chromium binary.

```sh
CHROME_PATH=/usr/bin/chromium npm run test:site
```

Alternatively install Playwright Chromium with npx playwright install chromium and omit CHROME_PATH. TEST_URL overrides the local origin. Set SCREENSHOTS to a directory to save captures. The tests check 14 pages at six viewport widths and exercise navigation, theme persistence, filters, automatic animation, reduced motion and the missing-page response.

## Editing

- Edit content/profile.ts for biography, location and optional public links. Use a mailto URL for an approved contact address. Empty fields stay hidden. The homepage introduction is in app/page.tsx.
- Edit content/background.ts for education, experience and essay ideas. Only verified dates and durations are shown.
- Add a Project object to content/projects.ts. Supply a unique kebab-case slug, area, title, short title, subtitle, status, fields, summary and sections. Each section starts with its heading followed by paragraphs. The first four projects appear on the homepage. Archives, filters, routes and sitemap entries follow automatically.
- Set image to a public asset path for a new project. Add custom drawings to components/Art.tsx and time-based illustrations to components/Demos.tsx. Register a new illustration by slug in components/Projects.tsx. Optional fields include gallery pairs, comparison paths, glb, video, code, publication and resource links. Treat all content as public once deployed.
- Add a reviewed Article object to content/articles/index.ts. Include a unique slug, title, ISO date, category, description and Markdown body. Use plain level-two headings for automatic contents, GFM footnotes, dollar-delimited mathematics, fenced code with a language and Markdown image titles for captions. The optional figure field takes an existing demonstration slug. Articles with the same category appear as related reading.
- Run the checks after edits. See ASSETS.md for missing evidence and permissions.

## GitHub Pages

Run `npm run pages` to export a static site for https://ynjg76.github.io/portfolio/ in `out/`. The export includes a .nojekyll file so Pages serves Next.js assets. Publish the contents of this folder on the gh-pages branch, with Pages set to deploy from the root of that branch. Keep source on main.

Regular local builds use the root path. Without SITE_URL they omit canonical links and discourage indexing. The Pages build sets the full URL automatically.
