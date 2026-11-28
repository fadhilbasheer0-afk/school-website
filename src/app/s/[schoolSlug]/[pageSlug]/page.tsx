import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSchoolPages, getTenantUrl, resolveTenant } from "@/lib/tenant";

// Dynamic import of standard page components
import AboutPage from "@/app/about/page";
import AcademicsPage from "@/app/academics/page";
import AdmissionsPage from "@/app/admissions/page";
import ContactPage from "@/app/contact/page";
import EventsPage from "@/app/events/page";
import FacilitiesPage from "@/app/facilities/page";
import FacultyPage from "@/app/faculty/page";
import GalleryPage from "@/app/gallery/page";
import NewsPage from "@/app/news/page";
import ActivitiesPage from "@/app/activities/page";
import CustomPageView from "@/app/p/[slug]/page";

interface PageProps {
  params: Promise<{ schoolSlug: string; pageSlug: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { schoolSlug, pageSlug } = await params;
  const tenant = await resolveTenant({ slug: schoolSlug });
  if (!tenant.isActive) return { title: "School Not Found" };

  const standardTitles: Record<string, string> = {
    about: "About Us",
    academics: "Academics",
    admissions: "Admissions & Enrollment",
    contact: "Contact Us",
    events: "School Events & Calendar",
    facilities: "Campus Facilities",
    faculty: "Faculty & Staff Directory",
    gallery: "Campus Photo Gallery",
    news: "News & Announcements",
    activities: "Activities & Student Life",
  };

  const pages = await getSchoolPages(tenant.id);
  const page = pages.find((item) => item.slug === pageSlug || item.pageKey === pageSlug);

  const title = page?.title || standardTitles[pageSlug] || "School Page";
  const description =
    page?.metaDescription ||
    page?.heroDescription ||
    `${title} at ${tenant.name}`;

  return {
    title: `${title} | ${tenant.name}`,
    description,
    openGraph: {
      title: `${title} | ${tenant.name}`,
      description,
      siteName: tenant.name,
    },
  };
}

export default async function DynamicTenantPage({ params }: PageProps) {
  const { schoolSlug, pageSlug } = await params;
  const tenant = await resolveTenant({ slug: schoolSlug });
  if (!tenant.isActive) notFound();

  // 1. Check standard core modules
  switch (pageSlug.toLowerCase()) {
    case "about":
      return <AboutPage />;
    case "academics":
      return <AcademicsPage />;
    case "admissions":
      return <AdmissionsPage />;
    case "contact":
      return <ContactPage />;
    case "events":
      return <EventsPage />;
    case "facilities":
      return <FacilitiesPage />;
    case "faculty":
      return <FacultyPage />;
    case "gallery":
      return <GalleryPage />;
    case "news":
      return <NewsPage />;
    case "activities":
      return <ActivitiesPage />;
  }

  // 2. Check school page configs & custom pages
  const pages = await getSchoolPages(tenant.id);
  const page = pages.find((item) => item.slug === pageSlug || item.pageKey === pageSlug);

  // If it's a registered custom page or page config, render custom page view
  try {
    return <CustomPageView params={Promise.resolve({ slug: pageSlug })} />;
  } catch {
    // If not found as custom page
  }

  if (!page || !page.isEnabled) notFound();

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-24 md:px-8">
      <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-amber-600">
        {tenant.name}
      </p>
      <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">
        {page.heroTitle || page.title}
      </h1>
      {page.heroDescription && (
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
          {page.heroDescription}
        </p>
      )}
      <Link
        href={getTenantUrl(tenant, "/")}
        className="mt-8 w-fit font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
      >
        Return to home
      </Link>
    </section>
  );
}
