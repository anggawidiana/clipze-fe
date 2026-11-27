import recentProjectThumbnail from "@/assets/hero.png";
import { ProjectCard } from "@/features/projects/components/project-card";
import type { ProjectItem } from "@/features/projects/types";

const MOCK_PROJECTS: ProjectItem[] = [
  {
    id: "recent-1",
    title: "Kenapa Mereka Bersatu Sih_!!!",
    clipCount: 35,
    createdAt: "2026-10-20",
    status: "done",
    thumbnailUrl: recentProjectThumbnail,
  },
  {
    id: "recent-2",
    title: "Tips Coding Efektif dengan AI",
    clipCount: 12,
    createdAt: "2026-10-18",
    status: "done",
    thumbnailUrl: recentProjectThumbnail,
  },
  {
    id: "recent-3",
    title: "Podcast Seputar Teknologi #42",
    clipCount: 0,
    createdAt: "2026-10-15",
    status: "running",
    progress: 48,
    thumbnailUrl: recentProjectThumbnail,
  },
  {
    id: "recent-4",
    title: "Belajar React 19 dalam 1 Jam",
    clipCount: 18,
    createdAt: "2026-10-12",
    status: "done",
    thumbnailUrl: recentProjectThumbnail,
  },
  {
    id: "recent-5",
    title: "Strategi Scale-up Startup 2027",
    clipCount: 24,
    createdAt: "2026-10-08",
    status: "done",
    thumbnailUrl: recentProjectThumbnail,
  },
  {
    id: "recent-6",
    title: "Review Gadget Terbaru Minggu Ini",
    clipCount: 0,
    createdAt: "2026-10-05",
    status: "queued",
    progress: 0,
    thumbnailUrl: recentProjectThumbnail,
  },
];

export default function ProjectsPage() {
  return (
    <div className="flex flex-col gap-6 px-4 sm:gap-8 sm:px-0">
      {/* Header Section */}
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          My Projects
        </h1>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Semua video dan proyek klip yang pernah Anda proses.
        </p>
      </div>

      {/* Projects Grid */}
      {MOCK_PROJECTS.length > 0 ? (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4">
          {MOCK_PROJECTS.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center">
          <p className="text-sm font-medium text-foreground">
            Belum ada proyek
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Mulai proyek baru dari halaman beranda untuk membuat klip video.
          </p>
        </div>
      )}
    </div>
  );
}
