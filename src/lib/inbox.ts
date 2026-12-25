export type InboxKind = "contact" | "support" | "mentor" | "host" | "career" | "registration";
export type InboxStatus = "new" | "reviewed" | "closed";

export interface InboxItem {
  id: string;
  kind: InboxKind;
  name: string;
  email: string;
  title: string;
  body: string;
  status: InboxStatus;
  at: string;
}

const INBOX_KEY = "iqmath.inbox";

function isInboxKind(value: unknown): value is InboxKind {
  return (
    value === "contact" ||
    value === "support" ||
    value === "mentor" ||
    value === "host" ||
    value === "career" ||
    value === "registration"
  );
}

function isInboxStatus(value: unknown): value is InboxStatus {
  return value === "new" || value === "reviewed" || value === "closed";
}

function isInboxItem(value: unknown): value is InboxItem {
  if (typeof value !== "object" || value === null) return false;
  return (
    "id" in value &&
    "kind" in value &&
    "name" in value &&
    "email" in value &&
    "title" in value &&
    "body" in value &&
    "status" in value &&
    "at" in value &&
    typeof value.id === "string" &&
    isInboxKind(value.kind) &&
    typeof value.name === "string" &&
    typeof value.email === "string" &&
    typeof value.title === "string" &&
    typeof value.body === "string" &&
    isInboxStatus(value.status) &&
    typeof value.at === "string"
  );
}

export function readInbox(): InboxItem[] {
  try {
    const raw = localStorage.getItem(INBOX_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isInboxItem) : [];
  } catch {
    return [];
  }
}

export function writeInbox(items: InboxItem[]) {
  localStorage.setItem(INBOX_KEY, JSON.stringify(items));
}

export function addInboxItem(entry: Omit<InboxItem, "id" | "status" | "at">) {
  const next: InboxItem = {
    ...entry,
    id: crypto.randomUUID(),
    status: "new",
    at: new Date().toISOString(),
  };
  writeInbox([next, ...readInbox()]);
  return next;
}

export function updateInboxStatus(id: string, status: InboxStatus) {
  writeInbox(readInbox().map((item) => (item.id === id ? { ...item, status } : item)));
}

export function deleteInboxItem(id: string) {
  writeInbox(readInbox().filter((item) => item.id !== id));
}
