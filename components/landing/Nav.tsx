"use client";

import { useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SoapBubbleSurface } from "@/components/reactdrops/soap-bubble";
import {
  AnimatedMenu, AnimatedMenuButton, AnimatedMenuButtonToggleIcon, AnimatedMenuItem, AnimatedMenuList, CloseAnimatedMenu,
} from "@/components/systaliko-ui/animated-menu";
import { styles } from "@/lib/styles";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/#how", name: "How it works" },
  { href: "/#checks", name: "What it checks" },
  { href: "/sources", name: "Sources" },
];
const FOCUS = "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus";

/**
 * The bar over the landing page: one sheet of soap-bubble glass over the hero, then a plain paper bar with the glass at rest.
 * @param props Set `isSolid` on pages without a hero.
 * @returns The navigation.
 */
export function Nav({ isSolid = false }: { isSolid?: boolean }) {
  const [isOverHero, setIsOverHero] = useState(!isSolid);
  const isReduced = useReducedMotion();

  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setIsOverHero(entry.isIntersecting), { threshold: 0 });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <header data-theme="light" className="fixed inset-x-0 top-4 z-30 mx-auto w-[min(1120px,calc(100%-2.5rem))]">
      <AnimatedMenu>
        <SoapBubbleSurface
          as="nav" aria-label="Main" tint="#F4EFE4" interactive={isReduced === false && isOverHero} paused={isReduced !== false || !isOverHero}
          className={`pestle-nav h-14 text-ink ${isOverHero ? "" : "is-paper"}`}
        >
          <div className="flex h-full items-center justify-between px-5">
            <Link href="/" className={`${styles.wordmark} inline-flex min-h-11 items-center ${FOCUS}`}>Pestle</Link>
            <div className="flex items-center gap-2 lg:gap-8">
              {LINKS.map((link) => (
                <Link key={link.href} href={link.href} className={`hidden min-h-11 items-center font-body text-[16px] font-semibold text-ink underline-offset-4 hover:underline hover:decoration-2 lg:inline-flex ${FOCUS}`}>
                  {link.name}
                </Link>
              ))}
              <Link href="/check" className={cn(styles.primaryButton, "relative h-10 px-4 before:absolute before:inset-x-0 before:-inset-y-0.5")}>Check a label</Link>
              <AnimatedMenuButton className="-mr-3 lg:hidden">
                <AnimatedMenuButtonToggleIcon size="md" aria-hidden="true" />
              </AnimatedMenuButton>
            </div>
          </div>
        </SoapBubbleSurface>
        <AnimatedMenuList className="lg:hidden">
          {[{ href: "/check", name: "Check a label" }, ...LINKS].map((link, index) => (
            <AnimatedMenuItem key={link.href} order={index} className={`px-5 ${index === 0 ? "pt-5" : ""}`}>
              <MenuLink {...link} />
            </AnimatedMenuItem>
          ))}
          <AnimatedMenuItem key="close" order={LINKS.length + 1} className="px-5 pb-4 pt-2">
            <CloseAnimatedMenu type="button" className={`inline-flex min-h-11 items-center font-body text-[16px] font-semibold text-paper underline decoration-2 underline-offset-4 ${FOCUS} focus-visible:outline-paper`}>
              Close menu
            </CloseAnimatedMenu>
          </AnimatedMenuItem>
        </AnimatedMenuList>
      </AnimatedMenu>
    </header>
  );
}

/**
 * One large link in the phone menu. Following it closes the menu.
 * @param props Where it goes and its words.
 * @returns The link.
 */
function MenuLink({ href, name }: { href: string; name: string }) {
  return (
    <CloseAnimatedMenu asChild>
      <Link href={href} className="flex min-h-11 items-center py-1 font-stamp text-[40px] font-bold uppercase leading-[1.1] text-paper focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-paper">
        {name}
      </Link>
    </CloseAnimatedMenu>
  );
}
