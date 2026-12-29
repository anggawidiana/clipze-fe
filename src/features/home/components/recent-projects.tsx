import { Link } from "react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Clock01Icon,
  Image01Icon,
  Megaphone01Icon,
} from "@hugeicons/core-free-icons";

import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type RecentProjectStatus = "queued" | "running" | "done" | "error";

export interface RecentProject {
  id: string;
  title: string;
  campaignName?: string | null;
  clipCount: number;
  createdAt: string;
  status: RecentProjectStatus;
  progress?: number;
  thumbnailUrl?: string;
}

interface RecentProjectsProps {
  projects: RecentProject[];
  className?: string;
}

function formatProjectDate(createdAt: string) {
  return createdAt.slice(0, 10).replaceAll("-", ".");
}

function isProcessing(status: RecentProjectStatus) {
  return status === "queued" || status === "running";
}

function RecentProjectCard({ project }: { project: RecentProject }) {
  const progress = Math.min(
    100,
    Math.max(0, Math.round(project.progress ?? 0)),
  );

  const targetRoute = isProcessing(project.status)
    ? `/processing#${project.id}`
    : `/projects/${project.id}`;

  return (
    <Link
      to={targetRoute}
      className="group block shrink-0 snap-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-2xl"
    >
      <Card
        size="sm"
        className="w-36 gap-0 py-0 transition-all duration-200 group-hover:border-primary/50 group-hover:shadow-md sm:w-40"
      >
        <div className="relative flex aspect-2/1 w-full items-center justify-center overflow-hidden rounded-t-2xl bg-muted">
          {project.thumbnailUrl ? (
            <img
              src={project.thumbnailUrl}
              alt=""
              loading="lazy"
              className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <HugeiconsIcon
              icon={Image01Icon}
              strokeWidth={1.8}
              className="size-5 text-muted-foreground"
            />
          )}

          {isProcessing(project.status) && (
            <span className="relative z-10 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-secondary backdrop-blur-sm">
              <HugeiconsIcon
                icon={Clock01Icon}
                strokeWidth={2}
                className="size-3.5"
              />
              {progress}%
            </span>
          )}
        </div>

        <CardContent className="flex flex-col gap-1 px-3 py-2.5">
          <CardTitle className="truncate text-sm font-medium transition-colors group-hover:text-primary">
            {project.title}
          </CardTitle>
          <p className="truncate font-mono text-[11px] text-muted-foreground">
            {project.clipCount} clips | {formatProjectDate(project.createdAt)}
          </p>
          {project.campaignName && (
            <span className="inline-flex max-w-full items-center gap-1 self-start rounded-full border border-border/60 bg-input/30 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              <HugeiconsIcon
                icon={Megaphone01Icon}
                strokeWidth={2}
                className="size-3 shrink-0"
              />
              <span className="truncate">
                Campaign: {project.campaignName}
              </span>
            </span>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

export function RecentProjects({ projects, className }: RecentProjectsProps) {
  return (
    <section className={cn("flex flex-col gap-3 sm:gap-4", className)}>
      <h2 className="text-xl font-semibold sm:text-2xl">Recent Projects</h2>

      {projects.length > 0 ? (
        <div className="flex w-full snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin] sm:gap-4">
          {projects.map((project) => (
            <RecentProjectCard
              key={project.id}
              project={project}
            />
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Belum ada proyek terbaru.</p>
      )}
    </section>
  );
}
