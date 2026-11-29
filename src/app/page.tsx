import Link from "next/link";
import {
  ArrowLeft, ShieldCheck, Orbit, FileCheck2, SlidersHorizontal, Sparkles, Users, Bot, Ban, CheckCircle2, X,
  Building2, GraduationCap, Code2, BarChart3, PieChart, PenTool, Wallet, ChevronDown,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { Radar } from "@/components/charts";
import { Ring, StrengthBadge, Badge, Avatar } from "@/components/ui";
import { JOURNEY } from "@/components/journey";
import { skills, matches } from "@/lib/sara";
import { sar, pc } from "@/lib/utils";
import { PLANS, FREE_FEATURES } from "@/lib/pricing";

const INNOVATIONS = [
  { icon: Orbit, t: "مؤشر الجاهزية", d: "صورة حيّة لمهاراتك تتحدّث بعد كل تقييم ومشروع، وتكشف الفجوات قبل أن تكشفها مقابلة العمل.", span: "md:col-span-2" },
  { icon: FileCheck2, t: "ملف مثبت بالأدلة", d: "كل نسبة تُفتح على أدلتها: من قيّمها، ومتى، وفي أي ظروف.", span: "" },
  { icon: ShieldCheck, t: "بيئة تقييم آمنة", d: "مساعد داخلي يشرح ويلمّح ولا يحلّ عنك، مع «اشرح حلك» وتعديل مفاجئ بعد التسليم.", span: "" },
  { icon: SlidersHorizontal, t: "محاكاة «ماذا لو؟»", d: "اعرف قبل أن تتعلم: ماذا يفتح لك رفع SQL أو تعلّم Power BI من أدوار ومشاريع.", span: "" },
  { icon: Users, t: "مطابقة ذكية وتكوين فرق", d: "المشروع يُقسَّم إلى أدوار، ويُختار لكل دور من يحقق شروطه الأساسية — بمهارات متكاملة.", span: "" },
];

const COMPARE = [
  { k: "ما الذي تثبته؟", a: "أنك حضرت الدورة", b: "ما تستطيع فعله، قدرة بقدرة" },
  { k: "من أين تأتي؟", a: "اختبار واحد في النهاية", b: "مشاريع وتحديات ونقاط تحقق ومراجعات" },
  { k: "الذكاء الاصطناعي", a: "مجهول: هل حلّ عنك؟", b: "أداء مستقل وأداء بمساعدة، كلٌّ بأدلته" },
  { k: "هل تتحدث؟", a: "ثابتة منذ يوم إصدارها", b: "تتحدث بعد كل تقييم ومشروع" },
  { k: "ما تراه الشركة", a: "اسم الدورة", b: "الأدلة، قوتها، والتزامك بالمواعيد" },
];

const TRACKS = [
  { i: Code2, t: "تطوير الويب المتكامل", s: ["React", "Node.js", "SQL"], m: "6 وحدات · 3 مشاريع" },
  { i: BarChart3, t: "تحليل البيانات باستخدام Python", s: ["Python", "Pandas", "SQL"], m: "6 وحدات · 3 مشاريع" },
  { i: PieChart, t: "تحليل البيانات باستخدام Power BI", s: ["Power BI", "DAX", "Excel"], m: "5 وحدات · 3 مشاريع" },
  { i: PenTool, t: "تصميم تجربة وواجهة المستخدم", s: ["Figma", "UX Research"], m: "5 وحدات · 3 مشاريع" },
];

const FAQ = [
  { q: "هل المحتوى التعليمي مدفوع؟", a: "الدرس الأول من كل كورس مجاني. بعده تختار اشتراكًا شهريًا لكل المسارات أو شراء مسار كامل. ملف المهارات وسوق المشاريع مجانيان دائمًا." },
  { q: "كيف تربح المنصة؟", a: "من مصدرين: اشتراكات الكورسات، ونسبة ⁦15%⁩ من كل دفعة مشروع مقابل المطابقة والمرشد المراجِع وحماية الدفعات وحل النزاعات." },
  { q: "كيف تُحسب نسبة المهارة؟", a: "متوسط كل نوع من الأدلة مضروبًا في وزنه: المشاريع ⁦40%⁩، التحديات ⁦25%⁩، نقاط التحقق ⁦20%⁩، المراجعات ⁦15%⁩. إن غاب نوع لا يُحسب صفرًا، بل تُعرض الدرجة «تقديرًا أوليًا»." },
  { q: "هل استخدام المساعد الذكي يخفض درجتي؟", a: "لا. التلميحات تجعل الدليل «بمساعدة» فقط. أداؤك المستقل يُقاس منفصلًا في نقاط تحقق يكون فيها المساعد مغلقًا، والشركات ترى الاثنين." },
  { q: "كيف أضمن حقي في الدفع؟", a: "الشركة تحجز ميزانية كل مرحلة مسبقًا، وتُصرف لك عند قبولها بعد خصم عمولة المنصة (⁦15%⁩). عند الخلاف يراجع مرشد التسليم مقابل شروط القبول المتفق عليها." },
  { q: "ماذا لو كان عمل الطالب دون المستوى؟", a: "كل مشروع له شروط قبول وتعديلان مشمولان ومرشد يراجع الجودة قبل التسليم. عند التعثر يُستبدل العضو من قائمة البدلاء المؤهلين." },
];

export default function Landing() {
  const hero = matches.find((m) => m.project.id === "churn")!;
  return (
    <div data-theme="dark" className="min-h-dvh bg-bg text-ink">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-white/5 bg-bg/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-4 md:px-8">
          <Logo light />
          <nav className="hidden items-center gap-6 text-[14px] text-muted md:flex">
            <a href="#how" className="hover:text-ink">كيف يعمل</a>
            <a href="#companies" className="hover:text-ink">للشركات</a>
            <a href="#universities" className="hover:text-ink">للجامعات</a>
            <a href="#tracks" className="hover:text-ink">المسارات</a>
            <a href="#pricing" className="hover:text-ink">الأسعار</a>
            <a href="#faq" className="hover:text-ink">الأسئلة الشائعة</a>
          </nav>
          <div className="mr-auto flex items-center gap-2">
            <Link href="/student" className="hidden rounded-xl px-4 py-2 text-[14px] text-muted hover:text-ink sm:block">تسجيل الدخول</Link>
            <Link href="/onboarding" className="rounded-xl bg-white px-4 py-2 text-[14px] font-semibold text-[#0a0e23] hover:bg-white/90">جرّب مجانًا</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* night atlas: contour lines, a lamp glow, and the path a student walks */}
        <div className="atlas-contours pointer-events-none absolute inset-0 [mask-image:radial-gradient(80%_70%_at_50%_40%,#000,transparent)]" />
        <div className="pointer-events-none absolute -top-48 right-[8%] size-[760px] rounded-full bg-[radial-gradient(closest-side,rgb(255_181_71/0.20),transparent)]" />
        <div className="pointer-events-none absolute -left-40 top-56 size-[560px] rounded-full bg-[radial-gradient(closest-side,rgb(143_162_255/0.18),transparent)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-24 pt-16 md:px-8 lg:grid-cols-[1.05fr_1fr] lg:pt-24">
          <div className="rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[13px] text-muted">
              <ShieldCheck className="size-4 text-evidence" /> منصة المهارات المثبتة بالأدلة
            </span>
            <h1 className="mt-6 font-display text-[40px] font-bold leading-[1.2] md:text-[64px]">
              تعلّم مهارة حقيقية،
              <br />
              <span className="text-lamp">أثبتها بالأدلة</span>،
              <br />
              واكسب من مشروعك الأول.
            </h1>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-muted">
              مسلك يحوّل تعلّمك إلى ملف مهارات تراه الشركات بأدلته، ويبني لك مؤشر جاهزية يوضّح أين تقف، ثم يطابقك مع مشاريع مدفوعة قبل التخرّج.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/onboarding" className="inline-flex h-12 items-center gap-2 rounded-xl bg-lamp px-6 text-[15px] font-semibold text-[#0a0e23] shadow-[0_12px_40px_-10px_var(--lamp)] transition hover:brightness-110">
                ابدأ كطالب <ArrowLeft className="size-4" />
              </Link>
              <Link href="/company/post" className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 text-[15px] font-semibold text-ink hover:bg-white/10">
                <Building2 className="size-4" /> انشر مشروعًا كشركة
              </Link>
            </div>
            {/* the path in five stops, drawn right to left */}
            <div className="mt-10 max-w-xl">
              <svg viewBox="0 0 560 70" className="h-auto w-full" aria-hidden="true">
                <path d="M540 40 C 470 10, 420 60, 350 38 S 230 12, 170 40 S 70 62, 20 30" fill="none" stroke="#8FA2FF" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="1 8" strokeLinecap="round" />
                <path d="M540 40 C 470 10, 420 60, 350 38 S 230 12, 170 40 S 70 62, 20 30" fill="none" stroke="#FFB547" strokeWidth="3" strokeLinecap="round" className="route-draw" style={{ ["--len" as string]: 640 }} />
                {[[540, 40], [415, 34], [290, 28], [158, 42], [20, 30]].map(([x, y], i) => (
                  <circle key={i} cx={x} cy={y} r={i === 4 ? 8 : 5.5} fill={i === 4 ? "#FFB547" : "#0B1030"} stroke="#FFB547" strokeWidth="2.5" className="node-pop" style={{ animationDelay: `${0.3 + i * 0.4}s` }} />
                ))}
              </svg>
              <div className="mt-1 grid grid-cols-5 text-center text-[13px] text-muted">
                {["تعلّم", "أثبت", "طابِق", "اكسب", "توظَّف"].map((st, i) => <span key={st} className={i === 4 ? "font-semibold text-lamp" : ""}>{st}</span>)}
              </div>
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative mx-auto w-full max-w-[520px]">
            <div className="rounded-[28px] border border-white/10 bg-surface/80 p-5 shadow-float backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5"><Avatar initials="س" color="#6366f1" size={34} /><div><div className="text-[14px] font-semibold">مؤشر الجاهزية · سارة</div><div className="text-[11px] text-muted">محدَّث قبل 6 أيام</div></div></div>
                <Badge tone="evidence"><ShieldCheck className="size-3.5" /> <span className="num">21</span> دليلًا</Badge>
              </div>
              <div className="twin-glow mt-2 flex justify-center rounded-3xl">
                <Radar size={380} axes={skills.map((s) => s.name)} series={[{ label: "الآن", values: skills.map((s) => s.level), color: "var(--primary)", fill: true }]} />
              </div>
              <div className="flex flex-wrap gap-2">
                {skills.slice(0, 3).map((s) => <span key={s.id} className="flex items-center gap-1.5 rounded-lg bg-surface-2 px-2 py-1 text-[12px]">{s.name} <StrengthBadge strength={s.strength} /></span>)}
              </div>
            </div>
            <div className="absolute -bottom-10 -left-4 w-72 rounded-2xl border border-white/10 bg-surface/95 p-4 shadow-float backdrop-blur-xl md:-left-12">
              <div className="flex items-center gap-3">
                <Ring value={hero.best.fit.score} size={54} stroke={5} tone="evidence" />
                <div>
                  <div className="text-[14px] font-semibold">{hero.project.title}</div>
                  <div className="text-[12px] text-muted">{hero.project.company} · <span className="num text-earn">{sar(hero.project.budget)}</span></div>
                </div>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-muted"><span className="text-ink">لماذا؟</span> تحقق كل الشروط الأساسية: Python وPandas فوق الحد الأدنى، مع مشروعين موثّقين.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Journey */}
      <section id="how" className="border-y border-white/5 bg-surface/40 py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <h2 className="font-display text-[34px] font-bold">رحلة واحدة تتجدّد مع كل مشروع</h2>
          <p className="mt-2 max-w-2xl text-muted">كل تقييم من شركة يعود إلى مؤشر جاهزيتك ويحدّث مهاراتك، فتبدأ الدورة التالية من مستوى أعلى.</p>
          <div className="mt-10 grid gap-4 md:grid-cols-4">
            {JOURNEY.map((p, i) => (
              <div key={p.phase} className="relative rounded-3xl border border-white/10 bg-surface p-6">
                <div className="num text-[13px] font-semibold text-primary">0{i + 1}</div>
                <div className="mt-1 text-xl font-bold">{p.phase}</div>
                <ul className="mt-4 space-y-2">
                  {p.steps.map((s) => <li key={s} className="flex items-center gap-2 text-[14px] text-muted"><span className="size-1.5 rounded-full bg-primary" />{s}</li>)}
                </ul>
                {i < 3 && <ArrowLeft className="absolute -left-3.5 top-1/2 hidden size-5 -translate-y-1/2 text-faint md:block" />}
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-[13px] text-muted">↻ «تحديث المهارات» يعود إلى «مؤشر الجاهزية» وتبدأ دورة جديدة.</p>
        </div>
      </section>

      {/* Certificate vs evidence */}
      <section className="py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 md:px-8 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <h2 className="font-display text-[34px] font-bold leading-snug">الشهادة تقول إنك حضرت.<br /><span className="text-primary">الدليل يثبت أنك تستطيع.</span></h2>
            <p className="mt-4 text-muted">كل نسبة في ملفك تُفتح على الأدلة التي بُنيت منها، ومن قيّمها، وهل أُنجزت بمساعدة أم باستقلال.</p>
          </div>
          <div className="overflow-hidden rounded-3xl border border-white/10">
            <div className="grid grid-cols-[1fr_1fr_1.3fr] bg-surface-2 px-5 py-3 text-[13px] text-muted"><span /><span>الشهادة التقليدية</span><span className="font-semibold text-ink">ملف مسار المثبت بالأدلة</span></div>
            {COMPARE.map((r) => (
              <div key={r.k} className="grid grid-cols-[1fr_1fr_1.3fr] items-center border-t border-white/5 bg-surface px-5 py-4 text-[14px]">
                <span className="font-semibold">{r.k}</span>
                <span className="flex items-center gap-2 text-muted"><X className="size-4 shrink-0 text-risk/70" />{r.a}</span>
                <span className="flex items-center gap-2"><CheckCircle2 className="size-4 shrink-0 text-evidence" />{r.b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Innovations */}
      <section className="pb-24">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <h2 className="font-display text-[34px] font-bold">خمسة ابتكارات تجعل المهارة قابلة للقياس</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {INNOVATIONS.map((x) => (
              <div key={x.t} className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-surface p-7 transition hover:border-primary/40 ${x.span}`}>
                <div className="pointer-events-none absolute -left-16 -top-16 size-48 rounded-full bg-[radial-gradient(closest-side,rgb(99_102_241/0.18),transparent)] opacity-0 transition group-hover:opacity-100" />
                <span className="grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary"><x.icon className="size-6" /></span>
                <h3 className="mt-5 text-lg font-bold">{x.t}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-muted">{x.d}</p>
              </div>
            ))}
            <div className="rounded-3xl border border-earn/30 bg-gradient-to-br from-earn-soft to-surface p-7">
              <span className="grid size-12 place-items-center rounded-2xl bg-earn/15 text-earn"><Wallet className="size-6" /></span>
              <h3 className="mt-5 text-lg font-bold">اكسب أثناء الدراسة</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">دفعات محجوزة لكل مرحلة، تُصرف عند القبول. عمولة المنصة ⁦15%⁩ واضحة من البداية.</p>
            </div>
          </div>
        </div>
      </section>

      {/* AI assistant */}
      <section className="border-y border-white/5 bg-surface/40 py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 md:px-8 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-[34px] font-bold">الذكاء الاصطناعي يساعدك، ولا يحلّ عنك.</h2>
            <ul className="mt-6 space-y-3 text-[15px]">
              {["يشرح المفاهيم ويعطي تلميحات بثلاثة مستويات", "يساعد في فهم الأخطاء ومراجعة طريقتك", "لا يكتب الحل ولا يكشف بيانات الشركات", "كل تفاعل مسجّل ويظهر كسياق — لا كعقوبة"].map((t) => (
                <li key={t} className="flex items-center gap-3 text-muted"><CheckCircle2 className="size-5 text-evidence" />{t}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-white/10 bg-surface p-5 shadow-float">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3">
              <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-primary to-primary-2 text-[#0a0e23]"><Bot className="size-4" /></span>
              <div className="text-[14px] font-semibold">المساعد الذكي</div>
              <Badge tone="evidence" className="mr-auto"><ShieldCheck className="size-3" /> بيئة تقييم آمنة</Badge>
            </div>
            <div className="space-y-3 pt-4 text-[14px]">
              <div className="mr-auto max-w-[80%] rounded-2xl rounded-bl-md bg-primary px-4 py-2.5 text-[#0a0e23]">أعطني الحل الكامل لهذا التحدي.</div>
              <div className="max-w-[88%] rounded-2xl rounded-br-md border border-risk/25 bg-risk-soft px-4 py-2.5">
                <div className="mb-1 flex items-center gap-1 text-[12px] font-semibold text-risk"><Ban className="size-3.5" /> طلب غير متاح</div>
                لا أستطيع كتابة الحل هنا، لكن أستطيع مساعدتك. <span className="font-semibold">تلميح (مستوى 1):</span> تحققي من عدد الصفوف بعد كل <span className="ltr">JOIN</span>.
              </div>
              <div className="flex items-center gap-3 pt-1 text-[12px] text-muted"><span>التفاعلات: <span className="num text-ink">4</span></span><span>أعلى تلميح: <span className="num text-ink">1</span></span></div>
            </div>
          </div>
        </div>
      </section>

      {/* Companies */}
      <section id="companies" className="py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 md:px-8 lg:grid-cols-2">
          <div>
            <Badge tone="primary">للشركات</Badge>
            <h2 className="mt-4 text-3xl font-bold">انشر مشروعك، واستلم فريقًا مثبتة مهاراته.</h2>
            <ol className="mt-8 space-y-5">
              {[
                { t: "انشر المشروع", d: "صف ما تحتاجه والمخرجات والميزانية وحساسية البيانات." },
                { t: "التحليل يقترح الأدوار", d: "مهارات، شروط أساسية، مخاطر، وشروط قبول قابلة للتعديل." },
                { t: "استلم فريقًا مرشحًا", d: "كل مرشح بتوافقه وأدلته والتزامه بالمواعيد — ولماذا اختير." },
                { t: "راجع وادفع لكل مرحلة", d: "مرشد يفحص الجودة، وأنت تقبل أو تطلب تعديلًا." },
              ].map((s, i) => (
                <li key={s.t} className="flex gap-4">
                  <span className="num grid size-9 shrink-0 place-items-center rounded-xl bg-primary-soft font-bold text-primary">{i + 1}</span>
                  <div><div className="font-semibold">{s.t}</div><div className="text-[14px] text-muted">{s.d}</div></div>
                </li>
              ))}
            </ol>
            <Link href="/company/post" className="mt-8 inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-[14px] font-semibold text-[#0a0e23]">انشر مشروعًا <ArrowLeft className="size-4" /></Link>
          </div>
          <div className="rounded-3xl border border-white/10 bg-surface p-6 shadow-float">
            <div className="flex items-center gap-2 text-[14px] font-semibold"><Sparkles className="size-4 text-primary" /> تحليل المشروع · لوحة المبيعات</div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[12px]">
              {[{ l: "الجهد", v: "45–60 س" }, { l: "الصعوبة", v: "متوسطة" }, { l: "المخاطر", v: "متوسطة" }].map((x) => <div key={x.l} className="rounded-xl bg-surface-2 p-3"><div className="text-muted">{x.l}</div><div className="mt-0.5 font-semibold text-ink">{x.v}</div></div>)}
            </div>
            <div className="mt-4 space-y-2">
              {[{ r: "محلل بيانات رئيسي", n: "يوسف المطيري", c: "#0EA5E9", s: 99 }, { r: "مطوّر Power BI", n: "عمر القحطاني", c: "#F59E0B", s: 100 }, { r: "تجهيز وتنظيف البيانات", n: "سارة الحربي", c: "#6366f1", s: 90 }].map((x) => (
                <div key={x.r} className="flex items-center gap-3 rounded-xl border border-white/5 bg-surface-2/60 p-3">
                  <Avatar initials={x.n[0]} color={x.c} size={30} />
                  <div className="flex-1"><div className="text-[13px] font-semibold">{x.n}</div><div className="text-[11px] text-muted">{x.r}</div></div>
                  <span className="num text-[13px] font-bold text-evidence">{pc(x.s)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Universities */}
      <section id="universities" className="border-y border-white/5 bg-surface/40 py-20">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="flex items-center gap-3"><GraduationCap className="size-7 text-primary" /><h2 className="font-display text-[34px] font-bold">للجامعات: قِس جاهزية طلابك قبل التخرّج</h2></div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { t: "جاهزية كل دفعة", d: "توزيع المهارات ونقاط الضعف المشتركة لكل مسار، مبنية على أدلة لا على درجات مقررات." },
              { t: "خبرة عمل موثّقة", d: "مشاريع شركات حقيقية بتقييم ومراجعة مرشد، تُحتسب ضمن التدريب التعاوني." },
              { t: "نزاهة قابلة للتحقق", d: "أداء مستقل وأداء بمساعدة، مع سجل لاستخدام المساعد في كل تقييم." },
            ].map((x) => <div key={x.t} className="rounded-3xl border border-white/10 bg-surface p-6"><div className="font-bold">{x.t}</div><p className="mt-2 text-[14px] leading-relaxed text-muted">{x.d}</p></div>)}
          </div>
        </div>
      </section>

      {/* Tracks */}
      <section id="tracks" className="py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <h2 className="font-display text-[34px] font-bold">أربعة مسارات مهنية</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TRACKS.map((t) => (
              <Link key={t.t} href="/student/learn" className="group rounded-3xl border border-white/10 bg-surface p-6 transition hover:-translate-y-1 hover:border-primary/40">
                <t.i className="size-8 text-primary" />
                <div className="mt-5 font-bold leading-snug">{t.t}</div>
                <div className="mt-3 flex flex-wrap gap-1.5">{t.s.map((s) => <span key={s} className="ltr rounded-md bg-surface-2 px-2 py-0.5 text-[12px] text-muted">{s}</span>)}</div>
                <div className="mt-4 text-[13px] text-muted">{t.m}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="border-y border-white/5 bg-surface/40 py-24">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <h2 className="text-center text-3xl font-bold">تعلّم باشتراك، واكسب من المشاريع</h2>
          <p className="mx-auto mt-2 max-w-2xl text-center text-muted">ملف المهارات وسوق المشاريع مجانيان دائمًا. تدفع فقط مقابل التعلّم، والمنصة تأخذ نسبة من المشاريع التي تكسب منها.</p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-white/10 bg-surface p-7">
              <div className="font-semibold text-muted">مجاني</div>
              <div className="mt-3 text-4xl font-bold">0 <span className="text-base font-normal text-muted">ر.س</span></div>
              <ul className="mt-6 space-y-2.5 text-[14px]">{FREE_FEATURES.map((f) => <li key={f} className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-evidence" />{f}</li>)}</ul>
            </div>
            {PLANS.map((p) => (
              <div key={p.id} className={`relative rounded-3xl border p-7 ${p.highlight ? "border-primary/50 bg-gradient-to-b from-primary-soft to-surface shadow-[0_20px_60px_-20px_var(--primary)]" : "border-white/10 bg-surface"}`}>
                {p.highlight && <span className="absolute left-6 top-6 rounded-full bg-primary px-2.5 py-0.5 text-[12px] font-semibold text-[#0a0e23]">الأكثر اختيارًا</span>}
                <div className="font-semibold text-muted">{p.name}</div>
                <div className="mt-3 text-4xl font-bold"><span className="num">{p.price}</span> <span className="text-base font-normal text-muted">ر.س · {p.period}</span></div>
                <div className="mt-1 text-[13px] text-muted">{p.note}</div>
                <ul className="mt-6 space-y-2.5 text-[14px]">{p.features.map((f) => <li key={f} className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />{f}</li>)}</ul>
                <Link href="/student/subscription" className={`mt-7 flex h-11 items-center justify-center rounded-xl text-[14px] font-semibold ${p.highlight ? "bg-white text-[#0a0e23]" : "border border-white/15 hover:bg-white/5"}`}>اختر الخطة</Link>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-[13px] text-muted">
            <Wallet className="size-4 text-earn" /> من كل دفعة مشروع: <span className="font-semibold text-ink">⁦85%⁩ للطالب</span> · <span className="font-semibold text-ink">⁦15%⁩ للمنصة</span> · الأسعار تجريبية لهذه النسخة
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="pb-24">
        <div className="mx-auto max-w-3xl px-4 md:px-8">
          <h2 className="text-center text-3xl font-bold">الأسئلة الشائعة</h2>
          <div className="mt-10 space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-white/10 bg-surface p-5 open:border-primary/30">
                <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">{f.q}<ChevronDown className="size-5 text-muted transition group-open:rotate-180" /></summary>
                <p className="mt-3 text-[14px] leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-24 md:px-8">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-br from-[#312e81] via-[#1e1b4b] to-[#0a0e23] px-8 py-16 text-center">
          <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" />
          <h2 className="relative text-3xl font-bold md:text-4xl">ابدأ بناء ملفك المثبت بالأدلة اليوم</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-muted">ابدأ بالدروس المجانية، واشترك حين تكون جاهزًا. أول مشروع مدفوع قد يكون أقرب مما تظن.</p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/onboarding" className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 font-semibold text-[#0a0e23]">ابدأ كطالب <ArrowLeft className="size-4" /></Link>
            <Link href="/company/post" className="inline-flex h-12 items-center rounded-xl border border-white/20 px-6 font-semibold">انشر مشروعًا</Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5 py-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 text-[13px] text-muted md:px-8">
          <div className="flex items-center gap-4"><Logo light /><span>من التعلّم إلى المهارة المثبتة، إلى أول دخل.</span></div>
          <span>© <span className="num">2026</span> مسلك · نموذج أولي ببيانات تجريبية</span>
        </div>
      </footer>
    </div>
  );
}
