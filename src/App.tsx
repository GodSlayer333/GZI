import { useState } from "react";
import Learn, { type LearnNav } from "./Learn";
import Quiz from "./Quiz";
import { About, Cheat, Progress } from "./Extra";
import { cardById } from "./data/cards";

type Tab = "learn" | "test" | "cheat" | "progress" | "about";

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "learn", label: "Учить", icon: "📖" },
  { id: "test", label: "Тест", icon: "✅" },
  { id: "cheat", label: "Шпаргалка", icon: "📌" },
  { id: "progress", label: "Прогресс", icon: "📊" },
  { id: "about", label: "Инфо", icon: "ℹ️" },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("learn");
  const [nav, setNav] = useState<LearnNav>({ mod: null, card: null });
  const [quizCard, setQuizCard] = useState<string | null>(null);
  const [quizKey, setQuizKey] = useState(0);

  const openCard = (id: string) => {
    const c = cardById(id);
    if (!c) return;
    setNav({ mod: c.mod, card: id });
    setTab("learn");
    window.scrollTo({ top: 0 });
  };

  const startCardQuiz = (id: string) => {
    setQuizCard(id);
    setQuizKey((k) => k + 1);
    setTab("test");
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center gap-2 px-4 py-2.5">
          <span className="text-xl">🏢</span>
          <div className="text-[15px] font-bold leading-tight">Жилищный инспектор: тренажёр</div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pb-28 pt-4">
        {tab === "learn" && <Learn nav={nav} setNav={setNav} onQuiz={startCardQuiz} />}
        {tab === "test" && (
          <Quiz key={quizKey} initial={quizCard} onOpenCard={openCard} clearInitial={() => setQuizCard(null)} />
        )}
        {tab === "cheat" && <Cheat onOpenCard={openCard} />}
        {tab === "progress" && <Progress />}
        {tab === "about" && <About />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto grid max-w-2xl grid-cols-5">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                if (t.id === "test") {
                  setQuizCard(null);
                  setQuizKey((k) => k + 1);
                }
                setTab(t.id);
                window.scrollTo({ top: 0 });
              }}
              className={
                "flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium " +
                (tab === t.id ? "text-blue-700" : "text-slate-500")
              }
            >
              <span className="text-xl leading-none">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
