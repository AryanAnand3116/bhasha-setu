import { PageHeader } from "@/components/app/shell";
import { Translator } from "@/components/app/translator";
import { getSession } from "@/lib/auth";
import { Badge } from "@/components/ui";

export const metadata = { title: "Live translate" };

export default async function TranslatePage() {
  const session = await getSession();
  const target = session && session.motherTongue !== "hi" ? session.motherTongue : "sat";

  return (
    <>
      <PageHeader
        title="Live translate"
        subtitle="Type or speak a sentence in Hindi or English; get it back in the child's mother tongue, with the glossary it used."
        actions={<Badge tone="good">works offline</Badge>}
      />
      <div className="px-5 py-6 sm:px-8">
        <Translator defaultTarget={target} />
      </div>
    </>
  );
}
