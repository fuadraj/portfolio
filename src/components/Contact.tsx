import React, { useState } from "react";
import { useI18n } from "../i18n";
import { Index } from "./Bits";
import Button, { DownArrow } from "./Button";
import { TechIcon } from "./TechIcon";

const MailIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="2.75" y="5" width="18.5" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
    <path d="m4 7.5 8 5.5 8-5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const LinkedInIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="currentColor" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C21.6 8.65 23 10.9 23 14.5V21h-4v-5.8c0-1.4-.03-3.2-1.95-3.2-1.95 0-2.25 1.52-2.25 3.1V21h-4V9Z" />
  </svg>
);

function CopyField({ label, value, href }: { label: string; value: string; href: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const copy = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      window.location.href = href;
    }
  };

  return (
    <div className="group flex items-center justify-between gap-4 border-b border-bone/10 py-3.5">
      <div className="min-w-0">
        <p className="mono-label">{label}</p>
        <a href={href} className="mt-1 block truncate text-[0.86rem] text-bone transition-colors hover:text-crimson">
          {value}
        </a>
      </div>
      <button
        onClick={copy}
        className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-bone/12 text-silver/70 transition-all duration-300 hover:border-crimson/50 hover:text-bone active:scale-90"
        aria-label={`${t.ui.copy} ${label}`}
        title={copied ? t.ui.copied : t.ui.copy}
      >
        {copied ? (
          <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M2 7.5L5.2 10.7L12 3.5" stroke="rgb(var(--accent-rgb))" strokeWidth="1.8" strokeLinecap="square" />
          </svg>
        ) : (
          <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <rect x="4.5" y="4.5" width="8" height="8" rx="1.4" stroke="currentColor" strokeWidth="1.2" />
            <path d="M9.5 4.5V2.9A1.4 1.4 0 0 0 8.1 1.5H2.9A1.4 1.4 0 0 0 1.5 2.9v5.2a1.4 1.4 0 0 0 1.4 1.4h1.6" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        )}
      </button>
    </div>
  );
}

export default function Contact() {
  const { t } = useI18n();

  return (
    <section id="contact" className="relative overflow-hidden pb-12 pt-20 md:pt-28">
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[60vh]"
        style={{
          background:
            "radial-gradient(56% 56% at 38% 100%, rgb(var(--accent-rgb) / 0.14), transparent 72%)",
        }}
      />

      <div className="shell relative">
        <div data-reveal>
          <Index n={t.nav[6].n} label={t.contact.index} />
        </div>

        <div className="mt-10 grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
            <h2
              data-reveal
              className="brand-face font-brand text-[clamp(1.9rem,4.6vw,3.5rem)] leading-[1.1] tracking-[-0.02em] text-bone"
            >
              {t.contact.titleA}
              <br />
              {t.contact.titleB}{" "}
              <span className="chrome-glow inline-block">
                <span className="chrome-plate inline-block" data-text={t.contact.titleChrome}>
                  <span className="chrome chrome-soft">{t.contact.titleChrome}</span>
                </span>
              </span>
              <span className="text-crimson">.</span>
            </h2>

            <p data-reveal className="mt-6 max-w-[48ch] text-[0.94rem] leading-[1.85] text-silver/85">
              {t.contact.body}
            </p>

            <div data-reveal className="mt-8 flex flex-wrap items-center gap-2.5">
              <Button href={`mailto:${t.person.email}`} variant="primary" icon={<MailIcon />}>
                {t.ui.emailMe}
              </Button>
              <Button href={t.person.github} newTab icon={<TechIcon name="github" className="!h-[18px] !w-[18px]" />}>
                GitHub
              </Button>
              <Button href={t.person.linkedin} newTab icon={<LinkedInIcon />}>
                LinkedIn
              </Button>
              <Button href="./Fuad-Raj-CV.pdf" newTab variant="ghost" icon={<DownArrow />}>
                {t.ui.downloadCv}
              </Button>
            </div>
          </div>

          <div>
            <div className="border-t border-bone/12 pt-2">
              <CopyField label={t.contact.fields.email} value={t.person.email} href={`mailto:${t.person.email}`} />
              <CopyField label={t.contact.fields.phone} value={t.person.phone} href={`tel:${t.person.phone}`} />
              <CopyField
                label={t.contact.fields.linkedin}
                value="in/fuad-raj-a3b7aa407"
                href={t.person.linkedin}
              />
              <CopyField label={t.contact.fields.github} value="github.com/fuadraj" href={t.person.github} />
              <div className="border-b border-bone/10 py-3.5">
                <p className="mono-label">{t.contact.fields.location}</p>
                <p className="mt-1 text-[0.86rem] text-bone">{t.person.location}</p>
                <p className="mt-0.5 text-[0.82rem] text-silver/55">
                  {t.contact.locationNote}
                </p>
              </div>
            </div>
          </div>
        </div>

        <footer className="mt-20 border-t border-bone/10 pt-7 md:mt-24">
          <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[1rem] font-semibold tracking-tight text-bone">
                {t.person.name}
              </span>
              <span className="hidden h-3 w-px bg-bone/15 md:block" />
              <span className="text-[0.86rem] text-silver">
                {t.contact.footerIdentity}
              </span>
            </div>

            <div className="flex items-center gap-5">
              <span className="text-[0.84rem] text-silver/80">
                © {new Date().getFullYear()} — {t.ui.rights}
              </span>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="group flex items-center gap-1.5 text-[0.88rem] font-medium text-silver transition-colors hover:text-bone"
              >
                {t.ui.backToTop}
                <span className="transition-transform duration-500 group-hover:-translate-y-0.5">↑</span>
              </button>
            </div>
          </div>

          <p className="mt-5 max-w-[74ch] text-[0.82rem] leading-relaxed text-silver/70">
            {t.ui.footerNote}
          </p>
        </footer>
      </div>
    </section>
  );
}
