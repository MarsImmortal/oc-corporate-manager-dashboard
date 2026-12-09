# Newsletter template instructions

Follow the [root project instructions](../../AGENTS.md) for both cadences. The [fictional preview](index.html) shows the approved layout.

- Use `render-newsletter.mjs` with `newsletter-design.css` and the unchanged `projectDashboard.html`. Preserve the compact dashboard, four metrics, responsive layout and landscape print.
- Keep the Issue filter and Open for controls. Keep building names, search and drilldowns, with the Building dropdown removed.
- Render from the shared, reviewed backlog. The [cloud workflow](../../docs/cloud-workflow.md), [related-mail review](../../docs/related-mail-review.md) and [source dismissals](../../docs/source-dismissals.md) govern source coverage and status.
- Before render, attach stable comment identities via `attachCommentMatters`, using the approved `comments-config.json` and exact reviewed source matches. Follow [comment access and save rules](../../docs/newsletter-comments.md).
- Regenerate fictional previews with `node templates/dashboard/render-sample.mjs` from the root. Keep real records, credentials and generated live newsletters in approved storage outside Git.
