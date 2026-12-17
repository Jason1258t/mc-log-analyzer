/**
 * Маскировка чувствительных данных в строках ответа ядра.
 */

export const IP_RE = /\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?/g;

/** Заменяет IP-адреса (с или без порта) на /<ip>. */
export function maskIp(s) {
  return String(s ?? "").replace(IP_RE, "/<ip>");
}

/**
 * Нормализация сообщения для группировки одинаковых ошибок:
 * UUID → <uuid>, числа → #, срез 300 символов.
 */
export function normMsg(s) {
  return String(s ?? "")
    .replace(
      /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi,
      "<uuid>",
    )
    .replace(/-?\d+(\.\d+)?/g, "#")
    .slice(0, 300);
}
