---
name: threejs-experience
description: Create and optimize interactive WebGL scenes with React Three Fiber, Drei, custom shaders and particles.
---

Define a static poster and semantic HTML equivalent first. Preserve navigation when WebGL fails, motion is reduced or the scene is offscreen.

- Fit the camera to the subject at both aspect extremes. Map normalized pointer coordinates to bounded rotation targets. Damp toward them with frame delta in useFrame and return to neutral on pointer leave. Provide a tap or keyboard equivalent for meaningful actions.
- Use Drei shaderMaterial with stable uniforms. Update time and pointer uniforms through refs. Batch particles in buffer attributes or instances and avoid allocations or React state updates per frame.
- Profile draw calls and frame times on mobile. Reduce DPR, particle count, shadows and postprocessing as needed. For idle scenes use demand rendering and invalidate through the last animated frame. Release owned GPU resources on unmount and preserve shared cached assets. Test context failure and repeated navigation.

## Official references

[R3F performance](https://r3f.docs.pmnd.rs/advanced/scaling-performance) · [Drei shaderMaterial](https://drei.docs.pmnd.rs/shaders/shader-material)
