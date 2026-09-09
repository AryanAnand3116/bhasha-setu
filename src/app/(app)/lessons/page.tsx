import { PageHeader } from "@/components/app/shell";
import { LessonBrowser } from "@/components/app/lesson-browser";
import { LESSONS } from "@/lib/demo/lessons";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Lessons" };

export default async function LessonsPage() {
  const session = await getSession();
  return (
    <>
      <PageHeader
        title="Lesson library"
        subtitle="Grades 1–5, authored mother-tongue-first with the Hindi bridge text underneath every line."
      />
      <div className="px-5 py-6 sm:px-8">
        <LessonBrowser
          lessons={LESSONS}
          defaultLanguage={session?.motherTongue}
          defaultGrade={session?.grade ?? null}
        />
      </div>
    </>
  );
}
