import { useNavigate, useParams } from "react-router";
import { ProjectDetailHeader } from "@/features/project-detail/components/project-detail-header";
import { ClipCard } from "@/features/project-detail/components/clip-card";
import type { ClipItem } from "@/features/project-detail/types";

// Mock clip data matching the design reference
const MOCK_CLIPS: ClipItem[] = [
  {
    id: "clip-1",
    title: "Your highlight, beautifully framed",
    score: 8.6,
    startFormatted: "11:42",
    endFormatted: "12:18",
    durationFormatted: "00:36 duration",
    currentTimeFormatted: "00:00",
    totalTimeFormatted: "00:36",
    reason:
      "A turning point with an emotional payoff, delivered as a complete thought.",
  },
  {
    id: "clip-2",
    title: "Your highlight, beautifully framed",
    score: 8.6,
    startFormatted: "11:42",
    endFormatted: "12:18",
    durationFormatted: "00:36 duration",
    currentTimeFormatted: "00:00",
    totalTimeFormatted: "00:36",
    reason:
      "A turning point with an emotional payoff, delivered as a complete thought.",
  },
];

export default function ProjectDetailPage() {
  const navigate = useNavigate();
  const { projectId } = useParams<{ projectId?: string }>();

  function handleBackToProjects() {
    navigate("/projects");
  }

  function handleDownloadAll() {
    // In UI slicing mode, log or trigger simulated download
    console.info("Downloading all clips ZIP for project:", projectId);
  }

  function handleDownloadClip(clipId: string) {
    // In UI slicing mode, log or trigger simulated clip download
    console.info("Downloading clip:", clipId, "for project:", projectId);
  }

  return (
    <div className="min-h-svh bg-background py-8 text-foreground sm:py-12">
      <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 sm:gap-8 sm:px-6 lg:px-8">
        {/* Header with navigation and action */}
        <ProjectDetailHeader
          clipCount={MOCK_CLIPS.length}
          onBackToProjects={handleBackToProjects}
          onDownloadAll={handleDownloadAll}
        />

        {/* Clips list */}
        <div className="flex flex-col gap-4 sm:gap-6">
          {MOCK_CLIPS.map((clip) => (
            <ClipCard
              key={clip.id}
              clip={clip}
              onDownload={handleDownloadClip}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
