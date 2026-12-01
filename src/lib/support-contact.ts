export const HELPDESK_EMAIL = "dizzydesk0@outlook.com";

export function supportEmailLink(note: string, details: string) {
  const body = [note.trim(), details].filter(Boolean).join("\n\n");
  return `mailto:${HELPDESK_EMAIL}?subject=${encodeURIComponent("Awanc Design help request")}&body=${encodeURIComponent(body)}`;
}