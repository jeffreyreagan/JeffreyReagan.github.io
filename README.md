# Jeffrey Reagan — engineering portfolio

A static personal portfolio for https://jeffreyreagan.github.io/.

## Contents

The deployment contains `index.html`, `styles.css`, `app.js`, `assets/`, `.nojekyll`, `robots.txt`, and `sitemap.xml`. No package installation, compilation, external libraries, or server is required. All photos are original project images supplied by Jeffrey. The site uses system fonts and makes no analytics or third-party asset requests.

The page includes a capping-machine gallery, project detail dialogs, a portfolio filter, professional biography, workshop interests, and links to public GitHub projects. Ongoing builds are labeled as prototypes or development work. No contact data is collected or stored.

## Updating

Edit the visible copy in `index.html`. Detailed project content lives in the five `template` elements at the end of that file. Hero image choices and their captions are in `app.js`. Colors, spacing, and responsive layouts are in `styles.css`.

Deploy these files at the repository root. GitHub Pages is intended to serve the `main` branch from `/ (root)`. The `.nojekyll` file disables Jekyll processing. Preserve existing unrelated project folders when updating.

## Images

- `capper-assembly.png`, `capper-front.png`, `capper-mechanism.png`: original CAD views.
- `capper-built.jpeg`, `capper-retracted.jpeg`: physical capping-head prototype photographs.
- `unified-toolbox.png`, `vision-inspection.png`, `portable-lab.png`: original images extracted from Jeffrey's supplied portfolio.
- `cnc-build.jpeg`, `workshop-enclosure.jpeg`: original personal build photographs.

The original image bytes are retained. Layout framing uses CSS; project images are not generated replacements.

## Accessibility and privacy

Native dialogs support keyboard navigation and focus return. The site includes image descriptions, a skip link, visible focus states, accessible filter state, and reduced-motion handling. All project content remains readable without JavaScript; JavaScript adds galleries, filters, and details. No trackers, API keys, credentials, customer records, personal contact details, analytics, or contact-form backend are included.
