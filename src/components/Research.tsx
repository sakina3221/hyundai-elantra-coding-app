import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, ChevronDown, Download, ExternalLink, FileCheck2, FlaskConical, ShieldQuestionMark } from "lucide-react";
import { useState } from "react";
import { findings, sources } from "../data/vehicle";
import { usePersistentState } from "../hooks/usePersistentState";
import { Reveal, SectionHeading, StatusPill } from "./Motion";

export function Research() {
  const [open, setOpen] = useState(0);
  const [kind, setKind] = useState("الكل");
  const [evidence, setEvidence] = usePersistentState("elantra.carScanner.evidence.v1", { version: "", profile: "", adapter: "", sequence: "", log: "غير متوفر" });
  const kinds = ["الكل", "مرجع خدمة", "مصدر رسمي/حكومي", "مصدر مورّد", "دليل مالك"];
  const visible = kind === "الكل" ? sources : sources.filter((source) => source.kind === kind);

  const downloadReport = () => {
    const lines = [
      "# ELANTRA CODER — Instrument Cluster Lamp Test research report",
      "",
      "**Vehicle:** Hyundai Elantra AD 2017 2.0L 6AT FWD",
      "",
      "## Result",
      "No documented ELM327 electronic Indicator Lamp Test command was established. Passive IGN-ON self-check is documented and implemented. ABS has documented warning-lamp activation during diagnostic mode. EPS and SRS behavior in Car Scanner remains unverified without a raw command log.",
      "",
      ...findings.flatMap((finding) => [`## ${finding.number} — ${finding.question}`, `**${finding.verdict}**`, finding.body, ""]),
      "## Sources and limitations",
      ...sources.flatMap((source, index) => [`${index + 1}. [${source.title}](${source.url}) — ${source.publisher}`, `   - Evidence: ${source.evidence}`, `   - Limitation: ${source.limitation}`]),
      "",
      "## Car Scanner field evidence supplied by vehicle owner",
      `- App version: ${evidence.version || "not recorded"}`,
      `- Connection profile: ${evidence.profile || "not recorded"}`,
      `- Adapter: ${evidence.adapter || "not recorded"}`,
      `- Raw log: ${evidence.log}`,
      `- Exact sequence: ${evidence.sequence || "ABS, EPS and Airbag were observed illuminated; exact sequence not yet recorded"}`,
      "",
      "No CAN IDs, UDS Service IDs, Routine IDs or request payloads are asserted by this report.",
    ];
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "ELANTRA-CODER-cluster-research.md";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="research" className="section-shell border-t border-white/10 py-24 md:py-32">
      <SectionHeading index="05" eyebrow="RESEARCH / SOURCES / UNKNOWNs" title="النتيجة الكاملة، بما في ذلك ما لم نستطع إثباته." body="لم يتم العثور على أمر موثق لاختبار جميع اللمبات عبر ELM327. لكن تجربتك ليست مهمّشة: دليل ABS يقدم تفسيرًا جزئيًا مهمًا للوميض أثناء diagnostic mode، بينما يحتاج EPS وSRS إلى سجل خام قبل أي استنتاج." />
      <Reveal className="mb-6 grid overflow-hidden rounded-2xl border border-electric/20 bg-electric/[0.055] md:grid-cols-[auto_1fr_auto] md:items-center">
        <div className="flex h-full items-center justify-center border-b border-electric/15 p-6 md:border-b-0 md:border-l"><ShieldQuestionMark size={38} className="text-electric" strokeWidth={1.3} /></div>
        <div className="p-6"><StatusPill tone="amber">النتيجة: غير مثبت كاختبار إلكتروني عام</StatusPill><p className="mt-4 text-sm leading-8 text-slate-300">الفحص الذاتي عند IGN ON موثق ومتاح. اختبار المشغّلات عند الطلب لا يمكن تنفيذه بمسؤولية من المصادر الحالية. لا حاجة لجهاز إضافي للفحص الذاتي؛ أما Actuation/Variant Coding فيحتاج GDS/VCI أو أداة تعلن دعم الوظيفة لنفس الوحدة والطراز، مع تعريف موثق.</p></div>
        <div className="p-6 pt-0 md:pt-6"><button onClick={downloadReport} className="secondary-button w-full whitespace-nowrap"><Download size={15} /> تنزيل التقرير .md</button></div>
      </Reveal>

      <div className="grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
        <Reveal className="space-y-3">
          {findings.map((finding, index) => {
            const isOpen = open === index;
            return <article key={finding.number} className={`panel overflow-hidden transition ${isOpen ? "border-electric/25" : ""}`}>
              <button onClick={() => setOpen(isOpen ? -1 : index)} className="flex w-full items-center gap-4 p-5 text-right md:p-6">
                <span className={`font-mono text-xs ${isOpen ? "text-electric" : "text-slate-600"}`}>{finding.number}</span>
                <span className="flex-1"><span className="block text-sm font-bold text-slate-200 md:text-base">{finding.question}</span><span className="mt-2 block text-[11px] text-slate-500">{finding.verdict}</span></span>
                <ChevronDown size={16} className={`shrink-0 text-slate-600 transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence initial={false}>{isOpen && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35 }} className="overflow-hidden"><p className="border-t border-white/[0.07] px-6 py-5 text-xs leading-7 text-slate-400 md:px-[4.5rem]">{finding.body}</p></motion.div>}</AnimatePresence>
            </article>;
          })}
        </Reveal>

        <Reveal delay={0.08} className="panel h-fit p-5 md:p-6">
          <div className="flex items-center gap-3"><FlaskConical className="text-electric" size={21} /><div><h3 className="font-bold text-white">حزمة إثبات Car Scanner</h3><p className="mt-1 text-[10px] text-slate-500">تُحفظ المدخلات محليًا وتدخل في التقرير</p></div></div>
          <p className="mt-5 text-xs leading-6 text-slate-500">لتحديد الوحدة والخدمة بدل التخمين، وثّق الظروف نفسها. لا تعِد إرسال أي سجل إلى السيارة؛ اجمع السجل أولًا ثم راجعه مع المورّد أو مختص.</p>
          <div className="mt-5 space-y-4">
            {[
              ["version", "إصدار Car Scanner", "مثال: الرقم من Settings → Information"],
              ["profile", "Connection profile المختار", "الاسم الحرفي كما يظهر في التطبيق"],
              ["adapter", "المحول وإصدار firmware", "الماركة وATI / ATI-version إن توفر"],
            ].map(([key, label, placeholder]) => <label key={key} className="block"><span className="mb-2 block text-[11px] text-slate-400">{label}</span><input value={evidence[key as keyof typeof evidence]} onChange={(event) => setEvidence((current) => ({ ...current, [key]: event.target.value }))} placeholder={placeholder} className="h-11 w-full rounded-xl border border-white/10 bg-black/25 px-4 text-xs text-white outline-none placeholder:text-slate-700 focus:border-electric/50" /></label>)}
            <label className="block"><span className="mb-2 block text-[11px] text-slate-400">هل يوجد سجل ELM327 خام كامل؟</span><select value={evidence.log} onChange={(event) => setEvidence((current) => ({ ...current, log: event.target.value }))} className="h-11 w-full rounded-xl border border-white/10 bg-[#0c1118] px-4 text-xs text-slate-300 outline-none"><option>غير متوفر</option><option>متوفر منذ ATZ حتى انطفاء اللمبات</option><option>سجل جزئي فقط</option><option>فيديو فقط، لا يكشف الأوامر</option></select></label>
            <label className="block"><span className="mb-2 block text-[11px] text-slate-400">التسلسل الدقيق قبل وأثناء الإضاءة</span><textarea value={evidence.sequence} onChange={(event) => setEvidence((current) => ({ ...current, sequence: event.target.value }))} placeholder="اختيار profile → وحدة/قائمة محددة → اللمبة التي أضاءت → وقت انطفائها → الأكواد التي ظهرت بعدها…" className="min-h-28 w-full resize-y rounded-xl border border-white/10 bg-black/25 p-4 text-xs leading-6 text-white outline-none placeholder:text-slate-700 focus:border-electric/50" /></label>
          </div>
          <div className="mt-5 rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 text-[10px] leading-6 text-slate-500"><strong className="text-slate-300">الفيديو وحده لا يكفي لاستخراج CAN ID.</strong> المطلوب log للطلبات والردود مع الوقت، وليس أوامر يكتبها المستخدم يدويًا من تخمين.</div>
        </Reveal>
      </div>

      <Reveal className="mt-16">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between"><div><p className="font-mono text-[10px] tracking-widest text-electric" dir="ltr">BIBLIOGRAPHY / {sources.length} SOURCES</p><h3 className="mt-3 text-2xl font-bold text-white">المصادر وحدود كل مصدر</h3></div><div className="flex flex-wrap gap-2">{kinds.map((item) => <button key={item} onClick={() => setKind(item)} className={`rounded-full border px-3 py-2 text-[10px] transition ${kind === item ? "border-electric/40 bg-electric/10 text-sky-300" : "border-white/10 text-slate-600 hover:text-white"}`}>{item}</button>)}</div></div>
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((source, index) => <motion.article layout key={source.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} className="panel flex min-h-[285px] flex-col p-5">
              <div className="flex items-center justify-between"><span className="font-mono text-[10px] text-slate-600">{String(index + 1).padStart(2, "0")}</span><StatusPill tone={source.kind === "مصدر رسمي/حكومي" ? "green" : source.kind === "مرجع خدمة" ? "blue" : "slate"}>{source.kind}</StatusPill></div>
              <BookOpen size={19} className="mt-5 text-slate-600" strokeWidth={1.4} />
              <h4 className="mt-4 text-sm font-bold leading-6 text-slate-200" dir="ltr">{source.title}</h4>
              <p className="mt-2 text-[10px] text-electric">{source.publisher}</p>
              <p className="mt-4 text-[11px] leading-6 text-slate-400"><strong className="text-slate-300">يثبت: </strong>{source.evidence}</p>
              <p className="mt-2 text-[10px] leading-5 text-slate-600"><strong>الحد: </strong>{source.limitation}</p>
              <a href={source.url} target="_blank" rel="noreferrer" className="mt-auto inline-flex items-center gap-2 pt-5 text-[11px] font-semibold text-sky-300 transition hover:text-white">فتح المصدر <ExternalLink size={12} /></a>
            </motion.article>)}
          </AnimatePresence>
        </div>
      </Reveal>
      <p className="mt-6 flex items-start gap-2 text-[10px] leading-6 text-slate-600"><FileCheck2 size={14} className="mt-1 shrink-0" /> تم التمييز بين مرآة دليل الورشة، والمصدر الحكومي، وصفحة المورّد. عدم وجود صفحة تنفي الأمر ليس دليلًا رياضيًا على استحالته؛ النتيجة العملية هي «غير مثبت وغير منفذ» حتى ظهور توثيق أدق.</p>
    </section>
  );
}
