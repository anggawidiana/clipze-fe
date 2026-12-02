import { useQuery } from "@tanstack/react-query";
import logo from "@/assets/logo.png";
import recentProjectThumbnail from "@/assets/hero.png";
import {
  RecentProjects,
  type RecentProject,
} from "@/features/home/components/recent-projects";
import { VideoSourceInput } from "@/features/home/components/video-source-input";
import { jobsService } from "@/services/jobs-service";

export default function HomePage() {
  const { data: jobs = [] } = useQuery({
    queryKey: ["jobs"],
    queryFn: () => jobsService.getJobs(),
  });

  const recentProjects: RecentProject[] = jobs.slice(0, 6).map((job) => ({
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
      {/* LOGO */}
      <div className="flex items-center gap-1 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring">
        <div className="bg-background aspect-square rounded-sm size-fit p-1.5 sm:p-2">
          <img
            src={logo}
            alt="Clipze Logo"
            className="aspect-square object-cover size-8 sm:size-10"
          />
        </div>
        <span className="font-sans font-bold text-xl sm:text-2xl">Clipze</span>
      </div>

      {/* UPLOAD SECTION */}
      <section className="flex flex-col gap-3 sm:gap-4">
        <h2 className="text-xl font-semibold sm:text-2xl">
          Start a New Project
        </h2>
        <VideoSourceInput />
      </section>

      {/* RECENT PROJECTS */}
      <RecentProjects projects={recentProjects} />
    </div>
  );
}
