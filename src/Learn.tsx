import { useMemo, useState } from "react";
import { ALL_Q, CARDS, MODS, MOD_ICON, MOD_ORDER, cardsOf, cardById, type Card } from "./data/cards";
import { actions, useStore } from "./store";

export interface LearnNav {
  mod: string | null;
  card: string | null;
}

function QuoteBlock({ label, text, url }: { label: string; text: string; url: string }) {
  const long = text.length > 900;
  const [open, setOpen] = useState(!long);
  const lines = text.split("\n");
  return (
    <div className="rounded-xl border border-slate-300 bg-slate-50 overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-slate-200/70">
        <div className="text-xs font-semibold text-slate-700 leading-tight">{label}</div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 text-xs text-blue-700 underline underline-offset-2"
        >
          источник ↗
        </a>
      </div>
      <div className="px-3 py-2 font-serif text-[15px] leading-relaxed text-slate-800">
        {(open ? lines : lines.slice(0, 3)).map((l, i) => (
          <p key={i} className={/^\d+(\.\d+)?\)/.test(l) || /^[а-я]\)/.test(l) ? "pl-3 mt-1" : "mt-1.5 first:mt-0"}>
            {l}
          </p>
        ))}
        {!open && <p className="mt-1 text-slate-400">…</p>}
      </div>
      {long && (
        <button
          onClick={() => setOpen(!open)}
          className="w-full border-t border-slate-300 py-2 text-sm font-medium text-blue-700 active:bg-slate-200"
        >
          {open ? "Свернуть оригинал" : `Показать полностью (${lines.length} абз.)`}
        </button>
      )}
    </div>
  );
}

function CardView({
  card,
  onBack,
  onNav,
  onQuiz,
}: {
  card: Card;
  onBack: () => void;
  onNav: (id: string) => void;
  onQuiz: (id: string) => void;
}) {
  const store = useStore();
  const list = cardsOf(card.mod);
  const idx = list.findIndex((c) => c.id === card.id);
  const done = !!store.learned[card.id];
  const qCount = ALL_Q.filter((q) => q.c === card.id).length;
  return (
    <div className="pb-6">
      <button onClick={onBack} className="mb-3 text-sm text-blue-700 font-medium">
        ← {MODS[card.mod]}
      </button>
      <h2 className="text-xl font-bold text-slate-900 leading-snug">{card.title}</h2>
      <div className="mt-1 text-xs text-slate-500">
        Карточка {idx + 1} из {list.length}
      </div>

      <section className="mt-4">
        <h3 className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-500">
          <span>📄</span> Оригинал текста
        </h3>
        <div className="space-y-3">
          {card.quotes.map((q, i) => (
            <QuoteBlock key={i} {...q} />
          ))}
        </div>
      </section>

      <section className="mt-5 rounded-xl bg-emerald-50 border border-emerald-200 p-4">
        <h3 className="mb-1 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-800">
          <span>💬</span> Простыми словами
        </h3>
        <p className="text-[15px] leading-relaxed text-slate-800">{card.plain}</p>
      </section>

      {card.ex && (
        <section className="mt-3 rounded-xl bg-amber-50 border border-amber-200 p-4">
          <h3 className="mb-1 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-amber-800">
            <span>🧩</span> Пример
          </h3>
          <p className="text-[15px] leading-relaxed text-slate-800">{card.ex}</p>
          <p className="mt-2 text-xs text-slate-500">
            Пример составлен для иллюстрации и не является цитатой из закона.
          </p>
        </section>
      )}

      {card.memo && (
        <section className="mt-3 rounded-xl bg-indigo-50 border border-indigo-200 p-4">
          <h3 className="mb-1 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-indigo-800">
            <span>📌</span> Запомнить
          </h3>
          <p className="text-[15px] font-medium leading-relaxed text-indigo-950">{card.memo}</p>
        </section>
      )}

      <div className="mt-5 grid gap-2">
        <button
          onClick={() => actions.toggleLearned(card.id)}
          className={
            "rounded-xl py-3 text-base font-semibold active:scale-[0.99] " +
            (done ? "bg-emerald-600 text-white" : "bg-white border-2 border-emerald-600 text-emerald-700")
          }
        >
          {done ? "✓ Изучено (нажми, чтобы снять)" : "Отметить как изученное"}
        </button>
        {qCount > 0 && (
          <button
            onClick={() => onQuiz(card.id)}
            className="rounded-xl bg-blue-700 py-3 text-base font-semibold text-white active:bg-blue-800"
          >
            Проверить себя ({qCount} вопр.)
          </button>
        )}
      </div>

      <div className="mt-4 flex gap-2">
        <button
          disabled={idx <= 0}
          onClick={() => onNav(list[idx - 1].id)}
          className="flex-1 rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-medium disabled:opacity-30"
        >
          ← Назад
        </button>
        <button
          disabled={idx >= list.length - 1}
          onClick={() => onNav(list[idx + 1].id)}
          className="flex-1 rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-medium disabled:opacity-30"
        >
          Далее →
        </button>
      </div>
    </div>
  );
}

