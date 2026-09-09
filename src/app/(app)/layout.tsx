import { Shell } from "@/components/app/shell";
import { getSession } from "@/lib/auth";
import { signOut } from "@/lib/actions/auth";
import { schoolById } from "@/lib/demo/data";
import { langName } from "@/lib/languages";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  const role = session?.role ?? "guest";
  const name = session?.name ?? "Guest";
  const school = session ? schoolById(session.schoolId) : undefined;
  const subtitle = session
    ? [
        role === "student" && session.grade ? `Grade ${session.grade}` : role[0].toUpperCase() + role.slice(1),
        langName(session.motherTongue),
        school?.district,
      ]
        .filter(Boolean)
        .join(" · ")
    : "Browsing without an account";

  return (
    <Shell role={role} name={name} subtitle={subtitle} signOutAction={signOut}>
      {children}
    </Shell>
  );
}
