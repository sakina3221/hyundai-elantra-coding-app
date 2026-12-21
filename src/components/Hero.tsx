import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowDown, ArrowLeft, Bluetooth, CheckCircle2, CircleOff, FileSearch, Gauge, ShieldCheck } from "lucide-react";
import { useRef } from "react";
import { Reveal, StatusPill } from "./Motion";

function InstrumentVisual() {
  const reduce = useReducedMotion();
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[590px]" aria-label="تمثيل بصري للوحة التطبيق، لا توجد بيانات سيارة حية">
      <div className="absolute inset-[8%] rounded-full border border-electric/10 bg-electric/[0.02] shadow-[0_0_120px_rgba(22,139,255,.12)]" />
      <svg viewBox="0 0 520 520" className="absolute inset-0 h-full w-full -rotate-[24deg]" fill="none" aria-hidden="true">
        <circle cx="260" cy="260" r="215" stroke="rgba(255,255,255,.055)" strokeWidth="1" strokeDasharray="2 8" />
        <circle cx="260" cy="260" r="187" stroke="rgba(22,139,255,.2)" strokeWidth="2" strokeDasharray="165 16 2 16" />
        <circle cx="260" cy="260" r="160" stroke="rgba(255,255,255,.08)" strokeWidth="1" />
        <path d="M105 344A187 187 0 0 1 177 102" stroke="#168BFF" strokeWidth="5" strokeLinecap="round" />
        <path d="M177 102A187 187 0 0 1 225 78" stroke="#8DCCFF" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <motion.div
        className="absolute inset-[19%] flex flex-col items-center justify-center rounded-full border border-white/10 bg-[#080c12]/90 text-center shadow-2xl backdrop-blur-xl"
        animate={reduce ? undefined : { boxShadow: ["0 0 0 rgba(22,139,255,0)", "0 0 65px rgba(22,139,255,.14)", "0 0 0 rgba(22,139,255,0)"] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="mb-4 flex items-center gap-2 rounded-full border border-white/10 px-3 py-1 font-mono text-[9px] tracking-widest text-slate-500" dir="ltr"><CircleOff size={10} /> VEHICLE LINK OFFLINE</span>
        <Gauge className="mb-3 text-electric" size={28} strokeWidth={1.4} />
        <div className="font-mono text-7xl font-light tracking-tighter text-white md:text-8xl">—</div>
        <div className="mt-2 font-mono text-[10px] tracking-[0.35em] text-slate-500" dir="ltr">NO SYNTHETIC DATA</div>
        <div className="mt-7 grid grid-cols-3 gap-2" dir="ltr">
          {["ABS / HECU", "SRS / ACU", "EPS / MDPS"].map((item) => <span key={item} className="rounded border border-white/10 bg-white/[0.025] px-2 py-2 font-mono text-[8px] text-slate-500">{item}</span>)}
        </div>
      </motion.div>
      <div className="absolute bottom-[3%] left-1/2 w-[78%] -translate-x-1/2 rounded-2xl border border-white/10 bg-[#0b1119]/90 p-4 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center justify-between text-[10px]"><span className="text-slate-400">حالة الاتصال</span><span className="font-mono text-slate-500" dir="ltr">DISCONNECTED</span></div>
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/5"><motion.div className="h-full bg-electric" animate={reduce ? { width: "8%", opacity: 0.2 } : { width: ["8%", "42%", "8%"], opacity: [0.2, 0.75, 0.2] }} transition={{ duration: 6, repeat: reduce ? 0 : Infinity }} /></div>
        <p className="mt-3 text-[10px] leading-5 text-slate-500">القيم تظهر فقط بعد استجابة حقيقية من ELM327 والسيارة في تطبيق Android.</p>
      </div>
    </div>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 190]);
  const visualScale = useTransform(scrollYProgress, [0, 1], [1, 0.76]);
  const visualRotate = useTransform(scrollYProgress, [0, 1], [0, -8]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const opacity = useTransform(scrollYProgress, [0, 0.86], [1, 0]);

  return (
    <section ref={ref} className="relative flex min-h-[100svh] items-center overflow-hidden border-b border-white/10 pb-16 pt-28 md:pb-24" id="top">
      <div className="hero-grid absolute inset-0 opacity-40" />
      <div className="absolute -right-[15%] top-[-30%] h-[75vw] w-[75vw] rounded-full bg-electric/[0.07] blur-[100px]" />
      <div className="absolute bottom-[-30%] left-[-15%] h-[55vw] w-[55vw] rounded-full bg-blue-700/[0.07] blur-[110px]" />
      <motion.div style={reduce ? undefined : { opacity }} className="relative mx-auto grid w-full max-w-[1440px] items-center gap-10 px-5 md:px-10 lg:grid-cols-[1.03fr_.97fr] lg:gap-4">
        <motion.div style={reduce ? undefined : { y: textY }} className="relative z-10 pt-6 lg:pt-0">
          <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="mb-7 flex flex-wrap items-center gap-3">
            <StatusPill tone="blue"><Bluetooth size={12} className="ml-1" /> KOTLIN · BLUETOOTH CLASSIC</StatusPill>
            <span className="font-mono text-[10px] tracking-[0.2em] text-slate-600" dir="ltr">BUILD 0.1.0 / ELANTRA AD</span>
          </motion.div>
          <div className="overflow-hidden" dir="ltr">
            <motion.h1 initial={reduce ? false : { y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.08, ease: [0.16, 1, 0.3, 1] }} className="text-left font-mono text-[clamp(3.3rem,9.2vw,8.8rem)] font-semibold leading-[0.79] tracking-[-0.09em] text-white">
              ELANTRA
            </motion.h1>
          </div>
          <div className="overflow-hidden" dir="ltr">
            <motion.h2 initial={reduce ? false : { y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.18, ease: [0.16, 1, 0.3, 1] }} className="text-left font-mono text-[clamp(3.3rem,9.2vw,8.8rem)] font-semibold leading-[0.9] tracking-[-0.09em] text-transparent [-webkit-text-stroke:1px_#168BFF]">
              CODER
            </motion.h2>
          </div>
          <motion.p initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.38 }} className="mt-8 max-w-xl text-base leading-8 text-slate-400 md:text-lg">
            منصة تشخيص متخصصة لسيارتك <strong className="font-semibold text-slate-200">Hyundai Elantra 2017 · 2.0L · 6AT · FWD</strong>. اتصال ELM327 حقيقي، فحص محرك قياسي، وتوثيق صارم لكل ما يتجاوز OBD-II.
          </motion.p>
          <motion.div initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.5 }} className="mt-8 flex flex-wrap items-center gap-4">
            <a href="#cluster-lab" className="group inline-flex items-center gap-3 rounded-full bg-electric px-6 py-3.5 text-sm font-bold text-white transition hover:bg-sky-400 hover:text-slate-950">ابدأ فحص العدادات <ArrowLeft size={17} className="transition-transform group-hover:-translate-x-1" /></a>
            <a href="#research" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3.5 text-sm font-semibold text-slate-300 transition hover:border-electric/50 hover:text-white"><FileSearch size={16} /> نتيجة البحث والمصادر</a>
          </motion.div>
          <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.75 }} className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-[11px] text-slate-500">
            <span className="flex items-center gap-2"><ShieldCheck size={14} className="text-emerald-400" /> لا أوامر CAN مخترعة</span>
            <span className="flex items-center gap-2"><CheckCircle2 size={14} className="text-emerald-400" /> لا بيانات تجريبية متنكرة</span>
          </motion.div>
        </motion.div>
        <motion.div style={reduce ? undefined : { y: visualY, scale: visualScale, rotate: visualRotate }} initial={reduce ? false : { opacity: 0, scale: 0.82, filter: "blur(16px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} transition={{ duration: 1.2, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}>
          <InstrumentVisual />
        </motion.div>
      </motion.div>
      <a href="#android-project" aria-label="انتقل إلى القسم التالي" className="absolute bottom-5 right-1/2 hidden translate-x-1/2 items-center gap-2 font-mono text-[9px] tracking-widest text-slate-600 md:flex" dir="ltr">SCROLL TO TRACE <ArrowDown size={12} /></a>
    </section>
  );
}

