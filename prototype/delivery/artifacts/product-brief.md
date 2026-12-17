# Melanie Baratto — Portfolio PRD

## **Product Positioning**

This is a personal portfolio website for Melanie Baratto, a full-stack software developer based in Toronto, Canada, targeting potential collaborators, employers, and peers in the healthcare technology and software development space. The platform is desktop web, adapting an existing high-craft portfolio template ("Momo's Profile") through a strict content-only substitution — every visual token, animation system, WebGL scene, and structural markup is preserved exactly as-is.

The core differentiator is the intersection of clinical depth and engineering rigour: Melanie's work spans on-device AI for NICU nurses, bedside monitor UX grounded in clinical research, regulatory compliance frameworks, and full-stack web and mobile platforms across insurance, fintech, and healthcare. The portfolio communicates that careful, research-backed design is not a constraint but a philosophy — one shaped by her earlier career as a medical interpreter who learned how clinicians actually communicate. There is no competing personal portfolio that combines this specific clinical-software focus with a visually ambitious, motion-rich presentation at this level of craft.

## **Feature List**

**P0 — Must ship (content substitution, no visual change)**

| Feature | Description |
|---|---|
| Identity replacement | All instances of "Momo" replaced with "Melanie Baratto" / "Mel" across navigation, hero, about, and footer |
| Hero section | H1 and word spans updated to "MELANIE'S Portfolio"; all animation hooks, editor panel, and dial preserved |
| About section | Bio paragraph, facts dl (location, role, employer, hours), things button data attributes, portrait label, and marks text updated to Melanie's context |
| Selected Work index | Eight work entries re-titled and re-described for Melanie's actual projects (HANNAH, ARK Monitor, ARK Incubator, Compliance Framework, Falkon/Wealthscope, Mobile Apps, Microverse Projects, Clinical Roots); all data-images keys and markup untouched |
| Contact section | Email address, social links (GitHub, LinkedIn, Read.cv), contact title lines, and footer time-string updated |

**P1 — Key user flows**

| Flow | Description |
|---|---|
| Work discovery | Visitor lands on hero → scrolls or uses clock dial to navigate → enters Selected Work wall → reads project blurbs and disciplines |
| About / credibility | Visitor navigates to About → reads bio and facts → interacts with "things" objects → reads portrait marks for personality cues |
| Contact | Visitor reaches Contact → clicks email or social links to initiate outreach |

**P2 — Experience hooks**

- The clock dial's [WORK], [ABOUT], [CONTACT] labels serve as the primary navigation metaphor — time as a proxy for intentionality.
- The "things" buttons in About carry Melanie-specific data-notes that communicate her values (curiosity, care for nurses, rigour + beauty, studio life).
- Portrait marks (A)–(D) ground the visual identity in her actual working environment (mechanical keyboard, clinical notebook, NICU badge).
- Contact title lines reframe outreach as "every line is a small act of care" — consistent with the clinical-care philosophy.

## **Information Architecture**

**Pages / Sections:**

1. **Hero** — Full-viewport opening with animated name, clock dial, and hero editor panel. Entry point for all navigation.
2. **About （ 01 ）** — Bio paragraph, facts list, interactive "things" objects, ASCII portrait with annotation marks.
3. **Selected Work （ 02 ）** — WebGL work wall with eight indexed projects; each entry has title, discipline/year meta, and a one-sentence blurb.
4. **Contact （ 03 ）** — Email link, three social links, animated title lines, live local time display.

**Core conversion path:** Hero → Selected Work (credibility) → About (trust/personality) → Contact (outreach).

**Navigation intent:** Single-page section navigation. The clock dial and top navigation bar both route to anchored sections within one continuous scroll document. No multi-page routing. The "Top ↑" / "Back to twelve ↑" controls return the visitor to the Hero.

**Key navigation relationships:**
- Navigation bar (left: site name, center: Selected Work, right: About / Contact / Top) provides persistent access to all three sections.
- Clock dial orbiting labels ([WORK], [ABOUT], [CONTACT]) duplicate navigation intent as an ambient, interactive element.
- Section numbers （ 01 ）, （ 02 ）, （ 03 ） reinforce linear reading order while the dial enables non-linear entry.

## **Visual Feel**

Strict white ground with deep ink-black type and a single electric-blue accent — high-contrast, typographically precise, and deliberately cold until motion warms it. The first viewport promises a portfolio that takes its own craft as seriously as the clinical work it documents: the animated name and orbiting chrome dial communicate that beauty and rigour are the same thing here, not a trade-off.
