/**
 * Утилиты форматирования для ядра mc-log-analyzer.
 * Логика скопирована из tfc-scripts/mcp/fmt.mjs без импорта ./data.mjs и ./env.mjs
 * (убраны itemName, tags, NICK).
 */

export const MAX = 20000;

export const short = (s, n) =>
  String(s).length > n ? `${String(s).slice(0, n)}…` : String(s);

export function clip(text) {
  text = String(text ?? "");
  return text.length > MAX
    ? `${text.slice(0, MAX)}\n… обрезано: ещё ${text.length - MAX} симв. Сузьте запрос (фильтр, limit, offset).`
    : text;
}

/** Страница списка: строка-итог + строки; страница кончается и по limit, и по объёму (MAX) — тогда «дальше» раньше */
export function page(list, args, fmt, defLimit = 20) {
  const offset = Math.max(0, Number(args.offset ?? 0) | 0);
  const limit = Math.min(200, Math.max(1, Number(args.limit ?? defLimit) | 0));
  const lines = [];
  let size = 0;
  let end = offset;
  for (; end < Math.min(list.length, offset + limit); end++) {
    const part = fmt(list[end], end);
    const add = part.reduce((n, l) => n + l.length + 1, 0);
    if (end > offset && size + add > MAX - 300) break;
    lines.push(...part);
    size += add;
  }
  const head = !list.length
    ? "Ничего не найдено."
    : `Всего ${list.length}; показаны ${offset + 1}–${end}${end < list.length ? `; дальше: offset=${end}` : ""}.`;
  return [head, ...lines].join("\n");
}

export const str = (description) => ({ type: "string", description });

export const paging = {
  limit: { type: "integer" },
  offset: { type: "integer" },
};

/**
 * Регулярка из запроса агента. Регистр и так не учитывается; встроенные флаги в начале,
 * как в Java/PCRE («(?i)…», «(?s)…»), JS не понимает — снимаем и переводим в флаги.
 * Ошибка — с понятным текстом.
 */
export function userRegex(q, flags = "i") {
  let s = String(q ?? "");
  let f = flags;
  for (let m; (m = s.match(/^\(\?([imsx]+)\)/)); s = s.slice(m[0].length))
    for (const c of m[1]) if ("ms".includes(c) && !f.includes(c)) f += c;
  try {
    return new RegExp(s, f);
  } catch (e) {
    throw new Error(
      `регулярка «${q}» не разобралась: ${e.message.replace(/^Invalid regular expression: /, "")}`,
    );
  }
}
