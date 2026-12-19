export type ResumeFocus = "all" | "fullstack" | "ai" | "iot" | "java"

export type ResumeContactItem = {
  label: string
  value: string
  href?: string
  copyValue?: string
}

export type ResumeEducationItem = {
  institution: string
  degree: string
  period: string
  location: string
  scoreLabel?: string
  scoreValue?: number
  scoreMax?: number
  highlights?: string[]
  isPrimary?: boolean
}

export type ResumeExperienceItem = {
  role: string
  organization: string
  period: string
  location: string
  bullets: string[]
  tags: string[]
  focuses: Exclude<ResumeFocus, "all">[]
}

export type ResumeProjectItem = {
  name: string
  subtitle: string
  typeLabel: string
  year: string
  bullets: string[]
  challenge: string
  note?: string
  tags: string[]
  focuses: Exclude<ResumeFocus, "all">[]
  githubUrl: string
}

export type ResumeSkillGroup = {
  category: string
  items: {
    name: string
    focuses: Exclude<ResumeFocus, "all">[]
  }[]
}

export type ResumeCertificationItem = {
  title: string
  issuer: string
  issued?: string
  expires?: string
  focuses: Exclude<ResumeFocus, "all">[]
}

export const RESUME_FOCUS_OPTIONS: { id: ResumeFocus; label: string; hint: string }[] = [
  { id: "all", label: "All Highlights", hint: "Full profile across software, AI & hardware" },
  { id: "fullstack", label: "Full-Stack & Web", hint: "React, Node.js, Firebase, PWAs & client builds" },
  { id: "ai", label: "AI & GenAI", hint: "Gemini integrations, AI coaching & certifications" },
  { id: "iot", label: "IoT & Systems", hint: "Arduino, sensors, C++ & computer architecture" },
  { id: "java", label: "Java & DSA", hint: "Java Swing, OOP, algorithms & NPTEL DSA" },
]

