import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowUpLeft, Bluetooth, Braces, Menu, ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";
import { CodingPlanner } from "./components/CodingPlanner";
import { Hero, SignalConvergence } from "./components/Hero";
import { InstrumentLab } from "./components/InstrumentLab";
import { NativeConsole } from "./components/NativeConsole";
import { Research } from "./components/Research";

const links = [
  { href: "#android-project", label: "مشروع Android" },
  { href: "#cluster-lab", label: "اختبار العدادات" },
  { href: "#coding", label: "الترميز" },
  { href: "#research", label: "البحث والمصادر" },
];

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-500 ${scrolled || open ? "border-white/10 bg-[#05070a]/90 backdrop-blur-xl" : "border-transparent bg-transparent"}`}>
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center gap-5 px-5 md:px-10">
        <a href="#top" className="flex items-center gap-3" aria-label="ELANTRA CODER — الرئيسية">
          <span className="relative flex h-9 w-9 items-center justify-center border border-electric/40 bg-electric/10 [clip-path:polygon(25%_0,75%_0,100%_50%,75%_100%,25%_100%,0_50%)]"><Braces size={17} className="text-electric" /></span>
          <span dir="ltr" className="font-mono text-[12px] font-bold tracking-tight text-white">ELANTRA <b className="text-electric">CODER</b></span>
        </a>
        <nav className="mr-auto hidden items-center gap-7 lg:flex" aria-label="التنقل الرئيسي">
          {links.map((link) => <a key={link.href} href={link.href} className="text-[11px] font-semibold text-slate-500 transition hover:text-white">{link.label}</a>)}
        </nav>
        <a href="#apk" className="mr-auto hidden items-center gap-2 rounded-full border border-electric/30 bg-electric/10 px-4 py-2 text-[11px] font-bold text-sky-200 transition hover:bg-electric hover:text-white lg:flex" onClick={() => setOpen(false)}>استخراج APK <ArrowUpLeft size={13} /></a>
        <button onClick={() => setOpen((value) => !value)} className="mr-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-slate-300 lg:hidden" aria-expanded={open} aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}>{open ? <X size={18} /> : <Menu size={18} />}</button>
      </div>
      <AnimatePresence>
        {open && <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-white/10 lg:hidden">
          <div className="space-y-1 px-5 py-4">
            {links.map((link) => <a key={link.href} href={link.href} onClick={() => setOpen(false)} className="block rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/5">{link.label}</a>)}
            <a href="#apk" onClick={() => setOpen(false)} className="mt-2 flex items-center justify-between rounded-xl bg-electric px-4 py-3 text-sm font-bold text-white">استخراج APK <ArrowUpLeft size={15} /></a>
          </div>
        </motion.nav>}
      </AnimatePresence>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black/20">
      <div className="section-shell grid gap-10 py-12 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center border border-electric/30 bg-electric/10"><Bluetooth size={16} className="text-electric" /></span><strong className="font-mono text-sm text-white" dir="ltr">ELANTRA CODER <span className="text-slate-600">/ 0.1.0</span></strong></div>
          <p className="mt-5 max-w-2xl text-xs leading-7 text-slate-500">مشروع تشخيص مخصص لـHyundai Elantra AD 2017 2.0L AT FWD. OBD-II القياسي متاح في Android؛ وظائف Hyundai المحسّنة لا تُفعّل قبل ملف موثق خاص بالوحدة. استخدمه على سيارة ثابتة ولا تشتت انتباهك أثناء القيادة.</p>
          <p className="mt-4 flex items-start gap-2 text-[10px] leading-6 text-slate-600"><ShieldCheck size={13} className="mt-1 shrink-0 text-emerald-500" /> لا أوامر عشوائية · لا ادعاء دعم · لا APK وهمي · المصادر وحدودها معلنة</p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-[11px] text-slate-500 md:justify-end"><a href="#android-project" className="hover:text-white">Kotlin</a><a href="#cluster-lab" className="hover:text-white">Cluster Lab</a><a href="#research" className="hover:text-white">Sources</a><a href="#top" className="text-sky-300 hover:text-white">إلى الأعلى ↑</a></div>
      </div>
      <div className="border-t border-white/[0.06] py-4 text-center font-mono text-[8px] tracking-[0.25em] text-slate-700" dir="ltr">ENGINEERED FOR EVIDENCE · BUILT FOR ELANTRA AD</div>
    </footer>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-clip bg-[#05070a] text-slate-200">
        <a href="#main-content" className="fixed right-4 top-2 z-[100] -translate-y-20 rounded-lg bg-electric px-4 py-2 text-xs text-white focus:translate-y-0">تجاوز إلى المحتوى</a>
        <Header />
        <Hero />
        <main id="main-content">
          <SignalConvergence />
          <NativeConsole />
          <InstrumentLab />
          <CodingPlanner />
          <Research />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
