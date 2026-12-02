# OC Corporate Manager Dashboard

Tools for owners corporation managers to track correspondence and outstanding work. The first deliverable is the **Advance Strata Newsletter**, a daily or weekly HTML brief that brings open requests, recent progress, upcoming events and items needing attention into one view.

The newsletter renderer and backlog workflow are implemented. A standalone dashboard app is planned. The mailbox integration and pilot remain documented proposals.

![Fictional newsletter showing the four summary cards, open correspondence, upcoming events and peer mail](docs/dashboard-preview.png)

## Try the demo

Download or clone the repository and open [the fictional dashboard](templates/dashboard/index.html) in a browser. Click a summary card to inspect its register, filter correspondence by issue, or switch between the two fictional account snapshots.

To regenerate the preview and run the checks, use Node.js 24 from the repository root. No package installation is required.

```sh
node templates/dashboard/render-sample.mjs
node --test templates/dashboard/open-backlog.test.mjs templates/dashboard/issue-types.test.mjs
```

## How it works

- **Four summary cards** show Selected open threads, Messages scanned, Upcoming dated events and Items with attention signals in that order.
- **Open correspondence** carries unresolved requests across daily and weekly reporting windows. **Open for** uses the earliest evidenced outstanding request. **Latest email** shows the latest supporting message.
- **Issue filters** work across Open correspondence, All messages and Peer OC managers. A record can match more than one issue.
- **Peer OC managers** lists qualifying received correspondence from the reporting period. These messages are already included in Messages scanned.
- **Source details** records coverage and inference limits. Real snapshots link directly to supporting Outlook messages when links are available.
- **Related-email review** checks accessible history before daily/weekly issue-status decisions, using the existing Outlook connector. Incomplete review remains uncertain and cannot support closure. See [the review workflow](docs/related-mail-review.md).
- **Online newsletter** provides one stable daily link, a weekly switch and embedded shared comments. Reviewed editions are published to runtime storage without committing real mailbox data or rebuilding the site. See [online publishing](docs/online-newsletter.md).

The project uses JavaScript ES modules and Node.js for rendering and backlog updates, with HTML, CSS and browser JavaScript for dashboard interactions. See the [renderer](templates/dashboard/render-newsletter.mjs), [design stylesheet](templates/dashboard/newsletter-design.css) and [original visual reference](templates/dashboard/projectDashboard.html).

## Project documentation

| Document | What it covers |
| --- | --- |
| [Development specification](docs/development-specification.md) | Product scope, evidence rules, process diagrams and pilot criteria |
| [Backlog workflow](docs/backlog-workflow.md) | Stable matter IDs, carry-over, closure evidence and ledger updates |
| [Issue filters](docs/issue-filters.md) | Classification rules and filter behaviour |
| [Decision log](docs/decisions.md) | Agreed decisions and open questions |
| [Manager review template](docs/review-template.md) | Fictional example and pilot review record |
| [Changelog](CHANGELOG.md) | Documentation baseline and unreleased changes |

## Version control

GitHub repository name: `oc-corporate-manager-dashboard`.

Track each change on a branch. Update the affected documentation and record user-visible changes under **Unreleased** in the changelog. On GitHub, use Issues for decisions or bugs and pull requests to review changes. The [dashboard checks](.github/workflows/dashboard-checks.yml) run on pushes and pull requests. [GitHub Actions documentation](https://docs.github.com/en/actions/tutorials/build-and-test-code/nodejs)

Use annotated tags for agreed milestones. The v0.1 changelog entry records the initial documentation baseline. Future entries can record rule review, pilot approval and pilot validation as they occur.

## Repository data

Keep code, generic documentation and fictional fixtures here. Store real mailbox content, source links, generated newsletters, review exports and per-mailbox ledgers in an authorised restricted location outside the repository. Review the files and Git history before sharing the repository.
