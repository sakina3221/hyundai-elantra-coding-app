import { AnimatePresence, motion } from "framer-motion";
import { Check, CheckCircle2, ChevronLeft, Clipboard, Code2, Download, FileCode2, FolderGit2, Hammer, LockKeyhole, PackageOpen, Smartphone, SquareTerminal, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { buildCommands, buildSteps, featureMatrix, nativeModules } from "../data/nativeProject";
import { Reveal, SectionHeading, StatusPill } from "./Motion";

type Tab = "system" | "source" | "build";

export function NativeConsole() {
  const [tab, setTab] = useState<Tab>(() => window.location.hash === "#apk" ? "build" : "system");
  const [moduleId, setModuleId] = useState("bluetooth");
  const [copied, setCopied] = useState("");
  const activeModule = nativeModules.find((module) => module.id === moduleId) ?? nativeModules[0];

  useEffect(() => {
    const onHash = () => { if (window.location.hash === "#apk") setTab("build"); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const copy = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(id);
      window.setTimeout(() => setCopied(""), 1800);
    } catch {
      setCopied("");
    }
  };

  const downloadBuildGuide = () => {
    const text = ["# ELANTRA CODER — APK build and install", "", "Source is native Kotlin/Android. No prebuilt or pre-signed APK is included.", "", ...buildSteps.flatMap((step, index) => [`## ${index + 1}. ${step.title}`, step.body, ""]), "## CLI", "```sh", buildCommands, "```"].join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "ELANTRA-CODER-BUILD-APK.md";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="android-project" className="section-shell py-24 md:py-32">
      <SectionHeading index="01" eyebrow="NATIVE ANDROID / REAL TRANSPORT" title="مشروع Kotlin حقيقي، لا واجهة OBD عامة ولا WebView متنكر." body="يتكون تطبيق Android من طبقات مستقلة للنقل والتحليل والحالة وبوابة قدرات Hyundai. الواجهة التي تراها هنا مرافقة للمشروع والتقرير؛ اتصال السيارة الفعلي موجود في Kotlin ولا يتم تمثيله ببيانات وهمية في المتصفح." />
      <Reveal className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { icon: Smartphone, value: "ANDROID 8+", label: "minSdk 26 · target 35" },
          { icon: Code2, value: "KOTLIN", label: "JDK 17 · native Views" },
          { icon: FolderGit2, value: `${nativeModules.length} MODULES`, label: "مسؤوليات مستقلة" },
          { icon: PackageOpen, value: "SOURCE BUILD", label: "APK غير مبني مسبقًا" },
        ].map((item) => <div key={item.value} className="panel flex items-center gap-4 p-5"><item.icon size={22} className="text-electric" strokeWidth={1.4} /><div><strong className="block font-mono text-sm text-white" dir="ltr">{item.value}</strong><span className="mt-1 block text-[10px] text-slate-500">{item.label}</span></div></div>)}
      </Reveal>

      <Reveal className="panel overflow-hidden">
        <div className="flex flex-wrap border-b border-white/10 bg-black/15 p-2" role="tablist">
          {([
            ["system", "القدرات والمعمارية", FolderGit2],
            ["source", "مستكشف Kotlin", FileCode2],
            ["build", "استخراج APK", Hammer],
          ] as const).map(([id, label, Icon]) => <button role="tab" aria-selected={tab === id} key={id} onClick={() => setTab(id)} className={`relative flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold transition ${tab === id ? "text-white" : "text-slate-500 hover:text-slate-300"}`}>
            {tab === id && <motion.span layoutId="native-tab" className="absolute inset-0 rounded-xl border border-electric/25 bg-electric/10" />}<Icon size={15} className="relative" /><span className="relative">{label}</span>
          </button>)}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.28 }}>
            {tab === "system" && <div>
              <div className="grid border-b border-white/10 lg:grid-cols-[1fr_.85fr]">
                <div className="p-5 md:p-8">
                  <StatusPill tone="green">مسار السيارة: native فقط</StatusPill>
                  <h3 className="mt-5 text-2xl font-bold text-white">حدود صريحة بين الجاهز والمقفل</h3>
                  <p className="mt-4 text-xs leading-7 text-slate-500">كل سطر أدناه يعكس وجود تنفيذ أو حاجز برمجي. «منفّذ» يعني أن الكود يتعامل مع Hardware API وردود السيارة، وليس أنه اختُبر على سيارتك من هذه البيئة.</p>
                  <div className="mt-7 flex items-center gap-3 overflow-x-auto py-3" dir="ltr">
                    {["Bluetooth SPP", "ELM327", "OBD-II ECM", "PID GATE", "UI / CSV"].map((item, index) => <div key={item} className="flex shrink-0 items-center gap-3"><span className={`rounded-lg border px-3 py-2 font-mono text-[9px] ${index === 3 ? "border-electric/30 text-electric" : "border-white/10 text-slate-400"}`}>{item}</span>{index < 4 && <ChevronLeft size={13} className="rotate-180 text-slate-700" />}</div>)}
                  </div>
                  <div className="mt-6 rounded-xl border border-amber-400/15 bg-amber-400/[0.04] p-4 text-[11px] leading-6 text-amber-100/60"><LockKeyhole size={14} className="ml-2 inline text-amber-300" /> المسار إلى ABS/SRS/MDPS/CLU غير موصول عمدًا. إضافة «أمر» لا تتم بمجرد إضافة زر أو اسم خدمة.</div>
                </div>
                <div className="border-t border-white/10 bg-black/15 p-5 md:p-8 lg:border-r lg:border-t-0">
                  <h4 className="text-xs font-bold text-slate-300">شجرة المشروع</h4>
                  <pre dir="ltr" className="mt-5 overflow-x-auto font-mono text-[10px] leading-6 text-slate-500">{`android/
├─ app/
│  ├─ build.gradle.kts
│  └─ src/main/
│     ├─ AndroidManifest.xml
│     ├─ res/ (theme + icon)
│     └─ java/com/elantracoder/app/
│        ├─ MainActivity.kt
│        ├─ bluetooth/
│        ├─ obd/
│        ├─ hyundai/
│        ├─ cluster/
│        ├─ model/
│        ├─ ui/
│        └─ util/
├─ build.gradle.kts
├─ settings.gradle.kts
└─ gradle/wrapper/`}</pre>
                </div>
              </div>
              <div className="divide-y divide-white/[0.07]">
                {featureMatrix.map((item) => {
                  const locked = item.status === "مقفل" || item.status === "غير مستخدم";
                  return <div key={item.feature} className="grid gap-2 p-4 text-xs md:grid-cols-[1fr_150px_1.2fr] md:items-center md:px-8"><span className="font-semibold text-slate-300">{item.feature}</span><span className={`flex items-center gap-2 text-[10px] ${locked ? "text-amber-300" : "text-emerald-300"}`}>{locked ? <XCircle size={13} /> : <CheckCircle2 size={13} />}{item.status}</span><span className="text-[10px] leading-5 text-slate-600">{item.note}</span></div>;
                })}
              </div>
            </div>}

            {tab === "source" && <div className="grid min-h-[650px] lg:grid-cols-[300px_1fr]">
              <div className="border-b border-white/10 bg-black/15 p-3 lg:border-b-0 lg:border-l">
                {nativeModules.map((module) => <button key={module.id} onClick={() => setModuleId(module.id)} className={`mb-1 flex w-full items-center gap-3 rounded-xl border p-3 text-right transition ${moduleId === module.id ? "border-electric/25 bg-electric/[0.08]" : "border-transparent hover:bg-white/[0.03]"}`}><FileCode2 size={16} className={moduleId === module.id ? "text-electric" : "text-slate-600"} /><span><span className={`block font-mono text-[10px] ${moduleId === module.id ? "text-sky-200" : "text-slate-400"}`} dir="ltr">{module.name}</span><span className="mt-1 block text-[9px] text-slate-600">{module.layer}</span></span></button>)}
              </div>
              <div className="min-w-0 p-5 md:p-7">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between"><div><StatusPill tone="blue">{activeModule.layer}</StatusPill><h3 className="mt-4 font-mono text-xl font-bold text-white" dir="ltr">{activeModule.name}</h3><p className="mt-3 max-w-2xl text-xs leading-6 text-slate-500">{activeModule.purpose}</p></div><button onClick={() => copy(activeModule.id, activeModule.snippet)} className="secondary-button shrink-0">{copied === activeModule.id ? <Check size={14} /> : <Clipboard size={14} />}{copied === activeModule.id ? "تم النسخ" : "نسخ المقتطف"}</button></div>
                <p className="mt-4 break-all rounded-lg bg-white/[0.025] p-3 font-mono text-[9px] text-slate-600" dir="ltr">{activeModule.path}</p>
                <div className="mt-4 flex flex-wrap gap-2">{activeModule.facts.map((fact) => <span key={fact} className="rounded-full bg-white/[0.04] px-3 py-1 text-[9px] text-slate-400">{fact}</span>)}</div>
                <div className="relative mt-5 overflow-hidden rounded-xl border border-white/10 bg-[#05080c]"><div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-2 font-mono text-[8px] tracking-widest text-slate-700" dir="ltr"><span>ACTUAL PROJECT EXCERPT · KOTLIN</span><span>READ ONLY</span></div><pre dir="ltr" className="max-h-[390px] overflow-auto p-5 font-mono text-[11px] leading-6 text-sky-100/75"><code>{activeModule.snippet}</code></pre></div>
              </div>
            </div>}

            {tab === "build" && <div id="apk" className="grid lg:grid-cols-[1fr_.9fr]">
              <div className="p-5 md:p-8">
                <StatusPill tone="amber">APK يحتاج بناءً محليًا</StatusPill>
                <h3 className="mt-5 text-2xl font-bold text-white">من المصدر إلى هاتفك</h3>
                <p className="mt-4 text-xs leading-7 text-slate-500">بيئة العرض الحالية لا تحتوي Android SDK لتوقيع وتسليم ملف ثنائي. لذلك لا نضع زر «تنزيل APK» وهميًا. المشروع كامل لمسار Android Studio/Gradle، والخطوات التالية تخرج ملفًا حقيقيًا على جهازك.</p>
                <div className="mt-7 space-y-6">{buildSteps.map((step, index) => <div key={step.title} className="flex gap-4"><span className="step-number shrink-0">{index + 1}</span><div><h4 className="text-sm font-bold text-slate-200">{step.title}</h4><p className="mt-2 text-[11px] leading-6 text-slate-500">{step.body}</p></div></div>)}</div>
              </div>
              <div className="border-t border-white/10 bg-black/15 p-5 md:p-8 lg:border-r lg:border-t-0">
                <div className="sticky top-24">
                  <div className="flex items-center gap-3"><SquareTerminal size={20} className="text-electric" /><h4 className="font-mono text-sm font-bold text-white" dir="ltr">CLI / DEBUG APK</h4></div>
                  <pre dir="ltr" className="mt-5 overflow-x-auto rounded-xl border border-white/10 bg-[#05080c] p-5 font-mono text-[10px] leading-6 text-sky-100/75">{buildCommands}</pre>
                  <div className="mt-3 flex flex-wrap gap-2"><button onClick={() => copy("commands", buildCommands)} className="secondary-button flex-1">{copied === "commands" ? <Check size={14} /> : <Clipboard size={14} />}{copied === "commands" ? "نُسخت الأوامر" : "نسخ الأوامر"}</button><button onClick={downloadBuildGuide} className="secondary-button flex-1"><Download size={14} /> دليل البناء</button></div>
                  <div className="mt-6 rounded-xl border border-white/10 p-4"><h5 className="text-xs font-bold text-slate-300">بعد التثبيت</h5><ul className="mt-3 space-y-2 text-[10px] leading-5 text-slate-500"><li>• أذن Nearby devices في Android 12+.</li><li>• الموقع للبحث في Android 11 وأقدم.</li><li>• محول Classic SPP، IGN ON، ثم اختيار الجهاز.</li><li>• راقب انتقال الحالة: RFCOMM → ELM init → 0100.</li><li>• لا تضغط Clear DTC قبل حفظ الأكواد وإصلاح السبب.</li></ul></div>
                  <p className="mt-5 text-[10px] leading-6 text-slate-600">إصدار Release للنشر يحتاج keystore خاصًا بك. لا تستخدم مفتاح debug للتوزيع، ولا تشارك كلمات المرور أو ملف التوقيع.</p>
                </div>
              </div>
            </div>}
          </motion.div>
        </AnimatePresence>
      </Reveal>
    </section>
  );
}
