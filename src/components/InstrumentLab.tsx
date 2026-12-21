import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Circle, Download, Eye, EyeOff, LockKeyhole, Minus, RotateCcw, Search, ShieldAlert, Timer, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { lamps, vehicle } from "../data/vehicle";
import { usePersistentState } from "../hooks/usePersistentState";
import { Reveal, SectionHeading, StatusPill } from "./Motion";

type Observation = "unchecked" | "seen" | "missed" | "not_fitted";
type ObservationMap = Record<string, Observation>;

const observationMeta: Record<Observation, { label: string; short: string; tone: string }> = {
  unchecked: { label: "لم يُفحص", short: "لم يحدد", tone: "border-white/10 text-slate-500 hover:border-white/25" },
  seen: { label: "ظهرت ثم انطفأت", short: "شوهدت", tone: "border-emerald-400/35 bg-emerald-400/10 text-emerald-300" },
  missed: { label: "لم تظهر", short: "لم تظهر", tone: "border-rose-400/35 bg-rose-400/10 text-rose-300" },
  not_fitted: { label: "غير موجودة بالتجهيز", short: "غير مركبة", tone: "border-white/15 bg-white/[0.05] text-slate-300" },
};

function csvCell(value: string | number) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

export function InstrumentLab() {
  const [observations, setObservations] = usePersistentState<ObservationMap>("elantra.cluster.observations.v1", {});
  const [notes, setNotes] = usePersistentState("elantra.cluster.notes.v1", "");
  const [lastRun, setLastRun] = usePersistentState<string | null>("elantra.cluster.lastRun.v1", null);
  const [phase, setPhase] = useState<"idle" | "running" | "complete">("idle");
  const [remaining, setRemaining] = useState(8);
  const [safetyAccepted, setSafetyAccepted] = useState(false);
  const [query, setQuery] = useState("");
  const [controller, setController] = useState("all");
  const [expanded, setExpanded] = useState<string | null>("abs");
  const endAt = useRef(0);

  useEffect(() => {
    if (phase !== "running") return;
    endAt.current = Date.now() + 8000;
    const tick = () => {
      const seconds = Math.max(0, (endAt.current - Date.now()) / 1000);
      setRemaining(seconds);
      if (seconds <= 0) {
        setPhase("complete");
        setLastRun(new Date().toISOString());
      }
    };
    tick();
    const interval = window.setInterval(tick, 80);
    return () => window.clearInterval(interval);
  }, [phase, setLastRun]);

  const controllers = useMemo(() => ["all", ...Array.from(new Set(lamps.map((lamp) => lamp.controller.split(" /")[0])))], []);
  const filtered = useMemo(() => lamps.filter((lamp) => {
    const textMatch = `${lamp.name} ${lamp.mark} ${lamp.controller}`.toLowerCase().includes(query.toLowerCase());
    const controllerMatch = controller === "all" || lamp.controller.startsWith(controller);
    return textMatch && controllerMatch;
  }), [query, controller]);

  const counts = useMemo(() => ({
    seen: lamps.filter((lamp) => observations[lamp.id] === "seen").length,
    missed: lamps.filter((lamp) => observations[lamp.id] === "missed").length,
    notFitted: lamps.filter((lamp) => observations[lamp.id] === "not_fitted").length,
    checked: lamps.filter((lamp) => (observations[lamp.id] ?? "unchecked") !== "unchecked").length,
  }), [observations]);

  const setObservation = (id: string, value: Observation) => setObservations((current) => ({ ...current, [id]: value }));

  const exportCsv = () => {
    const rows = [
      ["ELANTRA CODER — Passive IGN-ON Cluster Observation"],
      ["Vehicle", `${vehicle.make} ${vehicle.model} ${vehicle.year} ${vehicle.engine} ${vehicle.transmission} ${vehicle.drive}`],
      ["Session", lastRun ?? "Manual observations"],
      ["Method", "IGN ON / engine OFF / visual observation. No CAN, UDS or ELM327 command sent."],
      ["Notes", notes],
      [],
      ["ID", "Indicator", "Mark", "Controller", "Signal", "Expected self-test", "Observation", "Trim", "Evidence note"],
      ...lamps.map((lamp) => [lamp.id, lamp.name, lamp.mark, lamp.controller, lamp.signal, lamp.selfTest, observationMeta[observations[lamp.id] ?? "unchecked"].label, lamp.trim ?? "", lamp.note]),
    ];
    const content = "\uFEFF" + rows.map((row) => row.map((cell) => csvCell(cell ?? "")).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `elantra-cluster-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    if (!window.confirm("سيتم حذف ملاحظات اللمبات والملاحظة النصية المحفوظة على هذا الجهاز. هل تريد المتابعة؟")) return;
    setObservations({});
    setNotes("");
    setLastRun(null);
    setPhase("idle");
    setRemaining(8);
  };

  return (
    <section id="cluster-lab" className="section-shell py-24 md:py-32">
      <SectionHeading index="02" eyebrow="INSTRUMENT CLUSTER / EVIDENCE LAB" title="اختبار العدادات بما تثبته السيارة، لا بما نتمنى أن تدعمه." body="المسار المتاح الآن هو فحص IGN ON السلبي: أنت تدير المفتاح وتراقب اللمبات، ويسجل التطبيق مشاهدتك. أزرار التشغيل الإلكتروني لـABS وEPS وSRS مقفلة لأن الوحدة والخدمة والمعاملات لم تُوثق." />

      <div className="grid gap-5 lg:grid-cols-[0.78fr_1.22fr]">
        <Reveal className="space-y-5">
          <div className="panel overflow-hidden">
            <div className="border-b border-white/10 p-5 md:p-6">
              <div className="flex items-start justify-between gap-4">
                <div><StatusPill tone="green">موثق · لا أوامر سيارة</StatusPill><h3 className="mt-4 text-xl font-bold text-white">فحص الإشعال الذاتي</h3></div>
                <Timer className="text-electric" size={24} strokeWidth={1.5} />
              </div>
              <ol className="mt-6 space-y-4 text-xs leading-6 text-slate-400">
                <li className="flex gap-3"><span className="step-number">1</span><span>ثبّت السيارة على سطح مستوٍ، ناقل الحركة P، وفرامل الوقوف مفعّلة.</span></li>
                <li className="flex gap-3"><span className="step-number">2</span><span>اجعل المحرك OFF ثم انتقل إلى IGN ON دون بدء الإدارة. لا تفصل أي موصل.</span></li>
                <li className="flex gap-3"><span className="step-number">3</span><span>راقب ABS/EPS نحو 3 ثوانٍ وAirbag نحو 6 ثوانٍ. سجّل النتيجة يدويًا أدناه.</span></li>
              </ol>
              <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-black/20 p-4 text-xs leading-6 text-slate-300">
                <input type="checkbox" checked={safetyAccepted} onChange={(event) => setSafetyAccepted(event.target.checked)} className="mt-1 accent-[#168BFF]" />
                <span>السيارة متوقفة بأمان، وسأستخدم مفتاح الإشعال بنفسي. أفهم أن المؤقت لا يتصل بالسيارة.</span>
              </label>
              <button disabled={!safetyAccepted || phase === "running"} onClick={() => { setPhase("running"); setRemaining(8); }} className="primary-button mt-4 w-full disabled:cursor-not-allowed disabled:opacity-35">
                {phase === "running" ? "راقب العدادات الآن" : phase === "complete" ? "إعادة المؤقت" : "ابدأ نافذة الملاحظة · 8 ثوانٍ"}
              </button>
            </div>
            <div className="relative flex min-h-[220px] items-center justify-center overflow-hidden bg-black/20 p-6">
              <div className="absolute inset-0 hero-grid opacity-20" />
              <div className="relative text-center">
                <div className={`mx-auto flex h-32 w-32 items-center justify-center rounded-full border ${phase === "running" ? "border-electric shadow-[0_0_55px_rgba(22,139,255,.18)]" : "border-white/10"}`}>
                  <span className="font-mono text-5xl font-light text-white" dir="ltr">{phase === "running" ? remaining.toFixed(1) : phase === "complete" ? "DONE" : "8.0"}</span>
                </div>
                <p className="mt-5 text-xs text-slate-500">{phase === "running" ? "نافذة مشاهدة فقط — لا يوجد إرسال Bluetooth" : phase === "complete" ? "انتهت النافذة. سجّل ما رأيته فقط." : "المؤقت جاهز بعد تأكيد السلامة"}</p>
                {phase === "running" && <div className="mx-auto mt-4 h-1 w-48 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-electric transition-[width] duration-100" style={{ width: `${(remaining / 8) * 100}%` }} /></div>}
              </div>
            </div>
          </div>

          <div className="panel p-5 md:p-6">
            <div className="flex items-center justify-between"><h3 className="font-bold text-white">سجل هذه السيارة</h3><span className="font-mono text-[10px] text-slate-600" dir="ltr">LOCAL STORAGE</span></div>
            <div className="mt-5 grid grid-cols-4 gap-2 text-center">
              {[["مفحوص", counts.checked, "text-white"], ["شوهدت", counts.seen, "text-emerald-300"], ["لم تظهر", counts.missed, "text-rose-300"], ["غير مركبة", counts.notFitted, "text-slate-300"]].map(([label, value, color]) => <div key={String(label)} className="rounded-xl bg-white/[0.035] p-3"><strong className={`block font-mono text-2xl ${color}`}>{value}</strong><span className="mt-1 block text-[10px] text-slate-500">{label}</span></div>)}
            </div>
            <textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="ملاحظات الفحص: نوع العدادات، الفئة، هل بقيت لمبة مضاءة، ظروف البطارية…" className="mt-5 min-h-28 w-full resize-y rounded-xl border border-white/10 bg-black/25 p-4 text-xs leading-6 text-slate-200 outline-none transition placeholder:text-slate-600 focus:border-electric/50" />
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={exportCsv} className="secondary-button flex-1"><Download size={14} /> تصدير CSV</button>
              <button onClick={reset} className="secondary-button text-rose-300"><RotateCcw size={14} /> تصفير</button>
            </div>
            {lastRun && <p className="mt-3 font-mono text-[9px] text-slate-600" dir="ltr">LAST OBSERVATION: {new Date(lastRun).toLocaleString("ar")}</p>}
          </div>
        </Reveal>

        <Reveal delay={0.1} className="panel min-w-0 overflow-hidden">
          <div className="border-b border-white/10 p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div><h3 className="text-xl font-bold text-white">مصفوفة المؤشرات</h3><p className="mt-2 text-xs text-slate-500">{lamps.length} مدخلًا مستقلًا من جدول دليل AD · {filtered.length} ظاهر الآن</p></div>
              <StatusPill tone="slate">يُحفظ تلقائيًا</StatusPill>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
              <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-4 focus-within:border-electric/50"><Search size={15} className="text-slate-600" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث بلمبة أو وحدة…" className="h-11 w-full bg-transparent text-xs text-white outline-none placeholder:text-slate-600" /></label>
              <select value={controller} onChange={(event) => setController(event.target.value)} className="h-11 rounded-xl border border-white/10 bg-[#0c1118] px-4 text-xs text-slate-300 outline-none focus:border-electric/50">
                <option value="all">كل الوحدات</option>
                {controllers.slice(1).map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
          </div>
          <div className="max-h-[930px] divide-y divide-white/[0.07] overflow-y-auto">
            <AnimatePresence initial={false} mode="popLayout">
              {filtered.map((lamp) => {
                const value = observations[lamp.id] ?? "unchecked";
                const isOpen = expanded === lamp.id;
                return (
                  <motion.article layout key={lamp.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.25 }} className="bg-transparent">
                    <button onClick={() => setExpanded(isOpen ? null : lamp.id)} className="flex w-full items-center gap-4 p-4 text-right transition hover:bg-white/[0.025] md:px-6">
                      <span className={`flex h-11 min-w-11 items-center justify-center rounded-xl border px-2 font-mono text-[9px] font-bold ${value === "seen" ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300" : value === "missed" ? "border-rose-400/30 bg-rose-400/10 text-rose-300" : "border-white/10 bg-white/[0.03] text-slate-300"}`}>{lamp.mark}</span>
                      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-200">{lamp.name}</span><span className="mt-1 block truncate font-mono text-[9px] text-slate-600" dir="ltr">{lamp.controller} · {lamp.signal}</span></span>
                      {lamp.observedInCarScanner && <span className="hidden rounded-full border border-electric/20 px-2 py-1 text-[9px] text-sky-300 md:inline">ملاحظة مالك</span>}
                      <ChevronDown size={15} className={`shrink-0 text-slate-600 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                        <div className="px-4 pb-5 md:px-6">
                          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                            {(["seen", "missed", "not_fitted", "unchecked"] as Observation[]).map((option) => <button key={option} onClick={() => setObservation(lamp.id, option)} className={`rounded-lg border px-2 py-2.5 text-[10px] font-semibold transition ${value === option ? observationMeta[option].tone : "border-white/10 text-slate-600 hover:text-slate-300"}`}>
                              {option === "seen" ? <Eye size={12} className="mb-1 inline" /> : option === "missed" ? <EyeOff size={12} className="mb-1 inline" /> : option === "not_fitted" ? <Minus size={12} className="mb-1 inline" /> : <Circle size={12} className="mb-1 inline" />} {observationMeta[option].short}
                            </button>)}
                          </div>
                          <div className="mt-4 grid gap-3 rounded-xl bg-black/20 p-4 text-[11px] leading-6 md:grid-cols-2">
                            <p className="text-slate-400"><strong className="text-slate-200">الفحص الذاتي: </strong>{lamp.selfTest}</p>
                            <p className="text-slate-400"><strong className="text-slate-200">اللون: </strong>{lamp.color} {lamp.trim && <span>· {lamp.trim}</span>}</p>
                            <p className="text-slate-500 md:col-span-2">{lamp.note}</p>
                          </div>
                        </div>
                      </motion.div>}
                    </AnimatePresence>
                  </motion.article>
                );
              })}
            </AnimatePresence>
            {filtered.length === 0 && <div className="p-12 text-center"><X className="mx-auto text-slate-700" /><p className="mt-4 text-sm text-slate-500">لا توجد نتيجة بهذا البحث.</p></div>}
          </div>
        </Reveal>
      </div>

      <Reveal className="mt-5 grid gap-4 md:grid-cols-3">
        {[
          { mark: "ABS", unit: "HECU / ABS", state: "تفسير موثق جزئيًا", text: "الدليل يصرّح بإضاءتها During diagnostic mode. هذا لا يكشف أمر الجلسة ولا يحولها إلى Bulb Test.", tone: "amber" as const },
          { mark: "EPS", unit: "MDPS", state: "غير مثبت إلكترونيًا", text: "وحدة MDPS مصدر الإشارة. لا يوجد في المصادر Routine أو IOControl موثق لتشغيلها عند الطلب.", tone: "slate" as const },
          { mark: "AIRBAG", unit: "SRSCM", state: "الفحص الذاتي فقط", text: "فحص LED نحو 6 ثوانٍ موثق. Variant Coding ليس اختبار لمبة ولن يستخدم لهذا الغرض.", tone: "slate" as const },
        ].map((item) => <div key={item.mark} className="panel p-5">
          <div className="flex items-center justify-between"><span className="font-mono text-lg font-bold text-white">{item.mark}</span><LockKeyhole size={16} className="text-slate-600" /></div>
          <p className="mt-2 font-mono text-[9px] text-electric" dir="ltr">{item.unit}</p>
          <div className="mt-4"><StatusPill tone={item.tone}>{item.state}</StatusPill></div>
          <p className="mt-4 text-xs leading-6 text-slate-500">{item.text}</p>
          <button disabled className="mt-5 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-white/[0.07] py-2.5 text-[10px] text-slate-700"><ShieldAlert size={12} /> إرسال الأمر غير متاح</button>
        </div>)}
      </Reveal>
      <p className="mt-5 flex items-start gap-2 text-[11px] leading-6 text-slate-600"><Check size={14} className="mt-1 shrink-0 text-emerald-500" /> لا تحتوي هذه الصفحة ولا تطبيق Android على أي RoutineControl أو InputOutputControlByIdentifier أو WriteDataByIdentifier خاص بـHyundai. تصدير CSV يصف مشاهدتك، وليس نتيجة صادرة عن وحدة السيارة.</p>
    </section>
  );
}
