import Link from "next/link";
import { ArrowLeft, CalendarClock, Target, Wallet, Briefcase, Gauge, FlaskConical, KanbanSquare, Sparkles, Lock } from "lucide-react";
import { Card, CardHeader, Badge, Button, Progress, Ring, SkillChip, matchTone, DemoNote, StrengthBadge } from "@/components/ui";
import { Radar } from "@/components/charts";
import { PathRoute } from "@/components/atlas/PathHero";
import StudyWorldTeaser from "@/components/atlas/StudyWorldTeaser";
import { skills, levels, readiness, matches, eligibleRoles, earnings, recentEvidence, PREV_LEVELS, SARA } from "@/lib/sara";
import { trackReadiness, eligibleRoleCount, TYPE_SHORT } from "@/lib/scoring";
import { PROJECTS, PAYOUTS } from "@/lib/data";
import { formatDate, sar, daysAgo, pc, sg } from "@/lib/utils";

export default function StudentDashboard() {
  const blocker = readiness.blockers[0];
  // Scenario: the blocker reaches its minimum — computed with the same engine.
  const scenarioLevels = blocker ? { ...levels, [blocker.skill]: blocker.min } : levels;
  const scenarioReadiness = trackReadiness(scenarioLevels);
  const scenarioRoles = eligibleRoleCount(scenarioLevels, PROJECTS);
  const lastEvidence = recentEvidence[0];

  return (
    <div className="space-y-6">
      {/* the night-atlas hero: greeting, the student's route, and a window onto her study world */}
      <section className="atlas-night rise relative overflow-hidden rounded-[24px] p-6 shadow-float md:p-8">
        <div className="atlas-contours pointer-events-none absolute inset-0" />
        <div className="relative grid gap-6 lg:grid-cols-[1.7fr_1fr]">
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              <span className="font-medium text-[#FFB547]">الأحد، 27 سبتمبر</span>
              <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[#C9D2FF]">{SARA.track}</span>
              <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[#C9D2FF]"><span className="num">{SARA.hours}</span> ساعة أسبوعيًا</span>
            </div>
            <h1 className="mt-3 font-display text-[32px] font-bold leading-tight text-white md:text-[42px]">مساء الخير، سارة</h1>
            <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-[#B9BEDD]">
              أنتِ في مرحلة «مشروع حقيقي» ضمن فريق «لوحة المبيعات». آخر دليل أُضيف إلى ملفك قبل <span className="num text-white">{daysAgo(lastEvidence.date)}</span> أيام.
            </p>
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] px-4 pb-4 pt-2">
              <div className="flex items-center justify-between pt-2 text-[12px] text-[#A6ACCD]">
                <span>رحلتك · الدورة <span className="num text-white">4</span></span>
                <span>كل تقييم يحدّث مؤشر جاهزيتك</span>
              </div>
              <PathRoute current="مشروع حقيقي" />
            </div>
          </div>
          <StudyWorldTeaser />
        </div>
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-3">
        {/* Next best step */}
        <Card className="relative overflow-hidden xl:col-span-2">
          <div className="twin-glow pointer-events-none absolute -left-24 -top-24 size-72 opacity-70" />
          <div className="relative grid gap-6 p-6 md:grid-cols-[1.4fr_1fr]">
            <div>
              <Badge tone="primary"><Target className="size-3.5" /> الخطوة التالية الموصى بها</Badge>
              <h2 className="mt-3 text-xl font-bold text-ink">ابدئي وحدة «SQL للمحللين» ثم تحدي <span className="ltr">JOIN</span></h2>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">
                <span className="ltr">SQL</span> هي المهارة الحاسمة الوحيدة تحت الحد الأدنى في مسارك
                (<span className="num">{pc(blocker?.level)}</span> من <span className="num">{pc(blocker?.min)}</span> المطلوبة)، ودليلها حتى الآن محدود.
                التحدي يُنفَّذ في بيئة التقييم الآمنة، وقد يضيف دليلًا جديدًا — يتحدد مستواكِ بعد التقييم.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
                <span className="flex items-center gap-1"><CalendarClock className="size-4" /> ≈ 8 ساعات تعلّم + تحدٍّ</span>
                <span>الصعوبة: متوسطة</span>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button href="/student/challenge">ابدئي <ArrowLeft className="size-4" /></Button>
                <Button href="/student/profile?skill=sql" variant="secondary">لماذا هذه الخطوة؟</Button>
              </div>
            </div>
            <div className="rounded-2xl border border-line bg-surface/70 p-4 backdrop-blur">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[13px] font-semibold text-ink">إذا وصلت <span className="ltr">SQL</span> إلى <span className="num">{pc(blocker?.min)}</span></span>
                <Badge tone="info">نتيجة سيناريو</Badge>
              </div>
              <dl className="space-y-3 text-[13px]">
                <div className="flex items-center justify-between"><dt className="text-muted">الجاهزية للمسار</dt><dd className="num font-semibold text-ink">{pc(readiness.score)} ← <span className="text-evidence">{pc(scenarioReadiness.score)}</span></dd></div>
                <div className="flex items-center justify-between"><dt className="text-muted">الشروط الأساسية</dt><dd className="num font-semibold text-ink">{readiness.criticalMet}/{readiness.criticalTotal} ← <span className="text-evidence">{scenarioReadiness.criticalMet}/{scenarioReadiness.criticalTotal}</span></dd></div>
                <div className="flex items-center justify-between"><dt className="text-muted">أدوار مشاريع مؤهلة لها</dt><dd className="num font-semibold text-ink">{eligibleRoles} ← <span className="text-evidence">{scenarioRoles}</span></dd></div>
              </dl>
              <Link href="/student/simulate" className="mt-4 inline-flex items-center gap-1 text-[13px] font-medium text-primary hover:underline">جرّبي سيناريوهات أخرى <ArrowLeft className="size-3.5" /></Link>
            </div>
          </div>
        </Card>

        {/* Mini twin */}
        <Card className="flex flex-col">
          <CardHeader title="مؤشر جاهزيتك" subtitle="مقارنة بقبل 30 يومًا" action={<Link href="/student/readiness" className="text-[13px] font-medium text-primary hover:underline">افتحي</Link>} />
          <div className="flex flex-1 items-center justify-center px-4 py-2">
            <Radar size={250} showLabels={false} axes={skills.map((s) => s.name)}
              series={[
                { label: "الآن", values: skills.map((s) => s.level), color: "var(--primary)", fill: true },
                { label: "قبل 30 يومًا", values: skills.map((s) => PREV_LEVELS[s.id]), color: "var(--faint)", dashed: true },
              ]} />
          </div>
          <div className="grid grid-cols-3 gap-2 border-t border-line p-4 text-center">
            {skills.filter((s) => s.level - PREV_LEVELS[s.id] > 0).sort((a, b) => (b.level - PREV_LEVELS[b.id]) - (a.level - PREV_LEVELS[a.id])).slice(0, 3).map((s) => (
              <div key={s.id}>
                <div className="truncate text-[12px] text-muted">{s.name}</div>
                <div className="num text-[15px] font-bold text-evidence">{sg(`+${s.level - PREV_LEVELS[s.id]}`)}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between text-[13px] text-muted">الجاهزية للمسار <Gauge className="size-4 text-faint" /></div>
          <div className="mt-2 flex items-end gap-2">
            <span className="num text-[26px] font-bold leading-none text-ink">{pc(readiness.score)}</span>
            {!readiness.eligible && <Badge tone="warn" className="mb-0.5">شرط أساسي ناقص</Badge>}
          </div>
          <Progress value={readiness.score} className="mt-3" />
          <div className="mt-2 text-xs text-muted"><span className="num">{readiness.criticalMet}</span> من <span className="num">{readiness.criticalTotal}</span> شروط أساسية متحققة</div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between text-[13px] text-muted">أدوار مؤهلة لها الآن <Briefcase className="size-4 text-faint" /></div>
          <div className="num mt-2 text-[26px] font-bold leading-none text-ink">{eligibleRoles}</div>
          <div className="mt-3 text-xs text-muted">من <span className="num">{PROJECTS.reduce((a, p) => a + p.roles.length, 0)}</span> دورًا في <span className="num">{PROJECTS.length}</span> مشاريع مفتوحة</div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between text-[13px] text-muted">صافي الأرباح <Wallet className="size-4 text-faint" /></div>
          <div className="num mt-2 text-[26px] font-bold leading-none text-earn">{sar(earnings.net)}</div>
          <div className="mt-3 text-xs text-muted">آخر دفعة: <span className="num">{sar(PAYOUTS[2].gross * 0.85)}</span> — {formatDate(PAYOUTS[2].date, false)}</div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between text-[13px] text-muted">مشاريع مكتملة <Sparkles className="size-4 text-faint" /></div>
          <div className="num mt-2 text-[26px] font-bold leading-none text-ink">{PAYOUTS.length}</div>
          <div className="mt-3 text-xs text-muted">متوسط تقييم الشركات <span className="num">{earnings.avgRating.toFixed(1)}</span> من 5 · التسليم في الموعد <span className="num">{pc(SARA.onTime)}</span></div>
        </Card>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-3">
        {/* Current project */}
        <Card className="xl:col-span-1">
          <CardHeader icon={<KanbanSquare className="size-[18px]" />} title="مشروعك الحالي" subtitle="لوحة المبيعات · نخلة للتجزئة" />
          <div className="space-y-4 p-5">
            <div className="flex items-center justify-between text-[13px]"><span className="text-muted">دورك</span><span className="font-semibold text-ink">تجهيز وتنظيف البيانات</span></div>
            <div>
              <div className="mb-1.5 flex justify-between text-[13px]"><span className="text-muted">المرحلة 2 من 3</span><span className="num font-semibold text-ink">⁦55%⁩</span></div>
              <Progress value={55} />
            </div>
            <div className="flex items-center justify-between text-[13px]"><span className="text-muted">دفعتك المحجوزة</span><span className="num font-semibold text-earn">{sar(3500 * 0.25)}</span></div>
            <Button href="/student/workspace" variant="secondary" className="w-full">افتحي مساحة المشروع</Button>
          </div>
        </Card>

        {/* Matches */}
        <Card className="xl:col-span-2">
          <CardHeader icon={<Briefcase className="size-[18px]" />} title="أفضل المشاريع المطابقة لك" subtitle="التوافق محسوب لأنسب دور لكِ في كل مشروع" action={<Link href="/student/market" className="text-[13px] font-medium text-primary hover:underline">سوق المشاريع</Link>} />
          <div className="divide-y divide-line px-5 pb-2">
            {matches.slice(0, 4).map(({ project: p, best }) => (
              <Link key={p.id} href={`/student/market/${p.id}`} className="flex items-center gap-4 py-3.5 transition hover:opacity-80">
                <Ring value={best.fit.score} size={52} stroke={5} tone={matchTone(best.fit.score, best.fit.eligible)} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink">{p.title}</span>
                    <span className="text-[13px] text-muted">{p.company}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px]">
                    <span className="text-muted">دور: {best.role.name}</span>
                    {best.fit.blockers.map((b) => <SkillChip key={b.skill} missing>ينقص: {b.name}</SkillChip>)}
                    {best.fit.eligible && <Badge tone="evidence">مؤهلة</Badge>}
                  </div>
                </div>
                <div className="text-left">
                  <div className="num text-[15px] font-bold text-earn">{sar(p.budget * best.role.share)}</div>
                  <div className="text-[12px] text-muted">{p.mode} · <span className="num">{p.weeks}</span> أسابيع</div>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader icon={<FlaskConical className="size-[18px]" />} title="أحدث الأدلة" subtitle="كل دليل يوضح من قيّمه وفي أي ظروف" action={<Link href="/student/profile" className="text-[13px] font-medium text-primary hover:underline">كل الأدلة</Link>} />
          <div className="divide-y divide-line px-5 pb-2">
            {recentEvidence.slice(0, 5).map((e) => (
              <div key={e.id} className="flex items-center gap-3 py-3">
                <Badge tone={e.type === "project" ? "primary" : e.type === "review" ? "evidence" : "info"} className="w-20 justify-center">{TYPE_SHORT[e.type]}</Badge>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14px] font-medium text-ink">{e.title}</div>
                  <div className="truncate text-[12px] text-muted">{formatDate(e.date)} · {skills.find((s) => s.id === e.skill)?.name} · {e.assessor}</div>
                </div>
                <Badge tone={e.condition === "independent" ? "neutral" : "primary"}>{e.condition === "independent" ? "مستقل" : "بمساعدة"}</Badge>
                <span className="num w-10 text-left text-[15px] font-bold text-ink">{e.score}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader icon={<CalendarClock className="size-[18px]" />} title="المواعيد القادمة" />
          <div className="space-y-3 p-5">
            {[
              { d: "30", m: "سبتمبر", t: "تسليم المرحلة 2: ملف البيانات الموحّد", s: "لوحة المبيعات · نخلة للتجزئة", tone: "risk" as const },
              { d: "3", m: "أكتوبر", t: "نقطة تحقق: SQL المتوسط", s: "تقييم آمن · 60 دقيقة · المساعد مغلق", tone: "primary" as const },
              { d: "8", m: "أكتوبر", t: "آخر موعد للتقديم على «تحليل أسباب التسرّب»", s: "واحة للاتصالات", tone: "primary" as const },
            ].map((x) => (
              <div key={x.t} className="flex gap-3">
                <div className={`grid w-12 shrink-0 place-items-center rounded-xl py-1.5 text-center ${x.tone === "risk" ? "bg-risk-soft text-risk" : "bg-primary-soft text-primary-ink"}`}>
                  <div className="num text-lg font-bold leading-none">{x.d}</div>
                  <div className="text-[10px]">{x.m}</div>
                </div>
                <div className="min-w-0">
                  <div className="text-[14px] font-medium leading-snug text-ink">{x.t}</div>
                  <div className="text-[12px] text-muted">{x.s}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <div className="flex flex-wrap items-center gap-3">
          <Lock className="size-4 text-faint" />
          <span className="text-[13px] text-muted">قوة أدلتك حسب المهارة:</span>
          {skills.map((s) => (
            <Link key={s.id} href={`/student/profile?skill=${s.id}`} className="flex items-center gap-1.5 text-[13px] text-ink hover:text-primary">
              {s.name} <StrengthBadge strength={s.strength} />
            </Link>
          ))}
        </div>
        <div className="mt-3"><DemoNote>الأرقام كلها محسوبة من محرك التقييم نفسه على أدلة وهمية.</DemoNote></div>
      </Card>
    </div>
  );
}
