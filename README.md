# My National Parks

I vibe-coded a website for showcasing my national park photography!

[Explore the map](https://dhananjaichand.com/national-parks/) · [Visit Sequoia](https://dhananjaichand.com/national-parks/#/sequoia) · [Visit Joshua Tree](https://dhananjaichand.com/national-parks/#/joshua-tree)

I wanted a way to remember a trip by the landscape I saw there. Each of the 65 parks on this map has its own SVG sketch. Add a photograph and that park comes to life in color.

[![Illustrated map of U.S. national parks with Sequoia and Joshua Tree highlighted in color](docs/map.jpg)](https://dhananjaichand.com/national-parks/)

## Explore

- Hover over a sketch or focus it with the keyboard to see the park name. Click, tap or press Enter to open the gallery.
- Press `/` to find a park by name or state. Share a specific gallery with a link like `#/joshua-tree`.
- Pinch, scroll or use the slider to zoom. Drag to pan and press `0` to reset.
- Open a thumbnail for a larger view. Use the arrow keys to browse and Escape to close.

## Run locally

Use Node.js 20 or newer and npm.

```sh
git clone https://github.com/dhananjaichand98/national-parks.git
cd national-parks
npm ci
npm run dev
```

Open [the local editor](http://127.0.0.1:5173/). A fresh clone starts with gray sketches because the personal photo library stays on the photographer’s computer.

| Command | Result |
| --- | --- |
| `npm run dev` | Start the local server and enable **Manage photos** |
| `npm run build` | Generate a static site in `dist/` that also works offline |
| `npm test` | Run Chrome checks at eight viewport sizes and test the editor with a temporary library |

Tests use Playwright Core and require Google Chrome. Run `PREVIEW=1 npm test` to save screenshots in `previews/`.

## Add your photographs

**From the local editor** — Open a park, choose **Manage photos**, select images and click **Save gallery**. The editor writes JPEG copies up to 2,048 pixels on the long edge to `photos/<park-id>/`. Keep a separate backup of your full-resolution originals.

**From a folder** — Use the park ID after `#/` in the gallery URL. Create the folder if needed, copy in your photos, then refresh the local preview. For example, these files appear in numerical order.

```text
photos/
└── joshua-tree/
    ├── 01-cholla-cactus-garden.jpg
    ├── 02-golden-sun-over-the-ridge.jpg
    └── 03-last-light-through-cholla.jpg
```

Rename files to reorder them. Move a file out of the folder to remove it. The last photo controls whether the park counts as visited. The build accepts JPEG, PNG, WebP and AVIF, plus HEIC and HEIF on compatible Macs.

**Month visited** — Choose a month and year in **Manage photos** and save. The editor stores the date locally in `visits.json`. Once a park has a photo, the date appears on its map tooltip, in search and beneath the gallery title. Clear the field to show just “Visited”.

**Optional Google Photos album** — Paste a shared album link in the editor to add a link to the gallery. It does not sync photos or mark a park visited. Anyone with access to the published page can follow the link.

## How the map works

- [Park data](src/parks.mjs) and [SVG illustrations](src/art.mjs) are keyed by park ID. [Geography](src/geography.mjs) projects US Atlas boundaries using D3 Geo and places the insets.
- [Browser code](src/app.js) positions sketches around their geographic anchors to keep nearby parks selectable. The page uses vanilla JavaScript, locally hosted fonts and SVG. It loads no map tiles or gallery images on the initial map view.
- [Photo processing](src/photos.mjs) sorts filenames numerically, skips exact duplicates within a park and uses Sharp to strip metadata and write WebP copies. Galleries lazy-load 720 px thumbnails. Opening a photo requests the larger version, up to 2,048 px.
- [The editor](dev.mjs) listens on the loopback interface. The public build has no upload endpoint. Git ignores `photos/` contents, `albums.json`, `visits.json`, `previews/` and `dist/`.

## Publish

For standalone hosting, run `npm run build` and serve the contents of `dist/` from a static host. Review the images and shared album links before publishing. Both are public in the exported site.

The live map lives under `/national-parks/` in [my portfolio](https://github.com/dhananjaichand98/portfolio-website). To update it, use a checkout of the portfolio’s deployed `field-notes-portfolio-overhaul` branch and run this from the parks repository.

```sh
npm run export:portfolio -- ../portfolio-website
git -C ../portfolio-website status --short -- public/national-parks
```

The export adds a return link to the portfolio, copies only the site assets and optimized photos, and prunes obsolete WebP files. An empty library cannot replace an existing gallery unless you explicitly pass `--allow-empty`. Review and commit the export in the portfolio repository, push the branch, then run **Deploy Portfolio to GitHub Pages** on that branch. Pushing the map source alone leaves the published gallery unchanged.

## Credits

Map boundaries come from [US Atlas](https://github.com/topojson/us-atlas) and the U.S. Census Bureau. Park names can be checked against the [National Park Service directory](https://www.nps.gov/aboutus/national-park-system.htm). The build bundles Caveat, Patrick Hand and the atlas and font licenses.
