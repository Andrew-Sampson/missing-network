# Library demo

Open `index.html` locally to use the demo. For deployment, run `node build.cjs site` from the repository root and serve `dist/site`. This includes the social preview PNG.

## Source files

- `index.html` contains the home page, family story, proposed pilot and initial form.
- `style.css` defines the layout and reduced-motion rules.
- `site.js` handles the fictional invitation, menu and dialogs.
- `assets/` contains the seven SVG illustrations shared across the builds.

## Illustrations

Poppy wears the red scarf, Kit the yellow hat and Pip the teal hat. From this directory, run `node illustrations.cjs` to regenerate all seven SVGs. This overwrites manual edits to those files.

## Offline copy

Run `node standalone.cjs` from this directory to embed the illustrations, CSS and JavaScript in `The-Missing-Network.html`. The demo works offline. External links still need a network connection.
