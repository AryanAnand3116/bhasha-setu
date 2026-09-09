import { notFound } from "next/navigation";
import { LESSONS, LESSON_MAP } from "@/lib/demo/lessons";
import { LessonReader } from "@/components/app/lesson-reader";

export function generateStaticParams() {
  return LESSONS.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lesson = LESSON_MAP[id];
  return { title: lesson ? lesson.title : "Lesson" };
}

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lesson = LESSON_MAP[id];
  if (!lesson) notFound();
  return <LessonReader lesson={lesson} />;
}
