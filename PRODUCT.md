# Product

Second iteration. The first one is kept as it was in `../parth-portfolio/`.

<!-- impeccable:product-schema 1 -->

Source: the clone of github.com/park-bit/portfolio in `../park-bit-portfolio` (site copy, `project_catalog.py`, `static/resume.pdf`). Lines marked *(assumed)* were inferred from those files and not confirmed in an interview.

## Platform

web

## Stack

Static HTML, CSS and JavaScript with no build step, in a folder of its own beside the clone (confirmed). `site/` is the folder that deploys. The 3D scene is a small hand-written WebGL2 renderer (`site/scene.js`), no libraries.

## Users

Recruiters and hiring engineers looking at Parth for AI/ML, backend and DevOps roles, and people with freelance work *(assumed from the site's own copy)*. They have about a minute, and many have never played the game the look refers to.

## Product Purpose

A personal portfolio for Parth Bhuskade (park-bit online). It succeeds when a visitor understands two or three projects and then emails Parth, opens GitHub or opens the resume.

## Positioning

Twenty-eight pieces of work from the catalog across forecasting, retrieval, peer-to-peer networking, audio and desktop tools. The range is the point: the same person built all of it.

## Capabilities and Constraints

- The clone is the only source of facts. No invented employers, metrics, dates, proficiency scores or testimonials.
- The first screen says "ML & systems engineer" (confirmed). The final-year degree appears on the profile screen.
- Where the site and the resume differ on a project, the site's catalog wins. Example: the catalog says Nephilis has an optional relay; the resume says zero-relay.
- The page groups work as 12 projects, 10 tools and experiments, 6 open-source contributions. Chain100 is left out at the user's request. DocMeant, one of the five projects on the resume, moved up from the tools to replace it.
- Every one of the 28 has its own object in the room. Contributions are to other people's projects and must read that way.
- "consistent" is a reference fork, not original work, and is labelled so.
- The contact form of the original needs a server. Here contact is an email link (confirmed).
- The phone number and grade average are in the resume PDF but left off the page *(assumed: not everyone wants them public)*.
- The original's stat boxes ("15+ projects", "5+ models deployed", follower counts) are left out: the clone holds nothing that backs them up.

## Brand Commitments

- Inspired by the Cyberpunk 2077 menu screen, reinterpreted. No characters, screenshots, logos, audio or other assets from the game.

## Evidence on Hand

- Screens: Skyline Index, ForwardClash, Kompose, S0ulmon (`site/img/`). The S0ulmon picture looks like a mock-up rather than a capture; ask Parth.
- The other `banner_*.jpg` files in the clone are unused by its current catalog and look generated. Do not use them.
- `site/Parth_Bhuskade_Resume.pdf`
- github.com/park-bit, linkedin.com/in/parth-bhuskade, parthbhuskade@proton.me

## Product Principles

1. Projects, resume and contact are all reachable from the first screen, in plain words.
2. Every fact is in the clone.
3. The scene explains the work: an object is only in the room because a project put it there.
4. Moving through the menu is instant; animation never makes anyone wait.

## Accessibility & Inclusion

Keyboard and touch reachable, visible focus, WCAG AA contrast, all content available without JavaScript or WebGL, and a still version under reduced motion.
