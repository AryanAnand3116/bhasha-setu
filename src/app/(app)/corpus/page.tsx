import { PageHeader } from "@/components/app/shell";
import { Corpus } from "@/components/app/corpus";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Corpus review" };

export default async function CorpusPage() {
  const session = await getSession();
  const canReview = session?.role === "teacher" || session?.role === "admin";

  return (
    <>
      <PageHeader
        title="Corpus review"
        subtitle="How much of each mother tongue the system actually knows — and what teachers have corrected."
      />
      <div className="px-5 py-6 sm:px-8">
        <Corpus canReview={canReview} />
      </div>
    </>
  );
}
