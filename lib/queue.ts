import type { Token } from "@/lib/types";

export function compareTokens(a: Pick<Token, "priority" | "number">, b: Pick<Token, "priority" | "number">) {
  if (a.priority !== b.priority) return a.priority ? -1 : 1;
  return a.number - b.number;
}

// "Today" in India, same as the database
export const istToday = () =>
  new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });