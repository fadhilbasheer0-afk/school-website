import type { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = {
  title: "Platform Super Admin Sign In",
  robots: { index: false, follow: false },
};

export default function PlatformAdminLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-slate-950">
      <AdminLoginForm initialRole="platform" next="/platform-admin" />
    </div>
  );
}