const modules = [
  { id: "ABS", unit: "HECU", text: "ABS + ESC + EBD", side: -1 },
  { id: "SRS", unit: "SRSCM", text: "AIRBAG", side: 0 },
  { id: "EPS", unit: "MDPS", text: "STEERING", side: 1 },
];

function ConvergingModule({ item, index, progress, sourceOpacity }: { item: (typeof modules)[number]; index: number; progress: MotionValue<number>; sourceOpacity: MotionValue<number> }) {
  const x = useTransform(progress, [0.08, 0.62], [`${item.side * 31}vw`, "0vw"]);
  const y = useTransform(progress, [0.08, 0.62], [index === 1 ? -145 : index === 2 ? 115 : 20, 0]);
  const rotate = useTransform(progress, [0.08, 0.62], [item.side * 7, 0]);
  return (
    <motion.div style={{ x, y, rotate, opacity: sourceOpacity }} className="absolute left-1/2 top-1/2 w-[190px] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/15 bg-[#0c121b] p-5 shadow-2xl md:w-[230px]">
      <div className="flex items-center justify-between"><span className="font-mono text-2xl font-bold text-white">{item.id}</span><span className="font-mono text-[10px] text-electric">{item.unit}</span></div>
      <p className="mt-5 font-mono text-[9px] tracking-widest text-slate-500" dir="ltr">{item.text}</p>
      <div className="mt-4 h-1 w-10 rounded-full bg-electric/70" />
    </motion.div>
  );
}

