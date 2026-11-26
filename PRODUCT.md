# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: **architects, real-estate developers and construction companies** in CABA and GBA who need the HVAC / thermomechanical scope of a building resolved (VRV/VRF systems, ventilation, extraction) and want a technical counterpart they can coordinate with during design and construction.

Their situation: they are evaluating a subcontractor or engineering partner for a specific project (obra nueva or readecuación), often at anteproyecto or during construction. They scan for technical credibility, comparable past work, and a fast way to get a quote or a first technical opinion. Many will browse on a phone between site visits.

Secondary (served, not targeted): owners of high-end homes and commercial premises who reach the site through the same projects.

## Product Purpose

Marketing site for **Refrigeraciones Onix**, an engineering-led HVAC firm run by a thermomechanical engineer. The site exists to generate **qualified enquiries**.

Single goal: **WhatsApp consultation / request a quote (presupuesto)**. Every section either builds the trust needed to write, or offers the way to write. Success = more WhatsApp conversations and quote requests from architects, developers and builders.

## Positioning

Not an installer of air-conditioning units: an engineering partner that starts with load calculation, design and coordination with architecture, structure and electrical, then executes and maintains. Specialty in **VRV / VRF** systems integrated invisibly into architecture (low-profile units, ducted distribution, slot diffusers in plaster ceilings), plus mechanical ventilation and extraction. One technical counterpart per project, no commercial intermediaries.

## Operating Context

- Visitors arrive from Google (local search in CABA/GBA), referrals between architects, and links shared on WhatsApp.
- Conversion happens on WhatsApp (+54 9 11 6924 6040) or through a short form. Email: martin@estudionix.com. Phone calls: +54 11 6924 6040.
- Work area: **CABA y GBA**.
- Typical deliverables the audience expects: thermal load calculation, system definition, duct/piping layouts, technical room layout, documentation for tender and construction, commissioning (balanceo, mediciones), maintenance plans with written reports.

## Capabilities and Constraints

- Stack: TanStack Start / React 19, Vite, Tailwind v4, shadcn/ui components, deployed on Vercel. Single-page site with anchored sections.
- Services: Diseño HVAC, ingeniería termomecánica, climatización comercial / residencial / industrial, VRV/VRF, ventilación mecánica, extracción, renovación de aire, puesta en marcha, mantenimiento preventivo y correctivo.
- The contact form currently does not send anywhere (it only shows a success message). Decision pending on its destination (WhatsApp hand-off, email service, etc.).
- **Open:** engineer's full name, title and matrícula number to show on the site; exact business address (if any) for local SEO.

## Brand Commitments

- Name: Refrigeraciones Onix. Logo: `src/assets/refrigeracionesonix.png`.
- The brand is presented as **company + the engineer in charge** (named, with title and matrícula, once the data is provided).
- Premium, technical, calm. Never aggressive sales language: no "los mejores", "líderes", "precio más bajo", "oferta", "promoción". Authority comes from content, structure and evidence.
- Must never look like a domestic AC repair shop or an e-commerce. No domestic split as a hero image.
- Address the visitor as "usted" (current copy convention).
- **Keep the current colour palette** (deep navy ink, white, steel-blue accent), explicitly requested by the owner.

## Evidence on Hand

- Six real project case studies with photos and problem / solution / result copy: Edificio Araujo (ventilación mecánica, 12 pisos), Vivienda Figueroa Alcorta (VRV), Lavadero Mauro (extracción), Veterinaria Panda Recoleta (multisplit + ventilación), Vivienda ECO Recoleta (VRV en estructura de madera), Veterinaria Panda Olleros 1747 (reacondicionamiento rooftop). Images in `src/assets/case-*.jpg`.
- Hero photo `src/assets/hero-hvac.jpg`, team photo `src/assets/nosotros.jpg`.
- **Absent, must not be fabricated:** client testimonials, years of experience, number of projects, client or studio logos, brand certifications, pricing. A testimonials or pricing section can only ship with real content supplied by the owner.

## Product Principles

1. **One action, always within reach.** WhatsApp / quote request is the only conversion; it must be one tap away on every screen, especially on mobile.
2. **Speak to the professional who coordinates the obra.** Architects and builders care about integration, documentation, coordination and deadlines; copy and proof should answer their questions first.
3. **Proof over claims.** Real projects, real technical detail, a real named engineer. No superlatives, no invented numbers.
4. **Engineering before equipment.** The story is calculation, design and coordination; equipment is the consequence.
5. **Fast and light.** Visitors are often on phones and mobile data; a heavy site loses the enquiry.
