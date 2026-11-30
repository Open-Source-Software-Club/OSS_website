import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const instant = false;

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/login");
  }

  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) {
    redirect("/login");
  }

  const permission = await supabase.rpc("has_permission", { required_permission: "admin.access" });
  if (permission.error || !permission.data) {
    redirect("/dashboard");
  }

  return <>{children}</>;
}
