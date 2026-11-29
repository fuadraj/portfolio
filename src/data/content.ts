export const person = {
  name: "Fuad Raj",
  fullName: "Abdullah Al Fuad Raj",
  role: "Developer. Designer. Creator.",
  identity: "Full-Stack Developer · UI/UX Designer · Creative Technologist",
  location: "Mirpur 13, Dhaka, Bangladesh",
  email: "fuadraj01@gmail.com",
  phone: "+8801518977471",
  phoneHref: "+8801518977471",
  linkedin: "https://linkedin.com/in/fuad-raj-a3b7aa407",
  github: "https://github.com/fuadraj",
  university: "Eastern University, Bangladesh",
  degree: "B.Sc. in Computer Science & Engineering",
  semester: "9th semester · enrolled Spring 2024",
  cgpa: "3.53 / 4.00",
};

export const nav = [
  { id: "home", label: "Home", n: "01" },
  { id: "about", label: "About", n: "02" },
  { id: "skills", label: "Skills", n: "03" },
  { id: "projects", label: "Projects", n: "04" },
  { id: "experience", label: "Experience", n: "05" },
  { id: "achievements", label: "Achievements", n: "06" },
  { id: "contact", label: "Contact", n: "07" },
];

export const skillGroups = [
  {
    id: "frontend",
    title: "Frontend Development",
    blurb: "Interfaces built with a designer's eye and an engineer's structure.",
    items: ["HTML", "CSS", "JavaScript", "React.js", "Next.js", "Tailwind CSS"],
    visual: "layers" as const,
  },
  {
    id: "backend",
    title: "Backend Development",
    blurb: "Server logic, data flow and the plumbing that keeps a product standing.",
    items: ["Node.js"],
    visual: "nodes" as const,
  },
  {
    id: "uiux",
    title: "UI/UX Design",
    blurb: "Wireframes, flows and interfaces shaped in Figma before a line of code.",
    items: ["Figma", "UI/UX Design", "Wireframing"],
    visual: "wire" as const,
  },
  {
    id: "creative",
    title: "Creative Design",
    blurb: "Visual identity, layout and composition — where the craft began.",
    items: ["Graphic Design", "Figma", "Creative Direction"],
    visual: "shape" as const,
  },
  {
    id: "video",
    title: "Video Editing",
    blurb: "Two years of professional cutting, pacing and colour in Premiere Pro.",
    items: ["Adobe Premiere Pro", "Video Editing", "Colour & Motion"],
    visual: "timeline" as const,
  },
  {
    id: "tools",
    title: "Development Tools",
    blurb: "Version control and an AI-assisted workflow that ships faster.",
    items: ["Git", "GitHub", "AI-assisted Full Stack Development", "AI-based Vibe Coding"],
    visual: "branch" as const,
  },
];

