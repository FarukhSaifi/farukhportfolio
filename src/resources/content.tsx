import { API_ENDPOINTS, ROUTES } from "@/lib/constants";
import { About, Blog, Gallery, Home, Newsletter, Person, Social, Work } from "@/types";
import { Line, Row, Text } from "@once-ui-system/core";

const person: Person = {
  firstName: "Farukh",
  lastName: "Saifi",
  name: `Farukh Saifi`,
  role: "Senior Software Engineer",
  avatar: "/images/avatar.jpg",
  email: "farukh.saifi@icloud.com",
  location: "Asia/Kolkata", // New Delhi, India timezone
  languages: [], // optional: Leave the array empty if you don't want to display languages
  locale: "en", // BCP 47 language tag for the HTML lang attribute, e.g., 'en', 'ja', 'zh-TW'
};

const newsletter: Newsletter = {
  display: true,
  title: <>Subscribe to {`${person.firstName}'s`} Newsletter</>,
  description: <>I write about React, Next.js, frontend architecture, system security, and Agentic AI engineering.</>,
};

const social: Social = [
  // Links are automatically displayed.
  // Import new icons in /resources/icons.ts
  // Set essentials: true for links you want to show on the about page
  {
    name: "GitHub",
    icon: "github",
    link: "https://github.com/FarukhSaifi",
    essential: true,
  },
  {
    name: "LinkedIn",
    icon: "linkedin",
    link: "https://www.linkedin.com/in/farukh-saifi",
    essential: true,
  },
  {
    name: "Instagram",
    icon: "instagram",
    link: "https://www.instagram.com/iamfarukh1",
    essential: true,
  },
  {
    name: "Email",
    icon: "email",
    link: `mailto:${person.email}`,
    essential: true,
  },
];

const homeTitle = `${person.name} — Senior Software Engineer (React, Next.js & AI)`;

const home: Home = {
  path: ROUTES.HOME,
  image: `${API_ENDPOINTS.OG_GENERATE}?title=${encodeURIComponent(homeTitle)}`,
  label: "Home",
  title: homeTitle,
  description: `${person.name} is a Senior Software Engineer in New Delhi, India specializing in React, Next.js, TypeScript, Node.js, and Agentic AI systems.`,
  headline: <>Senior Software Engineer building scalable web &amp; AI products.</>,
  featured: {
    display: true,
    title: (
      <Row gap="12" vertical="center">
        <strong className="ml-4">Featured</strong> <Line background="brand-alpha-strong" vert height="20" />
        <Text marginRight="4" onBackground="brand-medium">
          Selected projects
        </Text>
      </Row>
    ),
    href: ROUTES.WORK,
  },
  subline: (
    <>
      I&apos;m {person.firstName}, a{" "}
      <Text as="span" size="xl" weight="strong">
        {person.role}
      </Text>{" "}
      — turning ambiguous product problems into resilient React, Next.js, microfrontend, and Agentic AI platforms.
    </>
  ),
};

