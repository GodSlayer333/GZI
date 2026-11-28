import { useState } from "react";
import { ALL_Q, CARDS, MODS, MOD_ICON, MOD_ORDER, cardsOf, modOfQuestion, qKey } from "./data/cards";
import { actions, useStore } from "./store";

export function Progress() {
  const store = useStore();
  const [confirm, setConfirm] = useState(false);
  const learned = CARDS.filter((c) => store.learned[c.id]).length;
  const answered = ALL_Q.filter((q) => store.stats[qKey(q)]).length;
  const good = ALL_Q.filter((q) => store.stats[qKey(q)]?.last).length;
  const total = Object.values(store.stats).reduce((a, s) => a + s.ok + s.bad, 0);
  const totalOk = Object.values(store.stats).reduce((a, s) => a + s.ok, 0);

  return (
    <div className="pb-4">
      <h2 className="text-xl font-bold text-slate-900">Мой прогресс</h2>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {[
          ["Изучено карточек", `${learned} / ${CARDS.length}`],
          ["Освоено вопросов", `${good} / ${ALL_Q.length}`],
          ["Отвечено хоть раз", `${answered} / ${ALL_Q.length}`],
          ["Точность за всё время", total ? Math.round((totalOk / total) * 100) + "%" : "—"],
        ].map(([a, b]) => (
          <div key={a} className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="text-xs text-slate-500">{a}</div>
            <div className="mt-1 text-2xl font-extrabold text-slate-900">{b}</div>
          </div>
        ))}
      </div>

      <h3 className="mt-5 mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">По разделам</h3>
      <div className="space-y-2">
        {MOD_ORDER.map((m) => {
          const cs = cardsOf(m);
          const l = cs.filter((c) => store.learned[c.id]).length;
          const qs = ALL_Q.filter((q) => modOfQuestion(q) === m);
          const g = qs.filter((q) => store.stats[qKey(q)]?.last).length;
          const pct = qs.length ? Math.round((g / qs.length) * 100) : 0;
          return (
            <div key={m} className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">{MOD_ICON[m]}</span>
                <div className="flex-1 text-[15px] font-semibold leading-tight">{MODS[m]}</div>
                <div className="text-sm font-bold text-slate-700">{pct}%</div>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                <div className={"h-full " + (pct >= 80 ? "bg-emerald-500" : pct >= 50 ? "bg-amber-500" : "bg-rose-500")} style={{ width: pct + "%" }} />
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Карточек изучено: {l}/{cs.length} · вопросов освоено: {g}/{qs.length}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 text-center">
        {!confirm ? (
          <button onClick={() => setConfirm(true)} className="text-sm text-slate-400 underline">
            Сбросить прогресс
          </button>
        ) : (
          <div className="flex items-center justify-center gap-3 text-sm">
            <span className="text-slate-600">Точно удалить весь прогресс?</span>
            <button
              onClick={() => {
                actions.reset();
                setConfirm(false);
              }}
              className="rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white"
            >
              Да
            </button>
            <button onClick={() => setConfirm(false)} className="rounded-lg border border-slate-300 px-3 py-1.5">
              Нет
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function Cheat({ onOpenCard }: { onOpenCard: (id: string) => void }) {
  return (
    <div className="pb-4">
      <h2 className="text-xl font-bold text-slate-900">Шпаргалка: числа и сроки</h2>
      <p className="mb-4 text-sm text-slate-500">Короткие опорные формулы из карточек. Нажми, чтобы открыть конспект.</p>
      {MOD_ORDER.map((m) => {
        const cs = cardsOf(m).filter((c) => c.memo);
        if (!cs.length) return null;
        return (
          <div key={m} className="mb-4">
            <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">
              {MOD_ICON[m]} {MODS[m]}
            </h3>
            <div className="space-y-2">
              {cs.map((c) => (
                <button
                  key={c.id}
                  onClick={() => onOpenCard(c.id)}
                  className="w-full rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-left active:bg-indigo-100"
                >
                  <div className="text-xs font-semibold text-indigo-700">{c.title}</div>
                  <div className="mt-0.5 text-[15px] font-medium leading-snug text-indigo-950">{c.memo}</div>
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function About() {
  return (
    <div className="pb-4">
      <h2 className="text-xl font-bold text-slate-900">О тренажёре</h2>
      <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-slate-700">
        <p>
          Тренажёр построен для подготовки ведущего инспектора государственной жилищной инспекции. В нём шесть разделов:
          Жилищный кодекс РФ, ФЗ № 248 о госконтроле, ФЗ № 59 об обращениях граждан, ФЗ № 79 о гражданской службе, КоАП РФ и
          основные постановления Правительства РФ (№ 491, 354, 416, 1110).
        </p>
        <p>
          <b>Как устроены карточки.</b> Блок «Оригинал текста» вставлен автоматически из публикаций справочных правовых
          систем (КонсультантПлюс, zakonrf.info) без правки. Блоки «Простыми словами», «Пример» и «Запомнить» написаны
          автором тренажёра для понимания. Примеры иллюстративные и не являются цитатами.
        </p>
        <p className="rounded-xl border border-amber-300 bg-amber-50 p-3">
          <b>Важно про актуальность.</b> Нормативные акты часто меняются: например, срок оплаты ЖКУ в ч. 1 ст. 155 ЖК РФ
          теперь «до 15-го числа», а не «до 10-го». Перед применением нормы в работе открой «источник ↗» и сверь
          редакцию, а официальные тексты ищи на publication.pravo.gov.ru. Тренажёр — учебное пособие, а не юридическая
          консультация.
        </p>
        <p>
          <b>Что в тренажёре сознательно не заложено.</b> Региональные акты твоего субъекта РФ (положение о ГЖИ, закон
          о капремонте, положение о региональном надзоре), приказы Минстроя и разъяснения. Их нужно изучить отдельно по
          сайту твоей инспекции.
        </p>
        <p>Прогресс хранится только в твоём телефоне (localStorage) и никуда не отправляется.</p>
      </div>
    </div>
  );
}
