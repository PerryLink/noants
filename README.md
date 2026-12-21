# NoAnts

Live site: https://noants.madoromi.dev

A static directory and side-by-side comparison workbench for No-Anthropic / No-Claude source-available licenses (`MITNC-1.0`, `NoAnt 0.5`, `AGPLNC-1.0`, `VNAC-1.2`, and community variants).

- Filter by **classic base license family** (`MIT`, `Apache 2.0`, `BSD-3`, `MPL`, `LGPL`, `AGPL / Network Copyleft`, `Viral`, `Attribution`, `Multi-Profile`) and **granular Anthropic / Claude policies** (3rd-party tool usage, non-Claude models in Claude Code, non-content telemetry/error-tracking carve-outs, model weights, EU TDM Art. 4(3), 30-day cure, trademark hygiene).
- Switch between **Cards** and **Comparison Matrix** views, and copy ready-to-use **Adoption Kits** (`LICENSE` download, `Cargo.toml`/`package.json`/`pyproject.toml` metadata, `CLAUDE.md`/`AGENTS.md` guard, `robots.txt` crawler blocklist, and badge).

## Submit a License via PR

Every license is stored as a standalone JSON file under [`data/licenses/`](data/licenses/) matching [`src/types/license.ts`](src/types/license.ts). To add or update an entry, open a pull request with your JSON file and a link to the upstream repository.

## Development

```bash
pnpm install
pnpm dev
pnpm build
```