export default function Learn({
  nav,
  setNav,
  onQuiz,
}: {
  nav: LearnNav;
  setNav: (n: LearnNav) => void;
  onQuiz: (cardId: string) => void;
}) {
  const store = useStore();
  const [search, setSearch] = useState("");

  const found = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (s.length < 2) return [];
    return CARDS.filter(
      (c) =>
        c.title.toLowerCase().includes(s) ||
        c.plain.toLowerCase().includes(s) ||
        c.quotes.some((q) => q.text.toLowerCase().includes(s) || q.label.toLowerCase().includes(s))
    );
  }, [search]);

  if (nav.card) {
    const card = cardById(nav.card);
    if (card)
      return (
        <CardView
          card={card}
          onBack={() => setNav({ mod: card.mod, card: null })}
          onNav={(id) => {
            setNav({ mod: card.mod, card: id });
            window.scrollTo({ top: 0 });
          }}
          onQuiz={onQuiz}
        />
      );
  }

  const CardRow = ({ c }: { c: Card }) => (
    <button
      onClick={() => {
        setNav({ mod: c.mod, card: c.id });
        window.scrollTo({ top: 0 });
      }}
      className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 text-left active:bg-slate-100"
    >
      <span
        className={
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold " +
          (store.learned[c.id] ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500")
        }
      >
        {store.learned[c.id] ? "✓" : "•"}
      </span>
      <span className="text-[15px] font-medium leading-snug text-slate-800">{c.title}</span>
    </button>
  );

  if (nav.mod) {
    const list = cardsOf(nav.mod);
    const n = list.filter((c) => store.learned[c.id]).length;
    return (
      <div>
        <button onClick={() => setNav({ mod: null, card: null })} className="mb-3 text-sm font-medium text-blue-700">
          ← Все разделы
        </button>
        <h2 className="text-xl font-bold text-slate-900">
          {MOD_ICON[nav.mod]} {MODS[nav.mod]}
        </h2>
        <p className="mb-3 text-sm text-slate-500">
          Изучено: {n} из {list.length}
        </p>
        <div className="space-y-2">
          {list.map((c) => (
            <CardRow key={c.id} c={c} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="rounded-2xl bg-gradient-to-br from-blue-800 to-indigo-700 p-4 text-white">
        <div className="text-lg font-bold leading-tight">Тренажёр госжилинспектора</div>
        <p className="mt-1 text-sm text-blue-100">
          Оригинал нормы, объяснение простыми словами, пример и тест. Выбери раздел и иди по карточкам.
        </p>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Поиск по тексту: «пени», «кворум», «предписание»…"
        className="mt-4 w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-base outline-none focus:border-blue-600"
      />

      {search.trim().length >= 2 ? (
        <div className="mt-3 space-y-2">
          <p className="text-sm text-slate-500">Найдено карточек: {found.length}</p>
          {found.map((c) => (
            <div key={c.id}>
              <div className="mb-0.5 ml-1 text-xs text-slate-400">{MODS[c.mod]}</div>
              <CardRow c={c} />
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-4 grid gap-3">
          {MOD_ORDER.map((m) => {
            const list = cardsOf(m);
            const n = list.filter((c) => store.learned[c.id]).length;
            const pct = Math.round((n / list.length) * 100);
            return (
              <button
                key={m}
                onClick={() => setNav({ mod: m, card: null })}
                className="rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm active:bg-slate-50"
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{MOD_ICON[m]}</span>
                  <div className="flex-1">
                    <div className="text-base font-bold leading-tight text-slate-900">{MODS[m]}</div>
                    <div className="text-xs text-slate-500">
                      {list.length} карточек · изучено {n}
                    </div>
                  </div>
                  <span className="text-slate-400">›</span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: pct + "%" }} />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
