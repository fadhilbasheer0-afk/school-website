"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogIn, GraduationCap, AlertCircle, School, ShieldCheck, LogOut, ArrowRight, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FormField, Input } from "@/components/ui/Form";
import { createClient } from "@/lib/supabase/client";

interface AdminLoginFormProps {
  next?: string;
  initialRole?: "school" | "platform";
}

/**
 * Universal & dedicated login form for School Admins and Platform Super Admins.
 */
export const AdminLoginForm: React.FC<AdminLoginFormProps> = ({
  next,
  initialRole = "school",
}) => {
  const router = useRouter();
  const [roleTab, setRoleTab] = useState<"school" | "platform">(initialRole);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    async function checkCurrentUser() {
      try {
        const supabase = createClient();
        const { data } = await supabase.auth.getUser();
        if (data.user?.email) {
          setCurrentUserEmail(data.user.email);
        }
      } catch {
        // Ignore
      }
    }
    checkCurrentUser();
  }, []);

  const handleSignOutCurrent = async () => {
    setIsSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setCurrentUserEmail(null);
      setError("");
      router.refresh();
    } catch {
      // Ignore
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const supabase = createClient();

      // Sign out any active previous session first to ensure clean state
      if (currentUserEmail) {
        await supabase.auth.signOut();
      }

      const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        throw signInError;
      }

      let destination = next;
      if (!destination || destination === "/admin" || destination === "/platform-admin") {
        const { data: profile } = await supabase
          .from("profiles")
          .select("is_platform_admin")
          .eq("id", authData.user?.id)
          .maybeSingle();

        if (profile?.is_platform_admin) {
          destination = "/platform-admin";
        } else {
          destination = "/admin";
        }
      }

      router.push(destination);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Sign in failed. Please check your credentials and try again."
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-8 md:p-10">
      {/* Existing Active Session Alert */}
      {currentUserEmail && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex flex-col gap-2.5">
          <div className="flex items-center gap-2 font-bold text-amber-400">
            <UserCheck className="w-4 h-4" />
            <span>Currently Signed In</span>
          </div>
          <p className="text-slate-300">
            Logged in as <span className="font-semibold text-white">{currentUserEmail}</span>.
          </p>
          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleSignOutCurrent}
              disabled={isSigningOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 font-bold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isSigningOut ? "Signing Out..." : "Sign Out to Switch"}</span>
            </button>
            <button
              type="button"
              onClick={() => router.push("/platform-admin")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white font-semibold transition-colors"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* Role Switcher Tabs */}
      <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 mb-6">
        <button
          type="button"
          onClick={() => {
            setRoleTab("school");
            setError("");
          }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all ${
            roleTab === "school"
              ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
              : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          }`}
        >
          <School className="w-4 h-4 text-amber-500" />
          <span>School Admin</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setRoleTab("platform");
            setError("");
          }}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-all ${
            roleTab === "platform"
              ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
              : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-amber-500" />
          <span>Super Admin</span>
        </button>
      </div>

      {/* Header Info */}
      <div className="flex flex-col items-center mb-6 text-center">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center text-slate-950 font-black shadow-md mb-3">
          {roleTab === "school" ? (
            <School className="w-6 h-6" />
          ) : (
            <ShieldCheck className="w-6 h-6" />
          )}
        </div>
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
          {roleTab === "school" ? "School Administrator Sign In" : "Platform Super Admin Sign In"}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs leading-relaxed">
          {roleTab === "school"
            ? "Sign in to customize and manage your school's website, pages, numbers, and content."
            : "Sign in to provision institutions, manage platform users, and oversee subscriptions."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 text-xs text-red-400 bg-red-950/30 border border-red-900/50 rounded-xl"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <FormField label={roleTab === "school" ? "School Admin Email" : "Super Admin Email"} id="email">
          <Input
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={roleTab === "school" ? "admin@yourschool.edu" : "fadhilbasheer0@gmail.com"}
            required
          />
        </FormField>

        <FormField label="Password" id="password">
          <Input
            type="password"
            id="password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
        </FormField>

        <div className="text-right">
          <Link
            href="/admin/forgot-password"
            className="text-xs font-semibold text-amber-500 hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          variant="primary"
          className="w-full justify-center py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
          isLoading={isSubmitting}
          leftIcon={<LogIn className="w-4 h-4" />}
        >
          {roleTab === "school" ? "Sign In as School Admin" : "Sign In as Super Admin"}
        </Button>
      </form>
    </div>
  );
};