export const projects = [
  {
    n: "01",
    title: "AgriShift",
    subtitle: "The Farm Time Machine",
    year: "2026",
    context: "NASA Space Apps Challenge 2026 · Team Daydreammer",
    description:
      "I worked with Team Daydreammer on AgriShift, an agriculture-focused web app we built for the 2026 NASA Space Apps Challenge. My role covered UI/UX design and video editing. I designed the interface people use to explore the app and edited video for the project. Our team reached the finals, and my contribution spanned both how users interact with the app and how we present it.",
    contribution: "Video Editing & UI/UX Design",
    tech: ["UI/UX Design", "Figma", "Video Production", "Web Prototype"],
    kind: "Hackathon",
    image: "agrishift",
    linksLabel: "Watch & explore",
    links: [
      {
        label: "Live site",
        url: "https://frontend-omega-seven-65.vercel.app",
      },
      {
        label: "Team repo",
        url: "https://github.com/boranno/agrishift-farm-time-machine",
      },
      {
        label: "240-second video",
        url: "https://www.youtube.com/watch?v=O5boJxUTf88",
      },
      {
        label: "30-second pitch",
        url: "https://www.youtube.com/watch?v=m3b7JOGBKW0",
      },
    ],
  },
  {
    n: "02",
    title: "Apon Bond",
    subtitle: "Full-stack web project",
    year: "",
    context: "AI-assisted full-stack build",
    description:
      "I built Apon Bond end to end as a full-stack web development project, using AI to assist my workflow. I worked on both the front end people interact with and the back end that powers it. That gave me responsibility for the whole build, from the interface a user sees in the browser to the parts of the application they don't see.",
    contribution: "Full-stack development · UI/UX",
    tech: ["Next.js", "React.js", "Tailwind CSS", "Node.js"],
    kind: "Product",
    image: "aponbond",
  },
  {
    n: "03",
    title: "E-commerce Website",
    subtitle: "University laboratory project",
    year: "",
    context: "Eastern University · CSE laboratory",
    description:
      "I built a complete e-commerce website for a lab project at Eastern University. I developed the product browsing, cart and checkout features as parts of one shopping flow. A shopper can browse the products, add items to their cart as they go, and then move on to checkout. The site covers the full path from looking through products to checking out.",
    contribution: "Full-stack development · Interface design",
    tech: ["HTML", "CSS", "JavaScript", "Node.js"],
    kind: "Academic",
    image: "commerce",
  },
  {
    n: "04",
    title: "Hackathon Projects",
    subtitle: "International & university builds",
    year: "2024 — 2026",
    context: "International hackathons · Team submissions",
    description:
      "I worked with cross-functional teams at international hackathons to build technology solutions. My GitHub also includes university programming work: a demo ATM application I wrote in Java, and problem-solving coursework I completed in C. The Java demo gives readers an example of an ATM application, while the C coursework lets them see how I approached individual programming problems in code.",
    contribution: "Frontend · UI/UX · Video",
    tech: ["JavaScript", "Java", "C", "Team Delivery"],
    kind: "Collaborative",
    image: "hackathon",
    links: [
      { label: "ATM Machine · Java", url: "https://github.com/fuadraj/ATM-Machine-Project" },
      { label: "C coursework", url: "https://github.com/fuadraj/Versity-Project" },
    ],
  },
];

export const experience = [
  {
    period: "2022 — 2026",
    org: "Caparison Soft",
    role: "Video Editor",
    type: "Part-time",
    body: "Practical video editing work using Adobe Premiere Pro — cutting, pacing and finishing edits for real client deliverables.",
    tags: ["Premiere Pro", "Post-production"],
  },
  {
    period: "2022 — 2026",
    org: "Frame Laps",
    role: "Video Editor",
    type: "Part-time",
    body: "Parallel part-time editing role, building a discipline for rhythm, continuity and clean finishing under delivery deadlines.",
    tags: ["Premiere Pro", "Story & pacing"],
  },
  {
    period: "2025",
    org: "VAC Club, Eastern University",
    role: "Videography Secretary",
    type: "Leadership",
    body: "Secretary of the videography wing — coordinating coverage of university events and the people who film them.",
    tags: ["Videography", "Coordination"],
  },
  {
    period: "2022",
    org: "Creative IT",
    role: "Graphic Designing — Batch Topper",
    type: "Training",
    body: "Completed the graphic designing programme as batch topper, the foundation the rest of the visual work is built on.",
    tags: ["Graphic Design", "Batch Topper"],
  },
];

export const achievements = [
  {
    year: "2026",
    title: "NASA Space Apps Challenge — Finalist",
    detail: "Team Daydreammer",
    body: "Reached the finals of the NASA Space Apps Challenge 2026 with AgriShift, contributing video editing and UI/UX design to the team's submission.",
    meta: "Role · Video Editing & UI/UX Design",
  },
  {
    year: "2022",
    title: "Batch Topper — Graphic Designing",
    detail: "Creative IT",
    body: "Finished the graphic designing programme at the top of the batch — the earliest proof that visual craft was the direction.",
    meta: "Recognition",
  },
];
