import type { LicenseEntry } from "../types/license";

const modules = import.meta.glob<{ default: LicenseEntry }>(
  "../../data/licenses/*.json",
  { eager: true }
);

const ORDER = [
  "mitnc-1.0",
  "noant-0.5",
  "agplnc-1.0",
  "vnac-1.2",
  "tactico-apache2nc-1.0",
  "ncl-1.0",
  "no-anthropic-viral-1.0",
  "mit-minus",
  "mn-al-1.0",
];

export const LICENSES: LicenseEntry[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => {
    const ia = ORDER.indexOf(a.id);
    const ib = ORDER.indexOf(b.id);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.name.localeCompare(b.name);
  });
