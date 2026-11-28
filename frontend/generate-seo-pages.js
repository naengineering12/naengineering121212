const fs = require("fs");
const path = require("path");

const root = __dirname;
const buildDir = path.join(root, "build");
const appSource = fs.readFileSync(path.join(root, "src", "App.js"), "utf8");
const insightsSource = fs.readFileSync(path.join(root, "src", "InsightsPage.js"), "utf8");
const sitemapSource = fs.readFileSync(path.join(root, "public", "sitemap.xml"), "utf8");
const templatePath = path.join(buildDir, "index.html");

if (!fs.existsSync(templatePath)) {
  throw new Error("CRA build output was not found; run this script after the frontend build.");
}

const serviceBlock = appSource.match(/const services = \[([\s\S]*?)\n\];/)?.[1] || "";
const services = [...serviceBlock.matchAll(/\{\s*slug:"([^"]+)",\s*title:"([^"]+)"[\s\S]*?text:"([^"]+)"\s*\}/g)]
  .map((match) => ({ slug: match[1], title: match[2], description: match[3] }));

const articleBlock = insightsSource.match(/export const insightArticles = \[([\s\S]*?)\n\];/)?.[1] || "";
const articles = [...articleBlock.matchAll(/\{\s*slug:\s*"([^"]+)",\s*category:\s*"([^"]+)",[\s\S]*?title:\s*"([^"]+)",\s*seoTitle:\s*"([^"]+)",\s*description:\s*"([^"]+)",[\s\S]*?image:\s*"([^"]+)",\s*imageAlt:\s*"([^"]+)"/g)]
  .map((match) => ({
    slug: match[1],
    category: match[2],
    title: match[3],
    seoTitle: match[4],
    description: match[5],
    image: match[6],
    imageAlt: match[7]
  }));

if (services.length < 10 || articles.length < 5) {
  throw new Error("Could not safely read route metadata from source (services=" + services.length + ", articles=" + articles.length + ").");
}

const topLevel = {
  "/": { title: "General Order Supplies in Lahore | NA Engineering Solutions", description: "NA Engineering Solutions provides General Order Supplies & Services, engineering services, engineering support and project support in Lahore, Pakistan, for industrial and commercial requirements." },
  "/services": { title: "Engineering Services in Lahore | NA Engineering Solutions", description: "Civil, mechanical, electrical, HVAC, PEB, fire-safety and maintenance services in Lahore for factories and commercial sites. Share your scope for a quotation." },
  "/supplies": { title: "General Order Supplier Company in Lahore | NA Engineering Solutions", description: "General order supplier and engineering supplies vendor in Lahore for factories, industrial maintenance materials and BOQ-based mechanical, electrical and PPE procurement." },
  "/it-services": { title: "IT Equipment Supplier in Lahore | NA Engineering Solutions", description: "IT equipment supplier in Lahore for business computers, laptops, printers, networking, servers, CCTV, UPS and accessories, with installation and support." },
  "/industries": { title: "Industrial & Commercial Engineering Support | NA Engineering", description: "Engineering, maintenance and procurement support for manufacturing, pharmaceutical, food, construction, power, warehouses and commercial facilities in Lahore." },
  "/blog": { title: "Engineering & Industrial Blog | NA Engineering Solutions", description: "Practical guides for industrial maintenance, HVAC, general order procurement, PEB planning and fire safety from NA Engineering Solutions in Lahore.", image: "https://images.pexels.com/photos/10202865/pexels-photo-10202865.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1" },
  "/clients": { title: "Clients & Project Experience | NA Engineering Solutions", description: "See the industries and project environments supported by NA Engineering Solutions across aviation, manufacturing, chemicals, food production and facilities." },
  "/contact": { title: "Contact NA Engineering Solutions | Lahore, Pakistan", description: "Request an engineering or industrial supply quotation in Lahore. Call, WhatsApp or email our team with your BOQ, specifications or site details." },
  "/insights": { title: "Engineering & Industrial Blog | NA Engineering Solutions", description: "Practical guides for industrial maintenance, HVAC, general order procurement, PEB planning and fire safety from NA Engineering Solutions in Lahore." }
  };

const escapeHtml = (value) => String(value)
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

function replaceOrInsert(html, pattern, replacement) {
  if (pattern.test(html)) return html.replace(pattern, replacement);
  return html.replace("</head>", "  " + replacement + "\n</head>");
}

function setMeta(html, attribute, key, value) {
  const safe = escapeHtml(value);
  const tag = '<meta ' + attribute + '="' + key + '" content="' + safe + '" />';
  const pattern = new RegExp('<meta\\s+' + attribute + '="' + key + '"[^>]*\\/?>', "i");
  return replaceOrInsert(html, pattern, tag);
}

function routeMetadata(route) {
  if (topLevel[route]) return { ...topLevel[route], type: "website" };

  if (route.startsWith("/services/")) {
    const slug = route.slice("/services/".length);
    const service = services.find((item) => item.slug === slug);
    if (!service) return null;
    const serviceTitleOverrides = {
      "civil-engineering": "Civil Engineering in Lahore | NA Engineering Solutions",
      "mechanical-engineering": "Mechanical Engineering in Lahore | NA Engineering Solutions",
      "peb-works": "PEB Contractor in Lahore | NA Engineering Solutions",
      "electrical-works": "Electrical Works in Lahore | NA Engineering Solutions",
      "mechanical-electrical-supplies": "Mechanical & Electrical Supplies in Lahore | NA Engineering",
      "utilities-facility-maintenance": "Industrial Utility Maintenance Services in Lahore | NA Engineering",
      "boiler-chemicals": "Boiler Water Treatment Chemicals in Lahore | NA Engineering",
      "seamless-pipes-fittings": "Seamless MS & SS Pipe Supplier in Lahore | NA Engineering",
      "wastewater-treatment-plant": "Wastewater Treatment Equipment in Lahore | NA Engineering",
      "hvac-supplies-services": "Industrial HVAC Ducting & Maintenance in Lahore | NA Engineering",
      "fire-fighting-equipment": "Fire Fighting Equipment in Lahore | NA Engineering Solutions",
      "safety-security-systems": "Safety & Security Systems in Lahore | NA Engineering Solutions",
      "waterproofing-solutions": "Waterproofing Services in Lahore | NA Engineering Solutions",
      "pumps-valves-pneumatic": "Industrial Pumps & Pneumatic Fittings in Lahore | NA Engineering",
      "engineering-consultancy": "Engineering Consultancy in Lahore | NA Engineering Solutions",
    };
    const serviceDescriptionOverrides = {
      "civil-engineering": "Civil engineering in Lahore for concrete, flooring, waterproofing, site development and industrial repairs. Share drawings or a BOQ for a scope review.",
      "mechanical-engineering": "Mechanical engineering in Lahore for pumps, motors, gearboxes, conveyors, fabrication and maintenance. Share equipment details for a scope review.",
      "peb-works": "Steel building procurement and PEB contractor support in Lahore for industrial sheds, structural steel, roofing, cladding, platforms and walkways.",
      "electrical-works": "Industrial electrical works in Lahore for installation, lighting, cables, maintenance and troubleshooting. Share drawings or site details for a quote.",
      "mechanical-electrical-supplies": "Mechanical and electrical supplies procurement in Lahore for factories, including motors, pumps, gearboxes, valves, cables, panels and pneumatic items.",
      "utilities-facility-maintenance": "Industrial maintenance materials and factory maintenance procurement in Lahore for pumps, compressors, boilers, water, steam and compressed-air systems.",
      "boiler-chemicals": "Boiler water treatment chemicals in Lahore, including scale inhibitors, oxygen scavengers and pH adjusters, with dosing and water-testing support.",
      "seamless-pipes-fittings": "Seamless MS and SS pipes and fittings in Lahore, including flanges, elbows, reducers and tees in project-specific grades, schedules and sizes.",
      "wastewater-treatment-plant": "Wastewater treatment equipment in Lahore, including pumps, blowers, diffusers, dosing systems, treatment chemicals and plant maintenance support.",
      "hvac-supplies-services": "Industrial HVAC supplies and maintenance in Lahore for chillers, AHUs, FCUs, ducting and ventilation. Share equipment details for a site-specific quote.",
      "fire-fighting-equipment": "Factory fire safety equipment and industrial fire safety supply in Lahore, including extinguishers, hoses, hydrants, sprinklers and maintenance support.",
      "safety-security-systems": "Safety and security systems in Lahore, including CCTV, access control, biometric attendance, alarms, emergency lighting and safety signage.",
      "waterproofing-solutions": "Waterproofing services in Lahore for roofs, basements, water tanks and wet areas, with membranes, protective coatings and leakage rectification support.",
      "pumps-valves-pneumatic": "Industrial pumps and valves supplier in Lahore for centrifugal, submersible and dosing pumps, gate and ball valves, pneumatic fittings, hoses and regulators.",
      "engineering-consultancy": "Engineering consultancy in Lahore for project planning, technical reviews, scope definition, specifications and execution coordination.",
    };
    return {
      title: serviceTitleOverrides[slug] || (service.title + " in Lahore | NA Engineering Solutions"),
      description: serviceDescriptionOverrides[slug] || (service.description + " NA Engineering Solutions supports industrial and commercial projects in Lahore, Pakistan."),
      type: "service",
      service
    };
  }

  if (route.startsWith("/blog/")) {
    const slug = route.slice("/blog/".length);
    const article = articles.find((item) => item.slug === slug);
    if (!article) return null;
    return {
      title: article.seoTitle || (article.title + " | NA Engineering Solutions"),
      description: article.description,
      type: "article",
      article
    };
  }

  if (route === "/admin") {
    return { title: "Admin | NA Engineering Solutions", description: "Website administration.", noindex: true, type: "website" };
  }

  return null;
}

const serviceKeywordMap = {
  "engineering-consultancy": ["engineering consultancy in Lahore", "engineering project planning", "technical engineering review", "project coordination"],
  "civil-engineering": ["civil engineering in Lahore", "industrial civil works", "concrete works", "industrial flooring", "site development"],
  "mechanical-engineering": ["mechanical engineering services in Lahore", "industrial mechanical maintenance", "pump and motor maintenance", "conveyor maintenance", "industrial fabrication"],
  "peb-works": ["PEB contractor in Lahore", "pre-engineered buildings", "industrial steel sheds", "steel structure installation", "PEB roofing and cladding"],
  "electrical-works": ["industrial electrical works in Lahore", "industrial electrical contractor", "electrical installation", "electrical panels and cabling", "industrial electrical maintenance"],
  "mechanical-electrical-supplies": ["mechanical and electrical supplies in Lahore", "industrial motors supplier", "industrial pumps supplier", "gearboxes and valves", "electrical panels and cables"],
  "utilities-facility-maintenance": ["industrial maintenance services in Lahore", "factory utility maintenance", "boiler maintenance", "compressor maintenance", "preventive maintenance"],
  "boiler-chemicals": ["boiler water treatment chemicals in Lahore", "boiler scale inhibitor", "oxygen scavenger chemicals", "boiler water testing", "chemical dosing support"],
  "seamless-pipes-fittings": ["seamless pipes supplier in Lahore", "seamless MS pipes", "stainless steel pipes and fittings", "industrial pipe flanges", "pipe elbows and reducers"],
  "wastewater-treatment-plant": ["wastewater treatment plant services in Lahore", "WWTP equipment", "wastewater pumps and blowers", "diffusers and dosing systems", "wastewater plant maintenance"],
  "hvac-supplies-services": ["HVAC services in Lahore", "industrial HVAC contractor", "HVAC ducting", "chiller and AHU maintenance", "ventilation systems"],
  "fire-fighting-equipment": ["fire fighting equipment in Lahore", "industrial fire protection systems", "fire extinguishers supplier", "fire hydrant and hose systems", "fire sprinkler equipment"],
  "safety-security-systems": ["safety and security systems in Lahore", "CCTV systems supplier", "access control systems", "biometric attendance systems", "fire alarm and emergency lighting"],
  "waterproofing-solutions": ["waterproofing services in Lahore", "roof waterproofing", "basement waterproofing", "water tank waterproofing", "leakage repair"],
  "pumps-valves-pneumatic": ["industrial pumps and valves supplier in Lahore", "centrifugal pumps", "submersible pumps", "industrial valves", "pneumatic fittings and accessories"]
};

function makeSchema(route, page) {
  if (page.noindex || route === "/") return null;
  const canonical = "https://www.naengineeringsolutions.com" + route;
  const graph = [{
    "@type": "WebPage",
    "@id": canonical + "#webpage",
    name: page.title.split(" | ")[0],
    url: canonical,
    description: page.description,
    ...(page.type === "service" && page.service ? { keywords: serviceKeywordMap[page.service.slug] || [page.service.title, "Lahore", "Pakistan"] } : {}),
    isPartOf: { "@id": "https://www.naengineeringsolutions.com/#website" },
    about: { "@id": "https://www.naengineeringsolutions.com/#business" }
  }];

  const breadcrumbItems = [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://www.naengineeringsolutions.com/" }
  ];
  if (route.startsWith("/blog/")) {
    breadcrumbItems.push(
      { "@type": "ListItem", position: 2, name: "Blog", item: "https://www.naengineeringsolutions.com/blog" },
      { "@type": "ListItem", position: 3, name: page.article.title, item: canonical }
    );
  } else if (route.startsWith("/services/")) {
    breadcrumbItems.push(
      { "@type": "ListItem", position: 2, name: "Services", item: "https://www.naengineeringsolutions.com/services" },
      { "@type": "ListItem", position: 3, name: page.service.title, item: canonical }
    );
  } else {
    const label = route === "/blog" ? "Blog" : (route === "/services" ? "Engineering Services" : page.title.split(" | ")[0]);
    breadcrumbItems.push({ "@type": "ListItem", position: 2, name: label, item: canonical });
  }
  graph.push({
    "@type": "BreadcrumbList",
    "@id": canonical + "#breadcrumb",
    itemListElement: breadcrumbItems
  });

  if (route === "/blog") {
    graph.push({
      "@type": "Blog",
      "@id": canonical + "#blog",
      name: "NA Engineering Solutions Blog",
      description: page.description,
      url: canonical,
      inLanguage: "en-PK",
      blogPost: articles.map((article) => ({
        "@type": "BlogPosting",
        headline: article.title,
        description: article.description,
        url: "https://www.naengineeringsolutions.com/blog/" + article.slug,
        image: [article.image],
        articleSection: article.category,
        inLanguage: "en-PK",
        mainEntityOfPage: "https://www.naengineeringsolutions.com/blog/" + article.slug,
        author: { "@id": "https://www.naengineeringsolutions.com/#business" },
        publisher: { "@id": "https://www.naengineeringsolutions.com/#business" }
      }))
    });
  }

  if (route === "/supplies" || route === "/it-services") {
    graph.push({
      "@type": "Service",
      "@id": canonical + "#service",
      name: route === "/supplies" ? "General Order Supplies & Procurement Support" : "IT Services & Equipment",
      serviceType: route === "/supplies" ? "General order supply and procurement support" : "IT services and technology equipment support",
      description: page.description,
      areaServed: [
        { "@type": "City", name: "Lahore" },
        { "@type": "Country", name: "Pakistan" }
      ],
      provider: { "@id": "https://www.naengineeringsolutions.com/#business" },
      url: canonical
    });
  }

  if (page.type === "service" && page.service) {
    graph.push({
      "@type": "Service",
      "@id": canonical + "#service",
      name: page.service.title,
      description: page.description,
      serviceType: page.service.title,
      keywords: serviceKeywordMap[page.service.slug] || [page.service.title, "Lahore", "Pakistan"],
      areaServed: [
        { "@type": "City", name: "Lahore" },
        { "@type": "Country", name: "Pakistan" }
      ],
      provider: { "@id": "https://www.naengineeringsolutions.com/#business" },
      url: canonical
    });
  }

  if (page.type === "article" && page.article) {
    graph.push({
      "@type": "BlogPosting",
      "@id": canonical + "#article",
      headline: page.article.title,
      description: page.article.description,
      image: [page.article.image],
      articleSection: page.article.category,
      keywords: [page.article.category, "engineering", "industrial maintenance", "general order supplies", "Lahore"],
      inLanguage: "en-PK",
      mainEntityOfPage: canonical,
      author: { "@id": "https://www.naengineeringsolutions.com/#business" },
      publisher: { "@id": "https://www.naengineeringsolutions.com/#business" }
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

function renderPage(route, page, template) {
  const canonical = "https://www.naengineeringsolutions.com" + route;
  let html = template;
  html = replaceOrInsert(html, /<title>[\s\S]*?<\/title>/i, "<title>" + escapeHtml(page.title) + "</title>");
  html = setMeta(html, "name", "description", page.description);
  html = setMeta(html, "name", "robots", page.noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1");
  html = setMeta(html, "property", "og:type", page.type === "article" ? "article" : "website");
  html = setMeta(html, "property", "og:title", page.title);
  html = setMeta(html, "property", "og:description", page.description);
  html = setMeta(html, "property", "og:url", canonical);
  const socialImage = page.article?.image || page.image || "https://www.naengineeringsolutions.com/logo.png";
  const socialImageAlt = page.article?.imageAlt || "NA Engineering Solutions engineering blog";
  html = setMeta(html, "property", "og:image", socialImage);
  html = setMeta(html, "property", "og:image:alt", socialImageAlt);
  html = setMeta(html, "name", "twitter:image", socialImage);
  html = setMeta(html, "name", "twitter:image:alt", socialImageAlt);
  html = setMeta(html, "name", "twitter:title", page.title);
  html = setMeta(html, "name", "twitter:description", page.description);
  html = replaceOrInsert(html, /<link\s+rel=["']canonical["'][^>]*\/?>/i, '<link rel="canonical" href="' + canonical + '" />');

  const schema = makeSchema(route, page);
  const schemaTag = schema
    ? '<script id="route-seo-schema" type="application/ld+json">' + JSON.stringify(schema) + '</script>'
    : "";
  const existingSchema = /<script\s+id=["']route-seo-schema["'][\s\S]*?<\/script>/i;
  if (existingSchema.test(html)) {
    html = html.replace(existingSchema, schemaTag);
  } else if (schemaTag) {
    html = html.replace("</head>", "  " + schemaTag + "\n</head>");
  }

  // Replace the source homepage hero with a route-specific, visible page intro.
  // This gives crawlers a semantic H1 in the initial HTML before the React app mounts.
  if (route !== "/") {
    const fallbackStartIndex = html.indexOf('<section class="hero">');
    if (fallbackStartIndex >= 0) {
      const fallbackEndIndex = html.indexOf("</section>", fallbackStartIndex);
      if (fallbackEndIndex >= 0) {
        let eyebrow = "NA ENGINEERING SOLUTIONS";
        let heading = page.service?.title || page.article?.title || page.title.split(" | ")[0];
        let intro = page.description || "";

        if (route === "/services") {
          eyebrow = "CAPABILITIES / 01";
          heading = "Engineering services in Lahore";
          intro = "We provide practical engineering and maintenance support for factories, commercial facilities and project sites, covering civil, mechanical, electrical, HVAC, PEB, fire fighting, waterproofing and industrial work.";
        } else if (route === "/supplies") {
          eyebrow = "GENERAL ORDER / 01";
          heading = "General Order Supplier Company in Lahore";
          intro = "NA Engineering Solutions is a general order supplier company based in Lahore, serving factories, offices, commercial facilities and project teams. We source industrial supplies and general order items, including mechanical and electrical materials, hardware, tools, PPE, maintenance consumables, office and IT supplies, water-treatment and plumbing products, backup-power and solar components, packaging and pantry requirements. Send your BOQ or RFQ with quantities and specifications for a requirement-based quotation.";
        } else if (route === "/it-services") {
          eyebrow = "IT SERVICES / 01";
          heading = "IT Services & Equipment in Lahore";
        } else if (route === "/industries") {
          eyebrow = "INDUSTRIES / 01";
          heading = "Industries We Serve";
        } else if (route === "/clients") {
          eyebrow = "OUR CLIENTS / 01";
          heading = "Our Clients & Project Experience";
        } else if (route === "/contact") {
          eyebrow = "CONTACT / 01";
          heading = "Contact NA Engineering Solutions";
        } else if (route === "/blog") {
          eyebrow = "ENGINEERING / INDUSTRIAL INSIGHTS";
          heading = "Engineering & Industrial Blog";
        } else if (route === "/services/hvac-supplies-services") {
          eyebrow = "HVAC SERVICES / LAHORE";
          heading = "Industrial HVAC Ducting & Maintenance in Lahore";
          intro = "Industrial HVAC ducting and maintenance in Lahore for chillers, AHUs, FCUs, fresh-air and exhaust ventilation, equipment supply, installation and preventive maintenance.";
        } else if (route === "/services/peb-works") {
          eyebrow = "PRE-ENGINEERED BUILDINGS / PEB WORKS";
          heading = "PEB Contractor in Lahore";
          intro = "NA Engineering Solutions supports pre-engineered building works, industrial steel sheds, structural steel, roofing, cladding, platforms and PEB modifications in Lahore.";
        } else if (route.startsWith("/services/")) {
          const serviceHeadingOverrides = {
            "engineering-consultancy": "Engineering Consultancy in Lahore",
            "civil-engineering": "Civil Engineering in Lahore",
            "mechanical-engineering": "Mechanical Engineering in Lahore",
            "peb-works": "PEB Contractor in Lahore",
            "electrical-works": "Electrical Works in Lahore",
            "mechanical-electrical-supplies": "Mechanical & Electrical Supplies for Factories in Lahore",
            "utilities-facility-maintenance": "Industrial Utility Maintenance Services in Lahore",
            "boiler-chemicals": "Boiler Water Treatment Chemicals in Lahore",
            "seamless-pipes-fittings": "Seamless MS & SS Pipe Fittings in Lahore",
            "wastewater-treatment-plant": "Wastewater Treatment Equipment in Lahore",
            "hvac-supplies-services": "HVAC Services in Lahore",
            "fire-fighting-equipment": "Fire Fighting Equipment in Lahore",
            "safety-security-systems": "Safety & Security Systems in Lahore",
            "waterproofing-solutions": "Waterproofing Services in Lahore",
            "pumps-valves-pneumatic": "Industrial Pumps, Valves & Pneumatic Fittings in Lahore"
          };
          eyebrow = "SERVICES / " + (page.service?.title || "ENGINEERING").toUpperCase();
          heading = serviceHeadingOverrides[route.slice("/services/".length)] || page.service?.title || heading;
        } else if (route.startsWith("/blog/")) {
          eyebrow = "ENGINEERING / INDUSTRIAL INSIGHTS";
          heading = page.article?.title || heading;
        }

        const staticIntro = route === "/admin"
          ? ""
          : '<section class="page-intro"><div class="site-container"><span class="eyebrow">' + escapeHtml(eyebrow) + '</span><h1 data-testid="page-heading">' + escapeHtml(heading) + '</h1><p>' + escapeHtml(intro) + '</p></div></section>';
        html = html.slice(0, fallbackStartIndex) + staticIntro + html.slice(fallbackEndIndex + "</section>".length);
      }
    }
  }

  const relative = route.slice(1);
  const output = path.join(buildDir, "seo-pages", relative + ".html");
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, html, "utf8");
  return output;
}

const sitemapRoutes = [...sitemapSource.matchAll(/<loc>(.*?)<\/loc>/g)]
  .map((match) => match[1].replace("https://www.naengineeringsolutions.com", "") || "/");
const routes = sitemapRoutes.filter((route) => route !== "/");
const expectedBlogRoutes = ["/blog", ...articles.map((article) => "/blog/" + article.slug)];
const missingBlogRoutes = expectedBlogRoutes.filter((route) => !routes.includes(route));
const oldInsightsRoutes = routes.filter((route) => route === "/insights" || route.startsWith("/insights/"));

if (missingBlogRoutes.length) {
  throw new Error("Blog sitemap is missing canonical URLs: " + missingBlogRoutes.join(", "));
}
if (oldInsightsRoutes.length) {
  throw new Error("Sitemap must use canonical /blog URLs, not legacy /insights URLs.");
}
routes.push("/admin");

let generated = 0;
let template = fs.readFileSync(templatePath, "utf8");
const stylesheetTag = (template.match(/<link\b[^>]*>/gi) || [])
  .find((tag) => /rel=["']stylesheet["']/i.test(tag) && /\.css(?:[?"']|$)/i.test(tag));
const stylesheetHref = stylesheetTag?.match(/\bhref=["']([^"']+\.css(?:\?[^"']*)?)["']/i)?.[1];
if (stylesheetHref) {
  const preloadTag = '<link rel="preload" as="style" href="' + stylesheetHref + '" />';
  if (!template.includes(preloadTag)) {
    template = template.replace(/<head\b([^>]*)>/i, '<head$1>\n  ' + preloadTag);
    fs.writeFileSync(templatePath, template, "utf8");
  }
} else {
  console.warn("Main stylesheet preload skipped: no built CSS link was found in build/index.html.");
}
for (const route of [...new Set(routes)]) {
  const page = routeMetadata(route);
  if (!page) {
    console.warn("Skipped route without explicit metadata: " + route);
    continue;
  }
  renderPage(route, page, template);
  generated += 1;
}

const expectedSnapshotCount = new Set(routes).size;
if (generated !== expectedSnapshotCount) {
  throw new Error("Expected " + expectedSnapshotCount + " route snapshots but generated only " + generated + ".");
}
console.log("Generated " + generated + " route-specific static HTML metadata snapshots.");
