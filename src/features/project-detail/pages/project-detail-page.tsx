import { useNavigate, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { ProjectDetailHeader } from "@/features/project-detail/components/project-detail-header";
import { ClipCard } from "@/features/project-detail/components/clip-card";
import { jobsService } from "@/services/jobs-service";

export default function ProjectDetailPage() {
  const navigate = useNavigate();
  const params = useParams<{ projectId?: string; id?: string }>();
  const projectId = params.projectId || params.id || "recent-1";

  const { data: job, isLoading } = useQuery({
    queryKey: ["job", projectId],
    queryFn: () => jobsService.getJobById(projectId),
    enabled: !!projectId,
  });

  function handleBackToProjects() {
    navigate("/projects");
  }

  function handleDownloadAll() {
    jobsService.downloadAllClips(projectId);
  }

  function handleDownloadClip(clipId: string) {
    const selectedClip = job?.clips?.find((c) => c.id === clipId);
    jobsService.downloadClip(projectId, clipId, selectedClip?.title);
  }

  const clips = job?.clips || [];

  return (
    <div className="min-h-svh bg-background py-8 text-foreground sm:py-12">
      <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 sm:gap-8 sm:px-6 lg:px-8">
        {/* Header with navigation and action */}
        <ProjectDetailHeader
          clipCount={clips.length}
          onBackToProjects={handleBackToProjects}
          onDownloadAll={handleDownloadAll}
        />

        {/* Clips list */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <p className="text-sm">Memuat klip video...</p>
          </div>
        ) : clips.length > 0 ? (
          <div className="flex flex-col gap-4 sm:gap-6">
            {clips.map((clip) => (
              <ClipCard
                key={clip.id}
                clip={clip}
                onDownload={handleDownloadClip}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center">
            <p className="text-sm font-medium text-foreground">
              Tidak ada klip yang ditemukan
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {job?.errorMessage || "Tidak ada momen yang memenuhi ambang batas kualitas."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
