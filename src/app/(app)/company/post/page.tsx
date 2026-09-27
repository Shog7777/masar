import { PageHeader } from "@/components/ui";
import { PostFlow } from "./post-flow";

export default function PostProjectPage() {
  return (
    <div>
      <PageHeader title="انشر مشروعًا" subtitle="صِفوا ما تحتاجونه، ويقترح التحليل الأدوار والمهارات والمخاطر وشروط القبول. أنتم من يعتمد النسخة النهائية." />
      <PostFlow />
    </div>
  );
}
