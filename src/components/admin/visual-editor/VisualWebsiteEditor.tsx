"use client";

import React, { useState, useTransition, useRef } from "react";
import Link from "next/link";
import {
  Sparkles,
  Edit3,
  Trash2,
  Plus,
  Eye,
  EyeOff,
  Camera,
  Upload,
  Check,
  X,
  ArrowRight,
  ArrowLeft,
  LayoutDashboard,
  Layers,
  GraduationCap,
  Award,
  Users,
  Trophy,
  Star,
  Building,
  Calendar,
  Newspaper,
  Save,
  CheckCircle2,
  Clock,
  MapPin,
  Flame,
  Phone,
  Mail,
  Heart,
  Globe,
  Sliders,
  ChevronDown,
  BookOpen,
  Target,
  Shield,
  Lightbulb,
  FileText,
  Images,
  FolderOpen,
  RotateCcw,
  Loader2,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import {
  publishVisualEditor,
  saveInlineStat,
  deleteInlineStat,
  saveInlineHero,
  saveInlineContent,
  saveInlineSection,
  deleteInlineSection,
  saveInlineAnnouncement,
  deleteInlineAnnouncement,
  saveInlineEvent,
  deleteInlineEvent,
  saveInlineAchievement,
  deleteInlineAchievement,
  saveInlineFacility,
  deleteInlineFacility,
  saveInlineSchoolInfo,
  saveInlineTeacher,
  deleteInlineTeacher,
  saveInlineGalleryPhoto,
  deleteInlineGalleryPhoto,
  saveInlinePageHero,
  uploadVisualEditorImage,
  restoreDeletedItem,
} from "@/lib/admin/actions/visual-editor";
import { togglePageEnabled, togglePageInNav } from "@/lib/admin/actions/pages";
import { WEBSITE_TEMPLATES, type WebsiteTemplate, TEMPLATE_CATEGORIES } from "@/lib/templates";
import { applyWebsiteTemplate } from "@/lib/admin/actions/templates";
import type { TenantContext, HomepageSectionConfig, SchoolPageConfig } from "@/lib/tenant";
import type { SchoolSettings, AboutSection, AcademicData } from "@/lib/content";

export type VisualPageId =
  | "home"
  | "about"
  | "academics"
  | "faculty"
  | "facilities"
  | "gallery"
  | "news"
  | "contact"
  | "admissions";

interface DeletedItemTracker {
  id: string;
  type: "page" | "section" | "stat" | "announcement" | "teacher" | "facility" | "gallery" | "value" | "achievement" | "event";
  title: string;
  subtitle?: string;
  data?: any;
}

interface VisualEditorProps {
  tenant: TenantContext;
  initialPages?: SchoolPageConfig[];
  initialSections: HomepageSectionConfig[];
  initialStats: Array<{ id?: string; label?: string; value?: string; number?: string }>;
  initialHeroSlides: Array<{
    id?: string;
    title?: string;
    subtitle?: string;
    imageUrl?: string | null;
    ctaLabel?: string | null;
    ctaUrl?: string | null;
  }>;
  initialAnnouncements?: Array<{ id?: string; title: string; category?: string; date: string; summary: string; image?: string | null }>;
  initialEvents?: Array<{ id?: string; title: string; startDate?: string; day?: string; month?: string; venue: string; startTime?: string; time?: string }>;
  initialAchievements?: Array<{ id?: string; title: string; category?: string; description: string }>;
  initialFacilities?: Array<{ id?: string; title: string; description: string; mainImage?: string; image?: string | null }>;
  initialTeachers?: Array<{ id?: string; name: string; role?: string; department?: string; education?: string; bio?: string }>;
  initialGalleryImages?: Array<{ id?: string; src?: string | null; caption?: string; category?: string }>;
  initialAboutSections?: Record<string, AboutSection> | AboutSection[];
  initialAcademicData?: AcademicData;
  initialSettings?: SchoolSettings;
}

export const VisualWebsiteEditor: React.FC<VisualEditorProps> = ({
  tenant,
  initialPages = [],
  initialSections,
  initialStats,
  initialHeroSlides,
  initialAnnouncements = [],
  initialEvents = [],
  initialAchievements = [],
  initialFacilities = [],
  initialTeachers = [],
  initialGalleryImages = [],
  initialAboutSections,
  initialAcademicData,
  initialSettings,
}) => {
  // Current active page inside the visual editor
  const [activePage, setActivePage] = useState<VisualPageId>("home");
  const [isEditMode, setIsEditMode] = useState(true);
  const [isPending, startTransition] = useTransition();
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  // Pages & Navigation synchronization with Supabase
  const [pages, setPages] = useState<SchoolPageConfig[]>(initialPages);

  // Restore Elements Drawer / Modal
  const [isRestoreOpen, setIsRestoreOpen] = useState(false);
  const [deletedTrash, setDeletedTrash] = useState<DeletedItemTracker[]>([]);

  // Website Templates & Designs (30) Modal State
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [templateCategory, setTemplateCategory] = useState("All Templates");
  const [activeTemplateId, setActiveTemplateId] = useState<string>(tenant.theme.templateId || "classic-oxford");

  // Publish Status
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState(false);

  // Photo Upload State
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // School Identity state
  const [schoolInfo, setSchoolInfo] = useState({
    name: initialSettings?.schoolName || tenant.name,
    motto: initialSettings?.tagline || tenant.motto || "Excellence in Learning & Character",
    phone: initialSettings?.contactPhone || tenant.phone || "+1 (555) 234-5678",
    email: initialSettings?.contactEmail || tenant.email || "admissions@school.edu",
    address: initialSettings?.contactAddress || tenant.address || "1200 Academy Blvd, Suite 100",
  });

  // Page Heros
  const [pageHeros, setPageHeros] = useState<Record<VisualPageId, { title: string; subtitle: string }>>({
    home: {
      title: initialHeroSlides[0]?.title || "Nurturing Minds, Inspiring Futures",
      subtitle: initialHeroSlides[0]?.subtitle || "A welcoming learning community where academic growth, character development, and global citizenship come together.",
    },
    about: {
      title: "Inspiring Growth, Leadership & Global Vision",
      subtitle: `Founded on the principles of academic rigor, character building, and inclusive leadership, ${tenant.name} prepares students for world-class universities and meaningful lives.`,
    },
    academics: {
      title: "Comprehensive Curriculum & Academic Pathways",
      subtitle: "From inquiry-led primary foundations to AP, Cambridge IGCSE, and IB Diploma rigor, our academic structure empowers independent critical thinkers.",
    },
    faculty: {
      title: "Our Distinguished Faculty & Leadership",
      subtitle: "Meet the passionate educators and mentors who bring scholarship, compassion, and innovation to our classrooms every day.",
    },
    facilities: {
      title: "World-Class Campus & State-of-the-Art Labs",
      subtitle: "Designed to inspire discovery, athleticism, creativity, and collaborative learning across all age levels.",
    },
    gallery: {
      title: "Campus Life & Community in Pictures",
      subtitle: "Glimpses of daily life, sporting championships, performing arts productions, and milestone celebrations at our school.",
    },
    news: {
      title: "School News, Bulletins & Announcements",
      subtitle: "Stay updated with recent academic achievements, student notices, and campus initiatives.",
    },
    contact: {
      title: "Get in Touch With Our Admissions Office",
      subtitle: "We welcome family inquiries, campus tour requests, and questions regarding enrollment.",
    },
    admissions: {
      title: "Join Our Learning Community for 2026–27",
      subtitle: "Our rolling admissions process is designed to be welcoming, transparent, and comprehensive for prospective families.",
    },
  });

  // Hero state
  const [heroSlide, setHeroSlide] = useState(
    initialHeroSlides[0] || {
      id: "hero-1",
      title: pageHeros.home.title,
      subtitle: pageHeros.home.subtitle,
      imageUrl: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1600&auto=format&fit=crop&q=80",
      ctaLabel: "Apply for Admission",
      ctaUrl: "/admissions",
    }
  );

  // Sections enabled/disabled
  const [sections, setSections] = useState(initialSections);

  // Key Numbers & Stats
  const [stats, setStats] = useState(
    initialStats.length > 0
      ? initialStats.map((s, idx) => ({
          id: s.id || `stat-${idx}`,
          value: s.value || s.number || "100+",
          label: s.label || "Achievement Metric",
        }))
      : [
          { id: "stat-1", value: "25+", label: "Years of Excellence" },
          { id: "stat-2", value: "1,200+", label: "Students Enrolled" },
          { id: "stat-3", value: "100%", label: "University Placement" },
          { id: "stat-4", value: "15:1", label: "Student–Teacher Ratio" },
          { id: "stat-5", value: "35+", label: "Nationalities" },
          { id: "stat-6", value: "40+", label: "Clubs & Activities" },
        ]
  );

  // Welcome / Principal Message Content
  const [welcomeContent, setWelcomeContent] = useState({
    title: "A Message from Our Principal",
    subtitle: "From the Office of the Principal",
    body: "At our school, we believe every student possesses unique potential waiting to be ignited. Our holistic educational curriculum pairs rigorous international academic frameworks with athletics, creative arts, and ethical leadership development.",
    authorName: "Dr. Eleanor Vance",
    authorTitle: "Head of School & Principal",
    imageUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&auto=format&fit=crop&q=80",
  });

  // Core Values (About Page)
  const [coreValues, setCoreValues] = useState([
    {
      id: "val-1",
      title: "Pursuit of Academic Excellence",
      description: "We set ambitious academic goals for every student and provide the personalized mentorship and tools needed to achieve them.",
    },
    {
      id: "val-2",
      title: "Integrity, Respect & Moral Courage",
      description: "Honesty, empathy, and mutual respect form the foundation of our campus community in every classroom and playing field.",
    },
    {
      id: "val-3",
      title: "Innovation & Inquiry-Based Learning",
      description: "We foster curiosity, critical problem solving, and technological literacy to prepare students for an evolving global landscape.",
    },
    {
      id: "val-4",
      title: "Compassion, Service & Ethical Leadership",
      description: "Students participate actively in environmental stewardship, volunteerism, and social responsibility initiatives.",
    },
  ]);

  // Academic Programs / Grade Divisions
  const [academicDivisions, setAcademicDivisions] = useState([
    {
      id: "div-1",
      division: "Primary Years Programme",
      grades: "Grades 1 – 5",
      ageRange: "Ages 6 – 11",
      focus: "Foundations of Literacy, STEM & Inquiry",
      description: "Child-centered, experiential learning that develops fundamental numeracy, reading fluency, and curiosity.",
    },
    {
      id: "div-2",
      division: "Middle School Programme",
      grades: "Grades 6 – 8",
      ageRange: "Ages 11 – 14",
      focus: "Critical Thinking, Exploratory Labs & Languages",
      description: "Deepening conceptual understanding across sciences, world literature, mathematics, and the creative arts.",
    },
    {
      id: "div-3",
      division: "High School & Pre-University",
      grades: "Grades 9 – 12",
      ageRange: "Ages 14 – 18",
      focus: "Advanced Placement, Cambridge & IB Diploma",
      description: "Rigorous university-preparatory coursework, independent research extended essays, and portfolio development.",
    },
  ]);

  // Faculty Members
  const [teachers, setTeachers] = useState(
    initialTeachers.length > 0
      ? initialTeachers.map((t, idx) => ({
          id: t.id || `tea-${idx}`,
          name: t.name,
          role: t.role || "Faculty Member",
          department: t.department || "Humanities",
          education: t.education || "M.Ed. Curriculum & Instruction",
          bio: t.bio || "Dedicated educator with over a decade of teaching and mentoring experience.",
          image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&auto=format&fit=crop&q=80",
        }))
      : [
          {
            id: "tea-1",
            name: "Dr. Margaret Whitfield",
            role: "Principal & Head of School",
            department: "Leadership",
            education: "Ed.D. Educational Leadership — Columbia University",
            bio: "Twenty years of international school leadership experience with a dedication to student welfare.",
            image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&auto=format&fit=crop&q=80",
          },
          {
            id: "tea-2",
            name: "Prof. Arthur Pendelton",
            role: "Head of Science & Robotics",
            department: "STEM",
            education: "M.Sc. Physics — Oxford University",
            bio: "Mentors our national Olympiad robotics team and coordinates experimental science fairs.",
            image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80",
          },
          {
            id: "tea-3",
            name: "Sarah Al-Mansoor",
            role: "Dean of Humanities & Literature",
            department: "Humanities",
            education: "M.A. English Literature — Cambridge University",
            bio: "Passionate about world literature, debate club guidance, and creative writing publications.",
            image: "https://images.unsplash.com/photo-1580894732444-8ecded7900cd?w=800&auto=format&fit=crop&q=80",
          },
        ]
  );

  // Gallery Photos
  const [galleryImages, setGalleryImages] = useState(
    initialGalleryImages.length > 0
      ? initialGalleryImages.map((g, idx) => ({
          id: g.id || `pho-${idx}`,
          src: g.src || "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&auto=format&fit=crop&q=80",
          caption: g.caption || "Campus Activity",
          category: g.category || "Campus Life",
        }))
      : [
          { id: "pho-1", src: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80", caption: "Students collaborating in library", category: "Academics" },
          { id: "pho-2", src: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=800&auto=format&fit=crop&q=80", caption: "Science Robotics Fair demonstration", category: "STEM" },
          { id: "pho-3", src: "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=800&auto=format&fit=crop&q=80", caption: "Interschool Swimming Championship", category: "Athletics" },
          { id: "pho-4", src: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800&auto=format&fit=crop&q=80", caption: "Annual Autumn Drama Festival", category: "Arts" },
        ]
  );

  // Admissions Steps
  const [admissionsSteps, setAdmissionsSteps] = useState([
    { id: "step-1", stepNum: "01", title: "Submit Online Inquiry", desc: "Complete our quick inquiry form with basic student details and previous transcripts." },
    { id: "step-2", stepNum: "02", title: "Campus Tour & Meet the Dean", desc: "Experience our campus facilities first-hand and attend an informal counselor orientation." },
    { id: "step-3", stepNum: "03", title: "Assessment & Interactive Session", desc: "An age-appropriate evaluation in language, numeracy, and student inquiry." },
    { id: "step-4", stepNum: "04", title: "Formal Acceptance & Enrollment", desc: "Receive your enrollment offer package and complete registration with our registrar." },
  ]);

  // Announcements
  const [announcements, setAnnouncements] = useState(
    initialAnnouncements.length > 0
      ? initialAnnouncements.map((a, idx) => ({
          id: a.id || `ann-${idx}`,
          title: a.title,
          category: a.category || "Academic",
          summary: a.summary,
          date: a.date || "Aug 2026",
          image: a.image || "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80",
        }))
      : [
          {
            id: "ann-1",
            title: "Students Achieve Top Ranks in National Merit Scholarship",
            category: "Academic",
            summary: "Fifteen of our graduating seniors have been named semi-finalists in the 2026 National Merit Scholarship program, placing them in the top 1% nationwide.",
            date: "Aug 05, 2026",
            image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80",
          },
          {
            id: "ann-2",
            title: "Annual Campus Science & Tech Fair — Registration Opens Aug 15",
            category: "Science & STEM",
            summary: "Individual and team projects in environmental engineering, robotics, and software development are welcome. Grand prizes include college-level lab sponsorships.",
            date: "Aug 02, 2026",
            image: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=800&auto=format&fit=crop&q=80",
          },
          {
            id: "ann-3",
            title: "Eco-Ambassadors Launch Biodiversity Audit of Campus Grounds",
            category: "Community",
            summary: "Our student-led environmental club begins a semester-long survey of native flora and fauna to inform sustainable landscaping policies.",
            date: "Jul 28, 2026",
            image: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=800&auto=format&fit=crop&q=80",
          },
        ]
  );

  // Events Calendar
  const [events, setEvents] = useState(
    initialEvents.length > 0
      ? initialEvents.map((e, idx) => ({
          id: e.id || `ev-${idx}`,
          title: e.title,
          day: e.day || "15",
          month: e.month || "AUG",
          time: e.time || e.startTime || "09:00 AM – 12:00 PM",
          venue: e.venue || "Main Auditorium",
        }))
      : [
          { id: "ev-1", title: "Parent–Teacher Orientation", day: "12", month: "AUG", time: "09:00 AM – 12:00 PM", venue: "Main Auditorium" },
          { id: "ev-2", title: "Inter-School Sports Gala", day: "25", month: "AUG", time: "08:00 AM – 04:00 PM", venue: "Sports Complex" },
          { id: "ev-3", title: "Autumn Music & Drama Festival", day: "07", month: "SEP", time: "06:30 PM – 09:30 PM", venue: "Fine Arts Center" },
        ]
  );

  // Achievements State
  const [achievements, setAchievements] = useState(
    initialAchievements.length > 0
      ? initialAchievements.map((a, idx) => ({
          id: a.id || `ach-${idx}`,
          title: a.title,
          category: a.category || "Academic Excellence",
          description: a.description,
        }))
      : [
          {
            id: "ach-1",
            title: "National Science Olympiad — Gold Medal",
            category: "Academic Excellence",
            description: "Grade 11 students secured first place in chemistry and physics at the 2026 National Science Olympiad.",
          },
          {
            id: "ach-2",
            title: "IB Diploma — 98% Pass Rate",
            category: "College Placement",
            description: "Our graduating class achieved a 98% pass rate in the International Baccalaureate Diploma Programme.",
          },
          {
            id: "ach-3",
            title: "State Swimming Championship — 5 Gold Medals",
            category: "Athletics",
            description: "Our varsity swim team won five individual gold medals and team silver at the State Interschool Championships.",
          },
        ]
  );

  // Admissions CTA Banner Content
  const [admissionsCta, setAdmissionsCta] = useState({
    title: "Join Our Vibrant Learning Community",
    subtitle: "Applications for the upcoming 2026–27 academic year are now open across all grade divisions.",
    ctaLabel: "Apply for Admission",
    ctaUrl: "/admissions",
  });

  // Facilities
  const [facilities, setFacilities] = useState(
    initialFacilities.length > 0
      ? initialFacilities.map((f, idx) => ({
          id: f.id || `fac-${idx}`,
          title: f.title,
          description: f.description,
          image: f.mainImage || f.image || "https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80",
        }))
      : [
          {
            id: "fac-1",
            title: "STEM & Robotics Innovation Lab",
            description: "3D printers, automated electronics benches, and Arduino stations for hands-on engineering projects.",
            image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80",
          },
          {
            id: "fac-2",
            title: "Digital Research Library & Media Suite",
            description: "Over 35,000 volumes plus high-speed computer terminals, private study pods, and multimedia collaboration zones.",
            image: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=800&auto=format&fit=crop&q=80",
          },
          {
            id: "fac-3",
            title: "Olympic Aquatic Center",
            description: "A heated 10-lane semi-olympic swimming pool with diving boards, spectator seating, and safety surveillance.",
            image: "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=800&auto=format&fit=crop&q=80",
          },
          {
            id: "fac-4",
            title: "Performing Arts Auditorium",
            description: "A 600-seat theater with professional lighting rigs, digital sound mixing, and backstage dressing suites.",
            image: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800&auto=format&fit=crop&q=80",
          },
        ]
  );

  // Modal State
  const [activeModal, setActiveModal] = useState<{
    type: "text" | "stat" | "image" | "teacher" | "gallery" | "announcement" | "event" | "facility" | "school_info" | "page_hero" | "value_card" | "division_card" | "step_card" | "achievement" | "admissions_cta";
    target: string;
    label: string;
    val1: string;
    val2?: string;
    val3?: string;
  } | null>(null);

  const [inputVal1, setInputVal1] = useState("");
  const [inputVal2, setInputVal2] = useState("");
  const [inputVal3, setInputVal3] = useState("");

  const flashSaved = (msg = "Changes saved to website!") => {
    setSaveNotice(msg);
    setTimeout(() => setSaveNotice(null), 3500);
  };

  const openEditor = (
    type: "text" | "stat" | "image" | "teacher" | "gallery" | "announcement" | "event" | "facility" | "school_info" | "page_hero" | "value_card" | "division_card" | "step_card" | "achievement" | "admissions_cta",
    target: string,
    label: string,
    val1: string = "",
    val2: string = "",
    val3: string = ""
  ) => {
    if (!isEditMode) return;
    setActiveModal({ type, target, label, val1, val2, val3 });
    setInputVal1(val1);
    setInputVal2(val2);
    setInputVal3(val3);
    setUploadSuccess(false);
  };

  // Publish all visual changes live to public website
  const handlePublish = () => {
    setIsPublishing(true);
    startTransition(async () => {
      try {
        const res = await publishVisualEditor(tenant.id);
        if (res.ok) {
          setPublishSuccess(true);
          flashSaved("✓ All changes published live! Visible to all public visitors now.");
          setTimeout(() => setPublishSuccess(false), 5000);
        } else {
          alert(res.error || "Failed to publish changes.");
        }
      } catch (err: any) {
        alert(err.message || "Failed to publish changes.");
      } finally {
        setIsPublishing(false);
      }
    });
  };

  // Handle Photo File Upload
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadSuccess(false);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await uploadVisualEditorImage(formData);

      if (res.ok && res.data?.url) {
        setInputVal1(res.data.url);
        setUploadSuccess(true);
        flashSaved("Photo uploaded successfully!");
      } else {
        alert(res.error || "Failed to upload photo. Please verify connection.");
      }
    } catch (err: any) {
      alert(err.message || "Photo upload failed.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveModal = () => {
    if (!activeModal) return;

    startTransition(async () => {
      // 1. Page Hero titles & subtitles
      if (activeModal.type === "page_hero") {
        setPageHeros((prev) => ({
          ...prev,
          [activePage]: { title: inputVal1, subtitle: inputVal2 },
        }));
        if (activePage === "home") {
          setHeroSlide((prev) => ({ ...prev, title: inputVal1, subtitle: inputVal2 }));
          await saveInlineHero({ id: heroSlide.id, title: inputVal1, subtitle: inputVal2 });
        } else {
          await saveInlinePageHero({ page_key: activePage, hero_title: inputVal1, hero_description: inputVal2 });
        }
        flashSaved(`${activePage.toUpperCase()} page headline saved!`);
      }

      // 2. School Identity
      if (activeModal.type === "school_info") {
        setSchoolInfo((prev) => ({
          ...prev,
          name: inputVal1,
          motto: inputVal2,
          phone: inputVal3 || prev.phone,
        }));
        await saveInlineSchoolInfo({ name: inputVal1, motto: inputVal2, phone: inputVal3 });
        flashSaved("School identity updated!");
      }

      // 3. Stats
      if (activeModal.type === "stat") {
        const statId = activeModal.target;
        if (statId === "new") {
          const res = await saveInlineStat({ value: inputVal1, label: inputVal2, sort_order: stats.length + 1 });
          setStats((prev) => [...prev, { id: res.data?.id || `new-${Date.now()}`, value: inputVal1, label: inputVal2 }]);
          flashSaved("Added new statistic!");
        } else {
          await saveInlineStat({ id: statId, value: inputVal1, label: inputVal2 });
          setStats((prev) => prev.map((s) => (s.id === statId ? { ...s, value: inputVal1, label: inputVal2 } : s)));
          flashSaved("Statistic updated!");
        }
      }

      // 4. Hero Banner Slide
      if (activeModal.target === "hero_image") {
        setHeroSlide((prev) => ({ ...prev, imageUrl: inputVal1 }));
        await saveInlineHero({ id: heroSlide.id, title: heroSlide.title || "", image_url: inputVal1 });
        flashSaved("Hero photo updated!");
      }
      if (activeModal.target === "hero_btn") {
        setHeroSlide((prev) => ({ ...prev, ctaLabel: inputVal1, ctaUrl: inputVal2 }));
        await saveInlineHero({ id: heroSlide.id, title: heroSlide.title || "", cta_label: inputVal1, cta_url: inputVal2 });
        flashSaved("Hero button updated!");
      }

      // 5. Welcome Content
      if (activeModal.target === "welcome_title") {
        setWelcomeContent((prev) => ({ ...prev, title: inputVal1 }));
        await saveInlineContent({ section_key: "principal", title: inputVal1, body: welcomeContent.body });
        flashSaved("Welcome title saved!");
      }
      if (activeModal.target === "welcome_body") {
        setWelcomeContent((prev) => ({ ...prev, body: inputVal1 }));
        await saveInlineContent({ section_key: "principal", title: welcomeContent.title, body: inputVal1 });
        flashSaved("Welcome letter saved!");
      }
      if (activeModal.target === "welcome_author") {
        setWelcomeContent((prev) => ({ ...prev, authorName: inputVal1, authorTitle: inputVal2 }));
        flashSaved("Principal designation saved!");
      }
      if (activeModal.target === "welcome_image") {
        setWelcomeContent((prev) => ({ ...prev, imageUrl: inputVal1 }));
        await saveInlineContent({ section_key: "principal", title: welcomeContent.title, image_url: inputVal1 });
        flashSaved("Principal photo saved!");
      }

      // 6. Values (About Page)
      if (activeModal.type === "value_card") {
        const id = activeModal.target;
        if (id === "new") {
          setCoreValues((prev) => [...prev, { id: `val-${Date.now()}`, title: inputVal1, description: inputVal2 }]);
          flashSaved("Added new core value!");
        } else {
          setCoreValues((prev) => prev.map((v) => (v.id === id ? { ...v, title: inputVal1, description: inputVal2 } : v)));
          flashSaved("Core value saved!");
        }
      }

      // 7. Academic Programs
      if (activeModal.type === "division_card") {
        const id = activeModal.target;
        if (id === "new") {
          setAcademicDivisions((prev) => [
            ...prev,
            { id: `div-${Date.now()}`, division: inputVal1, grades: inputVal2, ageRange: "All Ages", focus: inputVal3 || "Academic Specialization", description: inputVal3 },
          ]);
          flashSaved("Added new academic programme!");
        } else {
          setAcademicDivisions((prev) =>
            prev.map((d) => (d.id === id ? { ...d, division: inputVal1, grades: inputVal2, focus: inputVal3, description: inputVal3 } : d))
          );
          flashSaved("Academic programme saved!");
        }
      }

      // 8. Teachers (Faculty Page)
      if (activeModal.type === "teacher") {
        const id = activeModal.target;
        if (id === "new") {
          const res = await saveInlineTeacher({ name: inputVal1, role: inputVal2, qualifications: inputVal3 });
          setTeachers((prev) => [
            ...prev,
            {
              id: res.data?.id || `tea-${Date.now()}`,
              name: inputVal1,
              role: inputVal2 || "Faculty Member",
              department: "Academics",
              education: inputVal3 || "M.Ed. Educational Leadership",
              bio: "Dedicated faculty mentor committed to academic excellence.",
              image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&auto=format&fit=crop&q=80",
            },
          ]);
          flashSaved("Added new faculty member!");
        } else {
          await saveInlineTeacher({ id, name: inputVal1, role: inputVal2, qualifications: inputVal3 });
          setTeachers((prev) => prev.map((t) => (t.id === id ? { ...t, name: inputVal1, role: inputVal2, education: inputVal3 } : t)));
          flashSaved("Faculty details saved!");
        }
      }

      // 9. Facilities
      if (activeModal.type === "facility") {
        const id = activeModal.target;
        if (id === "new") {
          const res = await saveInlineFacility({ title: inputVal1, description: inputVal2, image_url: inputVal3 });
          setFacilities((prev) => [
            ...prev,
            { id: res.data?.id || `fac-${Date.now()}`, title: inputVal1, description: inputVal2, image: inputVal3 || "https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80" },
          ]);
          flashSaved("Added new campus facility!");
        } else {
          await saveInlineFacility({ id, title: inputVal1, description: inputVal2, image_url: inputVal3 });
          setFacilities((prev) => prev.map((f) => (f.id === id ? { ...f, title: inputVal1, description: inputVal2, image: inputVal3 || f.image } : f)));
          flashSaved("Facility saved!");
        }
      }

      // 10. Gallery Photos
      if (activeModal.type === "gallery") {
        const id = activeModal.target;
        if (id === "new") {
          const res = await saveInlineGalleryPhoto({ title: inputVal1, image_url: inputVal2, category: inputVal3 });
          setGalleryImages((prev) => [
            ...prev,
            { id: res.data?.id || `pho-${Date.now()}`, caption: inputVal1, src: inputVal2, category: inputVal3 || "Campus" },
          ]);
          flashSaved("Added photo to gallery!");
        } else {
          await saveInlineGalleryPhoto({ id, title: inputVal1, image_url: inputVal2, category: inputVal3 });
          setGalleryImages((prev) => prev.map((g) => (g.id === id ? { ...g, caption: inputVal1, src: inputVal2, category: inputVal3 } : g)));
          flashSaved("Photo saved!");
        }
      }

      // 11. Announcements
      if (activeModal.type === "announcement") {
        const id = activeModal.target;
        if (id === "new") {
          const res = await saveInlineAnnouncement({ title: inputVal1, category: inputVal2, summary: inputVal3 });
          setAnnouncements((prev) => [
            { id: res.data?.id || `ann-${Date.now()}`, title: inputVal1, category: inputVal2 || "Academic", summary: inputVal3, date: "Today", image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80" },
            ...prev,
          ]);
          flashSaved("Published announcement!");
        } else {
          await saveInlineAnnouncement({ id, title: inputVal1, category: inputVal2, summary: inputVal3 });
          setAnnouncements((prev) => prev.map((a) => (a.id === id ? { ...a, title: inputVal1, category: inputVal2, summary: inputVal3 } : a)));
          flashSaved("Announcement saved!");
        }
      }

      // 12. Admissions Step
      if (activeModal.type === "step_card") {
        const id = activeModal.target;
        setAdmissionsSteps((prev) => prev.map((s) => (s.id === id ? { ...s, title: inputVal1, desc: inputVal2 } : s)));
        flashSaved("Admission step updated!");
      }

      // 13. Achievements
      if (activeModal.type === "achievement") {
        const id = activeModal.target;
        if (id === "new") {
          const res = await saveInlineAchievement({ title: inputVal1, category: inputVal2 || "Academic", description: inputVal3 });
          setAchievements((prev) => [
            { id: res.data?.id || `ach-${Date.now()}`, title: inputVal1, category: inputVal2 || "Academic", description: inputVal3 },
            ...prev,
          ]);
          flashSaved("Achievement added to website!");
        } else {
          await saveInlineAchievement({ id, title: inputVal1, category: inputVal2, description: inputVal3 });
          setAchievements((prev) => prev.map((a) => (a.id === id ? { ...a, title: inputVal1, category: inputVal2, description: inputVal3 } : a)));
          flashSaved("Achievement updated!");
        }
      }

      // 14. Events
      if (activeModal.type === "event") {
        const id = activeModal.target;
        if (id === "new") {
          const res = await saveInlineEvent({ title: inputVal1, time: inputVal2, venue: inputVal3 });
          setEvents((prev) => [
            { id: res.data?.id || `ev-${Date.now()}`, title: inputVal1, time: inputVal2 || "09:00 AM – 12:00 PM", venue: inputVal3 || "Main Auditorium", day: "15", month: "SEP" },
            ...prev,
          ]);
          flashSaved("Event added to calendar!");
        } else {
          await saveInlineEvent({ id, title: inputVal1, time: inputVal2, venue: inputVal3 });
          setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, title: inputVal1, time: inputVal2, venue: inputVal3 } : e)));
          flashSaved("Event updated!");
        }
      }

      // 15. Admissions CTA Banner
      if (activeModal.type === "admissions_cta") {
        setAdmissionsCta({
          title: inputVal1,
          subtitle: inputVal2,
          ctaLabel: inputVal3 || "Apply for Admission",
          ctaUrl: "/admissions",
        });
        flashSaved("Admissions banner updated!");
      }

      setActiveModal(null);
    });
  };

  // Toggle Page Visibility from Visual Editor (Links directly to Supabase school_pages)
  const handleTogglePageVisibility = (pageKey: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const targetPage = pages.find((p) => p.pageKey === pageKey);
    const nextState = targetPage ? !targetPage.isEnabled : false;

    startTransition(async () => {
      await togglePageEnabled(pageKey, nextState);
      await togglePageInNav(pageKey, nextState);

      setPages((prev) =>
        prev.map((p) => (p.pageKey === pageKey ? { ...p, isEnabled: nextState, isInNav: nextState } : p))
      );

      if (!nextState) {
        setDeletedTrash((prev) => [
          ...prev,
          {
            id: pageKey,
            type: "page",
            title: targetPage?.title || pageKey,
            subtitle: `Page (${pageKey}) hidden from website`,
          },
        ]);
        flashSaved(`Page '${targetPage?.navLabel || pageKey}' hidden from website navigation.`);
      } else {
        flashSaved(`Page '${targetPage?.navLabel || pageKey}' restored to website navigation.`);
      }
    });
  };

  // Delete Handlers with Undo/Restore Tracking
  const handleDeleteItem = (
    type: "stat" | "teacher" | "facility" | "gallery" | "announcement" | "value" | "division" | "achievement" | "event",
    id: string,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to remove this item? (You can restore it anytime from the top dock)")) return;

    startTransition(async () => {
      if (type === "stat") {
        const found = stats.find((s) => s.id === id);
        await deleteInlineStat(id);
        setStats((prev) => prev.filter((s) => s.id !== id));
        if (found) {
          setDeletedTrash((prev) => [
            ...prev,
            { id, type: "stat", title: `${found.value} - ${found.label}`, subtitle: "Metric", data: found },
          ]);
        }
        flashSaved("Statistic removed (Available in Restore Drawer)!");
      } else if (type === "teacher") {
        const found = teachers.find((t) => t.id === id);
        await deleteInlineTeacher(id);
        setTeachers((prev) => prev.filter((t) => t.id !== id));
        if (found) {
          setDeletedTrash((prev) => [
            ...prev,
            { id, type: "teacher", title: found.name, subtitle: found.role, data: found },
          ]);
        }
        flashSaved("Faculty member removed (Available in Restore Drawer)!");
      } else if (type === "facility") {
        const found = facilities.find((f) => f.id === id);
        await deleteInlineFacility(id);
        setFacilities((prev) => prev.filter((f) => f.id !== id));
        if (found) {
          setDeletedTrash((prev) => [
            ...prev,
            { id, type: "facility", title: found.title, subtitle: "Campus Facility", data: found },
          ]);
        }
        flashSaved("Facility removed (Available in Restore Drawer)!");
      } else if (type === "gallery") {
        const found = galleryImages.find((g) => g.id === id);
        await deleteInlineGalleryPhoto(id);
        setGalleryImages((prev) => prev.filter((g) => g.id !== id));
        if (found) {
          setDeletedTrash((prev) => [
            ...prev,
            { id, type: "gallery", title: found.caption || "Photo", subtitle: "Gallery Image", data: found },
          ]);
        }
        flashSaved("Photo removed (Available in Restore Drawer)!");
      } else if (type === "announcement") {
        const found = announcements.find((a) => a.id === id);
        await deleteInlineAnnouncement(id);
        setAnnouncements((prev) => prev.filter((a) => a.id !== id));
        if (found) {
          setDeletedTrash((prev) => [
            ...prev,
            { id, type: "announcement", title: found.title, subtitle: found.category, data: found },
          ]);
        }
        flashSaved("Announcement removed (Available in Restore Drawer)!");
      } else if (type === "value") {
        const found = coreValues.find((v) => v.id === id);
        setCoreValues((prev) => prev.filter((v) => v.id !== id));
        if (found) {
          setDeletedTrash((prev) => [
            ...prev,
            { id, type: "value", title: found.title, subtitle: "Core Value", data: found },
          ]);
        }
        flashSaved("Core value removed!");
      } else if (type === "achievement") {
        const found = achievements.find((a) => a.id === id);
        await deleteInlineAchievement(id);
        setAchievements((prev) => prev.filter((a) => a.id !== id));
        if (found) {
          setDeletedTrash((prev) => [
            ...prev,
            { id, type: "achievement", title: found.title, subtitle: found.category, data: found },
          ]);
        }
        flashSaved("Achievement removed (Available in Restore Drawer)!");
      } else if (type === "event") {
        const found = events.find((e) => e.id === id);
        await deleteInlineEvent(id);
        setEvents((prev) => prev.filter((e) => e.id !== id));
        if (found) {
          setDeletedTrash((prev) => [
            ...prev,
            { id, type: "event", title: found.title, subtitle: found.venue, data: found },
          ]);
        }
        flashSaved("Event removed (Available in Restore Drawer)!");
      }
    });
  };

  // Restore Handler: Brings any deleted or hidden element back to the page!
  const handleRestoreItem = (item: DeletedItemTracker) => {
    startTransition(async () => {
      await restoreDeletedItem({ type: item.type as any, idOrKey: item.id });

      if (item.type === "page") {
        await togglePageEnabled(item.id, true);
        await togglePageInNav(item.id, true);
        setPages((prev) =>
          prev.map((p) => (p.pageKey === item.id ? { ...p, isEnabled: true, isInNav: true } : p))
        );
        flashSaved(`Restored page '${item.title}' to navigation!`);
      } else if (item.type === "stat" && item.data) {
        await saveInlineStat({ value: item.data.value, label: item.data.label });
        setStats((prev) => [...prev, item.data]);
        flashSaved(`Restored metric '${item.title}' to page!`);
      } else if (item.type === "teacher" && item.data) {
        await saveInlineTeacher({ name: item.data.name, role: item.data.role, qualifications: item.data.education });
        setTeachers((prev) => [...prev, item.data]);
        flashSaved(`Restored faculty '${item.title}'!`);
      } else if (item.type === "facility" && item.data) {
        await saveInlineFacility({ title: item.data.title, description: item.data.description, image_url: item.data.image });
        setFacilities((prev) => [...prev, item.data]);
        flashSaved(`Restored facility '${item.title}'!`);
      } else if (item.type === "announcement" && item.data) {
        await saveInlineAnnouncement({ title: item.data.title, category: item.data.category, summary: item.data.summary });
        setAnnouncements((prev) => [...prev, item.data]);
        flashSaved(`Restored announcement '${item.title}'!`);
      } else if (item.type === "value" && item.data) {
        setCoreValues((prev) => [...prev, item.data]);
        flashSaved(`Restored core value '${item.title}'!`);
      } else if (item.type === "achievement" && item.data) {
        await saveInlineAchievement({ title: item.data.title, category: item.data.category, description: item.data.description });
        setAchievements((prev) => [...prev, item.data]);
        flashSaved(`Restored achievement '${item.title}'!`);
      } else if (item.type === "event" && item.data) {
        await saveInlineEvent({ title: item.data.title, time: item.data.time, venue: item.data.venue });
        setEvents((prev) => [...prev, item.data]);
        flashSaved(`Restored event '${item.title}'!`);
      }

      setDeletedTrash((prev) => prev.filter((i) => i.id !== item.id));
    });
  };

  // Standard fallback pages if pages table is empty
  const defaultPageOrder: Array<{ id: VisualPageId; label: string }> = [
    { id: "home", label: "Home" },
    { id: "about", label: "About Us" },
    { id: "academics", label: "Academics" },
    { id: "faculty", label: "Faculty & Staff" },
    { id: "facilities", label: "Facilities" },
    { id: "gallery", label: "Photo Gallery" },
    { id: "news", label: "News & Bulletins" },
    { id: "contact", label: "Contact Us" },
    { id: "admissions", label: "Admissions" },
  ];

  // Dynamic Navigation: Filters by enabled status from Supabase school_pages!
  // If a page is disabled or hidden in the normal editor (/admin/pages), it disappears from here too!
  const visibleNavPages = defaultPageOrder.filter((p) => {
    if (p.id === "home") return true; // Home is always visible
    const match = pages.find((dbP) => dbP.pageKey === p.id);
    if (!match) return true; // default enabled
    return match.isEnabled !== false && match.isInNav !== false;
  });

  // Calculate hidden items count for badge
  const hiddenPagesCount = pages.filter((p) => p.isEnabled === false || p.isInNav === false).length;
  const totalHiddenCount = deletedTrash.length + hiddenPagesCount;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-800 dark:text-slate-200">
      {/* ────────────────────────────────────────────────────────── */}
      {/* 1. FLOATING LIVE VISUAL BUILDER TOP DOCK                   */}
      {/* ────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-md border-b border-amber-500/30 text-white shadow-2xl px-4 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Left: Branding & Page Switcher */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center text-slate-950 font-black shadow-md">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm text-white">{schoolInfo.name}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 uppercase tracking-widest shadow-sm">
                  Live Visual Editor
                </span>
                <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                  <Globe className="w-3.5 h-3.5 text-blue-400" />
                  <span>Public Site: {tenant.slug ? `/s/${tenant.slug}` : "/"}</span>
                </span>
              </div>
              <p className="text-[11px] text-amber-300/80">
                Viewing: <span className="font-bold text-white uppercase">{activePage}</span> page • Click any element to edit
              </p>
            </div>

            {/* Quick Page Jump Selector */}
            <div className="ml-2 hidden sm:flex items-center rounded-xl bg-slate-800 p-1 border border-slate-700">
              <span className="text-[10px] font-bold text-slate-400 px-2 uppercase">Page:</span>
              <select
                value={activePage}
                onChange={(e) => setActivePage(e.target.value as VisualPageId)}
                className="bg-slate-900 text-white text-xs font-bold rounded-lg px-2.5 py-1 border-0 focus:ring-1 focus:ring-amber-500 cursor-pointer"
              >
                {visibleNavPages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Center: Save Notification */}
          {saveNotice && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold animate-pulse">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{saveNotice}</span>
            </div>
          )}

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            {/* Save & Publish Changes Button */}
            <button
              type="button"
              onClick={handlePublish}
              disabled={isPublishing}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold shadow-lg transition-all ${
                publishSuccess
                  ? "bg-emerald-500 text-slate-950 ring-2 ring-emerald-400"
                  : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-900/40"
              } disabled:opacity-50`}
              title="Publish all changes live to the public website immediately"
            >
              {isPublishing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Publishing...</span>
                </>
              ) : publishSuccess ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Published Live!</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Save & Publish</span>
                </>
              )}
            </button>

            {/* View Live Public Website Link */}
            <a
              href={tenant.slug ? `/s/${tenant.slug}` : "/"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors shadow-sm"
              title={`Open live public website for ${tenant.name} in a new tab`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View Live Site</span>
              <ExternalLink className="w-3 h-3 opacity-80" />
            </a>

            {/* Restore Elements Button */}
            <button
              type="button"
              onClick={() => setIsRestoreOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-colors"
              title="View and restore deleted or hidden elements"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Restore</span>
              {totalHiddenCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black">
                  {totalHiddenCount}
                </span>
              )}
            </button>

            {/* 30+ Templates Selector Button */}
            <button
              type="button"
              onClick={() => setIsTemplatesOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-amber-500/10 hover:from-amber-500/30 hover:to-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-extrabold transition-all shadow-sm"
              title="Change Website Template & Design (30 Unique Styles)"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Templates (30)</span>
            </button>

            {/* Edit / Preview Toggle */}
            <div className="flex rounded-xl bg-slate-800 p-1 border border-slate-700">
              <button
                type="button"
                onClick={() => setIsEditMode(true)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  isEditMode ? "bg-amber-500 text-slate-950 shadow-md" : "text-slate-400 hover:text-white"
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setIsEditMode(false)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  !isEditMode ? "bg-white text-slate-950 shadow-md" : "text-slate-400 hover:text-white"
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Preview</span>
              </button>
            </div>

            {/* Contextual Quick Add Button */}
            {isEditMode && (
              <button
                type="button"
                onClick={() => {
                  if (activePage === "home") openEditor("stat", "new", "Add New Statistic", "100%", "Custom Metric");
                  else if (activePage === "about") openEditor("value_card", "new", "Add Core Value", "Inspiring Leadership", "Fostering collaboration and social responsibility.");
                  else if (activePage === "academics") openEditor("division_card", "new", "Add Academic Division", "Specialist Honours Programme", "Grades 11 – 12", "Intensive university preparation");
                  else if (activePage === "faculty") openEditor("teacher", "new", "Add Faculty Member", "Dr. Jane Doe", "Senior Lecturer", "Ph.D. Education");
                  else if (activePage === "facilities") openEditor("facility", "new", "Add Campus Facility", "Multimedia Studio", "Equipped for podcasting and digital broadcasting.");
                  else if (activePage === "gallery") openEditor("gallery", "new", "Add Photo to Gallery", "Campus Science Fair", "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=800&auto=format&fit=crop&q=80", "STEM");
                  else if (activePage === "news") openEditor("announcement", "new", "Publish Announcement", "Campus Event", "Academic", "Announcement summary");
                }}
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-500/30 text-xs font-bold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Item</span>
              </button>
            )}

            {/* Exit to Classic Admin */}
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors border border-slate-700"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Classic Admin</span>
            </Link>
          </div>
        </div>
      </header>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 2. LIVE WEBSITE HEADER / NAVBAR (SYNCED WITH SCHOOL_PAGES) */}
      {/* ────────────────────────────────────────────────────────── */}
      {/* ────────────────────────────────────────────────────────── */}
      {/* 2. EXACT ORIGINAL WEBSITE HEADER (SYNCED & LIVE-EDITABLE)  */}
      {/* ────────────────────────────────────────────────────────── */}
      <header className="w-full bg-white dark:bg-slate-950 border-b border-slate-100 dark:border-slate-900 sticky top-[49px] z-40 shadow-sm">
        {/* Top Utility Bar */}
        <div className="hidden lg:flex w-full bg-slate-950 text-slate-300 py-2 px-6 md:px-8 text-xs justify-between items-center border-b border-slate-900">
          <div className="flex items-center gap-6">
            <div
              onClick={() => openEditor("school_info", "phone", "Edit Contact Phone", schoolInfo.name, schoolInfo.motto, schoolInfo.phone)}
              className={`flex items-center gap-2 cursor-pointer ${isEditMode ? "hover:text-amber-400 p-0.5 rounded transition-colors" : ""}`}
              title="Click to edit contact phone"
            >
              <Phone className="w-3.5 h-3.5 text-amber-500" />
              <span>{schoolInfo.phone}</span>
            </div>
            <div
              onClick={() => openEditor("school_info", "email", "Edit Contact Email", schoolInfo.name, schoolInfo.motto, schoolInfo.phone)}
              className={`flex items-center gap-2 cursor-pointer ${isEditMode ? "hover:text-amber-400 p-0.5 rounded transition-colors" : ""}`}
              title="Click to edit contact email"
            >
              <Mail className="w-3.5 h-3.5 text-amber-500" />
              <span>{schoolInfo.email}</span>
            </div>
          </div>
          <div className="flex items-center gap-6 font-medium">
            <button
              type="button"
              onClick={() => setActivePage("admissions")}
              className={`hover:text-amber-400 transition-colors ${activePage === "admissions" ? "text-amber-400 font-bold" : "text-slate-300"}`}
            >
              Admissions Open 2026–27
            </button>
            <button
              type="button"
              onClick={() => setActivePage("news")}
              className={`hover:text-amber-400 transition-colors ${activePage === "news" ? "text-amber-400 font-bold" : "text-slate-300"}`}
            >
              News Bulletins
            </button>
            <button
              type="button"
              onClick={() => setActivePage("contact")}
              className={`hover:text-amber-400 transition-colors ${activePage === "contact" ? "text-amber-400 font-bold" : "text-slate-300"}`}
            >
              Contact Us
            </button>
          </div>
        </div>

        {/* Main Navbar */}
        <nav className="w-full py-4 px-6 md:px-8 flex items-center justify-between">
          {/* Logo & School Name */}
          <div
            onClick={() =>
              openEditor(
                "school_info",
                "identity",
                "Edit School Name, Motto & Contact",
                schoolInfo.name,
                schoolInfo.motto,
                schoolInfo.phone
              )
            }
            className={`flex items-center gap-3 cursor-pointer group ${
              isEditMode ? "p-1.5 rounded-2xl hover:ring-2 hover:ring-amber-500/80 transition-all" : ""
            }`}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-md text-lg"
              style={{ backgroundColor: tenant.theme.primaryColor || "#0f172a" }}
            >
              <GraduationCap className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-lg md:text-xl tracking-tight text-slate-900 dark:text-white leading-none">
                {schoolInfo.name}
              </span>
              <span
                className="text-[10px] uppercase font-semibold tracking-widest mt-1"
                style={{ color: tenant.theme.accentColor || "#d97706" }}
              >
                {schoolInfo.motto}
              </span>
            </div>
            {isEditMode && (
              <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold opacity-0 group-hover:opacity-100 transition-opacity ml-1">
                (Click to edit)
              </span>
            )}
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-6">
            {visibleNavPages.map((p) => {
              const isActive = activePage === p.id;
              return (
                <div key={p.id} className="relative group/navItem flex items-center">
                  <button
                    type="button"
                    onClick={() => setActivePage(p.id)}
                    className={`relative py-1.5 text-sm font-semibold tracking-wide transition-colors ${
                      isActive
                        ? "text-amber-600 dark:text-amber-400 font-bold"
                        : "text-slate-700 dark:text-slate-200 hover:text-amber-600 dark:hover:text-amber-400"
                    }`}
                  >
                    <span>{p.label}</span>
                    {isActive && (
                      <span
                        className="absolute bottom-0 left-0 w-full h-0.5 rounded-full"
                        style={{ backgroundColor: tenant.theme.accentColor || "#d97706" }}
                      />
                    )}
                  </button>

                  {/* Hide Page Quick Button (Only in Edit Mode) */}
                  {isEditMode && p.id !== "home" && (
                    <button
                      type="button"
                      onClick={(e) => handleTogglePageVisibility(p.id, e)}
                      className="ml-1 opacity-0 group-hover/navItem:opacity-100 p-0.5 rounded text-slate-400 hover:text-rose-500 transition-opacity"
                      title={`Hide '${p.label}' from website`}
                    >
                      <EyeOff className="w-3 h-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Header Action Button */}
          <div className="hidden lg:flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActivePage("admissions")}
              className="px-5 py-2.5 rounded-xl font-bold text-xs text-white shadow-md transition-transform hover:scale-105"
              style={{ backgroundColor: tenant.theme.accentColor || "#d97706" }}
            >
              Apply Online
            </button>
          </div>
        </nav>
      </header>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 3. DYNAMIC VISUAL CANVAS (BASED ON ACTIVE PAGE)             */}
      {/* ────────────────────────────────────────────────────────── */}

      {/* ═══════════════════ PAGE: HOME ═══════════════════ */}
      {activePage === "home" && (
        <div>
          {/* ════════ 1 · EXACT HERO SECTION (MATCHING PUBLIC SITE) ════════ */}
          <section
            id="hero"
            className="relative bg-slate-950 text-white overflow-hidden py-24 lg:py-32 px-6 md:px-8 border-b border-slate-900 group"
          >
            {/* radial glow */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950/40 via-slate-950/10 to-slate-950 pointer-events-none" />

            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center relative z-10">
              {/* Left Column: School Identity, Headline & Buttons */}
              <div className="lg:col-span-7 flex flex-col items-start text-left">
                {/* School Identity Badge */}
                <div
                  onClick={() =>
                    openEditor(
                      "school_info",
                      "identity",
                      "Edit School Name, Motto & Contact",
                      schoolInfo.name,
                      schoolInfo.motto,
                      schoolInfo.phone
                    )
                  }
                  className={`flex items-center gap-3 mb-6 cursor-pointer ${
                    isEditMode ? "hover:ring-2 hover:ring-amber-500/80 p-1.5 rounded-2xl transition-all" : ""
                  }`}
                  title="Click to edit school identity"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg"
                    style={{ backgroundColor: tenant.theme.primaryColor || "#0f172a" }}
                  >
                    <GraduationCap className="w-7 h-7" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-lg font-extrabold tracking-tight leading-none text-white">
                      {schoolInfo.name}
                    </span>
                    <span
                      className="text-[10px] uppercase font-semibold tracking-[0.2em] mt-0.5"
                      style={{ color: tenant.theme.accentColor || "#d97706" }}
                    >
                      {schoolInfo.motto}
                    </span>
                  </div>
                </div>

                {/* Admissions Open pill */}
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-5 uppercase tracking-widest">
                  Admissions Open for 2026–27
                </span>

                {/* Main Headline */}
                <div
                  onClick={() =>
                    openEditor("page_hero", "home_hero", "Edit Main Headline & Subtitle", heroSlide.title || "", heroSlide.subtitle || "")
                  }
                  className={`cursor-pointer ${
                    isEditMode ? "hover:ring-2 hover:ring-amber-500/80 p-2 rounded-2xl relative group/heroTitle transition-all" : ""
                  }`}
                >
                  {isEditMode && (
                    <span className="absolute -top-3 right-2 bg-amber-500 text-slate-950 font-bold text-[10px] px-2 py-0.5 rounded-full shadow opacity-0 group-hover/heroTitle:opacity-100 transition-opacity flex items-center gap-1">
                      <Edit3 className="w-3 h-3" />
                      <span>Click to edit text</span>
                    </span>
                  )}
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.08] text-white">
                    {heroSlide.title || `Empowering Future Leaders at ${schoolInfo.name}`}
                  </h1>
                  <p className="text-slate-400 mt-6 text-base md:text-lg leading-relaxed max-w-xl">
                    {heroSlide.subtitle}
                  </p>
                </div>

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 mt-8 w-full sm:w-auto">
                  <div
                    onClick={() =>
                      openEditor("text", "hero_btn", "Edit Primary Button", heroSlide.ctaLabel || "Apply for Admission", heroSlide.ctaUrl || "/admissions")
                    }
                    className={`cursor-pointer ${isEditMode ? "hover:ring-2 hover:ring-amber-500/80 p-1 rounded-2xl" : ""}`}
                  >
                    <button
                      type="button"
                      className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm text-slate-950 shadow-xl inline-flex items-center justify-center gap-2"
                      style={{ backgroundColor: tenant.theme.accentColor || "#d97706" }}
                    >
                      <span>{heroSlide.ctaLabel || "Apply for Admission"}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActivePage("about")}
                    className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm text-white border border-slate-700 hover:bg-slate-900 transition-colors"
                  >
                    Explore Our Campus
                  </button>
                </div>
              </div>

              {/* Right Column: Campus Photo (Click to replace or upload!) */}
              <div className="lg:col-span-5 w-full">
                <div
                  onClick={() => openEditor("image", "hero_image", "Change Campus Hero Photo", heroSlide.imageUrl || "")}
                  className={`relative aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl shadow-slate-950/60 border border-slate-800 cursor-pointer group/heroPhoto ${
                    isEditMode ? "hover:ring-4 hover:ring-amber-500 transition-all" : ""
                  }`}
                  title="Click to change or upload campus photo"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={heroSlide.imageUrl || "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1600&auto=format&fit=crop&q=80"}
                    alt={`${schoolInfo.name} Main Campus`}
                    className="w-full h-full object-cover group-hover/heroPhoto:scale-105 transition-transform duration-500"
                  />
                  {isEditMode && (
                    <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover/heroPhoto:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-2">
                      <Camera className="w-5 h-5 text-amber-400" />
                      <span>Click to upload or replace photo</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* ════════ 2 · EXACT STATISTICS BAR (MATCHING PUBLIC SITE) ════════ */}
          <section
            id="stats"
            className="bg-slate-900 text-white py-12 px-6 md:px-8 border-b border-slate-800"
          >
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 md:gap-6">
                {stats.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => openEditor("stat", s.id, "Edit Statistic", s.value, s.label)}
                    className={`flex flex-col items-center text-center cursor-pointer relative group/stat ${
                      isEditMode ? "p-3 rounded-2xl hover:ring-2 hover:ring-amber-500 hover:bg-slate-800/60 transition-all" : ""
                    }`}
                  >
                    {isEditMode && (
                      <button
                        type="button"
                        onClick={(e) => handleDeleteItem("stat", s.id, e)}
                        className="absolute -top-2 -right-2 p-1 rounded-full bg-rose-500 text-white hover:bg-rose-600 opacity-0 group-hover/stat:opacity-100 transition-opacity shadow"
                        title="Delete statistic"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                    <span className="text-3xl md:text-4xl font-black text-amber-500 tracking-tight">
                      {s.value}
                    </span>
                    <span className="text-[11px] md:text-xs font-semibold text-slate-400 uppercase tracking-widest mt-2">
                      {s.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ════════ 3 · EXACT SCHOOL INTRODUCTION (MATCHING PUBLIC SITE) ════════ */}
          <section
            id="introduction"
            className="py-20 lg:py-28 px-6 md:px-8 bg-white dark:bg-slate-950"
          >
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-14 items-center">
              {/* Left Column: Text & 3 Key Value Cards */}
              <div className="lg:col-span-7 flex flex-col gap-5 text-left">
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest">
                  Welcome to {schoolInfo.name}
                </span>

                <div
                  onClick={() => openEditor("text", "welcome_title", "Edit Welcome Heading", welcomeContent.title)}
                  className={`cursor-pointer ${isEditMode ? "hover:ring-2 hover:ring-amber-500/80 p-2 rounded-2xl transition-all" : ""}`}
                >
                  <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight tracking-tight">
                    {welcomeContent.title}
                  </h2>
                </div>

                <div
                  onClick={() => openEditor("text", "welcome_body", "Edit Introduction Message", welcomeContent.body)}
                  className={`cursor-pointer ${isEditMode ? "hover:ring-2 hover:ring-amber-500/80 p-2 rounded-2xl transition-all" : ""}`}
                >
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-base">
                    {welcomeContent.body}
                  </p>
                </div>

                {/* 3 Value Highlights Matching Public Site */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                  <div
                    onClick={() => openEditor("value_card", "val-1", "Edit Academic Highlight", "Academic Rigour", "Challenging curricula designed to foster critical reasoning.")}
                    className={`p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 cursor-pointer ${
                      isEditMode ? "hover:ring-2 hover:ring-amber-500 transition-all" : ""
                    }`}
                  >
                    <BookOpen className="w-5 h-5 text-amber-600 dark:text-amber-400 mb-2" />
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Academic Rigour</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Challenging curricula fostering critical reasoning.</p>
                  </div>
                  <div
                    onClick={() => openEditor("value_card", "val-2", "Edit Character Highlight", "Character & Values", "Instilling integrity, respect, and ethical decision-making.")}
                    className={`p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 cursor-pointer ${
                      isEditMode ? "hover:ring-2 hover:ring-amber-500 transition-all" : ""
                    }`}
                  >
                    <Shield className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mb-2" />
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Character & Values</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Instilling integrity, empathy, and ethical leadership.</p>
                  </div>
                  <div
                    onClick={() => openEditor("value_card", "val-3", "Edit Global Highlight", "Global Perspective", "Developing responsible, engaged international citizens.")}
                    className={`p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 cursor-pointer ${
                      isEditMode ? "hover:ring-2 hover:ring-amber-500 transition-all" : ""
                    }`}
                  >
                    <Globe className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-2" />
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Global Perspective</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Developing responsible, engaged world citizens.</p>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setActivePage("about")}
                    className="inline-flex items-center gap-2 font-bold text-sm text-amber-600 dark:text-amber-400 hover:underline"
                  >
                    <span>Learn More About Our Institution</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Right Column: Photo */}
              <div className="lg:col-span-5">
                <div
                  onClick={() => openEditor("image", "welcome_image", "Change Introduction Photo", welcomeContent.imageUrl)}
                  className={`relative aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 cursor-pointer group/introPhoto ${
                    isEditMode ? "hover:ring-4 hover:ring-amber-500 transition-all" : ""
                  }`}
                  title="Click to upload or replace photo"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={welcomeContent.imageUrl || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&auto=format&fit=crop&q=80"}
                    alt={welcomeContent.authorName}
                    className="w-full h-full object-cover group-hover/introPhoto:scale-105 transition-transform duration-500"
                  />
                  {isEditMode && (
                    <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover/introPhoto:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold gap-2">
                      <Camera className="w-5 h-5 text-amber-400" />
                      <span>Click to upload or replace photo</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Academic Approach / Core Pillars */}
          <section className="py-20 px-6 bg-slate-100/60 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800">
            <div className="max-w-7xl mx-auto space-y-12">
              <div className="text-center max-w-3xl mx-auto">
                <span className="text-xs uppercase tracking-widest font-extrabold text-amber-600 dark:text-amber-400 block mb-2">
                  Curriculum & Educational Framework
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
                  Foundations for Lifelong Excellence
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
                  Our holistic learning ecosystem integrates academic rigor, scientific inquiry, creative expression, and character formation.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {academicDivisions.slice(0, 3).map((d) => (
                  <div
                    key={d.id}
                    onClick={() => openEditor("division_card", d.id, "Edit Programme Division", d.division, d.grades, d.description)}
                    className={`p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm relative group/div transition-all cursor-pointer ${
                      isEditMode ? "hover:ring-2 hover:ring-amber-500 hover:shadow-xl" : ""
                    }`}
                  >
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-6">
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider block mb-1">
                      {d.grades} • {d.ageRange}
                    </span>
                    <h3 className="font-black text-xl text-slate-900 dark:text-white mb-2">{d.division}</h3>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">{d.focus}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{d.description}</p>
                  </div>
                ))}
              </div>

              <div className="text-center pt-4">
                <button
                  type="button"
                  onClick={() => setActivePage("academics")}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs hover:opacity-90 transition-opacity"
                >
                  <span>Explore All Academic Programmes</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>

          {/* Featured Announcements / Notice Board */}
          <section className="py-20 px-6 max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-12 gap-4">
              <div>
                <span className="text-xs uppercase tracking-widest font-extrabold text-amber-600 dark:text-amber-400 block mb-2">
                  Campus Bulletins
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
                  Notice Board & Announcements
                </h2>
              </div>
              <div className="flex items-center gap-3">
                {isEditMode && (
                  <button
                    type="button"
                    onClick={() => openEditor("announcement", "new", "Publish Announcement", "Important Notice", "Academic", "Announcement summary...")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Add Announcement</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActivePage("news")}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline"
                >
                  <span>View All Bulletins</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {announcements.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  onClick={() => openEditor("announcement", item.id, "Edit Announcement", item.title, item.category || "Academic", item.summary)}
                  className={`rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden relative group/ann cursor-pointer transition-all ${
                    isEditMode ? "hover:ring-2 hover:ring-amber-500 hover:shadow-xl" : ""
                  }`}
                >
                  {isEditMode && (
                    <div className="absolute top-3 right-3 z-20 opacity-0 group-hover/ann:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={(e) => handleDeleteItem("announcement", item.id, e)}
                        className="p-1.5 rounded-lg bg-rose-500 text-white hover:bg-rose-600 shadow"
                        title="Delete announcement (can be restored anytime)"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  {item.image && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={item.image} alt={item.title} className="w-full h-44 object-cover" />
                  )}
                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                        {item.category || "Notice"}
                      </span>
                      <span className="text-slate-400 font-mono text-[11px]">{item.date}</span>
                    </div>
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white line-clamp-2 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Upcoming Events Calendar */}
          <section className="py-20 px-6 bg-slate-100/60 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800">
            <div className="max-w-7xl mx-auto space-y-12">
              <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-widest font-extrabold text-amber-600 dark:text-amber-400 block mb-2">
                    Campus Schedule
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
                    Upcoming Campus Events
                  </h2>
                </div>
                {isEditMode && (
                  <button
                    type="button"
                    onClick={() => openEditor("event", "new", "Add New Event", "Parent-Teacher Assembly", "09:00 AM – 12:00 PM", "Auditorium")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Add Event</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {events.slice(0, 3).map((e) => (
                  <div
                    key={e.id}
                    onClick={() => openEditor("event", e.id, "Edit Event", e.title, e.time, e.venue)}
                    className={`p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm relative group/ev transition-all cursor-pointer flex gap-5 items-start ${
                      isEditMode ? "hover:ring-2 hover:ring-amber-500 hover:shadow-xl" : ""
                    }`}
                  >
                    {isEditMode && (
                      <div className="absolute top-3 right-3 opacity-0 group-hover/ev:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={(ev) => handleDeleteItem("event", e.id, ev)}
                          className="p-1.5 rounded-lg bg-rose-500 text-white hover:bg-rose-600 shadow"
                          title="Delete event"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                    <div className="w-14 h-16 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/20 flex flex-col items-center justify-center shrink-0">
                      <span className="text-xl font-black leading-none">{e.day}</span>
                      <span className="text-[10px] font-extrabold uppercase tracking-widest mt-0.5">{e.month}</span>
                    </div>
                    <div className="space-y-1.5 pr-4">
                      <h3 className="font-extrabold text-base text-slate-900 dark:text-white leading-snug">{e.title}</h3>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                        <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span>{e.time}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span>{e.venue}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Celebrating Student Success / Achievements */}
          <section className="py-20 px-6 max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-12 gap-4">
              <div>
                <span className="text-xs uppercase tracking-widest font-extrabold text-amber-600 dark:text-amber-400 block mb-2">
                  Student Excellence
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
                  Proud Moments & Achievements
                </h2>
              </div>
              {isEditMode && (
                <button
                  type="button"
                  onClick={() => openEditor("achievement", "new", "Add Achievement", "State Debate Championship — 1st Place", "Debate & Arts", "Our debate team won 1st prize...")}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Add Achievement</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {achievements.slice(0, 3).map((a) => (
                <div
                  key={a.id}
                  onClick={() => openEditor("achievement", a.id, "Edit Achievement", a.title, a.category, a.description)}
                  className={`p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm relative group/ach transition-all cursor-pointer ${
                    isEditMode ? "hover:ring-2 hover:ring-amber-500 hover:shadow-xl" : ""
                  }`}
                >
                  {isEditMode && (
                    <div className="absolute top-3 right-3 opacity-0 group-hover/ach:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={(e) => handleDeleteItem("achievement", a.id, e)}
                        className="p-1.5 rounded-lg bg-rose-500 text-white hover:bg-rose-600 shadow"
                        title="Delete achievement"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-6">
                    <Trophy className="w-6 h-6" />
                  </div>
                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest block mb-1">
                    {a.category}
                  </span>
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-white mb-2 leading-snug">{a.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{a.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Facilities Preview */}
          <section className="py-20 px-6 bg-slate-100/60 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800">
            <div className="max-w-7xl mx-auto space-y-12">
              <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-widest font-extrabold text-amber-600 dark:text-amber-400 block mb-2">
                    Campus Infrastructure
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
                    State-of-the-Art Facilities
                  </h2>
                </div>
                <div className="flex items-center gap-3">
                  {isEditMode && (
                    <button
                      type="button"
                      onClick={() => openEditor("facility", "new", "Add Facility", "Modern Science Complex", "Cutting edge laboratories...", "https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80")}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>+ Add Facility</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActivePage("facilities")}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline"
                  >
                    <span>Explore All Facilities</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {facilities.slice(0, 4).map((fac) => (
                  <div
                    key={fac.id}
                    onClick={() => openEditor("facility", fac.id, "Edit Campus Facility", fac.title, fac.description, fac.image)}
                    className={`rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden cursor-pointer relative group/fac transition-all ${
                      isEditMode ? "hover:ring-2 hover:ring-amber-500 hover:shadow-xl" : ""
                    }`}
                  >
                    {isEditMode && (
                      <div className="absolute top-2 right-2 opacity-0 group-hover/fac:opacity-100 transition-opacity z-10">
                        <button
                          type="button"
                          onClick={(e) => handleDeleteItem("facility", fac.id, e)}
                          className="p-1 rounded bg-rose-500 text-white hover:bg-rose-600 text-xs shadow"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={fac.image} alt={fac.title} className="w-full h-44 object-cover" />
                    <div className="p-5">
                      <h4 className="font-extrabold text-sm text-slate-900 dark:text-white mb-1.5">{fac.title}</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                        {fac.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Photo Gallery Snapshot */}
          <section className="py-20 px-6 max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-12 gap-4">
              <div>
                <span className="text-xs uppercase tracking-widest font-extrabold text-amber-600 dark:text-amber-400 block mb-2">
                  Campus Life in Pictures
                </span>
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
                  Moments That Define Our Community
                </h2>
              </div>
              <div className="flex items-center gap-3">
                {isEditMode && (
                  <button
                    type="button"
                    onClick={() => openEditor("gallery", "new", "Add Photo", "Robotics Club Tournament", "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=800&auto=format&fit=crop&q=80", "STEM")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Add Photo</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActivePage("gallery")}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline"
                >
                  <span>Open Full Gallery</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {galleryImages.slice(0, 6).map((img) => (
                <div
                  key={img.id}
                  onClick={() => openEditor("gallery", img.id, "Edit Gallery Photo", img.caption || "Campus Moment", img.src, img.category || "Campus")}
                  className={`aspect-square rounded-2xl overflow-hidden relative group/gal cursor-pointer shadow-sm border border-slate-200 dark:border-slate-800 ${
                    isEditMode ? "hover:ring-2 hover:ring-amber-500 hover:shadow-lg" : ""
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.src} alt={img.caption} className="w-full h-full object-cover group-hover/gal:scale-105 transition-transform duration-300" />
                  <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover/gal:opacity-100 transition-opacity flex flex-col justify-end p-2.5 text-white">
                    <p className="text-[11px] font-bold line-clamp-2">{img.caption}</p>
                    <span className="text-[9px] text-amber-400 uppercase">{img.category}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Admissions Call to Action Banner */}
          <section className="py-20 px-6 max-w-7xl mx-auto">
            <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-10 md:p-16 border border-slate-800 shadow-2xl relative overflow-hidden text-center space-y-6">
              <div
                onClick={() => openEditor("admissions_cta", "admissions_banner", "Edit Admissions CTA Banner", admissionsCta.title, admissionsCta.subtitle, admissionsCta.ctaLabel)}
                className={`p-3 rounded-2xl cursor-pointer ${isEditMode ? "hover:ring-2 hover:ring-amber-500 relative" : ""}`}
              >
                <span className="text-xs uppercase tracking-widest font-extrabold text-amber-500 block mb-2">
                  Enrollment 2026–27
                </span>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight max-w-3xl mx-auto">
                  {admissionsCta.title}
                </h2>
                <p className="text-slate-300 text-sm md:text-base max-w-2xl mx-auto mt-4 leading-relaxed">
                  {admissionsCta.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => setActivePage("admissions")}
                  className="px-8 py-3.5 rounded-xl font-black text-xs text-slate-950 shadow-xl inline-flex items-center gap-2 hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: tenant.theme.accentColor || "#d97706" }}
                >
                  <span>{admissionsCta.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActivePage("contact")}
                  className="px-8 py-3.5 rounded-xl font-bold text-xs text-white border border-slate-700 bg-slate-800/80 hover:bg-slate-800 transition-colors"
                >
                  Schedule a Campus Tour
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ═══════════════════ PAGE: ABOUT US ═══════════════════ */}
      {activePage === "about" && (
        <div>
          {/* About Hero */}
          <section className="bg-slate-900 text-white py-20 px-6 border-b border-slate-800">
            <div className="max-w-4xl mx-auto text-center space-y-4">
              <span className="text-xs uppercase tracking-widest font-extrabold text-amber-500">
                About Our Institution
              </span>
              <div
                onClick={() => openEditor("page_hero", "about_hero", "Edit About Page Headline", pageHeros.about.title, pageHeros.about.subtitle)}
                className={`p-3 rounded-2xl cursor-pointer ${isEditMode ? "hover:ring-2 hover:ring-amber-500" : ""}`}
              >
                <h1 className="text-4xl sm:text-5xl font-black">{pageHeros.about.title}</h1>
                <p className="text-slate-300 text-base max-w-2xl mx-auto mt-4 leading-relaxed">
                  {pageHeros.about.subtitle}
                </p>
              </div>
            </div>
          </section>

          {/* Core Values Section */}
          <section className="py-20 px-6 max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <span className="text-xs uppercase tracking-widest font-extrabold text-amber-600 dark:text-amber-400">
                Ethos & Principles
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mt-1">
                Our Foundational Core Values
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {coreValues.map((v) => (
                <div
                  key={v.id}
                  onClick={() => openEditor("value_card", v.id, "Edit Core Value", v.title, v.description)}
                  className={`p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm cursor-pointer relative group/val transition-all ${
                    isEditMode ? "hover:ring-2 hover:ring-amber-500 hover:shadow-lg" : ""
                  }`}
                >
                  {isEditMode && (
                    <div className="absolute top-4 right-4 opacity-0 group-hover/val:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={(e) => handleDeleteItem("value", v.id, e)}
                        className="p-1.5 rounded-lg bg-rose-500 text-white hover:bg-rose-600 text-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-white mb-2">{v.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{v.description}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ═══════════════════ PAGE: ACADEMICS ═══════════════════ */}
      {activePage === "academics" && (
        <div>
          {/* Academics Hero */}
          <section className="bg-slate-900 text-white py-20 px-6 border-b border-slate-800">
            <div className="max-w-4xl mx-auto text-center space-y-4">
              <span className="text-xs uppercase tracking-widest font-extrabold text-amber-500">
                Curriculum & Pathways
              </span>
              <div
                onClick={() => openEditor("page_hero", "academics_hero", "Edit Academics Headline", pageHeros.academics.title, pageHeros.academics.subtitle)}
                className={`p-3 rounded-2xl cursor-pointer ${isEditMode ? "hover:ring-2 hover:ring-amber-500" : ""}`}
              >
                <h1 className="text-4xl sm:text-5xl font-black">{pageHeros.academics.title}</h1>
                <p className="text-slate-300 text-base max-w-2xl mx-auto mt-4 leading-relaxed">
                  {pageHeros.academics.subtitle}
                </p>
              </div>
            </div>
          </section>

          {/* Grade Divisions */}
          <section className="py-20 px-6 max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {academicDivisions.map((d) => (
                <div
                  key={d.id}
                  onClick={() => openEditor("division_card", d.id, "Edit Academic Division", d.division, d.grades, d.description)}
                  className={`p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm cursor-pointer relative group/div transition-all ${
                    isEditMode ? "hover:ring-2 hover:ring-amber-500 hover:shadow-xl" : ""
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider block mb-1">
                    {d.grades} • {d.ageRange}
                  </span>
                  <h3 className="font-black text-xl text-slate-900 dark:text-white mb-2">{d.division}</h3>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">{d.focus}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{d.description}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ═══════════════════ PAGE: FACULTY & STAFF ═══════════════════ */}
      {activePage === "faculty" && (
        <div>
          {/* Faculty Hero */}
          <section className="bg-slate-900 text-white py-20 px-6 border-b border-slate-800">
            <div className="max-w-4xl mx-auto text-center space-y-4">
              <span className="text-xs uppercase tracking-widest font-extrabold text-amber-500">
                Educators & Leadership
              </span>
              <div
                onClick={() => openEditor("page_hero", "faculty_hero", "Edit Faculty Headline", pageHeros.faculty.title, pageHeros.faculty.subtitle)}
                className={`p-3 rounded-2xl cursor-pointer ${isEditMode ? "hover:ring-2 hover:ring-amber-500" : ""}`}
              >
                <h1 className="text-4xl sm:text-5xl font-black">{pageHeros.faculty.title}</h1>
                <p className="text-slate-300 text-base max-w-2xl mx-auto mt-4 leading-relaxed">
                  {pageHeros.faculty.subtitle}
                </p>
              </div>
            </div>
          </section>

          {/* Faculty Members Grid */}
          <section className="py-20 px-6 max-w-7xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {teachers.map((t) => (
                <div
                  key={t.id}
                  onClick={() => openEditor("teacher", t.id, "Edit Faculty Member", t.name, t.role || "Teacher", t.education || "")}
                  className={`rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm cursor-pointer relative group/tea transition-all ${
                    isEditMode ? "hover:ring-2 hover:ring-amber-500 hover:shadow-xl" : ""
                  }`}
                >
                  {isEditMode && (
                    <div className="absolute top-3 right-3 z-20 opacity-0 group-hover/tea:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={(e) => handleDeleteItem("teacher", t.id, e)}
                        className="p-1.5 rounded-lg bg-rose-500 text-white hover:bg-rose-600 text-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={t.image} alt={t.name} className="w-full h-56 object-cover" />
                  <div className="p-6 space-y-2">
                    <span className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400 tracking-wider">
                      {t.department}
                    </span>
                    <h3 className="font-black text-xl text-slate-900 dark:text-white">{t.name}</h3>
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{t.role}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t.education}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed pt-2 border-t border-slate-100 dark:border-slate-800">
                      {t.bio}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ═══════════════════ PAGE: CAMPUS FACILITIES ═══════════════════ */}
      {activePage === "facilities" && (
        <div>
          {/* Facilities Hero */}
          <section className="bg-slate-900 text-white py-20 px-6 border-b border-slate-800">
            <div className="max-w-4xl mx-auto text-center space-y-4">
              <span className="text-xs uppercase tracking-widest font-extrabold text-amber-500">
                World-Class Campus
              </span>
              <div
                onClick={() => openEditor("page_hero", "facilities_hero", "Edit Facilities Headline", pageHeros.facilities.title, pageHeros.facilities.subtitle)}
                className={`p-3 rounded-2xl cursor-pointer ${isEditMode ? "hover:ring-2 hover:ring-amber-500" : ""}`}
              >
                <h1 className="text-4xl sm:text-5xl font-black">{pageHeros.facilities.title}</h1>
                <p className="text-slate-300 text-base max-w-2xl mx-auto mt-4 leading-relaxed">
                  {pageHeros.facilities.subtitle}
                </p>
              </div>
            </div>
          </section>

          {/* Facilities Grid */}
          <section className="py-20 px-6 max-w-7xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {facilities.map((fac) => (
                <div
                  key={fac.id}
                  onClick={() => openEditor("facility", fac.id, "Edit Campus Facility", fac.title, fac.description, fac.image)}
                  className={`rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden cursor-pointer relative group/fac transition-all ${
                    isEditMode ? "hover:ring-2 hover:ring-amber-500 hover:shadow-xl" : ""
                  }`}
                >
                  {isEditMode && (
                    <div className="absolute top-2 right-2 opacity-0 group-hover/fac:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={(e) => handleDeleteItem("facility", fac.id, e)}
                        className="p-1 rounded bg-rose-500 text-white hover:bg-rose-600 text-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={fac.image} alt={fac.title} className="w-full h-44 object-cover" />
                  <div className="p-5">
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white mb-1.5">{fac.title}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                      {fac.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ═══════════════════ PAGE: PHOTO GALLERY ═══════════════════ */}
      {activePage === "gallery" && (
        <div>
          {/* Gallery Hero */}
          <section className="bg-slate-900 text-white py-20 px-6 border-b border-slate-800">
            <div className="max-w-4xl mx-auto text-center space-y-4">
              <span className="text-xs uppercase tracking-widest font-extrabold text-amber-500">
                Visual Impressions
              </span>
              <div
                onClick={() => openEditor("page_hero", "gallery_hero", "Edit Gallery Headline", pageHeros.gallery.title, pageHeros.gallery.subtitle)}
                className={`p-3 rounded-2xl cursor-pointer ${isEditMode ? "hover:ring-2 hover:ring-amber-500" : ""}`}
              >
                <h1 className="text-4xl sm:text-5xl font-black">{pageHeros.gallery.title}</h1>
                <p className="text-slate-300 text-base max-w-2xl mx-auto mt-4 leading-relaxed">
                  {pageHeros.gallery.subtitle}
                </p>
              </div>
            </div>
          </section>

          {/* Gallery Grid */}
          <section className="py-20 px-6 max-w-7xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {galleryImages.map((img) => (
                <div
                  key={img.id}
                  onClick={() => openEditor("gallery", img.id, "Edit Gallery Photo", img.caption || "", img.src || "", img.category || "")}
                  className={`rounded-3xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm cursor-pointer relative group/gal transition-all ${
                    isEditMode ? "hover:ring-2 hover:ring-amber-500 hover:shadow-xl" : ""
                  }`}
                >
                  {isEditMode && (
                    <div className="absolute top-2 right-2 opacity-0 group-hover/gal:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={(e) => handleDeleteItem("gallery", img.id, e)}
                        className="p-1 rounded bg-rose-500 text-white hover:bg-rose-600 text-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.src || ""} alt={img.caption || ""} className="w-full h-48 object-cover" />
                  <div className="p-4">
                    <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider block mb-1">
                      {img.category}
                    </span>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 line-clamp-2">
                      {img.caption}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ═══════════════════ PAGE: NEWS & BULLETINS ═══════════════════ */}
      {activePage === "news" && (
        <div>
          {/* News Hero */}
          <section className="bg-slate-900 text-white py-20 px-6 border-b border-slate-800">
            <div className="max-w-4xl mx-auto text-center space-y-4">
              <span className="text-xs uppercase tracking-widest font-extrabold text-amber-500">
                Notice Board & News
              </span>
              <div
                onClick={() => openEditor("page_hero", "news_hero", "Edit News Headline", pageHeros.news.title, pageHeros.news.subtitle)}
                className={`p-3 rounded-2xl cursor-pointer ${isEditMode ? "hover:ring-2 hover:ring-amber-500" : ""}`}
              >
                <h1 className="text-4xl sm:text-5xl font-black">{pageHeros.news.title}</h1>
                <p className="text-slate-300 text-base max-w-2xl mx-auto mt-4 leading-relaxed">
                  {pageHeros.news.subtitle}
                </p>
              </div>
            </div>
          </section>

          {/* Announcements Grid */}
          <section className="py-20 px-6 max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {announcements.map((item) => (
                <div
                  key={item.id}
                  onClick={() => openEditor("announcement", item.id, "Edit Announcement", item.title, item.category || "Academic", item.summary)}
                  className={`rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm cursor-pointer relative group/ann transition-all ${
                    isEditMode ? "hover:ring-2 hover:ring-amber-500 hover:shadow-xl" : ""
                  }`}
                >
                  {isEditMode && (
                    <div className="absolute top-3 right-3 z-20 opacity-0 group-hover/ann:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={(e) => handleDeleteItem("announcement", item.id, e)}
                        className="p-1 rounded-lg bg-rose-500 text-white hover:bg-rose-600 text-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image || ""} alt={item.title} className="w-full h-44 object-cover" />
                  <div className="p-6">
                    <div className="flex items-center justify-between text-xs font-bold text-amber-600 dark:text-amber-400 mb-2">
                      <span>{item.category}</span>
                      <span className="text-slate-400">{item.date}</span>
                    </div>
                    <h3 className="font-extrabold text-base text-slate-900 dark:text-white mb-2 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ═══════════════════ PAGE: CONTACT US ═══════════════════ */}
      {activePage === "contact" && (
        <div>
          {/* Contact Hero */}
          <section className="bg-slate-900 text-white py-20 px-6 border-b border-slate-800">
            <div className="max-w-4xl mx-auto text-center space-y-4">
              <span className="text-xs uppercase tracking-widest font-extrabold text-amber-500">
                Connect With Us
              </span>
              <div
                onClick={() => openEditor("page_hero", "contact_hero", "Edit Contact Headline", pageHeros.contact.title, pageHeros.contact.subtitle)}
                className={`p-3 rounded-2xl cursor-pointer ${isEditMode ? "hover:ring-2 hover:ring-amber-500" : ""}`}
              >
                <h1 className="text-4xl sm:text-5xl font-black">{pageHeros.contact.title}</h1>
                <p className="text-slate-300 text-base max-w-2xl mx-auto mt-4 leading-relaxed">
                  {pageHeros.contact.subtitle}
                </p>
              </div>
            </div>
          </section>

          {/* Contact Details Cards */}
          <section className="py-20 px-6 max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Phone Card */}
              <div
                onClick={() => openEditor("school_info", "phone", "Edit Contact Phone", schoolInfo.name, schoolInfo.motto, schoolInfo.phone)}
                className={`p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm cursor-pointer ${
                  isEditMode ? "hover:ring-2 hover:ring-amber-500" : ""
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4">
                  <Phone className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-lg text-slate-900 dark:text-white mb-2">Telephone Inquiries</h3>
                <p className="text-sm font-bold text-amber-600 dark:text-amber-400">{schoolInfo.phone}</p>
                <p className="text-xs text-slate-500 mt-2">Monday – Friday: 08:00 AM – 04:30 PM</p>
              </div>

              {/* Email Card */}
              <div
                onClick={() => openEditor("school_info", "email", "Edit Contact Email", schoolInfo.name, schoolInfo.motto, schoolInfo.phone)}
                className={`p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm cursor-pointer ${
                  isEditMode ? "hover:ring-2 hover:ring-amber-500" : ""
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-4">
                  <Mail className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-lg text-slate-900 dark:text-white mb-2">Email Correspondence</h3>
                <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{schoolInfo.email}</p>
                <p className="text-xs text-slate-500 mt-2">Admissions & registrar response within 24 hours.</p>
              </div>

              {/* Address Card */}
              <div
                onClick={() => openEditor("school_info", "address", "Edit Campus Address", schoolInfo.name, schoolInfo.motto, schoolInfo.phone)}
                className={`p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm cursor-pointer ${
                  isEditMode ? "hover:ring-2 hover:ring-amber-500" : ""
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-4">
                  <MapPin className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-lg text-slate-900 dark:text-white mb-2">Campus Location</h3>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{schoolInfo.address}</p>
                <p className="text-xs text-slate-500 mt-2">Visitor check-in at Main Security Pavilion.</p>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ═══════════════════ PAGE: ADMISSIONS ═══════════════════ */}
      {activePage === "admissions" && (
        <div>
          {/* Admissions Hero */}
          <section className="bg-slate-900 text-white py-20 px-6 border-b border-slate-800">
            <div className="max-w-4xl mx-auto text-center space-y-4">
              <span className="text-xs uppercase tracking-widest font-extrabold text-amber-500">
                Enrollment 2026–2027
              </span>
              <div
                onClick={() => openEditor("page_hero", "admissions_hero", "Edit Admissions Headline", pageHeros.admissions.title, pageHeros.admissions.subtitle)}
                className={`p-3 rounded-2xl cursor-pointer ${isEditMode ? "hover:ring-2 hover:ring-amber-500" : ""}`}
              >
                <h1 className="text-4xl sm:text-5xl font-black">{pageHeros.admissions.title}</h1>
                <p className="text-slate-300 text-base max-w-2xl mx-auto mt-4 leading-relaxed">
                  {pageHeros.admissions.subtitle}
                </p>
              </div>
            </div>
          </section>

          {/* Admission Steps */}
          <section className="py-20 px-6 max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <span className="text-xs uppercase tracking-widest font-extrabold text-amber-600 dark:text-amber-400">
                Application Journey
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mt-1">
                Four Simple Steps to Join Our School
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {admissionsSteps.map((step) => (
                <div
                  key={step.id}
                  onClick={() => openEditor("step_card", step.id, "Edit Step Description", step.title, step.desc)}
                  className={`p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm cursor-pointer ${
                    isEditMode ? "hover:ring-2 hover:ring-amber-500 hover:shadow-lg" : ""
                  }`}
                >
                  <span className="text-3xl font-black text-amber-500 block mb-2">{step.stepNum}</span>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white mb-2">{step.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────── */}
      {/* 4. LIVE WEBSITE FOOTER (EXACT MATCH & EDITABLE)            */}
      {/* ────────────────────────────────────────────────────────── */}
      <footer className="bg-slate-950 text-slate-300 border-t border-slate-900">
        {/* Top Banner (Call to Action) */}
        <div className="border-b border-slate-900/90 py-10 px-6 md:px-8 bg-slate-900/40">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col text-center md:text-left">
              <h3 className="text-xl md:text-2xl font-bold text-white tracking-tight">
                Ready to Shape Your Child&rsquo;s Future?
              </h3>
              <p className="text-slate-400 mt-1.5 text-sm md:text-base max-w-xl leading-relaxed">
                Applications for the upcoming academic year are now open. Get in touch with our admissions office.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setActivePage("admissions")}
                className="px-6 py-2.5 rounded-xl font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors shadow-lg"
              >
                Apply Now
              </button>
              <button
                type="button"
                onClick={() => setActivePage("contact")}
                className="px-6 py-2.5 rounded-xl font-bold border border-slate-700 text-white hover:bg-slate-800 transition-colors"
              >
                Contact Us
              </button>
            </div>
          </div>
        </div>

        {/* Main Footer Directory */}
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Column */}
          <div
            onClick={() =>
              openEditor(
                "school_info",
                "footer",
                "Edit School Name, Motto & Contact Details",
                schoolInfo.name,
                schoolInfo.motto,
                schoolInfo.phone
              )
            }
            className={`lg:col-span-2 flex flex-col space-y-4 p-3 rounded-2xl transition-all ${
              isEditMode ? "hover:bg-slate-900/60 hover:ring-2 hover:ring-amber-500/80 cursor-pointer" : ""
            }`}
          >
            <div className="flex items-center gap-3 group">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md overflow-hidden bg-slate-900"
              >
                {tenant.theme.logoUrl ? (
                  <img
                    src={tenant.theme.logoUrl}
                    alt={`${schoolInfo.name} logo`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <GraduationCap className="w-6 h-6 text-amber-500" />
                )}
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-xl tracking-tight text-white leading-none">
                  {schoolInfo.name}
                </span>
                <span className="text-[10px] uppercase font-semibold tracking-widest mt-1 text-amber-500">
                  {schoolInfo.motto}
                </span>
              </div>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              Empowering students through academic excellence, innovation, and character development.
            </p>
            {isEditMode && (
              <span className="text-[10px] text-amber-400 font-semibold flex items-center gap-1">
                <Edit3 className="w-3 h-3" /> Click anywhere on school info to edit details
              </span>
            )}
          </div>

          {/* Column 1: Explore */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">
              Explore
            </h4>
            <ul className="space-y-2 text-sm">
              {(
                [
                  { label: "About the school", pageId: "about" as VisualPageId },
                  { label: "Academic Programs", pageId: "academics" as VisualPageId },
                  { label: "Faculty Directory", pageId: "faculty" as VisualPageId },
                  { label: "School Facilities", pageId: "facilities" as VisualPageId },
                  { label: "Photo Gallery", pageId: "gallery" as VisualPageId },
                ]
              ).map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => setActivePage(link.pageId)}
                    className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 group text-left"
                  >
                    <ArrowRight className="w-3 h-3 text-slate-600 group-hover:text-amber-500 transition-colors" />
                    <span>{link.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Resources */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">
              Resources
            </h4>
            <ul className="space-y-2 text-sm">
              {(
                [
                  { label: "Admissions Process", pageId: "admissions" as VisualPageId },
                  { label: "Latest News & Events", pageId: "news" as VisualPageId },
                  { label: "Contact Us", pageId: "contact" as VisualPageId },
                ]
              ).map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => setActivePage(link.pageId)}
                    className="text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 group text-left"
                  >
                    <ArrowRight className="w-3 h-3 text-slate-600 group-hover:text-amber-500 transition-colors" />
                    <span>{link.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact */}
          <div
            onClick={() =>
              openEditor(
                "school_info",
                "footer",
                "Edit Contact Details",
                schoolInfo.name,
                schoolInfo.address,
                schoolInfo.phone
              )
            }
            className={`flex flex-col space-y-3 p-3 rounded-2xl transition-all ${
              isEditMode ? "hover:bg-slate-900/60 hover:ring-2 hover:ring-amber-500/80 cursor-pointer" : ""
            }`}
          >
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-1 border-b border-slate-800 pb-2">
              Contact Us
            </h4>
            {schoolInfo.address && (
              <div className="flex items-start gap-2.5 text-xs md:text-sm text-slate-400">
                <MapPin className="w-4 h-4 shrink-0 text-amber-500 mt-0.5" />
                <span>{schoolInfo.address}</span>
              </div>
            )}
            {schoolInfo.phone && (
              <div className="flex items-center gap-2.5 text-xs md:text-sm text-slate-400">
                <Phone className="w-4 h-4 shrink-0 text-amber-500" />
                <span>{schoolInfo.phone}</span>
              </div>
            )}
            {schoolInfo.email && (
              <div className="flex items-center gap-2.5 text-xs md:text-sm text-slate-400">
                <Mail className="w-4 h-4 shrink-0 text-amber-500" />
                <span>{schoolInfo.email}</span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Legal bar */}
        <div className="border-t border-slate-900 py-6 px-6 md:px-8 text-xs text-slate-500 flex flex-col md:flex-row items-center justify-between gap-4 max-w-7xl mx-auto">
          <p>© {new Date().getFullYear()} {schoolInfo.name}. All Rights Reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActivePage("contact")}
              className="hover:text-slate-400 transition-colors"
            >
              Support
            </button>
            <Link href="/admin" className="hover:text-slate-400 transition-colors">
              Institution Portal
            </Link>
            <Link href="/platform-admin" className="hover:text-slate-400 transition-colors">
              Super Admin
            </Link>
          </div>
        </div>
      </footer>

      {/* ────────────────────────────────────────────────────────── */}
      {/* 5. RESTORE DELETED / HIDDEN ELEMENTS DRAWER / MODAL         */}
      {/* ────────────────────────────────────────────────────────── */}
      {isRestoreOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl shadow-2xl p-6 text-white max-h-[85vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-white">Restore Deleted & Hidden Elements</h3>
                  <p className="text-xs text-slate-400">
                    Return any page, section, metric, or item that was hidden or deleted.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsRestoreOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Hidden Pages Section */}
            <div className="space-y-6">
              <div>
                <h4 className="text-xs uppercase font-extrabold tracking-wider text-amber-400 mb-3 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  <span>Hidden Website Pages ({pages.filter((p) => p.isEnabled === false || p.isInNav === false).length})</span>
                </h4>
                {pages.filter((p) => p.isEnabled === false || p.isInNav === false).length === 0 ? (
                  <p className="text-xs text-slate-500 italic p-3 rounded-xl bg-slate-950 border border-slate-800/80">
                    All standard school pages are currently active in navigation.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {pages
                      .filter((p) => p.isEnabled === false || p.isInNav === false)
                      .map((p) => (
                        <div
                          key={p.pageKey}
                          className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950 border border-slate-800"
                        >
                          <div>
                            <span className="font-bold text-sm text-white block">{p.title}</span>
                            <span className="text-xs text-slate-400">/{p.slug} • Currently hidden from menu</span>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleRestoreItem({
                                id: p.pageKey,
                                type: "page",
                                title: p.title,
                              })
                            }
                            className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1 shadow-md transition-colors"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Restore to Nav</span>
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* Deleted Items Trash list */}
              <div>
                <h4 className="text-xs uppercase font-extrabold tracking-wider text-amber-400 mb-3 flex items-center gap-1.5">
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Deleted Items ({deletedTrash.length})</span>
                </h4>
                {deletedTrash.length === 0 ? (
                  <p className="text-xs text-slate-500 italic p-3 rounded-xl bg-slate-950 border border-slate-800/80">
                    Trash is empty. Any removed metrics, announcements, teachers, or facilities will appear here for 1-click restore.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {deletedTrash.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950 border border-slate-800"
                      >
                        <div>
                          <span className="font-bold text-sm text-white block">{item.title}</span>
                          <span className="text-xs text-slate-400 capitalize">{item.type} • {item.subtitle}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRestoreItem(item)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-1 shadow-md transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Restore Item</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setIsRestoreOpen(false)}
                className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────── */}
      {/* 6. 30 WEBSITE TEMPLATES & DESIGNS QUICK SWITCHER MODAL     */}
      {/* ────────────────────────────────────────────────────────── */}
      {isTemplatesOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl shadow-2xl p-6 text-white max-h-[85vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-white">Choose Website Template & Design</h3>
                  <p className="text-xs text-slate-400">
                    Switch between 30 distinct institutional designs with 1 click.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href="/admin/templates"
                  className="text-xs font-bold text-amber-400 hover:underline flex items-center gap-1"
                >
                  <span>Full Showroom</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setIsTemplatesOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-4 mb-4 scrollbar-none">
              {TEMPLATE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setTemplateCategory(cat)}
                  className={`px-3 py-1 rounded-xl text-xs font-extrabold shrink-0 transition-colors ${
                    templateCategory === cat
                      ? "bg-amber-500 text-slate-950 shadow"
                      : "bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Grid of templates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {WEBSITE_TEMPLATES.filter(
                (t) => templateCategory === "All Templates" || t.category === templateCategory
              ).map((tmpl) => {
                const isActive = tmpl.id === activeTemplateId;
                return (
                  <div
                    key={tmpl.id}
                    className={`rounded-2xl border p-4 flex flex-col justify-between space-y-3 transition-all ${
                      isActive
                        ? "bg-slate-950 border-amber-500 ring-2 ring-amber-500/20"
                        : "bg-slate-950 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span
                          className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: tmpl.accentColor, color: "#0f172a" }}
                        >
                          {tmpl.badge}
                        </span>
                        {isActive && (
                          <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                            <Check className="w-3 h-3" /> Active
                          </span>
                        )}
                      </div>
                      <h4 className="font-extrabold text-sm text-white leading-tight">{tmpl.name}</h4>
                      <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                        {tmpl.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <span className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ backgroundColor: tmpl.primaryColor }} />
                        <span className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ backgroundColor: tmpl.secondaryColor }} />
                        <span className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ backgroundColor: tmpl.accentColor }} />
                        <span className="text-[10px] text-slate-500 uppercase ml-1 font-mono">{tmpl.fontFamily}</span>
                      </div>

                      <button
                        type="button"
                        disabled={isActive || isPending}
                        onClick={async () => {
                          const res = await applyWebsiteTemplate(tmpl.id);
                          if (res.ok) {
                            setActiveTemplateId(tmpl.id);
                            tenant.theme.primaryColor = tmpl.primaryColor;
                            tenant.theme.secondaryColor = tmpl.secondaryColor;
                            tenant.theme.accentColor = tmpl.accentColor;
                            tenant.theme.fontFamily = tmpl.fontFamily;
                            tenant.theme.templateId = tmpl.id;
                            flashSaved(`Applied "${tmpl.name}" template design!`);
                            setIsTemplatesOpen(false);
                          }
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                          isActive
                            ? "bg-slate-800 text-slate-400 cursor-default"
                            : "bg-amber-500 hover:bg-amber-400 text-slate-950 shadow"
                        }`}
                      >
                        {isActive ? "Active" : "Apply"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ────────────────────────────────────────────────────────── */}
      {/* 6. UNIVERSAL LIVE EDIT MODAL POPUP WITH PHOTO UPLOAD       */}
      {/* ────────────────────────────────────────────────────────── */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg shadow-2xl p-6 text-white animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-amber-500" />
                <h3 className="font-extrabold text-sm">{activeModal.label}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Photo / Image Editor with File Upload */}
              {activeModal.type === "image" && (
                <div className="space-y-3">
                  {/* Upload from Computer Box */}
                  <div className="p-4 rounded-2xl bg-slate-950 border-2 border-dashed border-amber-500/40 text-center space-y-2">
                    <input
                      type="file"
                      ref={fileInputRef}
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    <div className="w-10 h-10 rounded-full bg-amber-500/10 text-amber-500 mx-auto flex items-center justify-center">
                      {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">
                        {isUploading ? "Uploading photo to school assets..." : "Upload Photo from Your Computer"}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">PNG, JPG, WebP up to 15MB</p>
                    </div>
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 shadow transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>{isUploading ? "Uploading..." : "Choose Photo File"}</span>
                    </button>
                    {uploadSuccess && (
                      <p className="text-xs text-emerald-400 font-bold flex items-center justify-center gap-1 mt-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Uploaded to Storage!</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Or Direct Image URL
                    </label>
                    <input
                      type="url"
                      value={inputVal1}
                      onChange={(e) => setInputVal1(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-xs focus:outline-none focus:border-amber-500"
                      placeholder="https://example.com/photo.jpg"
                    />
                  </div>

                  {inputVal1 && (
                    <div className="mt-2 rounded-xl overflow-hidden border border-slate-800 h-44">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={inputVal1} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              )}

              {/* Statistic Editor */}
              {activeModal.type === "stat" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Statistic Value (e.g. 25+, 100%, 15:1)
                    </label>
                    <input
                      type="text"
                      value={inputVal1}
                      onChange={(e) => setInputVal1(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-sm focus:outline-none focus:border-amber-500"
                      autoFocus
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Label / Description</label>
                    <input
                      type="text"
                      value={inputVal2}
                      onChange={(e) => setInputVal2(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </>
              )}

              {/* Page Hero Editor */}
              {activeModal.type === "page_hero" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Page Headline</label>
                    <input
                      type="text"
                      value={inputVal1}
                      onChange={(e) => setInputVal1(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-amber-500"
                      autoFocus
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Subtitle / Overview Description</label>
                    <textarea
                      rows={3}
                      value={inputVal2}
                      onChange={(e) => setInputVal2(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </>
              )}

              {/* Generic Card / Text Editor with optional image upload */}
              {activeModal.type !== "stat" && activeModal.type !== "image" && activeModal.type !== "page_hero" && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Title / Name</label>
                    <input
                      type="text"
                      value={inputVal1}
                      onChange={(e) => setInputVal1(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-amber-500"
                      autoFocus
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Detail / Subtitle / Role</label>
                    <input
                      type="text"
                      value={inputVal2}
                      onChange={(e) => setInputVal2(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  {activeModal.val3 !== undefined && (
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-semibold text-slate-300">
                          {activeModal.type === "facility" || activeModal.type === "gallery" ? "Photo URL" : "Content / Information"}
                        </label>
                        {(activeModal.type === "facility" || activeModal.type === "gallery" || activeModal.type === "announcement") && (
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="text-[11px] text-amber-400 hover:underline flex items-center gap-1"
                          >
                            <Upload className="w-3 h-3" />
                            <span>Upload photo file</span>
                          </button>
                        )}
                      </div>
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setIsUploading(true);
                          const fd = new FormData();
                          fd.append("file", file);
                          const r = await uploadVisualEditorImage(fd);
                          if (r.ok && r.data?.url) {
                            setInputVal3(r.data.url);
                            flashSaved("Photo uploaded!");
                          }
                          setIsUploading(false);
                        }}
                        className="hidden"
                      />
                      <textarea
                        rows={3}
                        value={inputVal3}
                        onChange={(e) => setInputVal3(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveModal}
                disabled={isPending || isUploading}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-colors flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isPending ? "Saving..." : "Save to Website"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
