/**
 * src/index.mjs — главный экспорт ядра mc-log-analyzer.
 * logAnalyze(a) — точка входа. TOOLS — описание MCP-инструмента log_analyze.
 * Ядро не зависит от TFC; опциональный индекс модов передаётся через a.index.
 */

import {
  readInput,
  parseLog,
  parseThrowables,
  crashReport,
  crashSections,
  sectionDetails,
  crashModList,
  packMods,
  compareWithPack,
  frameInfo,
  handlerSources,
  decodeMissingMember,
  timeline,
  throwableText,
  explain,
  hints,
  logGroupKey,
  gameEvent,
  FRAME,
  EXC,
  HANDLER,
  parseHandler,
  isRuntimeClass,
  mixinFromConfig,
  kubeRegistryErrors,
} from "./parse.mjs";
import { clip, page, short, str, userRegex, paging } from "./fmt.mjs";
import { maskIp, normMsg } from "./mask.mjs";

const IMPORTANT_WARN =
  /mixin|Mixin|missing|Missing|not found|failed|Failed|Couldn't|Unknown|Exception|Error|requires|incompatible|refused|Correcting/;

/**
 * Главная точка входа: структурированный анализ лога/краш-репората.
 * a: { path?, text?, level?, query?, limit?, offset?, index? }
 */
export function logAnalyze(a) {
  const input = readInput(a);
  const text = input.text;
  const out = [`Файл: ${input.name} — ${text.split("\n").length} строк`];
  if (input.others?.length) out.push(`рядом есть: ${input.others.join(", ")}`);
  const level = String(a.level ?? "error");
  const q = a.query ? userRegex(a.query) : null;
  const index = a.index;

  // Краш-репорт: шапка, описание, исключение, моды по стеку, подробности, система и список модов
  if (/---- Minecraft Crash Report ----/.test(text)) {
    out.push(...crashReport(text, index));
    return clip(maskIp(out.join("\n")));
  }
  if (level === "timeline")
    return clip(maskIp(`${out.join("\n")}\n${timeline(parseLog(text), a, q)}`));

  // Лог: записи ERROR/FATAL (и WARN по level=warn), одинаковые — вместе
  const recs = parseLog(text);
  if (!recs.length) {
    // Просто стек (вставлен текстом)
    const ts = parseThrowables(text.split("\n"));
    if (!ts.length)
      return `${out.join("\n")}\nНе похоже ни на лог, ни на краш-репорт, ни на стек.`;
    for (const t of ts) out.push(...throwableText(t, 8, index));
    return clip(maskIp(out.join("\n")));
  }
  const levels = new Map();
  for (const r of recs) levels.set(r.level, (levels.get(r.level) ?? 0) + 1);
  out.push(
    `Записей: ${recs.length} — ${[...levels].map(([l, n]) => `${l} ${n}`).join(", ")}; с ${recs[0].time} по ${recs.at(-1).time}`,
  );
  const loaded = text.match(/Loading (\d+) mods:/)?.[1];
  if (loaded) out.push(`Загружено модов: ${loaded}`);
  const want = (r) => {
    if (q && !q.test(`${r.logger} ${r.msg} ${r.extra.join(" ")}`)) return false;
    if (r.level === "ERROR" || r.level === "FATAL") return true;
    if (r.level === "WARN")
      return (
        level === "warn" ||
        level === "all" ||
        (r.extra.length > 0 && r.extra.some((l) => /^\s*at\s+/.test(l))) ||
        IMPORTANT_WARN.test(r.msg)
      );
    return level === "all" || Boolean(q);
  };
  const groups = new Map();
  for (const r of recs) {
    if (!want(r)) continue;
    const key = logGroupKey(r);
    const g = groups.get(key);
    if (g) g.count++;
    else groups.set(key, { r, count: 1 });
  }
  const list = [...groups.values()].sort((x, y) => {
    const rank = (g) =>
      g.r.level === "FATAL" ? 0 : g.r.level === "ERROR" ? 1 : 2;
    return rank(x) - rank(y) || x.r.n - y.r.n;
  });
  out.push(
    `Отобрано: ${list.length} разных сообщений (${level === "error" ? "ERROR/FATAL и важные WARN" : level}${q ? `, по «${a.query}»` : ""}).`,
  );
  const body = page(
    list,
    a,
    ({ r, count }) => {
      const lines = [
        `#${r.n} ${r.level} [${r.logger || r.thread}]${count > 1 ? ` ×${count}` : ""}: ${short(r.msg, 500)}`,
      ];
      for (const h of hints(r, index)) lines.push(`  → ${h}`);
      const ts = parseThrowables([r.msg, ...r.extra]);
      for (const t of ts.slice(0, 3))
        lines.push(...throwableText(t, 5, index).map((x) => `  ${x}`));
      if (!ts.length && r.extra.length)
        lines.push(...r.extra.slice(0, 4).map((x) => `  ${short(x, 300)}`));
      return lines;
    },
    15,
  );
  return clip(maskIp(`${out.join("\n")}\n${body}`));
}

export const TOOLS = [
  {
    name: "log_analyze",
    description:
      "Analyse logs/crashes (.gz, file, newest in game/server folder, or pasted text): deduplicated errors, stack/mixin to jar/mod, linkage/dependency/data/KubeJS diagnosis. Includes standalone KubeJS logs; hides player IPs.",
    inputSchema: {
      type: "object",
      properties: {
        path: str("log/crash report file or game/server folder"),
        text: str("or the text itself (stack, log excerpt)"),
        level: str(
          "error (default: ERROR/FATAL + important WARN), warn, all, timeline (joins/coords/dimensions/commands/chat/deaths/saves/lag/errors; removes LOD/recipe/JEI noise)",
        ),
        query: str(
          "Case-insensitive regex ((?i) optional): filters messages; timeline adds matching lines to events",
        ),
        ...paging,
      },
    },
    handler: logAnalyze,
  },
];

// Реэкспорт всего полезного из ядра.
export {
  clip,
  page,
  short,
  str,
  userRegex,
  paging,
  maskIp,
  normMsg,
  readInput,
  parseLog,
  parseThrowables,
  crashReport,
  crashSections,
  sectionDetails,
  crashModList,
  packMods,
  compareWithPack,
  frameInfo,
  handlerSources,
  decodeMissingMember,
  explain,
  throwableText,
  hints,
  logGroupKey,
  gameEvent,
  timeline,
  FRAME,
  EXC,
  HANDLER,
  parseHandler,
  isRuntimeClass,
  mixinFromConfig,
  kubeRegistryErrors,
};
