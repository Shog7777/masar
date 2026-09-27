import { ShieldCheck, PlayCircle, ListChecks, Bot } from "lucide-react";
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
        subtitle="ستة كورسات مختارة من أفضل سلاسل يوتيوب. بعد كل فيديو كويز قصير بالإنجليزية، وفي نهاية كل كورس اختبار عملي مع مساعد يلمّح ولا يحل."
        actions={<TrackProgress />}
      />
      <div className="mb-6 grid gap-3 md:grid-cols-3">
        {[
          { i: PlayCircle, t: "شاهد الدرس", d: "من السلسلة الأصلية على يوتيوب" },
          { i: ListChecks, t: "اجتز الكويز", d: "70% أو أكثر لإكمال الدرس" },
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
