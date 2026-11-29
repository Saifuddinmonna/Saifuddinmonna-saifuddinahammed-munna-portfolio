// One place for everything SEO related. Change SITE_URL here (or set REACT_APP_SITE_URL) if the domain changes.
export const SITE_URL = (process.env.REACT_APP_SITE_URL || "https://saifuddinahammed-monna.web.app").replace(/\/$/, "");
export const SITE_NAME = "Saifuddin Ahammed Munna";
export const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`; // 1200x630, used for Facebook / LinkedIn / WhatsApp previews
export const DEFAULT_IMAGE_ALT = "Saifuddin Ahammed Munna - Full Stack Developer (MERN + SQL)";

// Public pages. Keys are lower-case paths (the router ignores case, Google does not).
// `canonical` = the ONE address Google should index for that page.
export const PAGES = {
  "/": {
    title: "Saifuddin Ahammed Munna | Full Stack Developer (MERN + SQL)",
    description:
      "Saifuddin Ahammed Munna is a Full Stack Developer building web apps with React, Node.js, Express, MongoDB and PostgreSQL. See projects, resume and contact him for your next project.",
    canonical: "/",
  },
  "/about": {
    title: "About Saifuddin Ahammed Munna | MERN Stack Developer",
    description:
      "Learn about Saifuddin Ahammed Munna: his journey, skills, education and how he builds fast, accessible MERN stack and SQL web applications.",
    canonical: "/about",
  },
  "/mywork": {
    title: "My Work | Web Projects by Saifuddin Ahammed Munna",
    description:
      "Real MERN stack projects by Saifuddin Ahammed Munna with live demos, source code and the technologies used in each project.",
    canonical: "/MyWork",
  },
  "/portfolio": { redirectTo: "/mywork" },
  "/portfoliolayout": { redirectTo: "/mywork" },
  "/resume": {
    title: "Resume / CV | Saifuddin Ahammed Munna - Full Stack Developer",
    description:
      "View or download the resume of Saifuddin Ahammed Munna: Full Stack Developer skilled in React, Node.js, Express, MongoDB and PostgreSQL.",
    canonical: "/resume",
  },
  "/contact": {
    title: "Contact Saifuddin Ahammed Munna | Hire a Full Stack Developer",
    description:
      "Need a website or web app? Contact Saifuddin Ahammed Munna to discuss your project, timeline and budget.",
    canonical: "/contact",
  },
  "/blog": {
    title: "Blog | Web Development Articles by Saifuddin Ahammed Munna",
    description:
      "Articles and notes on React, Node.js, MongoDB, PostgreSQL and web development by Saifuddin Ahammed Munna.",
    canonical: "/blog",
  },
  "/testimonials": {
    title: "Client Testimonials | Saifuddin Ahammed Munna",
    description: "What clients and colleagues say about working with Saifuddin Ahammed Munna.",
    canonical: "/testimonials",
  },
  "/gallery": {
    title: "Project Gallery | Saifuddin Ahammed Munna",
    description: "Screenshots and visuals from web projects built by Saifuddin Ahammed Munna.",
    canonical: "/gallery",
  },
};

// Pages with dynamic ids: title/description are generic here; the page itself can override with its own <Helmet>.
export const DYNAMIC_PAGES = [
  {
    prefix: "/project/",
    title: "Project Details | My Work - Saifuddin Ahammed Munna",
    description: "Project details, screenshots, technologies and links by Saifuddin Ahammed Munna.",
  },
  {
    prefix: "/blog/",
    title: "Blog Post | Saifuddin Ahammed Munna",
    description: "A web development article by Saifuddin Ahammed Munna.",
    skip: ["/blog/new", "/blog/edit"],
  },
  {
    prefix: "/resume/",
    title: "Resume | Saifuddin Ahammed Munna",
    description: "Resume of Saifuddin Ahammed Munna - Full Stack Developer.",
  },
];

// Never show these in Google
export const NOINDEX_PREFIXES = ["/admin", "/signin", "/signup", "/blog/new", "/blog/edit"];
