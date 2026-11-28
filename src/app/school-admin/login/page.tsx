import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "School Admin Sign In | School Website CMS",
  robots: { index: false, follow: false },
};

export default function SchoolAdminLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-slate-950">
      <AdminLoginForm initialRole="school" next="/admin" />
    </div>
  );
}
