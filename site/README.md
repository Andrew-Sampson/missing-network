# The main site

Open `index.html` locally to see the site, or `saturday/index.html` to play the story. For deployment, run `node build.cjs site` from the repository root and serve `dist/site`. This includes the social preview PNGs and `license.txt`.

## Source files

- `index.html` contains the home page, network diagram, family story and proposed pilot.
- `style.css` defines the layout and reduced-motion rules.
- `site.js` handles the network map, menu and dialogs.
- `saturday/` contains One Saturday, the interactive story. `story.js` holds every word and choice, `scene.js` draws the sea and moves the camera, `stage.js` runs the story on the page and `style.css` sets the colors for each time of day. To change what anyone says, edit `story.js` and run `node tests/story.cjs`.
- `../protocol/` contains the message draft and its walkthrough. The site build publishes the walkthrough at `/protocol/` with this folder’s `style.css` and penguins.
- `assets/` contains SVGs for the two sites. The five `network-*.svg` files belong to the main site.

## Illustrations

Poppy wears the red scarf, Kit the yellow hat and Pip the teal hat. In One Saturday, Poppy is you, Kit is Sam, Pip is Priya and Joan wears a purple hat and glasses. From this directory, run `node illustrations.cjs` to regenerate the SVGs, including the islands and lighthouse drawn in `network-art.cjs`. This overwrites manual edits to those files.

## Offline copy

Run `node standalone.cjs` from this directory to embed the illustrations, CSS and JavaScript in `The-Missing-Network.html` and `One-Saturday.html`. Both work offline. External links still need a network connection.
