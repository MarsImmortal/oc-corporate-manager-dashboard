# OC Corporate Manager Dashboard

The **Advance Strata Newsletter** turns Outlook correspondence into daily and weekly briefs for owners corporation managers. It tracks unresolved requests, upcoming events and attention signals. The hosted newsletter is operational. The standalone manager workspace is a fictional prototype.

## Start here

Use **Node.js 24** from the repository root. The local demos need no packages, mailbox access or credentials.

```sh
node templates/dashboard/render-sample.mjs
node --test templates/dashboard/*.test.mjs templates/dashboard/prototype/model.test.mjs
```

Open the [fictional newsletter](templates/dashboard/index.html) to try the metrics, registers and filters. For the interactive workspace, follow the [prototype quick start](templates/dashboard/prototype/README.md).

## Architecture

```mermaid
flowchart LR
    A["Outlook<br/>Mail and source evidence"] --> B["Hosted review<br/>Hourly refreshes and weekly editions"]
    B <--> C["Shared cloud backlog<br/>Versioned issue history"]
    B --> D["Node.js renderer<br/>HTML edition"]
    D --> E["ChatGPT Sites<br/>Online reader and comments"]
    D --> F["Outlook<br/>Daily and weekly website-link emails"]
```

| To work on | Start with |
| --- | --- |
| Hosting, schedules, or delivery | [Cloud workflow](docs/cloud-workflow.md) · [Online publishing](docs/cloud-workflow.md#publish-and-verify) |
| Evidence and issue state | [Related-mail review](docs/related-mail-review.md) · [Backlog](docs/backlog-workflow.md) · [Source dismissals](docs/source-dismissals.md) |
| Layout and classification | [Renderer](templates/dashboard/render-newsletter.mjs) · [Styles](templates/dashboard/newsletter-design.css) · [Buildings](docs/building-tracking.md) · [Issue filters](docs/issue-filters.md) |
| Shared comments | [Comment workflow](docs/newsletter-comments.md) |
| Product scope and pilot | [Development specification](docs/development-specification.md) · [Decision log](docs/decisions.md) · [Review template](docs/review-template.md) |
| Changes and test automation | [Changelog](CHANGELOG.md) · [GitHub Actions](.github/workflows/dashboard-checks.yml) |

Keep Git limited to code, documentation and fictional fixtures. Store real email, source links, ledger data, newsletters and credentials in approved restricted storage. See [project instructions](AGENTS.md) before making changes. The owner handles commits and pushes. Routine edition uploads use the hosted service.
