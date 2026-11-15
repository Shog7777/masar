# مسلك — نموذج أولي

منصة تحوّل تعلّم الطالب إلى مهارات مثبتة بالأدلة، وتطابقه مع مشاريع شركات مدفوعة. نموذج أولي عربي (RTL) ببيانات وهمية.

## التشغيل

```bash
npm install
npm run dev
```

ثم افتحوا http://localhost:3000

## الرحلة الكاملة (بالترتيب)

| الخطوة | الصفحة |
|---|---|
| الصفحة الرئيسية | `/` |
| التسجيل (7 خطوات تنتهي بنقطة بداية مؤشر الجاهزية) | `/onboarding` |
| لوحة الطالب | `/student` |
| مسار التعلّم: 6 كورسات يوتيوب، كويز بعد كل فيديو، واختبار عملي لكل كورس | `/student/learn` ← `/student/learn/sql` ← `/student/learn/sql/practical` |
| تحدٍّ تجريبي في بيئة التقييم الآمنة | `/student/challenge` |
| بيئة التقييم الآمنة + المساعد الذكي | `/student/assessment` |
| ملف المهارات المثبت بالأدلة (+ كما تراه الشركات) | `/student/profile` |
| مؤشر الجاهزية | `/student/readiness` |
| محاكاة: ماذا لو؟ | `/student/simulate` |
| سوق المشاريع ← تفاصيل المشروع | `/student/market` ← `/student/market/sales-dashboard` |
| تكوين الفريق | `/student/team` |
| مساحة المشروع | `/student/workspace` |
| الشركة: نشر مشروع ← المطابقة ← مراجعة التسليم | `/company/post` ← `/company/matches` ← `/company/review` |
| التقييم وتحديث المهارات | `/student/feedback` |
| الأرباح | `/student/earnings` |
| الاشتراك (خطتان + المجاني، تفعيل تجريبي بلا دفع) | `/student/subscription` |
| المشرف: لوحة المحاكاة، أوزان التقييم، سجلات المساعد، المسارات والمستخدمون | `/admin` · `/admin/weights` · `/admin/ai-logs` · `/admin/content` |

## أين المنطق؟

- `src/lib/scoring.ts` — محرك واحد لكل الأرقام: درجة المهارة، الجاهزية، التوافق، تكوين الفريق، المحاكاة.
- `src/lib/data.ts` — البيانات الوهمية (الأدلة، الطلاب، المشاريع، الأدوار).
- `src/lib/synthetic.ts` — مجتمع اصطناعي من 240 طالبًا بمولّد ثابت البذرة للوحة المشرف.
- `DECISIONS.md` — قرارات المنطق والتصميم وسبب كل قرار.

## الكورسات والاختبارات
- `src/lib/courses.ts` — 39 درسًا من القنوات الرسمية (Elzero Web School، Alex The Analyst، Corey Schafer)، تحققنا من وجود كل فيديو وإمكانية تضمينه.
- `src/lib/quizzes.ts` — 159 سؤالًا بالإنجليزية، تُخلط خياراتها عند العرض. النجاح من 70%.
- `src/lib/practicals.ts` — 18 مهمة عملية. الكود يعمل في المتصفح: Python عبر Pyodide وSQL عبر sql.js، بلا خادم.
- تقدّم الزائر يُحفظ في متصفحه (`localStorage`).
- للتحقق من أن كل المهام قابلة للحل: شغّلوا `npm run dev` وافتحوا `/dev/validate` (صفحة للتطوير فقط، لا تُنشر).

## مساعد الاختبار العملي (Gemini)
المساعد يعطي تلميحات فقط ولا يكتب الحل. بدون مفتاح يعمل بتلميحات جاهزة.

| المتغير | القيمة |
|---|---|
| `GEMINI_API_KEY` | مفتاح مجاني من Google AI Studio |
| `GEMINI_MODEL` | اختياري، الافتراضي `gemini-3.5-flash-lite` |

محليًا: ضعوه في ملف `.env.local` (لا يُرفع إلى GitHub).

## النشر على Vercel
1. سجّلوا في vercel.com بحساب GitHub.
2. Add New → Project → اختاروا المستودع `maslak` → Import.
3. في Environment Variables أضيفوا `GEMINI_API_KEY`.
4. Deploy. الرابط يكون مثل `maslak-xxx.vercel.app`، وكل push لاحق يُنشر تلقائيًا.
