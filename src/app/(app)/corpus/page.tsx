import { PageHeader } from "@/components/app/shell";
import { Corpus } from "@/components/app/corpus";
import { getSession } from "@/lib/auth";
import { translationDemand } from "@/lib/demo/data";
import { corpusTotals } from "@/lib/translate/engine";

export const metadata = { title: "Corpus review" };

export default async function CorpusPage() {
  const session = await getSession();
  const canReview = session?.role === "teacher" || session?.role === "admin";
  const demand = translationDemand();
  const totals = corpusTotals();

  return (
    <>
      <PageHeader
        title="Corpus review"
        subtitle={`${totals.total} entries · ${totals.words} words and ${totals.phrases} phrases across ${totals.languages} languages. This page is deliberately unflattering: it shows exactly what the system does not know.`}
      />
      <div className="px-5 py-6 sm:px-8">
        <Corpus canReview={canReview} demand={demand} />
      </div>
    </>
  );
}
