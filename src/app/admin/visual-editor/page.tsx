import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/auth";
import { resolveTenant, getSchoolHomepageSections, getSchoolPages } from "@/lib/tenant";
import {
  getHomeStats,
  getHeroSlides,
  getAnnouncements,
  getEvents,
  getAchievements,
  getFacilities,
  getTeachers,
  getGalleryImages,
  getAboutSections,
  getAcademicData,
  getSchoolSettings,
} from "@/lib/content";
import { VisualWebsiteEditor } from "@/components/admin/visual-editor/VisualWebsiteEditor";

export const metadata: Metadata = {
  title: "Live Visual Website Editor",
};

export default async function VisualEditorPage({
  searchParams,
}: {
  searchParams?: Promise<{ schoolId?: string }>;
}) {
  const session = await requireAdmin();
  const sp = searchParams ? await searchParams : {};
  const targetSchoolId = sp.schoolId || session.schoolId || undefined;

  const tenant = await resolveTenant(targetSchoolId ? { id: targetSchoolId } : undefined);

  const [
    sections,
    stats,
    heroSlides,
    announcements,
    events,
    achievements,
    facilities,
    teachers,
    galleryImages,
    aboutSections,
    academicData,
    settings,
    pages,
  ] = await Promise.all([
    getSchoolHomepageSections(tenant.id),
    getHomeStats(tenant.id),
    getHeroSlides(tenant.id),
    getAnnouncements(undefined, tenant.id),
    getEvents(tenant.id),
    getAchievements(tenant.id),
    getFacilities(undefined, tenant.id),
    getTeachers(undefined, tenant.id),
    getGalleryImages(undefined, tenant.id),
    getAboutSections(tenant.id),
    getAcademicData(tenant.id),
    getSchoolSettings(tenant.id),
    getSchoolPages(tenant.id),
  ]);

  return (
    <VisualWebsiteEditor
      tenant={tenant}
      initialPages={pages}
      initialSections={sections}
      initialStats={stats}
      initialHeroSlides={heroSlides}
      initialAnnouncements={announcements.map((a) => ({
        id: a.id,
        title: a.title,
        category: a.category,
        summary: a.summary,
        date: a.date,
        image: a.image,
      }))}
      initialEvents={events.map((e) => ({
        id: e.id,
        title: e.title,
        startDate: e.startDate,
        venue: e.venue,
        time: `${e.startTime} – ${e.endTime}`,
      }))}
      initialAchievements={achievements.map((ac) => ({
        id: ac.id,
        title: ac.title,
        category: ac.category,
        description: ac.description,
      }))}
      initialFacilities={facilities.map((f) => ({
        id: f.id,
        title: f.title,
        description: f.description,
        mainImage: f.mainImage,
      }))}
      initialTeachers={teachers.map((t) => ({
        id: t.id,
        name: t.name,
        role: t.role,
        department: t.department,
        education: t.education,
        bio: t.bio,
      }))}
      initialGalleryImages={galleryImages.map((g) => ({
        id: g.id,
        src: g.src,
        caption: g.caption || g.alt,
        category: g.category,
      }))}
      initialAboutSections={aboutSections}
      initialAcademicData={academicData}
      initialSettings={settings}
    />
  );
}
