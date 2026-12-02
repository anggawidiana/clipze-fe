import { HugeiconsIcon } from "@hugeicons/react";
import { AlertCircleIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { ProjectCard } from "@/features/projects/components/project-card";
import { mapJobToProjectItem } from "@/features/projects/lib/map-project";
import { useJobsQuery } from "@/hooks/use-jobs-query";
import { getApiErrorMessage } from "@/lib/api-error";

export default function ProjectsPage() {
  const { data: jobs = [], isLoading, isError, error, refetch } = useJobsQuery();
  const projects = jobs.map(mapJobToProjectItem);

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
      {isError ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-12 text-center">
          <HugeiconsIcon
            icon={AlertCircleIcon}
            strokeWidth={2}
            className="size-5 text-destructive"
          />
          <div>
            <p className="text-sm font-medium text-foreground">
              Gagal memuat proyek
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {getApiErrorMessage(error)}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="rounded-full"
          >
            Coba Lagi
          </Button>
        </div>
      ) : isLoading ? (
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
