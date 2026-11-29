import React from "react";
import type { Metadata } from "next";
import Home from "@/app/page";
import { resolveTenant } from "@/lib/tenant";

interface Props {
  params: Promise<{ schoolSlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { schoolSlug } = await params;
  const tenant = await resolveTenant({ slug: schoolSlug });
  return {
    title: `${tenant.name} | ${tenant.motto || "Excellence in Education"}`,
    description: tenant.motto || `${tenant.name} provides modern academic pathways and leadership development.`,
  };
}

export default async function SchoolHomePage({ params }: Props) {
  const { schoolSlug } = await params;
  return <Home tenantSlug={schoolSlug} />;
}
