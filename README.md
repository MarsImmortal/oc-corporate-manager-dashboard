# Advance Strata manager daily email brief

**Documentation version: v0.1 · 10 November 2026 · Draft for review**

This repository records the product definition for a manager-specific daily email brief derived exclusively from Outlook email. v0.1 documents the proposed product; it is not a working integration or a validated pilot.

## Start here

- [Development specification](docs/development-specification.md): scope, Mermaid diagrams, extraction contract, display rules, evaluation, and rollout decisions.
- [Decision log](docs/decisions.md): agreed constraints, proposed defaults, and questions still to resolve.
- [Review template](docs/review-template.md): a fictional example and a blank manager-review record.
- [Changelog](CHANGELOG.md): readable descriptions of version milestones.

Mermaid diagrams are stored inside Markdown code blocks. GitHub renders them in Markdown; another editor needs Mermaid preview support. Raw Markdown remains readable without a diagram renderer.

## Version control workflow

1. Create a branch for a change, for example `codex/refine-date-rules`.
2. Edit the specification and update affected requirement IDs and decisions.
3. Record the reason and impact in `CHANGELOG.md` under **Unreleased**.
4. Review the changes with the product owner; use a pull request if a remote repository is later configured.
5. Commit a coherent change with a descriptive message.
6. At an agreed milestone, update the document version and create an annotated Git tag. Keep published milestone tags fixed; corrections receive a new version.

Suggested milestones:

| Version | Meaning |
| --- | --- |
| v0.1 | Initial product definition, extraction rules, and pilot design; not approved or validated |
| v0.2 | Rules reviewed with a participating manager |
| v0.3 | Pilot specification and access arrangements agreed |
| v1.0 | Pilot validated against agreed acceptance gates |

Git history records individual changes; the changelog explains milestones. A tag marks an exact repository snapshot. A tag does not establish product approval.

## Repository boundaries

Keep fictional examples and product documentation here. Keep real email bodies, attachments, addresses of residents, review exports, secrets, and access tokens in an approved restricted evidence store. This repository uses evidence reference IDs rather than real mailbox content.

There is no remote publishing or scheduled email delivery implied by this setup. Company rollout requires its own access and deployment decisions.

## Local Git tooling

This workspace uses an official portable Git for Windows copy at `tools/mingit/cmd/git.exe` because Git was not found on the command path. The `tools` directory is ignored by Git. From PowerShell in this folder:

```powershell
& .\tools\mingit\cmd\git.exe status
& .\tools\mingit\cmd\git.exe log --oneline --decorate
& .\tools\mingit\cmd\git.exe diff
```

The initial automated documentation commit uses the local identity `Codex <codex@localhost>`; this is not a company email account or an attribution to the user. Set your own repository-local Git identity before making personal commits. No global Git settings are changed by the setup.
