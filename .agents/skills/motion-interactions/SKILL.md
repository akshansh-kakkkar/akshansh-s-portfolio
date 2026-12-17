---
name: motion-interactions
description: Implement Motion for React page transitions, component animations, gestures and microinteractions.
---

Use the project’s installed Motion import path. Define resting, focused, pressed and completed states around user feedback. Prefer transforms and opacity. Give each animated property one owner when combining with GSAP.

- For route exits keep AnimatePresence mounted above the changing subtree. Key its direct child by route identity. Use wait only for one outgoing and one incoming view in sequence. Verify the router retains the exiting child. Restore focus to the incoming heading and prevent interaction with stale controls.
- Pair whileHover with whileFocus and use native buttons for activation. Constrain drag to its track, preserve vertical touch scrolling and offer click or keyboard controls for the same action.
- With useReducedMotion replace large translations with immediate state changes. Test rapid reversal, canceled gestures and browser Back for stuck overlays or lost focus.

## Official references

[Presence](https://motion.dev/docs/react-animate-presence) · [Gestures](https://motion.dev/docs/react-gestures)
