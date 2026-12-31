# 0006. No third-party requests

- Status: Accepted
- Date: 2026-12-31

## Context

The old code loaded the Nunito font from Google Fonts. Each visit then sent the visitor's IP address to a third party. In the EU this is a known privacy issue. It also adds a network dependency to the first paint.

## Decision

The app sends no requests to third parties. We bundle the Nunito variable font through `@fontsource-variable/nunito`. We add no analytics and no CDN scripts.

## Consequences

- The app works offline after the first load, apart from sync.
- The build is larger by about 75 kB of font files. Browsers load only the subsets the page needs.
