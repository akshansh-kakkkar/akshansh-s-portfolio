---
name: gsap-animation
description: Build or debug GSAP timelines, ScrollTrigger storytelling and Lenis synchronization for scroll-driven pages.
---

Map each narrative beat to a timeline label and a readable resting state. Use scrub for position-linked progress and toggle actions for discrete reveals. Pin only while the sequence needs a fixed stage. Size scroll distances from layout functions and refresh after fonts or media change geometry.

- Scope selectors to the section. Use gsap.matchMedia() for breakpoints and reduced motion. Keep content visible in normal flow on the static path. Revert the media context on teardown and remove custom listeners.
- Reuse an existing Lenis owner. For manual integration disable autoRaf, subscribe ScrollTrigger.update to Lenis scroll and pass ticker seconds multiplied by 1000 to lenis.raf. Keep the callback reference for removal. Unsubscribe on teardown and destroy only owned instances.
- Test reverse scrolling, anchor jumps, resizing mid-pin and route remounts. Check for duplicate triggers and leftover spacers.

## Official references

[Media cleanup](https://gsap.com/docs/v3/GSAP/gsap.matchMedia()/) · [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) · [Lenis integration](https://github.com/darkroomengineering/lenis)
