"use client";

import Image from "next/image";

const LINKS: { label: string; href: string; external?: boolean }[] = [
  { label: "Contact", href: "/#contact" },
  { label: "hello@krylox.ai", href: "mailto:hello@krylox.ai" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/krylox", external: true },
  { label: "GitHub", href: "https://github.com/krylox-llp", external: true },
];

export default function Footer() {
  return (
    <footer className="rsp-footer" style={{ background: "white", borderTop: "1px solid var(--border)" }}>
      <div className="rsp-footer-inner">
        <a href="/" style={{ display: "flex", alignItems: "center" }}>
          <Image src="/logo.png" alt="Krylox" width={120} height={32} style={{ height: "28px", width: "auto" }} />
        </a>

        <span style={{ fontSize: "12.5px", color: "#9a9a96" }} suppressHydrationWarning>
          © {new Date().getFullYear()} Krylox LLP. All rights reserved.
        </span>

        <nav aria-label="Footer" style={{ display: "flex", gap: "24px", flexWrap: "wrap", justifyContent: "center" }}>
          {LINKS.map(({ label, href, external }) => (
            <a
              key={label}
              href={href}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              style={{ fontSize: "12.5px", color: "#9a9a96", textDecoration: "none", transition: "color .2s" }}
              onMouseOver={e => (e.currentTarget.style.color = "var(--black)")}
              onMouseOut={e => (e.currentTarget.style.color = "#9a9a96")}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
