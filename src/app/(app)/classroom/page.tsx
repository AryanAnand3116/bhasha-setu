import { redirect } from "next/navigation";
import { PageHeader } from "@/components/app/shell";
import { Roster } from "@/components/app/roster";
import { getSession } from "@/lib/auth";
import { schoolById, studentsForSchool, students as allStudents } from "@/lib/demo/data";
import { Badge } from "@/components/ui";

export const metadata = { title: "My class" };

export default async function ClassroomPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const isAdmin = session.role === "admin";
  const roster = isAdmin ? allStudents : studentsForSchool(session.schoolId);
  const school = schoolById(session.schoolId);

  return (
    <>
      <PageHeader
        title={isAdmin ? "All learners" : "My class"}
        subtitle={
          isAdmin
            ? "Every learner across the 14 pilot schools."
            : school
            ? `${school.name} · ${school.block}, ${school.district}`
            : undefined
        }
        actions={<Badge tone="brand">{roster.length} learners</Badge>}
      />
      <div className="px-5 py-6 sm:px-8">
        <Roster students={roster} />
      </div>
    </>
  );
}
