import { Download, LockKeyhole, Settings2, ShieldCheck } from "lucide-react";
import { useMemo } from "react";
import { codingOptions } from "../data/vehicle";
import { usePersistentState } from "../hooks/usePersistentState";
import { Reveal, SectionHeading, StatusPill } from "./Motion";

type AuditState = "unknown" | "present" | "absent";

export function CodingPlanner() {
  const [category, setCategory] = usePersistentState("elantra.coding.category", "الكل");
  const [audit, setAudit] = usePersistentState<Record<string, AuditState>>("elantra.coding.audit.v1", {});
  const categories = ["الكل", "الإضاءة", "القفل", "التنبيهات", "لوحة العدادات"];
  const visible = useMemo(() => codingOptions.filter((option) => category === "الكل" || option.category === category), [category]);
  const present = Object.values(audit).filter((value) => value === "present").length;
  const absent = Object.values(audit).filter((value) => value === "absent").length;

  const exportAudit = () => {
    const lines = [
      "# ELANTRA CODER — USM / Coding capability audit",
      "",
      "Vehicle: Hyundai Elantra AD 2017 2.0L 6AT FWD",
      "Method: visual inspection of the vehicle's own User Setting Mode. No OBD write performed.",
      `Recorded: ${new Date().toISOString()}`,
      "",
      ...codingOptions.map((option) => `- **${option.title}** (${option.category}) — ${audit[option.id] ?? "unknown"}\n  - Route: ${option.route}\n  - ${option.detail}`),
    ];
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "elantra-usm-capability-audit.md";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="coding" className="section-shell border-t border-white/10 py-24 md:py-32">
      <SectionHeading index="03" eyebrow="CODING / USER SETTING MODE" title="الترميز يبدأ بإثبات الخيار، لا بكتابة بايت." body="دليل AD يذكر أمثلة لإعدادات الإضاءة والقفل والتنبيهات والعدادات عبر USM. هذا المدقق يسجل ما هو موجود فعلًا في قائمة سيارتك؛ لا يقرأ BCM ولا يدّعي كتابته. CLU Variant Coding محجوز لإجراء استبدال الوحدة بأداة موثقة." />
      <Reveal className="mb-5 flex flex-col gap-5 rounded-2xl border border-amber-400/15 bg-amber-400/[0.045] p-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4"><LockKeyhole className="mt-1 shrink-0 text-amber-300" size={21} /><div><h3 className="font-bold text-amber-100">كتابة Hyundai المحسّنة غير مفعّلة</h3><p className="mt-2 max-w-3xl text-xs leading-6 text-amber-100/55">لا يوجد WriteDataByIdentifier أو RoutineControl أو SecurityAccess في المشروع. «موجود» هنا تعني أنك رأيت الخيار في قائمة السيارة، وليست نتيجة استعلام ELM327.</p></div></div>
        <button onClick={exportAudit} className="secondary-button shrink-0"><Download size={14} /> تصدير التدقيق</button>
      </Reveal>
      <Reveal className="panel overflow-hidden">
        <div className="flex flex-col gap-5 border-b border-white/10 p-5 md:flex-row md:items-center md:justify-between md:p-6">
          <div className="flex flex-wrap gap-2">
            {categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${category === item ? "border-electric/50 bg-electric/15 text-sky-200" : "border-white/10 text-slate-500 hover:text-white"}`}>{item}</button>)}
          </div>
          <div className="flex gap-5 font-mono text-[10px] text-slate-500" dir="ltr"><span><b className="text-emerald-300">{present}</b> PRESENT</span><span><b className="text-slate-300">{absent}</b> ABSENT</span></div>
        </div>
        <div className="divide-y divide-white/[0.07]">
          {visible.map((option) => {
            const value = audit[option.id] ?? "unknown";
            return <article key={option.id} className="grid gap-5 p-5 transition hover:bg-white/[0.018] md:p-6 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-3"><h3 className="font-mono text-sm font-bold text-white" dir="ltr">{option.title}</h3><StatusPill tone={option.id === "variant" ? "amber" : "slate"}>{option.category}</StatusPill></div>
                <p className="mt-3 text-xs leading-6 text-slate-500">{option.detail}</p>
                <p className="mt-2 flex items-center gap-2 text-[10px] text-sky-300/70"><Settings2 size={12} /> {option.route} · {option.availability}</p>
              </div>
              <div className="flex w-fit rounded-xl border border-white/10 bg-black/20 p-1">
                {(["unknown", "present", "absent"] as AuditState[]).map((state) => <button key={state} onClick={() => setAudit((current) => ({ ...current, [option.id]: state }))} className={`rounded-lg px-3 py-2 text-[10px] font-semibold transition ${value === state ? state === "present" ? "bg-emerald-400/15 text-emerald-300" : state === "absent" ? "bg-white/10 text-white" : "bg-electric/15 text-sky-300" : "text-slate-600 hover:text-slate-300"}`}>
                  {state === "unknown" ? "لم أتحقق" : state === "present" ? "ظاهر في USM" : "غير ظاهر"}
                </button>)}
              </div>
            </article>;
          })}
        </div>
        <div className="flex items-start gap-3 border-t border-white/10 bg-black/15 p-5 text-[11px] leading-6 text-slate-500"><ShieldCheck size={15} className="mt-1 shrink-0 text-emerald-400" /><p>لتغيير خيار ظاهر: استخدم أزرار المقود/العدادات وفق دليل المالك. لا تحتاج هذه الإعدادات إلى «ترميز عشوائي». إذا لم يظهر الخيار، سجّله غير ظاهر ولا تفترض أن كتابة وحدة أخرى ستضيف العتاد.</p></div>
      </Reveal>
    </section>
  );
}
