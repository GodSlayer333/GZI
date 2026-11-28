import raw from "./cards.json";
import { QUESTIONS, type Q } from "./questions";

export interface Quote {
  label: string;
  text: string;
  url: string;
}
export interface Card {
  id: string;
  mod: string;
  title: string;
  quotes: Quote[];
  plain: string;
  ex: string | null;
  memo: string | null;
}

export const CARDS = raw.cards as unknown as Card[];
export const MODS = raw.mods as Record<string, string>;
export const MOD_ORDER = ["jk", "kn", "ob", "gs", "kp", "pp"];

export const MOD_ICON: Record<string, string> = {
  jk: "🏠",
  kn: "🔍",
  ob: "✉️",
  gs: "🏛️",
  kp: "⚖️",
  pp: "📜",
};

export const cardById = (id: string) => CARDS.find((c) => c.id === id);
export const cardsOf = (mod: string) => CARDS.filter((c) => c.mod === mod);

export const modOfQuestion = (q: Q) => cardById(q.c)?.mod ?? "jk";
export const qKey = (q: Q) => q.c + "|" + q.q.slice(0, 70);

export const ALL_Q: Q[] = QUESTIONS;