export function SignalConvergence() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const centerOpacity = useTransform(scrollYProgress, [0.42, 0.72], [0, 1]);
  const centerScale = useTransform(scrollYProgress, [0.42, 0.82], [0.65, 1]);
  const sourceOpacity = useTransform(scrollYProgress, [0.4, 0.72], [1, 0.12]);

  if (reduce) {
    return <StaticSignalMap />;
  }

  return (
    <section ref={ref} className="relative h-[190vh] border-b border-white/10" aria-label="خريطة مصادر إشارات العدادات">
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden px-5">
        <div className="absolute right-5 top-24 max-w-xs md:right-10">
          <p className="font-mono text-[10px] tracking-widest text-electric" dir="ltr">SIGNAL OWNERSHIP / NOT ONE COMMAND</p>
          <h3 className="mt-3 text-2xl font-bold text-white">اللمبات تتقارب بصريًا،<br />لكنها لا تتشارك أمرًا واحدًا.</h3>
        </div>
        <div className="relative mt-24 h-[390px] w-full max-w-5xl md:mt-0">
          <div className="absolute left-1/2 top-1/2 h-px w-[82%] -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-transparent via-electric/25 to-transparent" />
          {modules.map((module, index) => <ConvergingModule key={module.id} item={module} index={index} progress={scrollYProgress} sourceOpacity={sourceOpacity} />)}
          <motion.div style={{ opacity: centerOpacity, scale: centerScale }} className="absolute left-1/2 top-1/2 flex h-[230px] w-[230px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-electric/40 bg-[#07111d] text-center shadow-[0_0_100px_rgba(22,139,255,.2)] md:h-[280px] md:w-[280px]">
            <span className="font-mono text-[10px] tracking-[0.3em] text-electric">C-CAN</span>
            <strong className="mt-3 font-mono text-6xl text-white">CLU</strong>
            <span className="mt-3 px-8 text-xs leading-6 text-slate-400">تستقبل الإشارات<br />وتعرض المؤشرات</span>
            <span className="mt-4 rounded-full border border-amber-400/20 px-3 py-1 text-[9px] text-amber-300">لا يثبت Bulb Test</span>
          </motion.div>
        </div>
        <p className="absolute bottom-10 max-w-lg text-center text-xs leading-6 text-slate-500">حرّك الصفحة لتتبع الإشارة. الرسم مستخلص من جدول Instrument Cluster Repair procedures؛ ليس سجل CAN حيًا.</p>
      </div>
    </section>
  );
}

function StaticSignalMap() {
  return (
    <section className="border-b border-white/10 px-5 py-24">
      <Reveal className="mx-auto max-w-5xl text-center">
        <h3 className="text-3xl font-bold text-white">مصادر مستقلة، عدادات واحدة</h3>
        <div className="mt-10 grid gap-4 md:grid-cols-4" dir="ltr">
          {modules.map((m) => <div key={m.id} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 font-mono text-slate-300">{m.id} · {m.unit}</div>)}
          <div className="rounded-2xl border border-electric/30 bg-electric/10 p-5 font-mono font-bold text-electric">CLU · C-CAN</div>
        </div>
      </Reveal>
    </section>
  );
}
