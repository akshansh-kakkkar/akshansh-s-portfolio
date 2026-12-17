"use client";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Menu, X } from "lucide-react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
gsap.registerPlugin(ScrollTrigger, useGSAP);
import type { Place } from "./Atlas";
const Atlas = dynamic(() => import("./Atlas"), { ssr: false });
const Pixels = dynamic(() => import("./Pixels"), { ssr: false });
const Sculpture = dynamic(() => import("./Sculpture"), { ssr: false });
class SceneGuard extends Component<{
  children: React.ReactNode;
  onFailure: () => void;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export function Exhibit({
  badge = false,
  places,
}: {
  badge?: boolean;
  places?: Place[];
}) {
  const [index, set] = useState(0),
    [ready, show] = useState(false),
    [active, play] = useState(false),
    [gpu, enable] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const media = matchMedia(
      "(min-width:900px) and (prefers-reduced-motion:no-preference)",
    );
    const change = () => {
      show(false);
      if (!media.matches || navigator.hardwareConcurrency < 4) {
        enable(false);
        return;
      }
      const probe = document
        .createElement("canvas")
        .getContext("webgl2", { failIfMajorPerformanceCaveat: true });
      enable(!!probe);
      probe?.getExtension("WEBGL_lose_context")?.loseContext();
    };
    change();
    media.addEventListener("change", change);
    const watch = new IntersectionObserver(([e]) => play(e.isIntersecting));
    watch.observe(box.current!);
    return () => {
      watch.disconnect();
      media.removeEventListener("change", change);
    };
  }, []);
  if (places?.length)
    return (
      <div ref={box} className="atlas">
        <div className="object" aria-hidden>
          {gpu && (
            <SceneGuard onFailure={() => enable(false)}>
              <Atlas
                places={places}
                index={index}
                ready={show}
                active={active}
              />
            </SceneGuard>
          )}
          {(!gpu || !ready) && (
            <div className="atlas-still">
              ◎<strong>{places[index].title}</strong>
            </div>
          )}
        </div>
        <div className="filters">
          {places.map((p, i) => (
            <button key={i} aria-pressed={index === i} onClick={() => set(i)}>
              {p.title}
            </button>
          ))}
        </div>
        <p aria-live="polite">
          {places[index].title} · {places[index].lat}°, {places[index].lon}°
        </p>
      </div>
    );
  if (badge)
    return (
      <div className="badge" ref={box}>
        <button
          aria-label="Change pixel sticker"
          onClick={() => set((index + 1) % 3)}
        >
          {(!gpu || !ready) && (
            <span aria-hidden>{["♥", "★", "☻"][index]}</span>
          )}
          {gpu && (
            <SceneGuard onFailure={() => enable(false)}>
              <Pixels index={index} active={active} ready={show} />
            </SceneGuard>
          )}
        </button>
      </div>
    );
  return (
    <div className="exhibit" ref={box}>
      <div
        className="object"
        aria-hidden
        style={{
          backgroundImage:
            gpu && ready ? "none" : "url(/shape" + index + ".webp)",
        }}
      >
        {gpu && (
          <SceneGuard onFailure={() => enable(false)}>
            <Sculpture active={active} index={index} ready={show} />
          </SceneGuard>
        )}
      </div>
      <div className="dial">
        <button
          aria-label="Previous sculpture"
          onClick={() => set((index + 2) % 3)}
        >
          <ArrowLeft />
        </button>
        <span aria-live="polite">
          FIG. 0{index + 1} &nbsp; / &nbsp; {["KNOT", "LOOP", "WAVE"][index]}
        </span>
        <button
          aria-label="Next sculpture"
          onClick={() => set((index + 1) % 3)}
        >
          <ArrowRight />
        </button>
      </div>
    </div>
  );
}
export function Magnet({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion(),
    mx = useMotionValue(0),
    my = useMotionValue(0),
    x = useSpring(mx),
    y = useSpring(my);
  return (
    <motion.a
      className="pill"
      href={href}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left - r.width / 2) * 0.1);
        my.set((e.clientY - r.top - r.height / 2) * 0.2);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      whileTap={reduce ? {} : { scale: 0.95 }}
    >
      {children}
    </motion.a>
  );
}
export function Nav({ links }: { links: [string, string][] }) {
  const [open, toggle] = useState(false);
  return (
    <nav
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
    >
      <button
        aria-label="Menu"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <motion.div
        initial={false}
        animate={{ opacity: open ? [0, 1] : 1 }}
        className={open ? "open" : ""}
      >
        {links.map(([l, title]) => (
          <a key={l} href={l} onClick={() => toggle(false)}>
            {title}
          </a>
        ))}
      </motion.div>
    </nav>
  );
}
export function Choreography() {
  useGSAP(() => {
    // Native hash jumps can create history entries without App Router state.
    function anchor(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      )
        return;
      const el =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>('a[href^="#"]')
          : null;
      if (!el?.hash) return;
      const target = document.getElementById(el.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      if (location.hash !== el.hash)
        window.history.pushState(null, "", el.hash);
      if (!smooth) target.scrollIntoView();
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
    let smooth = false;
    document.addEventListener("click", anchor);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion:no-preference)", () => {
      gsap.from(".line span", {
        yPercent: 105,
        stagger: 0.085,
        duration: 0.72,
        ease: "power4.out",
      });
      gsap.from(".photo", {
        rotate: 11,
        y: 26,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
      });
      gsap.utils
        .toArray<HTMLElement>(".reveal")
        .forEach((el) =>
          gsap.from(el, {
            y: 32,
            opacity: 0,
            duration: 0.62,
            scrollTrigger: { trigger: el, start: "top 98%", once: true },
          }),
        );
      gsap.utils
        .toArray<HTMLElement>(".project-reveal")
        .forEach((el) =>
          gsap.from(el, {
            clipPath: "inset(12% 0 0 0)",
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 98%", once: true },
          }),
        );
      gsap.utils
        .toArray<HTMLElement>(".memory")
        .forEach((el, i) =>
          gsap.from(el, {
            y: 45,
            rotate: i % 2 ? 10 : -10,
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "top 60%",
              scrub: true,
            },
          }),
        );
      smooth = true;
      const lenis = new Lenis({
        autoRaf: false,
        anchors: true,
        smoothWheel: false,
      });
      const tick = (t: number) => lenis.raf(t * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      return () => {
        gsap.ticker.remove(tick);
        smooth = false;
        lenis.destroy();
      };
    });
    mm.add(
      "(min-width:900px) and (prefers-reduced-motion:no-preference)",
      () => {
        const timeline = document.querySelector<HTMLElement>(".timeline");
        if (!timeline || timeline.children.length < 2) return;
        const pin = document.querySelector(".story-left");
        if (pin && pin.clientHeight < innerHeight * 0.8)
          ScrollTrigger.create({
            trigger: timeline,
            start: "top 22%",
            end: () =>
              "+=" + Math.max(1, timeline.clientHeight - pin.clientHeight),
            pin,
            pinSpacing: false,
            invalidateOnRefresh: true,
          });
        gsap.fromTo(
          ".progress",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: timeline,
              start: "top 55%",
              end: "bottom 55%",
              scrub: true,
            },
          },
        );
      },
    );
    return () => {
      document.removeEventListener("click", anchor);
      mm.revert();
    };
  }, []);
  return null;
}
