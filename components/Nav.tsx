"use client";
import { sitePath } from "../lib/path";
import { Moon, Sun, Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
const links = [
  "Work",
  "Research",
  "Engineering",
  "Experience",
  "About",
  "Contact",
];
export function Nav() {
  const [open, set] = useState(false),
    button = useRef<HTMLButtonElement>(null),
    path = usePathname();
  useEffect(() => {
    const update = () =>
      document.body.classList.toggle("compact", scrollY > 40);
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          set(false);
          button.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
    >
      <div className="wrap bar">
        <a href={sitePath("/")} className="brand" aria-label="Yoon Jang home">
          <svg width="35" height="32" viewBox="0 0 36 32" aria-hidden>
            <path
              fill="currentColor"
              d="M0 3h7l5 10 6-10h7L15 19v10H9V19ZM28 3h6v17q0 10-10 10h-6v-6h6q4 0 4-4Z"
            />
          </svg>
        </a>
        <button
          className="menu"
          aria-expanded={open}
          aria-controls="nav"
          aria-label="Menu"
          ref={button}
          onClick={() => set(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="nav" className={open ? "open" : ""}>
          {links.map((l) => {
            const href = l === "Work" ? "/#work" : "/" + l.toLowerCase();
            return (
              <a
                key={l}
                href={sitePath(href)}
                aria-current={path.startsWith(href) ? "page" : undefined}
                onClick={() => set(false)}
              >
                {l}
              </a>
            );
          })}
        </nav>
        <button
          className="theme"
          aria-label="Toggle dark mode"
          onClick={() => {
            const d = document.documentElement.classList.toggle("dark");
            try {
              localStorage.theme = d ? "dark" : "light";
            } catch {}
          }}
        >
          <Moon size={19} />
          <Sun size={19} />
        </button>
      </div>
    </header>
  );
}
