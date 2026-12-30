# CareBridge — final polish handoff

This package supplements the original Month 2 group file. It does not replace the existing Figma screens.

## Included
- Native library: button, input, status, date-cell, booking-step and alert variants; doctor card, appointment, test and medication rows, calendar and video controls.
- Local semantic colors, spacing and radius variables; native text style definitions.
- Design token JSON, CSS custom properties and 22 original vector icon samples.
- Three additional scenario screens: no appointments, booking failure and session timeout.
- A current prototype graph audit and an additional handoff board after a successful local run.

## Original project and prototype
Design: https://www.figma.com/design/jvgWsWTPXvlxwqhKFkyjUb
Prototype: https://www.figma.com/proto/jvgWsWTPXvlxwqhKFkyjUb/CareBridge-%E2%80%93-Month-2-%7C-Axlero-Group-1?node-id=2-4

## Implementation
Import `manifest.json` into Figma Desktop from Plugins > Development. The plugin is local-only. It works on the existing original group file. No automatic deletion, publication or permission changes. The personal backup is not a target.

Existing screens are fixed 1440 × 900 layouts; the kit and new edge states use native Auto Layout. Exact-match buttons are optionally integrated as native instances without deleting earlier artwork. Existing interactive hotspots are preserved. Check the resulting audit to establish actual integration counts and route coverage.

## GitHub and version control
Place `tokens.json`, `tokens.css`, `icons/`, the final audit and usability observations in the authorized group repository. Icon filenames are stable content-derived IDs, not semantic icon names; rename them to semantic names after verifying each icon.
Keep real commits and authentic named Figma versions. No retroactive history or invented research results. Obtain mentor confirmation of any Starter-plan limitation: the seven deliverables are grouped into three Figma pages; seven separately named pages have not been created.

## Accessibility
`contrast-samples.json` gives eight calculated palette-pair checks, not a full WCAG conformance audit. The native prototype does not implement actual healthcare, authentication, network recovery, screen-reader semantics or dynamic report data. Patient details are fictional.
