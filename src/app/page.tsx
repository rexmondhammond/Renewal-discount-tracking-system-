import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Desk from "@/components/Desk";

export const dynamic = "force-dynamic";

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const fullName = (user.user_metadata?.full_name as string | undefined) ?? null;
  const { data: officer } = await supabase.rpc("claim_officer", { p_name: fullName });
  if (!officer) redirect("/pending");
  if (officer.active === false) redirect("/pending?reason=inactive");

  return (
    <Desk
      me={{
        id: officer.id as string,
        name: officer.name as string,
        role: officer.role as "officer" | "head" | "cao" | "admin",
        email: user.email ?? "",
      }}
    />
  );
}
