import React from "react";
import { person } from "../data/content";
import { Index } from "./Bits";

const facts = [
  { k: "University", v: "Eastern University", s: "Bangladesh" },
  { k: "Degree", v: "B.Sc. CSE", s: "Computer Science & Engineering" },
  { k: "Standing", v: "9th semester", s: "Enrolled Spring 2024" },
  { k: "CGPA", v: person.cgpa, s: "Current" },
];

const interests = [
  "Full-stack development",
  "UI/UX design",
  "Creative technology",
  "Digital experiences",
  "Motion & video",
];

export default function About() {
  return (
    <section id="about" className="relative py-24 md:py-36">
      <div className="shell">
        <div data-reveal>
          <Index n="02" label="About" />
        </div>

        <div className="mt-10 grid gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
          {/* left */}
          <div className="lg:sticky lg:top-32 lg:h-fit">
            <h2
              data-reveal
              className="font-display text-[clamp(1.9rem,4.4vw,3.5rem)] leading-[1.02] tracking-[-0.02em] text-bone"
            >
              A designer who codes.
              <br />
              A developer who{" "}
              <span className="chrome-plate plate-flat inline-block" data-text="edits">
                <span className="chrome chrome-soft">edits</span>
              </span>
              .
            </h2>

            <p data-reveal className="mt-7 max-w-[42ch] text-[0.95rem] leading-[1.8] text-silver/65">
              Two threads have run side by side: the engineering of how a thing works, and the
              craft of how it feels. The first brought me to{" "}
              <span className="text-bone/90">Computer Science &amp; Engineering</span> at Eastern
              University. The second started years earlier, in an editing suite.
            </p>

            <div data-reveal className="mt-9 flex flex-wrap gap-2">
              {interests.map((i) => (
                <span key={i} className="chip">
                  {i}
                </span>
              ))}
            </div>
          </div>

          {/* right */}
          <div className="flex flex-col gap-5">
            <div data-reveal className="glass glass-panel rounded-[26px] p-7 md:p-9">
              <p className="mono-label mb-5">Career summary</p>
              <div className="space-y-4 text-[0.93rem] leading-[1.8] text-silver/75">
                <p>
                  Computer Science &amp; Engineering undergraduate at Eastern University with a
                  combined skill set in full-stack web development, AI-assisted development, UI/UX
                  and graphic design, and professional video editing.
                </p>
                <p>
                  Working knowledge of{" "}
                  <span className="text-bone/90">
                    HTML, CSS, JavaScript, React.js, Next.js, Node.js and Tailwind CSS
                  </span>{" "}
                  — with hands-on experience building web projects through an AI-assisted workflow.
                </p>
                <p>
                  Brings creative problem-solving and a design-led approach to building user-focused
                  web experiences, and is looking to apply and grow those skills inside a
                  collaborative, technology-driven team.
                </p>
              </div>

              <div className="mt-7 flex items-center gap-3 border-t border-white/8 pt-6">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inset-0 animate-ping rounded-full bg-crimson/70" />
                  <span className="relative h-2 w-2 rounded-full bg-crimson" />
                </span>
                <p className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-silver/50">
                  Open to internships &amp; collaborative builds
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {facts.map((f, i) => (
                <div
                  key={f.k}
                  data-reveal
                  className="glass rounded-[20px] p-5"
                  style={{ transitionDelay: `${i * 40}ms` }}
                >
                  <p className="mono-label">{f.k}</p>
                  <p className="mt-2.5 font-display text-[0.98rem] leading-tight text-bone/95">{f.v}</p>
                  <p className="mt-1 text-[0.72rem] leading-snug text-silver/45">{f.s}</p>
                </div>
              ))}
            </div>

            <div data-reveal className="glass rounded-[20px] px-5 py-4">
              <div className="flex items-center justify-between gap-4">
                <p className="mono-label">Based in</p>
                <p className="text-[0.8rem] text-silver/70">{person.location}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
