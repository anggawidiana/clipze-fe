import { useQuery } from "@tanstack/react-query";
import recentProjectThumbnail from "@/assets/hero.png";
import { ProjectCard } from "@/features/projects/components/project-card";
import type { ProjectItem } from "@/features/projects/types";
import { jobsService } from "@/services/jobs-service";

export default function ProjectsPage() {
  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ["jobs"],
    queryFn: () => jobsService.getJobs(),
  });

  const projects: ProjectItem[] = jobs.map((job) => ({
    id: job.id,
    title: job.title,
    clipCount: job.clips?.length ?? 0,
    createdAt: job.createdAt,
    status: job.status,
    progress: job.progress,
    thumbnailUrl: job.clips?.[0]?.thumbnailUrl || recentProjectThumbnail,
  }));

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
      {isLoading ? (
        <div className="flex justify-center py-12 text-sm text-muted-foreground">
          Memuat daftar proyek...
        </div>
      ) : projects.length > 0 ? (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 sm:gap-4">
          {projects.map((project) => (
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
