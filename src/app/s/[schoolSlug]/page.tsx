import React from "react";
import Home from "@/app/page";

interface Props {
  params: Promise<{ schoolSlug: string }>;
}

export default async function SchoolHomePage({ params }: Props) {
  const { schoolSlug } = await params;
  return <Home tenantSlug={schoolSlug} />;
}
