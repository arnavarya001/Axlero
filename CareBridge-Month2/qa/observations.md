# QA observations — 30 December 2026

Evidence: Sajjad's Figma screenshots and pasted local plugin audit. These are not an independent Figma runtime inspection or a formal usability study.

## Observed
- The original group file displayed 26 screens and a native component library after the final-polish run.
- The plugin reported 191 click links, 26/26 reachable screens, no invalid targets and no small interactive targets detected by its own check.
- Sajjad demonstrated Dashboard, doctor selection, booking confirmation, session timeout, empty appointments, booking review and booking failure screens.
- A named checkpoint was reported saved in Figma.
- The final personal backup was created separately; its link and permissions are not included here.

## Outstanding
- Test all main and alternate paths, including report detail and call recovery links, on a view-only account.
- Review 403 text layers flagged below 16px in the intended patient-facing context; small labels need review, not necessarily blanket resizing.
- Test keyboard and assistive technology requirements, rendered contrast, and responsiveness. The eight palette-pair checks are samples only.
- Conduct real usability sessions with 2–3 participants and record genuine feedback and changes.
- Ask the team leader to review CareBridge alongside the team's existing Project 2 file before official submission.
- Three Figma pages group the seven deliverables; verify rubric acceptance. The prototype is not a functioning medical app.
