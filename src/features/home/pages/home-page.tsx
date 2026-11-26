import logo from "@/assets/logo.png";
import recentProjectThumbnail from "@/assets/hero.png";
import {
  RecentProjects,
  type RecentProject,
} from "@/features/home/components/recent-projects";
import { VideoSourceInput } from "@/features/home/components/video-source-input";

const recentProjects: RecentProject[] = [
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
    title: "Kenapa Mereka Bersatu Sih_!!!",
    clipCount: 35,
    createdAt: "2026-10-20",
    status: "running",
    progress: 15,
    thumbnailUrl: recentProjectThumbnail,
  },
];

export default function HomePage() {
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
