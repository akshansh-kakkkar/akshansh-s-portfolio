---
name: visual-qa
description: Run iterative Playwright visual reviews across desktop, tablet and mobile, including accessibility and animation checks.
---

Choose representative routes and states including open navigation, long content and error paths. Start with 1440×900, 768×1024 and 390×844 CSS pixels. Add widths around failing breakpoints and emulate touch for mobile.

- Fix browser, OS, scale, fixtures and fonts for comparisons. Wait for page readiness, decoded images and document.fonts.ready. Capture viewport and full-page screenshots. Use toHaveScreenshot with animations disabled for stable baselines. Freeze dynamic canvas content deliberately.
- Review hierarchy, line breaks, cropping, overflow, spacing and sticky overlaps. Check keyboard order, focus visibility, names, contrast and zoom alongside automated accessibility scans.
- Run a separate live pass with normal and reduced motion. Inspect intermediate scroll positions, reverse travel and interrupted transitions. Confirm content remains reachable.
- Record route, viewport, reproduction and evidence. When edits are requested, fix the highest-impact cause and recapture all affected sizes. Review diffs before accepting baselines. Report remaining issues and untested states.

## Official references

[Visual comparisons](https://playwright.dev/docs/test-snapshots) · [Accessibility](https://playwright.dev/docs/accessibility-testing) · [Emulation](https://playwright.dev/docs/emulation)
