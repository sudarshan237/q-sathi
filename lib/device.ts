import { istToday } from "@/lib/queue";

const DEVICE_KEY = "qsathi_device";
const TOKENS_KEY = "qsathi_my_tokens";

export type MyToken = {
  label: string; department: string; counter: string;
  floor: number; room: string | null; day: string;
};

export function getDeviceId(): string {
  try {
    let id = localStorage.getItem(DEVICE_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(DEVICE_KEY, id);
    }
    return id;
  } catch {
    return "anon-" + Math.random().toString(36).slice(2, 14);
  }
}

export function loadMyTokens(): MyToken[] {
  try {
    const all = JSON.parse(localStorage.getItem(TOKENS_KEY) || "[]") as MyToken[];
    return all.filter((t) => t.day === istToday());
  } catch {
    return [];
  }
}

export function saveMyToken(t: MyToken) {
  try {
    const next = [t, ...loadMyTokens().filter((x) => x.label !== t.label)].slice(0, 5);
    localStorage.setItem(TOKENS_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: ignore */
  }
}