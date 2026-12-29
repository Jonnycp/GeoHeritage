import { readFileSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import type { IconifyJSON } from "@iconify/types";
import type { Plugin } from "vite";

const require = createRequire(import.meta.url);
const PREFIXES = ["lucide", "akar-icons", "ic", "ant-design", "at-icons", "andrsrxn", "gis", "pinhead"];
const VIRTUAL = "virtual:icon-bundle";

function selectIcons(set: IconifyJSON, names: string[]): IconifyJSON | null {
  const icons: IconifyJSON["icons"] = {};
  const aliases: NonNullable<IconifyJSON["aliases"]> = {};
  const pending = [...names];
  const seen = new Set<string>();

  while (pending.length) {
    const name = pending.pop()!;
    if (seen.has(name)) continue;
    seen.add(name);

    const icon = set.icons[name];
    if (icon) icons[name] = icon;
    else {
      const alias = set.aliases?.[name];
      if (alias) {
        aliases[name] = alias;
        pending.push(alias.parent);
      }
    }
  }

  return Object.keys(icons).length || Object.keys(aliases).length
    ? { ...set, icons, aliases }
    : null;
}

function walk(dir: string, out: string[] = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(tsx?|jsx?)$/.test(f)) out.push(p);
  }
  return out;
}

/**
 * @iconify/react di default scarica le icone da api.iconify.design a runtime: offline
 * non funzionerebbero. Questo plugin cerca nel codice le stringhe "prefisso:nome",
 * estrae solo quelle icone dai pacchetti @iconify-json installati e le registra
 * nel bundle con addCollection(): diventano parte dell'App Shell precache.
 */
export function iconBundle(srcDir: string): Plugin {
  const re = new RegExp(`["'\`](${PREFIXES.map((p) => p.replace("-", "\\-")).join("|")}):([a-z0-9-]+)["'\`]`, "g");
  return {
    name: "geoheritage-icon-bundle",
    resolveId: (id) => (id === VIRTUAL ? "\0" + VIRTUAL : null),
    load(id) {
      if (id !== "\0" + VIRTUAL) return null;
      const wanted = new Map<string, Set<string>>();
      for (const file of walk(srcDir)) {
        const code = readFileSync(file, "utf8");
        for (const m of code.matchAll(re)) {
          if (!wanted.has(m[1])) wanted.set(m[1], new Set());
          wanted.get(m[1])!.add(m[2]);
          this.addWatchFile(file);
        }
      }
      const sets: IconifyJSON[] = [];
      for (const [prefix, names] of wanted) {
        const full = require(`@iconify-json/${prefix}/icons.json`) as IconifyJSON;
        const subset = selectIcons(full, [...names]);
        if (subset) sets.push(subset);
      }
      return `import { addCollection } from "@iconify/react";\n${sets.map((s) => `addCollection(${JSON.stringify(s)});`).join("\n")}\n`;
    },
  };
}
