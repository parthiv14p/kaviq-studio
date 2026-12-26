"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, type ComponentProps, type MouseEvent, type ReactNode } from "react";
import { gsap, motionOn } from "@/lib/gsap";
import { flyTo, release } from "@/lib/world/link";

const Ctx = createContext<(href: string) => void>(() => {});
export const useNavigate = () => useContext(Ctx);

/** Pages are rooms. The words lift away, the camera flies over the studio to the next room, and its words arrive with you. */
export function TransitionProvider({ children, constant }: { children: ReactNode; /** Stays put while pages change. */ constant: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const page = useRef<HTMLDivElement>(null);
  const away = useRef(false);
  const failsafe = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const arrive = useCallback(() => {
    if (!away.current) return;
    away.current = false; clearTimeout(failsafe.current); release();
    gsap.to(page.current, { autoAlpha: 1, duration: 0.6, delay: 0.15, ease: "power2.out", clearProps: "opacity,visibility", overwrite: true });
  }, []);

  const navigate = useCallback((href: string) => {
    if (away.current) return;
    const url = new URL(href, location.href);
    if (url.pathname === location.pathname || !motionOn()) { router.push(href); return; }
    const halfway = flyTo(url.pathname);
    if (!halfway) { router.push(href); return; }
    away.current = true; router.prefetch(href);
    gsap.to(page.current, { autoAlpha: 0, duration: 0.4, ease: "power2.in", overwrite: true });
    void halfway.then(() => router.push(href));
    failsafe.current = setTimeout(arrive, 7000);
  }, [router, arrive]);

  useEffect(arrive, [pathname, arrive]);

  return <Ctx.Provider value={navigate}>{constant}<div ref={page} data-page>{children}</div></Ctx.Provider>;
}

export function TransitionLink({ href, onClick, ...rest }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const go = useContext(Ctx);
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    go(href);
  };
  return <Link href={href} onClick={handle} {...rest} />;
}
