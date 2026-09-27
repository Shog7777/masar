import { ShieldCheck, PlayCircle, ListChecks, Bot, Info } from "lucide-react";
import Link from "next/link";
import { PageHeader, Card } from "@/components/ui";
import { CourseCards, TrackProgress } from "./course-cards";
import { STATS_DATE } from "@/lib/courses";
import { formatDate } from "@/lib/utils";

export default function LearnPage() {
  return (
    <div>
      <PageHeader
        eyebrow="تحليل البيانات باستخدام Python"
        title="مسار التعلّم"
        subtitle="ستة كورسات، بعد كل درس كويز قصير بالإنجليزية، وفي نهاية كل كورس اختبار عملي مع مساعد يلمّح ولا يحل. الدرس الأول من كل كورس مجاني."
        actions={<TrackProgress />}
      />
      <div className="mb-6 flex items-start gap-3 rounded-card border border-info/30 bg-info-soft/60 p-4 text-[13px] text-ink">
        <Info className="mt-0.5 size-4 shrink-0 text-info" />
        <p><span className="font-semibold">نسخة أولية:</span> الدروس الحالية سلاسل مختارة من يوتيوب لتجربة الرحلة كاملة. في النسخة الكاملة تُستبدل بكورسات «مسار» الأصلية المدفوعة، وتبقى الكويزات والاختبارات العملية كما هي. <Link href="/student/subscription" className="font-medium text-primary hover:underline">خطط الاشتراك</Link></p>
      </div>
      <div className="mb-6 grid gap-3 md:grid-cols-3">
        {[
          { i: PlayCircle, t: "شاهد الدرس", d: "الأول مجاني، والباقي بالاشتراك" },
          { i: ListChecks, t: "اجتز الكويز", d: "⁦70%⁩ أو أكثر لإكمال الدرس" },
          { i: Bot, t: "الاختبار العملي", d: "في نهاية الكورس، مع مساعد للتلميحات" },
        ].map((s, k) => (
          <Card key={s.t} className="flex items-center gap-3 p-4">
            <span className="num grid size-9 shrink-0 place-items-center rounded-xl bg-primary-soft font-bold text-primary">{k + 1}</span>
            <s.i className="size-5 shrink-0 text-primary" />
            <div><div className="text-[14px] font-semibold text-ink">{s.t}</div><div className="text-[12px] text-muted">{s.d}</div></div>
          </Card>
        ))}
      </div>
      <CourseCards />
      <p className="mt-6 flex items-center gap-1.5 text-[12px] text-muted">
        <ShieldCheck className="size-3.5" />
        كل الفيديوهات من القنوات الرسمية لأصحابها ومعروضة عبر مشغّل يوتيوب. المشاهدات والإعجابات كما كانت في {formatDate(STATS_DATE)}.
      </p>
    </div>
  );
}
