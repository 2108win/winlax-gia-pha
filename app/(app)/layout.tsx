import { redirect } from "next/navigation";
import { AppShell } from "@/components/app/app-shell";
import { getProfile, requireUser } from "@/lib/auth/session";

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const profile = await getProfile(user.id);

  if (profile && !profile.has_app_password) {
    redirect("/auth/set-password");
  }

  return <AppShell>{children}</AppShell>;
}
