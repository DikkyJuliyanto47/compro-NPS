import { config } from "dotenv";
config();

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../app/generated/prisma/client.js";

const connectionString = `${process.env.DATABASE_URL}`;
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...");

  // ─── Clean existing data ───
  await prisma.contactMessage.deleteMany();
  await prisma.seoSetting.deleteMany();
  await prisma.siteSetting.deleteMany();
  await prisma.client.deleteMany();
  await prisma.service.deleteMany();
  await prisma.project.deleteMany();
  await prisma.galleryImage.deleteMany();
  await prisma.contentSection.deleteMany();
  await prisma.user.deleteMany();

  // ─── Users ───
  const bcrypt = await import("bcryptjs");
  const hash = (pw: string) => bcrypt.hash(pw, 12);

  const [superadmin, admin, editor] = await Promise.all([
    prisma.user.create({
      data: {
        email: "admin@nps.com",
        name: "Super Admin",
        password: await hash("Admin123!"),
        role: "SUPERADMIN",
      },
    }),
    prisma.user.create({
      data: {
        email: "admin2@nps.com",
        name: "Admin User",
        password: await hash("Admin123!"),
        role: "ADMIN",
      },
    }),
    prisma.user.create({
      data: {
        email: "editor@nps.com",
        name: "Editor User",
        password: await hash("Editor123!"),
        role: "EDITOR",
      },
    }),
  ]);
  console.log(`  ✓ Created ${3} users`);

  // ─── Content Sections ───
  const contentSections = [
    {
      slug: "hero",
      title: "Engineering Solutions for Maritime & Industrial Industries",
      status: "PUBLISHED" as const,
      description: `<h1>Engineering Solutions for <em style="color:#00A651;">Maritime &amp; Industrial</em> Industries</h1>
<p>Delivering reliable engineering services — piping &amp; mechanical, steel structures, electrical systems, and technical solutions — with professional standards and industry expertise across shipbuilding, offshore, and industrial sectors.</p>
<div class="hero-badge"><span>●</span> Engineering Excellence Since 2009</div>`,
    },
    {
      slug: "about",
      title: "Trusted Engineering Partner for Maritime & Industrial Sectors",
      status: "PUBLISHED" as const,
      description: `<h2>About PT. Nusa Pratama Sejahtera</h2>
<p>PT. Nusa Pratama Sejahtera is a professional engineering company specializing in integrated solutions for shipbuilding, offshore, marine, and industrial sectors. From design and fabrication to installation and maintenance, we deliver end-to-end project support backed by experienced engineers and industry-certified processes.</p>
<p>Our team combines deep technical expertise with a commitment to safety, quality, and operational excellence. We serve leading shipyards, industrial plants, and offshore operators across Indonesia, ensuring every project meets the highest industry standards.</p>
<h3>Our Mission</h3>
<p>To provide reliable, innovative, and cost-effective engineering solutions that exceed client expectations while maintaining the highest standards of safety and quality.</p>
<h3>Our Vision</h3>
<p>To become the most trusted engineering partner in Indonesia's maritime and industrial sectors, recognized for technical excellence, integrity, and sustainable practices.</p>`,
    },
    {
      slug: "advantages",
      title: "Built on Expertise, Driven by Quality",
      status: "PUBLISHED" as const,
      description: `<h2>Why Choose NPS</h2>
<p>We differentiate ourselves through technical depth, safety culture, and an unwavering commitment to delivering engineering excellence on every project.</p>
<ul>
<li><strong>Experienced Engineering Team</strong> — Decades of combined experience across piping, structural, electrical, and mechanical disciplines, delivering complex projects with precision and reliability.</li>
<li><strong>Industry-Compliant Standards</strong> — All work adheres to international codes including ASME, ASTM, AWS, and ISO standards, with rigorous quality assurance protocols at every stage.</li>
<li><strong>Maritime &amp; Offshore Expertise</strong> — Deep specialization in shipbuilding, offshore platform engineering, and marine infrastructure projects with proven track record and technical authority.</li>
<li><strong>Quality Assurance Focus</strong> — Comprehensive QA/QC systems covering materials inspection, welding procedures, NDT testing, and documentation to ensure every deliverable meets specification.</li>
<li><strong>Safety-Driven Operations</strong> — Zero-incident culture with HSE management systems, regular safety training, hazard identification, and strict compliance with occupational safety regulations.</li>
<li><strong>End-to-End Project Support</strong> — From initial consultation and engineering design through fabrication, installation, commissioning, and ongoing maintenance — we deliver complete solutions.</li>
</ul>`,
    },
    {
      slug: "process",
      title: "How We Deliver Engineering Solutions",
      status: "PUBLISHED" as const,
      description: `<h2>Our Working Process</h2>
<p>A structured, transparent approach from initial consultation through ongoing support, ensuring every project is delivered on time, on budget, and to specification.</p>
<ol>
<li><strong>Consultation</strong> — We begin by understanding your project requirements, technical specifications, budget, and timeline through detailed consultation and site assessment.</li>
<li><strong>Engineering Design</strong> — Our engineering team develops detailed design packages including calculations, drawings, material specifications, and procurement documentation.</li>
<li><strong>Fabrication</strong> — Certified workshops fabricate piping spools, steel structures, and assemblies under strict QA/QC controls with full traceability and documentation.</li>
<li><strong>Installation</strong> — Experienced site teams execute installation, erection, and integration work with minimal operational disruption and full HSE compliance.</li>
<li><strong>Testing &amp; Commissioning</strong> — Comprehensive testing including pressure tests, NDT, electrical commissioning, and performance verification to ensure all systems operate as designed.</li>
<li><strong>Maintenance Support</strong> — Ongoing maintenance programs, spare parts supply, periodic inspection, and technical support to maximize asset life and operational reliability.</li>
</ol>`,
    },
    {
      slug: "values",
      title: "Our Core Values",
      status: "PUBLISHED" as const,
      description: `<h2>Core Values That Drive Us</h2>
<p>Our values shape every project we undertake and every relationship we build with clients, partners, and employees.</p>
<ul>
<li><strong>Integrity</strong> — We conduct business with honesty, transparency, and ethical principles, building trust through consistent and reliable actions.</li>
<li><strong>Excellence</strong> — We pursue the highest standards of quality in every deliverable, continuously improving our processes and capabilities.</li>
<li><strong>Safety First</strong> — We prioritize the well-being of our people, partners, and the environment through rigorous safety protocols and a zero-incident culture.</li>
<li><strong>Innovation</strong> — We embrace new technologies, methodologies, and approaches to deliver efficient and effective engineering solutions.</li>
<li><strong>Collaboration</strong> — We work closely with clients, suppliers, and stakeholders to achieve shared goals and create lasting value.</li>
</ul>`,
    },
  ];

  for (const section of contentSections) {
    await prisma.contentSection.create({ data: section });
  }
  console.log(`  ✓ Created ${contentSections.length} content sections`);

  // ─── Services ───
  const services = [
    {
      serviceName: "Piping Engineering",
      icon: "piping",
      displayOrder: 1,
      description: `<h3>Piping &amp; Mechanical Engineering</h3>
<p>Design, fabrication, installation, testing, and maintenance of industrial piping systems and mechanical equipment for shipbuilding, offshore platforms, and processing plants. Our expertise covers:</p>
<ul>
<li>ASME B31.3 process piping design and fabrication</li>
<li>Fuel, cooling, ballast, and fire-fighting piping systems</li>
<li>Mechanical equipment installation and alignment</li>
<li>Hydrostatic testing and NDT inspection</li>
<li>Pipe support design and stress analysis</li>
</ul>`,
    },
    {
      serviceName: "Structural Engineering",
      icon: "structure",
      displayOrder: 2,
      description: `<h3>Steel Structure Engineering</h3>
<p>Structural steel fabrication, erection, modification, and reinforcement works for industrial facilities, shipyard infrastructure, warehouses, and offshore structures. Our capabilities include:</p>
<ul>
<li>Heavy steel fabrication and erection</li>
<li>Gantry crane structures and supporting systems</li>
<li>Structural modification and reinforcement</li>
<li>Welding procedure qualification (WPS/PQR)</li>
<li>Load testing and structural integrity assessment</li>
</ul>`,
    },
    {
      serviceName: "Electrical Engineering",
      icon: "electrical",
      displayOrder: 3,
      description: `<h3>Electrical Engineering Services</h3>
<p>Electrical installation, panel systems, cable routing, power distribution, control systems, and comprehensive maintenance services for industrial and marine applications. Our services include:</p>
<ul>
<li>MV/LV switchgear and power distribution systems</li>
<li>Control panel design, assembly, and integration</li>
<li>Cable routing, tray installation, and termination</li>
<li>SCADA system integration and automation</li>
<li>Electrical commissioning and troubleshooting</li>
</ul>`,
    },
    {
      serviceName: "General Engineering",
      icon: "general",
      displayOrder: 4,
      description: `<h3>General Engineering Services</h3>
<p>Engineering consultation, project management, technical studies, feasibility assessments, and customized industrial solutions tailored to client requirements. We provide:</p>
<ul>
<li>Engineering consultation and technical advisory</li>
<li>Project management and supervision</li>
<li>Feasibility studies and technical assessments</li>
<li>Customized industrial engineering solutions</li>
<li>Ongoing technical support and optimization</li>
</ul>`,
    },
    {
      serviceName: "Trading Services",
      icon: "trading",
      displayOrder: 5,
      description: `<h3>Trading Services</h3>
<p>Procurement and supply of industrial equipment, marine spare parts, engineering materials, and specialized components with reliable sourcing and timely delivery. Our trading services cover:</p>
<ul>
<li>Industrial equipment and machinery procurement</li>
<li>Marine spare parts and components supply</li>
<li>Engineering materials and consumables sourcing</li>
<li>Specialized component procurement</li>
<li>Logistics and delivery coordination</li>
</ul>`,
    },
  ];

  for (const service of services) {
    await prisma.service.create({ data: service });
  }
  console.log(`  ✓ Created ${services.length} services`);

  // ─── Projects ───
  const projects = [
    {
      projectName: "Newbuilding — 60m Offshore Support Vessel",
      projectCategory: "Shipbuilding",
      clientName: "PT. Samudra Shipyard",
      completionYear: 2024,
      status: "PUBLISHED" as const,
      description: `<p>Complete piping and mechanical systems design and installation for a 60m offshore support vessel, including fuel, cooling, ballast, and fire-fighting systems. The project encompassed full engineering design, material procurement, fabrication, installation, and commissioning phases.</p>
<ul>
<li>ASME B31.3 compliant piping design and fabrication</li>
<li>Fuel oil, cooling water, ballast, and fire-fighting systems</li>
<li>Mechanical equipment installation and alignment</li>
<li>Hydrostatic testing and system commissioning</li>
</ul>`,
    },
    {
      projectName: "High-Pressure Steam Piping System — Chemical Plant",
      projectCategory: "Industrial Piping",
      clientName: "PT. Petrokimia Utama",
      completionYear: 2023,
      status: "PUBLISHED" as const,
      description: `<p>Design and fabrication of ASME B31.3-compliant steam piping system, including supports, insulation, and hydrostatic testing for a major chemical processing facility. The system operates at 40 bar pressure and 400°C temperature.</p>
<ul>
<li>Stress analysis and pipe support design</li>
<li>Fabrication and welding with full NDT coverage</li>
<li>Thermal insulation and heat tracing</li>
<li>Hydrostatic and pneumatic testing</li>
</ul>`,
    },
    {
      projectName: "Heavy Fabrication — Shipyard Gantry Crane Structure",
      projectCategory: "Steel Structure",
      clientName: "PT. Dockyard Perkapalan",
      completionYear: 2024,
      status: "PUBLISHED" as const,
      description: `<p>Structural steel fabrication and erection of a 100-ton gantry crane supporting structure, including welding procedure qualification and load testing. The project required precision fabrication and strict adherence to safety standards.</p>
<ul>
<li>Structural steel fabrication and erection</li>
<li>Welding procedure qualification (WPS/PQR)</li>
<li>NDT inspection and quality assurance</li>
<li>Load testing and certification</li>
</ul>`,
    },
    {
      projectName: "Power Distribution System — Offshore Platform Retrofit",
      projectCategory: "Electrical",
      clientName: "PT. Energi Offshore",
      completionYear: 2023,
      status: "PUBLISHED" as const,
      description: `<p>Complete electrical engineering scope including MV switchgear, power distribution panels, cable tray routing, and SCADA integration for an offshore production platform retrofit project.</p>
<ul>
<li>MV switchgear and power distribution design</li>
<li>Cable tray routing and installation</li>
<li>SCADA integration and control system upgrade</li>
<li>Electrical commissioning and testing</li>
</ul>`,
    },
    {
      projectName: "Annual Shutdown Maintenance — Cement Plant",
      projectCategory: "Industrial Maintenance",
      clientName: "PT. Semen Nusantara",
      completionYear: 2024,
      status: "PUBLISHED" as const,
      description: `<p>Coordinated shutdown maintenance program covering mechanical equipment overhaul, piping inspection, structural integrity assessment, and electrical system upgrades for a major cement production facility.</p>
<ul>
<li>Mechanical equipment overhaul and repair</li>
<li>Piping inspection and integrity assessment</li>
<li>Structural steel inspection and reinforcement</li>
<li>Electrical system upgrade and modernization</li>
</ul>`,
    },
    {
      projectName: "Offshore Structural Modification — Jacket Platform",
      projectCategory: "Offshore",
      clientName: "PT. Migas Offshore",
      completionYear: 2023,
      status: "PUBLISHED" as const,
      description: `<p>Engineering design, steel fabrication, and installation of structural modifications for an aging jacket platform, including underwater inspection and cathodic protection system upgrade.</p>
<ul>
<li>Structural engineering design and analysis</li>
<li>Steel fabrication and corrosion protection</li>
<li>Underwater inspection and repair</li>
<li>Cathodic protection system installation</li>
</ul>`,
    },
  ];

  for (const project of projects) {
    await prisma.project.create({ data: project });
  }
  console.log(`  ✓ Created ${projects.length} projects`);

  // ─── Clients ───
  const clientNames = [
    "PT. PERTAMINA (PERSERO)",
    "PT. PAL INDONESIA",
    "PT. SAMSUN SHIPYARD",
    "PT. DOK & PERKAPALAN KODJA BAHARI",
    "PT. PETROKIMIA GRESIK",
    "PT. SEMEN INDONESIA",
    "PT. PLN (PERSERO)",
    "PT. INDONESIA POWER",
    "PT. CHEVRON PACIFIC INDONESIA",
    "PT. TOTAL E&P INDONESIE",
  ];

  for (let i = 0; i < clientNames.length; i++) {
    await prisma.client.create({
      data: {
        name: clientNames[i],
        displayOrder: i + 1,
      },
    });
  }
  console.log(`  ✓ Created ${clientNames.length} clients`);

  // ─── Site Settings ───
  const siteSettings: { key: string; value: string }[] = [
    // Contact info
    { key: "company_name", value: "PT. Nusa Pratama Sejahtera" },
    { key: "company_tagline", value: "Engineering · Maritime · Industrial" },
    { key: "address", value: "KBD JL. GIOK 4 BLOK DE NO.08, Driyorejo, Gresik" },
    { key: "phone", value: "+62 812-5206-0068" },
    { key: "email", value: "ptnusa.ps@gmail.com" },
    { key: "npwp", value: "43.980.956.7-642.000" },

    // Social media
    { key: "instagram", value: "https://instagram.com/ptnusa.pratama" },
    { key: "linkedin", value: "https://linkedin.com/company/ptnusapratama" },
    { key: "facebook", value: "https://facebook.com/ptnusapratama" },

    // Stat counters
    { key: "years_experience", value: "15" },
    { key: "projects_delivered", value: "350" },
    { key: "engineers_count", value: "80" },
    { key: "certifications", value: "12" },

    // Company registration
    { key: "copyright_year", value: "2025" },

    // Navigation links (JSON array for flexible rendering)
    {
      key: "navigation_links",
      value: JSON.stringify([
        { label: "About", href: "#about" },
        { label: "Services", href: "#services" },
        { label: "Why Us", href: "#advantages" },
        { label: "Projects", href: "#projects" },
        { label: "Process", href: "#process" },
        { label: "Contact", href: "#contact" },
      ]),
    },
  ];

  for (const setting of siteSettings) {
    await prisma.siteSetting.create({ data: setting });
  }
  console.log(`  ✓ Created ${siteSettings.length} site settings`);

  // ─── SEO Settings ───
  await prisma.seoSetting.create({
    data: {
      pageSlug: "home",
      metaTitle: "PT. Nusa Pratama Sejahtera — Maritime & Industrial Engineering Solutions",
      metaDescription:
        "PT. Nusa Pratama Sejahtera provides professional engineering services for maritime, offshore, and industrial sectors. Specializing in piping, structural, electrical, and general engineering across Indonesia.",
      keywords:
        "engineering, maritime, industrial, piping, structural, electrical, shipbuilding, offshore, Indonesia, NPS, Nusa Pratama Sejahtera",
      canonicalUrl: "https://nusapratamasejahtera.com",
      ogImage: "/images/og-default.jpg",
    },
  });
  console.log("  ✓ Created 1 SEO setting");

  console.log("\n✅ Seeding complete!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
