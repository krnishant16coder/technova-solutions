import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

/**
 * Dependency-free static metadata shell generator.
 *
 * The application remains a client-rendered SPA, but every important public
 * route gets its own HTML entry point with a unique title, description,
 * canonical URL and social metadata. This gives crawlers and link unfurlers
 * correct metadata before JavaScript runs, while React keeps it in sync at
 * runtime.
 *
 * When an API is reachable at build time (PRERENDER_API_URL), detail routes for
 * services, projects and articles are generated too. If the API is unavailable
 * the script still succeeds and emits the static routes plus sitemap entries.
 */

const SITE_URL = (process.env.VITE_SITE_URL || "https://technova.example").replace(/\/$/, "");
const API_URL = (process.env.PRERENDER_API_URL || "http://localhost:8080/api/v1").replace(/\/$/, "");
const DIST = join(process.cwd(), "dist");
const today = new Date().toISOString().slice(0, 10);

const staticRoutes = [
  {
    path: "/",
    title: "TechNova Solutions | Custom Software, Web, Mobile & AI Development",
    description:
      "TechNova Solutions is a software development agency building custom web, mobile, cloud and AI-powered solutions for businesses in India and worldwide.",
    priority: "1.0",
    changefreq: "weekly",
  },
  {
    path: "/about",
    title: "About TechNova Solutions | Software Engineering Agency",
    description:
      "Learn how TechNova Solutions approaches software delivery: clear scoping, maintainable architecture, security by default and direct communication.",
    priority: "0.8",
    changefreq: "monthly",
  },
  {
    path: "/services",
    title: "Services | TechNova Solutions",
    description:
      "Web development, custom software, AI automation, mobile apps, cloud and DevOps, Java and .NET development, SaaS, API integration and maintenance.",
    priority: "0.9",
    changefreq: "weekly",
  },
  {
    path: "/portfolio",
    title: "Portfolio | TechNova Solutions",
    description:
      "Selected software projects: the problem, the approach and the outcome. Only verified case studies are published.",
    priority: "0.9",
    changefreq: "weekly",
  },
  {
    path: "/blog",
    title: "Blog | TechNova Solutions",
    description:
      "Practical articles about software engineering, architecture, cloud, AI and product delivery from the TechNova Solutions team.",
    priority: "0.8",
    changefreq: "weekly",
  },
  {
    path: "/contact",
    title: "Contact | TechNova Solutions",
    description:
      "Tell TechNova Solutions about your project. Share your requirements, timeline and budget range, and we will respond with a clear next step.",
    priority: "0.8",
    changefreq: "monthly",
  },
  {
    path: "/privacy",
    title: "Privacy Policy | TechNova Solutions",
    description:
      "How TechNova Solutions collects, uses, stores and protects personal data submitted through this website.",
    priority: "0.3",
    changefreq: "yearly",
  },
  {
    path: "/terms",
    title: "Terms of Service | TechNova Solutions",
    description:
      "Terms of use for the TechNova Solutions website, including acceptable use, intellectual property and liability.",
    priority: "0.3",
    changefreq: "yearly",
  },
];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function absolute(path) {
  return `${SITE_URL}${path === "/" ? "/" : path}`;
}

function buildHead(route) {
  const url = absolute(route.path);
  const description = route.description || "";
  return [
    `<title>${escapeHtml(route.title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    `<meta property="og:type" content="${route.type || "website"}" />`,
    `<meta property="og:site_name" content="TechNova Solutions" />`,
    `<meta property="og:title" content="${escapeHtml(route.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(url)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    route.noindex ? `<meta name="robots" content="noindex, nofollow" />` : `<meta name="robots" content="index, follow" />`,
  ].join("\n    ");
}

function inject(html, route) {
  let output = html;
  output = output.replace(/<title>[\s\S]*?<\/title>/i, "");
  output = output.replace(/<meta\s+name="description"[^>]*>/gi, "");
  output = output.replace(/<link\s+rel="canonical"[^>]*>/gi, "");
  output = output.replace(/<meta\s+property="og:[^"]+"[^>]*>/gi, "");
  output = output.replace(/<meta\s+name="twitter:[^"]+"[^>]*>/gi, "");
  output = output.replace(/<meta\s+name="robots"[^>]*>/gi, "");
  output = output.replace("</head>", `    ${buildHead(route)}\n  </head>`);
  return output;
}

async function fetchJson(path) {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      signal: AbortSignal.timeout(4000),
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return null;
    const payload = await response.json();
    return payload?.data ?? null;
  } catch {
    return null;
  }
}

async function collectDynamicRoutes() {
  const routes = [];

  const services = await fetchJson("/services");
  if (Array.isArray(services)) {
    for (const service of services) {
      if (!service?.slug) continue;
      routes.push({
        path: `/services/${service.slug}`,
        title: service.seoTitle || `${service.title} | TechNova Solutions`,
        description: service.seoDescription || service.shortDescription || "",
        priority: "0.8",
        changefreq: "monthly",
      });
    }
  }

  const projects = await fetchJson("/projects?size=100");
  if (Array.isArray(projects?.content)) {
    for (const project of projects.content) {
      if (!project?.slug) continue;
      routes.push({
        path: `/portfolio/${project.slug}`,
        title: `${project.title} | TechNova Solutions`,
        description: project.summary || "",
        priority: "0.7",
        changefreq: "monthly",
      });
    }
  }

  const posts = await fetchJson("/blog?size=100");
  if (Array.isArray(posts?.content)) {
    for (const post of posts.content) {
      if (!post?.slug) continue;
      routes.push({
        path: `/blog/${post.slug}`,
        title: post.seoTitle || `${post.title} | TechNova Solutions`,
        description: post.seoDescription || post.excerpt || "",
        type: "article",
        priority: "0.6",
        changefreq: "monthly",
      });
    }
  }

  return routes;
}

function sitemap(routes) {
  const urls = routes
    .map(
      (route) => `  <url>
    <loc>${escapeHtml(absolute(route.path))}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route.changefreq || "monthly"}</changefreq>
    <priority>${route.priority || "0.5"}</priority>
  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

async function writeRoute(html, route) {
  if (route.path === "/") {
    await writeFile(join(DIST, "index.html"), html, "utf8");
    return;
  }
  const file = join(DIST, route.path.replace(/^\//, ""), "index.html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, html, "utf8");
}

async function main() {
  const template = await readFile(join(DIST, "index.html"), "utf8");
  const dynamicRoutes = await collectDynamicRoutes();
  const routes = [...staticRoutes, ...dynamicRoutes];

  for (const route of routes) {
    await writeRoute(inject(template, route), route);
  }

  const notFound = {
    path: "/404",
    title: "Page not found | TechNova Solutions",
    description: "The requested page could not be found.",
    noindex: true,
  };
  await writeFile(join(DIST, "404.html"), inject(template, notFound), "utf8");

  await writeFile(join(DIST, "sitemap.xml"), sitemap(routes), "utf8");
  await writeFile(
    join(DIST, "robots.txt"),
    `User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/

Sitemap: ${SITE_URL}/sitemap.xml
`,
    "utf8",
  );

  console.log(`Prerendered ${routes.length} public metadata shells (${dynamicRoutes.length} dynamic).`);
  if (dynamicRoutes.length === 0) {
    console.log("No API data was available at build time; dynamic detail routes will use the SPA fallback.");
  }
}

main().catch((error) => {
  console.error("Prerender failed:", error);
  process.exitCode = 1;
});