const about: About = {
  path: ROUTES.ABOUT,
  label: "About",
  title: `About – ${person.name}`,
  description: `Meet ${person.name}, Senior Software Engineer based in New Delhi, India — building scalable React, Next.js, TypeScript, and AI-powered web platforms.`,
  tableOfContent: {
    display: true,
    subItems: false,
  },
  avatar: {
    display: true,
  },
  calendar: {
    display: true,
    link: "https://cal.com/farukh-saifi",
  },
  intro: {
    display: true,
    title: "Introduction",
    description: (
      <>
        I&apos;m a {person.role.toLowerCase()} with 6+ years of experience building high-performance React, Next.js,
        TypeScript, and Node.js platforms. My work spans distributed microfrontends, accessible enterprise design
        systems, real-time backends, and Agentic AI / RAG workflows.
      </>
    ),
  },
  work: {
    display: true, // set to false to hide this section
    title: "Work Experience",
    experiences: [
      {
        company: "Xebia",
        timeframe: "Oct 2021 - Present",
        role: "Senior Software Engineer",
        achievements: [
          <>
            Embedded with enterprise clients to own outcomes end-to-end—translating financial and product requirements
            into scalable dashboards and platforms while mentoring teams on AI-assisted workflows that improved sprint
            velocity.
          </>,
          <>
            Architected high-performance React.js and TypeScript UIs with code splitting and lazy loading, improving
            engagement and reducing load times.
          </>,
          <>
            Orchestrated migration from monoliths to distributed microfrontends and client-ready architectures,
            improving system resilience and developer satisfaction.
          </>,
          <>
            Spearheaded a design system with Tailwind CSS and Material-UI adopted by 3 cross-functional teams,
            accelerating UI delivery across forward-deployed engagements.
          </>,
          <>
            Enforced WCAG 2.1 AA accessibility with semantic HTML and ARIA across 5 enterprise platforms, meeting
            accessibility compliance goals.
          </>,
          <>
            Scaled state management with Redux Toolkit and Context API, and introduced Agentic AI / LLM-assisted
            patterns into delivery workflows to boost maintainability and shipping speed.
          </>,
        ],
        images: [],
      },
      {
        company: "Etelligens Technologies",
        timeframe: "Feb 2020 - Oct 2021",
        role: "Frontend Engineer",
        achievements: [
          <>
            Engineered low-latency real-time backends with Node.js, Socket.io, and WebRTC—handling 5,000+ concurrent
            sessions for production client deployments.
          </>,
          <>
            Directed migration of a legacy AngularJS monolith to React, applying asset optimization that boosted runtime
            performance.
          </>,
          <>
            Mentored 3 junior engineers through structured reviews and performance standards, reducing deployment bug
            rates.
          </>,
          <>
            Partnered with native teams to ship hybrid React Native and Flutter features, increasing mobile adoption in
            client-facing products.
          </>,
        ],
        images: [],
      },
    ],
  },
  studies: {
    display: true, // set to false to hide this section
    title: "Studies",
    institutions: [
      {
        name: "Jamia Millia Islamia",
        // Years omitted — not present in repo content; do not invent dates.
        description: <>Bachelor of Technology (B.Tech) in Computer Science &amp; Engineering.</>,
      },
    ],
  },
  technical: {
    display: true, // set to false to hide this section
    title: "Technical skills",
    skills: [
      {
        title: "Languages",
        description: (
          <>
            Proficient in modern JavaScript (ES6+) and TypeScript for type-safe applications, plus Python for backend
            and AI workflows. Strong foundation in HTML5, CSS3, JSX, and structured formats like JSON and YAML.
          </>
        ),
        tags: [
          { name: "JavaScript (ES6+)" },
          { name: "TypeScript" },
          { name: "Python" },
          { name: "HTML5" },
          { name: "CSS3" },
          { name: "JSX" },
          { name: "JSON" },
          { name: "YAML" },
        ],
        images: [],
      },
      {
        title: "AI & Developer Tools",
        description: (
          <>
            Building intelligent applications with RAG pipelines, Agentic AI systems, LangChain/LangGraph, and LLM API
            integration. Experienced with Model Context Protocol (MCP) and AI-native developer tools to accelerate
            delivery of resilient, AI-powered features.
          </>
        ),
        tags: [
          { name: "RAG" },
          { name: "Agentic AI" },
          { name: "LangChain/LangGraph" },
          { name: "AI/LLM API Integration" },
          { name: "ChatGPT" },
          { name: "Claude Code" },
          { name: "Cursor" },
          { name: "Copilot" },
          { name: "Antigravity" },
          { name: "Model Context Protocol (MCP)" },
        ],
        images: [],
      },
      {
        title: "Frontend",
        description: (
          <>
            Building modern, performant, and accessible user interfaces with React, Next.js, and Vue. Experienced in
            component-driven architecture, Redux Toolkit state management, utility-first styling, and testing with Jest.
          </>
        ),
        tags: [
          { name: "React.js" },
          { name: "Next.js" },
          { name: "Redux" },
          { name: "Redux Toolkit" },
          { name: "Vue.js" },
          { name: "Tailwind CSS" },
          { name: "Material-UI (MUI)" },
          { name: "Vite" },
          { name: "Styled Components" },
          { name: "Jest" },
        ],
        images: [],
      },
      {
        title: "Backend",
        description: (
          <>
            Designing scalable server-side architectures with Node.js, Express, FastAPI, and Flask. Experienced in
            RESTful and GraphQL APIs, real-time systems via WebRTC and WebSockets, and secure JWT authentication.
          </>
        ),
        tags: [
          { name: "Node.js" },
          { name: "Express.js" },
          { name: "FastAPI" },
          { name: "Flask" },
          { name: "GraphQL" },
          { name: "RESTful APIs" },
          { name: "WebRTC" },
          { name: "Socket.io" },
          { name: "WebSockets" },
          { name: "JWT Authentication" },
        ],
        images: [],
      },
      {
        title: "Databases",
        description: (
          <>
            Working with relational and NoSQL databases for high-scale applications, including MongoDB Atlas, CosmosDB,
            Redis, and MySQL. Experienced in vector databases and NoSQL schema design for AI-backed workloads.
          </>
        ),
        tags: [
          { name: "CosmosDB" },
          { name: "MongoDB (Atlas)" },
          { name: "Redis" },
          { name: "MySQL" },
          { name: "Vector Databases" },
          { name: "NoSQL Schema Design" },
        ],
        images: [],
      },
      {
        title: "DevOps & Cloud",
        description: (
          <>
            Streamlining delivery with Git-based workflows, Docker, CI/CD pipelines, and cloud platforms. Proficient in
            GCP, Firebase, and Jenkins for deploying and managing applications at scale.
          </>
        ),
        tags: [
          { name: "Git" },
          { name: "GitHub" },
          { name: "Docker" },
          { name: "CI/CD Pipelines" },
          { name: "GitLab" },
          { name: "Bitbucket" },
          { name: "Google Cloud Platform (GCP)" },
          { name: "Google Firebase" },
          { name: "Jenkins" },
        ],
        images: [],
      },
      {
        title: "Methodologies",
        description: (
          <>
            Applying Agile (Scrum) practices, systematic problem-solving, and performance optimization to deliver
            high-quality products collaboratively across cross-functional teams.
          </>
        ),
        tags: [
          { name: "Agile (Scrum)" },
          { name: "Code Reviews" },
          { name: "Technical Leadership" },
          { name: "Performance Optimization" },
        ],
        images: [],
      },
    ],
  },
};

const blog: Blog = {
  path: ROUTES.BLOG,
  label: "Blog",
  title: `Blog – ${person.name} | Engineering, React & AI`,
  description: `Technical articles by ${person.name} on React, Next.js, TypeScript, web performance, system security, and Agentic AI engineering.`,
  // Create new blog posts by adding a new .mdx file to app/blog/posts
  // All posts will be listed on the /blog route
};

const work: Work = {
  path: ROUTES.WORK,
  label: "Work",
  title: `Projects – ${person.name}`,
  description: `Production platforms, React and Next.js microfrontends, AI developer tools, and full-stack case studies by ${person.name}.`,
  // Create new project pages by adding a new .mdx file to src/app/work/projects
  // Projects are listed on the /work route
};

const gallery: Gallery = {
  path: ROUTES.GALLERY,
  label: "Gallery",
  title: `Photo gallery – ${person.name}`,
  description: `A photo collection by ${person.name}`,
  images: [],
};

export { about, blog, gallery, home, newsletter, person, social, work };
