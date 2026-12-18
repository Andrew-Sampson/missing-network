# The Missing Network

Two static sites explore how local groups could arrange a gathering without exchanging member lists. Both run in a browser using HTML, CSS, JavaScript and SVG illustrations.

- [The Missing Network](https://themissing.network/) walks through a fictional invitation to a library. A caregiver can change preferences, decline, or try again.
- [The Penguin Problem](https://thepenguinproblem.org/) tells the story of three penguins waiting for someone else to jump first. It links back to the [library demo](https://themissing.network/#demo).

The Missing Network is an independent project by Andrew Sampson. The walkthrough simulates decisions locally. It has no accounts, registration service, live matching, or analytics. It does not send invitations.

## Build

Run these commands from the repository root with Node.js. No packages or environment variables are required.

```sh
node build.cjs site
node build.cjs penguins
```

Each command replaces its own output folder. Open `dist/site/index.html` or `dist/penguins/index.html` in a browser. Links between the two sites open their public URLs.

| Domain | Cloudflare Pages build command | Output |
| --- | --- | --- |
| themissing.network | `node build.cjs site` | `dist/site` |
| thepenguinproblem.org | `node build.cjs penguins` | `dist/penguins` |

Both builds use artwork from `site/assets` and include their own social preview image. For a single HTML file containing the library demo, run `node site/standalone.cjs`. See [source notes](site/README.md) for the illustration generator.

## Tests

Run `node tests/check.cjs` to build both sites and check social metadata and PNG dimensions. Open `tests/check.html` in a browser to test the walkthrough, story, link destinations, focus restoration and layout at widths from 320 to 1440 pixels.

For a manual keyboard check, use Tab, Enter, Space and Escape to navigate the main menu, dialogs and demo. Select all three penguins, give the signal, and continue to the library link. Repeat with reduced motion enabled.
