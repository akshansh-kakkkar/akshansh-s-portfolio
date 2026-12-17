"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    if (
      pathname === "/admin" ||
      pathname === "/preview" ||
      typeof BroadcastChannel === "undefined"
    )
      return;
    const channel = new BroadcastChannel("portfolio-published");
    channel.onmessage = () => router.refresh();
    return () => channel.close();
  }, [pathname, router]);
  return (
    <motion.div
      initial={false}
      animate={
        reduce
          ? { opacity: 1, filter: "none" }
          : { opacity: [0.62, 1], filter: ["blur(3px)", "blur(0px)", "none"] }
      }
      transition={{ duration: 0.48, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
