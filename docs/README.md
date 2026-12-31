# Documentation

This folder holds the project documentation. Start with the product vision. Then read the requirements and the architecture overview.

| Area         | Document                                                   | Purpose                                                                |
| ------------ | ---------------------------------------------------------- | ---------------------------------------------------------------------- |
| Product      | [Vision](product/vision.md)                                | Goal, users, scope and non-goals.                                      |
| Product      | [Requirements](product/requirements.md)                    | Functional and non-functional requirements.                            |
| Product      | [Glossary](product/glossary.md)                            | Domain terms and their one meaning.                                    |
| Architecture | [Overview](architecture/overview.md)                       | Layers, folders, data flow, extension.                                 |
| Architecture | [Decision records](architecture/decisions/README.md)       | Why the system looks as it does.                                       |
| Architecture | [Server adapter plan](architecture/server-adapter-plan.md) | Design and steps for the Cloudflare server adapter.                    |
| Design       | [Design system](design/design-system.md)                   | Tokens, components, accessibility rules.                               |
| Engineering  | [Conventions](engineering/conventions.md)                  | Code style and structure rules.                                        |
| Engineering  | [Contributing](engineering/contributing.md)                | Workflow, checks and definition of done.                               |
| Engineering  | [Cloudflare setup](engineering/cloudflare-setup.md)        | Tutorial: Cloudflare account, token, GitHub secrets, first deployment. |

## Rules for these documents

- Write in [ASD-STE100 Simplified Technical English](https://www.asd-ste100.org/): short sentences, active voice, one word for one meaning.
- Use the terms in the [glossary](product/glossary.md). Add a term there before you use a new one.
- Give each requirement a stable ID (`FR-…`, `NFR-…`). Never reuse an ID.
- Record each significant technical decision as an ADR. Do not edit an accepted ADR. Supersede it with a new one.
- Update the documents in the same change as the code.
