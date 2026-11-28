import { useMemo, useState } from "react";
import { ALL_Q, MODS, MOD_ICON, MOD_ORDER, cardById, modOfQuestion, qKey } from "./data/cards";
import type { Q } from "./data/questions";
import { actions, useStore } from "./store";

type Mode = "study" | "exam";

interface Prepared {
  q: Q;
  options: string[];
  correct: number;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function prepare(qs: Q[]): Prepared[] {
  return qs.map((q) => {
    const options = shuffle([q.a, ...q.w]);
    return { q, options, correct: options.indexOf(q.a) };
  });
}

interface Session {
  title: string;
  mode: Mode;
  items: Prepared[];
}

function Runner({
  session,
  onExit,
  onOpenCard,
  onRestart,
}: {
  session: Session;
  onExit: () => void;
  onOpenCard: (id: string) => void;
  onRestart: (qs: Q[], title: string, mode: Mode) => void;
}) {
  const { items, mode } = session;
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>(() => items.map(() => null));
  const [finished, setFinished] = useState(false);

  const cur = items[i];

  const choose = (idx: number) => {
    if (finished) return;
    if (mode === "study" && picked !== null) return;
    setPicked(idx);
    const next = [...answers];
    next[i] = idx;
    setAnswers(next);
    if (mode === "study") actions.record(qKey(cur.q), idx === cur.correct);
  };

  const finish = (final: (number | null)[]) => {
    if (mode === "exam") {
      items.forEach((it, k) => actions.record(qKey(it.q), final[k] === it.correct));
    }
    actions.session();
    setFinished(true);
  };

  const next = () => {
    if (i + 1 >= items.length) {
      finish(answers);
      return;
    }
    setI(i + 1);
    setPicked(answers[i + 1]);
    window.scrollTo({ top: 0 });
  };

  if (finished) {
    const wrong = items.filter((it, k) => answers[k] !== it.correct);
    const score = items.length - wrong.length;
    const pct = Math.round((score / items.length) * 100);
    return (
      <div className="pb-6">
        <div
          className={
            "rounded-2xl p-5 text-center text-white " +
            (pct >= 80 ? "bg-emerald-600" : pct >= 60 ? "bg-amber-500" : "bg-rose-600")
          }
        >
          <div className="text-sm opacity-90">{session.title}</div>
          <div className="mt-1 text-5xl font-extrabold">{pct}%</div>
          <div className="mt-1 text-base">
            Верно {score} из {items.length}
          </div>
          <div className="mt-2 text-sm opacity-90">
            {pct >= 80 ? "Отлично! Материал усвоен." : pct >= 60 ? "Неплохо, но стоит повторить ошибки." : "Нужно повторить материал."}
          </div>
        </div>

        {wrong.length > 0 && (
          <>
            <h3 className="mt-5 mb-2 text-base font-bold text-slate-900">Разбор ошибок ({wrong.length})</h3>
            <div className="space-y-3">
              {wrong.map((it) => {
                const k = items.indexOf(it);
                const mine = answers[k];
                return (
                  <div key={k} className="rounded-xl border border-rose-200 bg-white p-3">
                    <p className="text-[15px] font-medium text-slate-900">{it.q.q}</p>
                    {mine !== null && (
                      <p className="mt-2 text-sm text-rose-700">Твой ответ: {it.options[mine]}</p>
                    )}
                    {mine === null && <p className="mt-2 text-sm text-rose-700">Без ответа</p>}
                    <p className="mt-1 text-sm font-semibold text-emerald-700">Верно: {it.q.a}</p>
                    <p className="mt-1 text-sm text-slate-600">{it.q.e}</p>
                    <button onClick={() => onOpenCard(it.q.c)} className="mt-2 text-sm font-medium text-blue-700 underline">
                      Открыть конспект
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}

        <div className="mt-5 grid gap-2">
          {wrong.length > 0 && (
            <button
              onClick={() => onRestart(wrong.map((w) => w.q), "Повтор ошибок", "study")}
              className="rounded-xl bg-blue-700 py-3 font-semibold text-white"
            >
              Повторить ошибки
            </button>
          )}
          <button onClick={onExit} className="rounded-xl border border-slate-300 bg-white py-3 font-semibold">
            В меню тестов
          </button>
        </div>
      </div>
    );
  }

  const showFeedback = mode === "study" && picked !== null;

  return (
    <div className="pb-6">
      <div className="mb-3 flex items-center justify-between text-sm text-slate-500">
        <button onClick={onExit} className="font-medium text-blue-700">
          ✕ Выйти
        </button>
        <span>
          {session.title}: {i + 1} / {items.length}
        </span>
      </div>
      <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full bg-blue-600 transition-all" style={{ width: (i / items.length) * 100 + "%" }} />
      </div>

      <div className="mb-1 text-xs text-slate-400">{MODS[modOfQuestion(cur.q)]}</div>
      <h2 className="text-lg font-bold leading-snug text-slate-900">{cur.q.q}</h2>

      <div className="mt-4 space-y-2.5">
        {cur.options.map((o, k) => {
          let cls = "border-slate-300 bg-white active:bg-slate-100";
          if (mode === "exam" && picked === k) cls = "border-blue-600 bg-blue-50";
          if (showFeedback) {
            if (k === cur.correct) cls = "border-emerald-600 bg-emerald-50";
            else if (k === picked) cls = "border-rose-600 bg-rose-50";
            else cls = "border-slate-200 bg-white opacity-60";
          }
          return (
            <button
              key={k}
              onClick={() => choose(k)}
              className={"w-full rounded-xl border-2 px-4 py-3 text-left text-[15px] leading-snug " + cls}
            >
              <span className="mr-2 font-bold text-slate-400">{"АБВГ"[k]}.</span>
              {o}
            </button>
          );
        })}
      </div>

      {showFeedback && (
        <div
          className={
            "mt-4 rounded-xl border p-3 " +
            (picked === cur.correct ? "border-emerald-300 bg-emerald-50" : "border-rose-300 bg-rose-50")
          }
        >
          <div className={"font-bold " + (picked === cur.correct ? "text-emerald-700" : "text-rose-700")}>
            {picked === cur.correct ? "✓ Верно" : "✗ Неверно"}
          </div>
          <p className="mt-1 text-[15px] leading-relaxed text-slate-800">{cur.q.e}</p>
          <button onClick={() => onOpenCard(cur.q.c)} className="mt-2 text-sm font-medium text-blue-700 underline">
            Открыть конспект: {cardById(cur.q.c)?.title}
          </button>
        </div>
      )}

      {(showFeedback || (mode === "exam" && picked !== null)) && (
        <button onClick={next} className="mt-4 w-full rounded-xl bg-blue-700 py-3.5 text-base font-semibold text-white active:bg-blue-800">
          {i + 1 >= items.length ? "Завершить" : "Дальше →"}
        </button>
      )}
    </div>
  );
}

export default function Quiz({
  initial,
  onOpenCard,
  clearInitial,
}: {
  initial: string | null;
  onOpenCard: (id: string) => void;
  clearInitial: () => void;
}) {
  const store = useStore();
  const [session, setSession] = useState<Session | null>(() => {
    if (initial) {
      const qs = ALL_Q.filter((q) => q.c === initial);
      if (qs.length) return { title: "Карточка", mode: "study", items: prepare(shuffle(qs)) };
    }
    return null;
  });
  const [runId, setRunId] = useState(0);

  const start = (qs: Q[], title: string, mode: Mode) => {
    if (!qs.length) return;
    setSession({ title, mode, items: prepare(shuffle(qs)) });
    setRunId((x) => x + 1);
    window.scrollTo({ top: 0 });
  };

  const weak = useMemo(
    () => ALL_Q.filter((q) => {
      const s = store.stats[qKey(q)];
      return s && (!s.last || s.bad > s.ok);
    }),
    [store.stats]
  );
  const unseen = useMemo(() => ALL_Q.filter((q) => !store.stats[qKey(q)]), [store.stats]);

  if (session)
    return (
      <Runner
        key={runId}
        session={session}
        onExit={() => {
          setSession(null);
          clearInitial();
        }}
        onOpenCard={onOpenCard}
        onRestart={start}
      />
    );

  const Btn = ({ title, sub, onClick, color = "bg-white", disabled }: { title: string; sub: string; onClick: () => void; color?: string; disabled?: boolean }) => (
    <button
      disabled={disabled}
      onClick={onClick}
      className={"w-full rounded-2xl border border-slate-200 p-4 text-left shadow-sm active:opacity-80 disabled:opacity-40 " + color}
    >
      <div className="text-base font-bold leading-tight">{title}</div>
      <div className="mt-0.5 text-sm opacity-75">{sub}</div>
    </button>
  );

  return (
    <div className="pb-4">
      <h2 className="text-xl font-bold text-slate-900">Проверка знаний</h2>
      <p className="mb-4 text-sm text-slate-500">Всего вопросов в базе: {ALL_Q.length}. После каждого ответа — объяснение и ссылка на конспект.</p>

      <div className="space-y-3">
        <Btn
          color="bg-blue-700 text-white"
          title="Быстрый тест · 15 вопросов"
          sub="Случайная выборка по всем разделам"
          onClick={() => start(shuffle(ALL_Q).slice(0, 15), "Быстрый тест", "study")}
        />
        <Btn
          color="bg-indigo-700 text-white"
          title="Экзамен · 30 вопросов"
          sub="Без подсказок, результат и разбор в конце"
          onClick={() => start(shuffle(ALL_Q).slice(0, 30), "Экзамен", "exam")}
        />
        <Btn
          color="bg-rose-50"
          title={`Работа над ошибками (${weak.length})`}
          sub={weak.length ? "Вопросы, на которых ты ошибался" : "Пока ошибок нет, проходи тесты"}
          disabled={!weak.length}
          onClick={() => start(weak, "Работа над ошибками", "study")}
        />
        <Btn
          color="bg-amber-50"
          title={`Новые вопросы (${unseen.length})`}
          sub="Которые ты ещё не отвечал"
          disabled={!unseen.length}
          onClick={() => start(unseen.slice(0, 20), "Новые вопросы", "study")}
        />
      </div>

      <h3 className="mt-6 mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">По разделам</h3>
      <div className="grid gap-2">
        {MOD_ORDER.map((m) => {
          const qs = ALL_Q.filter((q) => modOfQuestion(q) === m);
          const answered = qs.filter((q) => store.stats[qKey(q)]);
          const good = qs.filter((q) => store.stats[qKey(q)]?.last).length;
          return (
            <button
              key={m}
              onClick={() => start(qs, MODS[m], "study")}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left active:bg-slate-100"
            >
              <span className="text-2xl">{MOD_ICON[m]}</span>
              <div className="flex-1">
                <div className="text-[15px] font-semibold leading-tight text-slate-900">{MODS[m]}</div>
                <div className="text-xs text-slate-500">
                  {qs.length} вопросов · отвечено {answered.length} · верно сейчас {good}
                </div>
              </div>
              <span className="text-slate-400">›</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
