/**
 * cli/mcp-format.mjs — тонкая русская MCP-обёртка над ядром mc-log-analyzer.
 * Принимает те же аргументы, что logAnalyze, вызывает ядро и оборачивает результат в MCP-ответ.
 * Ядро не импортирует сюда; отдельный слой, без смешивания с core.
 */

import { logAnalyze } from "../src/index.mjs";
import { clip } from "../src/fmt.mjs";
import { maskIp } from "../src/mask.mjs";

/** MCP-ответ инструмента log_analyze: structuredContent + текстовое содержимое. */
export async function mcpLogAnalyze(a) {
  let coreText;
  try {
    coreText = await logAnalyze(a);
  } catch (e) {
    const msg = maskIp(String(e?.message ?? e));
    return {
      structuredContent: { error: msg, ok: false },
      content: [{ type: "text", text: `Ошибка анализа: ${clip(msg)}` }],
      isError: true,
    };
  }
  const text = maskIp(String(coreText ?? ""));
  return {
    structuredContent: { ok: true, result: text },
    content: [{ type: "text", text: clip(text) }],
  };
}