export const RESUME_DATA = {
  name: "Chetan Venugopala",
  headline: "Computer Science Student & Developer",
  location: "Bengaluru, India",
  pdfUrl: "./Chetan_Venugopala_Resume.pdf",
  pdfFileName: "Chetan_Venugopala_Resume.pdf",
  updatedLabel: "2026 Edition",
  summary:
    "Computer Science student with a passion for building practical, user-focused solutions. Experience in full-stack development, AI integration, and IoT projects. Enjoys solving real-world problems, exploring new technologies, and collaborating in fast-paced, creative environments.",
  contacts: [
    {
      label: "Email",
      value: "chetanvenugopala5@gmail.com",
      href: "mailto:chetanvenugopala5@gmail.com",
      copyValue: "chetanvenugopala5@gmail.com",
    },
    {
      label: "Location",
      value: "Bengaluru, India",
    },
    {
      label: "Portfolio",
      value: "chetanvenugopala.vercel.app",
      href: "https://chetanvenugopala.vercel.app",
    },
    {
      label: "GitHub",
      value: "github.com/chetanvenugopala",
      href: "https://github.com/chetanvenugopala",
    },
    {
      label: "LinkedIn",
      value: "linkedin.com/in/chetanvenugopala",
      href: "https://www.linkedin.com/in/chetanvenugopala/",
    },
  ] as ResumeContactItem[],
  education: [
    {
      institution: "CMR University",
      degree: "B.Tech in Computer Science and Engineering",
      period: "2025 – 2029",
      location: "Bengaluru, India",
      scoreLabel: "CGPA: 8.5 (Current)",
      scoreValue: 8.5,
      scoreMax: 10,
      highlights: [
        "Focus on Data Structures & Algorithms, Software Development, AI & Generative AI, and IoT",
        "Active builder across web, Android (Capacitor), Java desktop apps, and Arduino hardware prototypes",
      ],
      isPrimary: true,
    },
    {
      institution: "Whitefield Global PU College",
      degree: "Pre-University — Science",
      period: "May 2023 – Mar 2025",
      location: "Bengaluru, India",
      isPrimary: false,
    },
    {
      institution: "Auxilium School",
      degree: "High School (Grade 10)",
      period: "Jun 2019 – Mar 2023",
      location: "Bengaluru, India",
      isPrimary: false,
    },
  ] as ResumeEducationItem[],
  experience: [
    {
      role: "Freelance Web Developer",
      organization: "Independent Client Projects",
      period: "Oct 2026 – Present",
      location: "Bengaluru, India",
      bullets: [
        "Designed and developed responsive landing pages, hero sections, and custom web pages based on client requirements.",
        "Built frontend interfaces using React, JavaScript, CSS, and Tailwind CSS.",
        "Developed website functionality and backend components using Node.js, integrating APIs where required.",
        "Managed projects from requirements and implementation through revisions and delivery.",
      ],
      tags: ["React", "JavaScript", "CSS", "Tailwind CSS", "Node.js"],
      focuses: ["fullstack"],
    },
  ] as ResumeExperienceItem[],
  projects: [
    {
      name: "Classmark",
      subtitle: "Student Attendance & Planning Platform",
      typeLabel: "Full-Stack (PWA & Android)",
      year: "2026",
      bullets: [
        "Built a local-first attendance tracker with Firebase authentication and cloud sync across devices.",
        "Integrated optional Gemini-based timetable parsing and attendance planning tools.",
        "Available as a Progressive Web App (PWA) and Android app.",
      ],
      challenge: "Make attendance information useful across devices while keeping the app responsive and practical.",
      note: "PWA packaged for Android with Capacitor",
      tags: ["React", "Firebase", "Google Gemini", "Capacitor", "Android Studio", "PWA Development"],
      focuses: ["fullstack", "ai"],
      githubUrl: "https://github.com/chetanvenugopala/classmark-attendance",
    },
    {
      name: "PaceFuel",
      subtitle: "AI-Powered Wellness Platform",
      typeLabel: "Backend Developer (Team)",
      year: "2026",
      bullets: [
        "Contributed to backend development and AI features for nutrition, training, and recovery.",
        "Implemented Gemini-powered meal analysis, workout planning, and personalized wellness coaching.",
        "Collaborated in a team to design, develop, and test the end-to-end platform.",
      ],
      challenge: "Bring food, movement and recovery tools together in one connected wellness experience.",
      note: "Built with a five-person team",
      tags: ["React", "Node.js", "Firebase", "Google Gemini", "AI & Generative AI"],
      focuses: ["fullstack", "ai"],
      githubUrl: "https://github.com/chetanvenugopala/pace-fuel-main",
    },
    {
      name: "ClassVitals",
      subtitle: "Smart Classroom Monitoring (Arduino)",
      typeLabel: "IoT & Embedded Systems",
      year: "2026",
      bullets: [
        "Built an Arduino-based classroom monitoring prototype using RFID, temperature, sound, and light sensors.",
        "Displayed real-time readings on an LCD and integrated automated classroom controls (fan, LED, buzzer).",
      ],
      challenge: "Make room occupancy the starting point for useful classroom monitoring and energy control.",
      note: "Team embedded hardware prototype",
      tags: ["Arduino", "C++", "IoT"],
      focuses: ["iot"],
      githubUrl: "https://github.com/chetanvenugopala/ClassVitals",
    },
    {
      name: "RailBook",
      subtitle: "Railway Reservation Application",
      typeLabel: "Java (Swing)",
      year: "2026",
      bullets: [
        "Developed a Java Swing application for railway reservations with an interactive seat map.",
        "Implemented fare calculation, concession handling, and text-based e-ticket generation.",
      ],
      challenge: "Make a complete booking flow easy to follow in a compact desktop application.",
      note: "Java OOP & event-driven desktop mini-project",
      tags: ["Java", "Data Structures & Algorithms", "Software Development"],
      focuses: ["java"],
      githubUrl: "https://github.com/chetanvenugopala/RailBook",
    },
    {
      name: "ScamCheck",
      subtitle: "Link & Message Risk Checker",
      typeLabel: "Cybersecurity · Full-Stack",
      year: "2026",
      bullets: [
        "Built a fraud-awareness app that analyzes message text and URLs, then presents risk levels with matched evidence and plain-language explanations.",
        "Designed a modular weighted detection pipeline with rules for suspicious domains, brand lookalikes, urgency, KYC and fee requests, lottery claims, OTP requests and APK-install prompts.",
        "Implemented a Next.js API with browser-local check history and RDAP domain-age lookups, backed by 169 automated tests across 11 files.",
      ],
      challenge: "Turn suspicious links and messages into understandable, evidence-backed risk signals without storing message text on a server.",
      note: "Security-focused web application",
      tags: ["Next.js", "TypeScript", "Security", "RDAP", "Vitest"],
      focuses: ["fullstack", "ai"],
      githubUrl: "https://github.com/chetanvenugopala/ScamCheck",
    },
    {
      name: "Proofline",
      subtitle: "Resume Review & Career Toolkit",
      typeLabel: "Full-Stack Web App",
      year: "2026",
      bullets: [
        "Built a browser-based resume toolkit supporting PDF, TXT, Markdown and HTML review, plus a CV Studio for adding text overlays to PDFs and exporting edited copies.",
        "Implemented public GitHub profile analysis, job-description matching, resume version comparison and a progress dashboard for browser-stored reviews.",
        "Added optional Gemini assistance with clear limitations, including no OCR for scanned PDFs and no cloud sync.",
      ],
      challenge: "Make resume improvement practical and private by combining document review, career matching and version tracking in the browser.",
      note: "Privacy-first career tooling",
      tags: ["React", "Vite", "PDF.js", "pdf-lib", "Gemini"],
      focuses: ["fullstack", "ai"],
      githubUrl: "https://github.com/chetanvenugopala/Proofline",
    },
  ] as ResumeProjectItem[],
  skills: [
    {
      category: "Languages",
      items: [
        { name: "Java", focuses: ["java"] },
        { name: "Python", focuses: ["ai"] },
        { name: "C++", focuses: ["iot", "java"] },
        { name: "JavaScript", focuses: ["fullstack"] },
        { name: "TypeScript", focuses: ["fullstack"] },
      ],
    },
    {
      category: "Technologies",
      items: [
        { name: "React", focuses: ["fullstack"] },
        { name: "Node.js", focuses: ["fullstack"] },
        { name: "Firebase", focuses: ["fullstack"] },
        { name: "Capacitor", focuses: ["fullstack"] },
        { name: "Android Studio", focuses: ["fullstack"] },
        { name: "Arduino", focuses: ["iot"] },
        { name: "HTML", focuses: ["fullstack"] },
        { name: "CSS", focuses: ["fullstack"] },
        { name: "Tailwind CSS", focuses: ["fullstack"] },
      ],
    },
    {
      category: "Core Areas",
      items: [
        { name: "Data Structures & Algorithms", focuses: ["java"] },
        { name: "Software Development", focuses: ["fullstack", "java"] },
        { name: "Data Analytics", focuses: ["ai"] },
        { name: "AI & Generative AI", focuses: ["ai"] },
        { name: "IoT", focuses: ["iot"] },
        { name: "PWA Development", focuses: ["fullstack"] },
      ],
    },
    {
      category: "Tools & Platforms",
      items: [
        { name: "VS Code", focuses: ["fullstack", "java"] },
        { name: "Git & GitHub", focuses: ["fullstack", "java", "iot"] },
        { name: "Vercel", focuses: ["fullstack"] },
        { name: "Figma", focuses: ["fullstack"] },
        { name: "Canva", focuses: ["fullstack"] },
        { name: "DaVinci Resolve", focuses: [] },
        { name: "Final Cut Pro", focuses: [] },
      ],
    },
    {
      category: "AI & Developer Tools",
      items: [
        { name: "GitHub Copilot", focuses: ["ai", "fullstack"] },
        { name: "OpenAI Codex", focuses: ["ai", "fullstack"] },
        { name: "Google Gemini", focuses: ["ai"] },
        { name: "Claude", focuses: ["ai"] },
        { name: "ChatGPT", focuses: ["ai"] },
        { name: "Android Studio", focuses: ["fullstack"] },
      ],
    },
  ] as ResumeSkillGroup[],
  certifications: [
    {
      title: "Data Structures and Algorithms in Java",
      issuer: "NPTEL",
      focuses: ["java"],
    },
    {
      title: "Getting Started with Artificial Intelligence",
      issuer: "IBM",
      issued: "Nov 2025",
      focuses: ["ai"],
    },
    {
      title: "AI Capabilities and Limitations",
      issuer: "Claude Academy · Anthropic",
      issued: "Nov 2026",
      focuses: ["ai"],
    },
    {
      title: "Claude 101",
      issuer: "Claude Academy · Anthropic",
      issued: "Nov 2026",
      focuses: ["ai"],
    },
    {
      title: "Stock Market Using AI",
      issuer: "SpringPad",
      issued: "Oct 2026",
      focuses: ["ai"],
    },
    {
      title: "Computer Architecture and Software Engineer",
      issuer: "Saylor University",
      issued: "Jun 2026",
      expires: "May 2031",
      focuses: ["iot", "java"],
    },
    {
      title: "AI Tools Workshop",
      issuer: "Be10x",
      issued: "Nov 2025",
      focuses: ["ai"],
    },
    {
      title: "Python",
      issuer: "Udemy",
      issued: "Nov 2025",
      focuses: ["ai", "fullstack"],
    },
    {
      title: "Introduction to Computer Fundamentals, Responsible AI and Generative AI",
      issuer: "Simplilearn",
      focuses: ["ai", "iot"],
    },
  ] as ResumeCertificationItem[],
  interests: [
    "AI & Generative AI",
    "Full-Stack Development",
    "IoT & Embedded Systems",
    "Product Building",
    "Hackathons",
    "Open Source",
    "Gaming",
  ],
}
