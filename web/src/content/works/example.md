---
title: Example Work
banner: /works/example/banner.jpg
year: 2026
role: Design and development
tags: [Interactive, Example]
link: https://example.com
---

Copy this file to `src/content/works/<slug>.md` and give an entry in `src/data/works.ts` the same slug. Works without a matching file use the default detail view.

## Project overview

Describe what you built, your role, and the outcome. The body supports standard Markdown.

## Images and video

Put media in `public/works/<slug>/` and reference it with a `/works/...` path.

![Example project image](/works/example/1.jpg)

<video src="/works/example/demo.mp4" autoplay muted loop playsinline></video>

## Optional frontmatter

| Field | Use |
| --- | --- |
| `title` | Detail title. Defaults to the work’s list title. |
| `banner` | Banner image. Defaults to the placeholder cover. |
| `year` | Project year. |
| `role` | Your role on the project. |
| `tags` | Inline list such as `[Interactive, Installation]`. |
| `link` | URL for the Visit site button. |
