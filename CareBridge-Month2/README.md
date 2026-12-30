# CareBridge — Month 2 | Axlero Group 1

Sajjad Dhuka's telemedicine patient-portal design contribution. This directory is isolated from the earlier ShopVerse project and the team's existing Project 2 delivery. It is a reviewable candidate, not an official replacement for the team project.

## Figma

- [Original group design](https://www.figma.com/design/jvgWsWTPXvlxwqhKFkyjUb/CareBridge-%E2%80%93-Month-2-%7C-Axlero-Group-1?node-id=2-4)
- [Interactive prototype](https://www.figma.com/proto/jvgWsWTPXvlxwqhKFkyjUb/CareBridge-%E2%80%93-Month-2-%7C-Axlero-Group-1?node-id=2-4)

The linked Figma is the source of truth for the final layout and interactions. It contains research/wireframes, design system/UI, and prototype/handoff across three pages. Access is controlled in Figma. The private backup is intentionally not linked.

## Summary

- Appointment booking, doctor choice, waiting room, video call and call states, prescriptions and test results.
- Three additional empty/error scenarios: no appointments, booking failure and session timeout.
- User-reported final audit: 26 screens, 191 click links, 26/26 reachable, no invalid targets, 81 adopted native buttons, 32 design tokens, 102 Auto Layout nodes, and eight passing sample contrast checks (not WCAG conformance).
- See [audit](qa/final-audit.json) and [QA observations](qa/observations.md) for evidence and remaining tests.

## Repository contents

- `design-assets/`: original SVG artwork (20 initial UI screens, three report screens, UI kit and two documentation boards). These are pre-final-polish assets, not a complete export of the final live Figma.
- `figma-plugins/auto-designer/`: original local development plugin and source.
- `figma-plugins/report-fix/`: report details and navigation patch.
- `figma-plugins/final-polish/`: local final polish plugin, native component creation, extra demo states, audit and [developer handoff](figma-plugins/final-polish/handoff/README.md). Includes token JSON/CSS, contrast samples and original vector icons.
- `qa/`: reported plugin audit and observed/manual QA scope.

These are local Figma Desktop development plugins, not a deployed website or backend. The three bundles are preserved as implementation source; do not rerun them on a finished file without first reviewing instructions and making a backup. Do not execute on the personal backup. Offline Node tests passed; the actual Figma runtime was not independently inspected.

## Review and submission

Manual accessibility testing and genuine participant usability sessions remain. Confirm mentor/team-lead acceptance and which Figma is the official Month 2 submission. Never use real patient data; all example patient details are fictional. This design prototype does not provide actual healthcare, bookings or video calls.
