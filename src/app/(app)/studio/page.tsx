import { redirect } from "next/navigation";
import { PageHeader } from "@/components/app/shell";
import { Studio } from "@/components/app/studio";
import { getSession } from "@/lib/auth";
import { Badge } from "@/components/ui";

export const metadata = { title: "Content studio" };

export default async function StudioPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <>
      <PageHeader
        title="Content studio"
        subtitle="Turn any textbook paragraph into a mother-tongue lesson with word cards and comprehension questions."
        actions={<Badge tone="good">printable</Badge>}
      />
      <div className="px-5 py-6 sm:px-8">
        <Studio defaultTarget={session.motherTongue} />
      </div>
    </>
  );
}
