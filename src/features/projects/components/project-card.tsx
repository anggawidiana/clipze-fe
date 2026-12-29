import { Link } from "react-router";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Clock01Icon,
  Image01Icon,
  Megaphone01Icon,
} from "@hugeicons/core-free-icons";

import { DeleteProjectButton } from "@/components/delete-project-button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ProjectItem, ProjectStatus } from "../types";

interface ProjectCardProps {
  project: ProjectItem;
  className?: string;
}

function formatProjectDate(createdAt: string) {
  return createdAt.slice(0, 10).replaceAll("-", ".");
}

function isProcessing(status: ProjectStatus) {
  return status === "queued" || status === "running";
}

export function ProjectCard({ project, className }: ProjectCardProps) {
  const progress = Math.min(
    100,
    Math.max(0, Math.round(project.progress ?? 0)),
  );

  // Per ARCHITECTURE.md:
  // Clicking queued or running navigates to /processing#<id>
  // Clicking done navigates to /projects/:id
  const targetRoute = isProcessing(project.status)
    ? `/processing#${project.id}`
    : `/projects/${project.id}`;
  const isRunning = project.status === "running";

  return (
    <div className="group relative">
      <Link
        to={targetRoute}
        className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Card
          size="sm"
          className={cn(
            "w-full gap-0 py-0 transition-all duration-200 group-hover:border-primary/50 group-hover:shadow-md",
            className
          )}
        >
          <div className="relative flex aspect-2/1 w-full items-center justify-center overflow-hidden rounded-t-2xl bg-muted">
            {project.thumbnailUrl ? (
              <img
                src={project.thumbnailUrl}
                alt={project.title}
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

          <CardContent className="flex flex-col gap-1 px-3 py-2.5 sm:px-3.5 sm:py-3">
            <CardTitle className="truncate text-sm font-medium transition-colors group-hover:text-primary">
              {project.title}
            </CardTitle>
            <p className="truncate font-mono text-[11px] text-muted-foreground">
              {project.clipCount} clips | {formatProjectDate(project.createdAt)}
            </p>
            {project.campaignName && (
              <span className="mt-0.5 inline-flex max-w-full items-center gap-1 self-start rounded-full border border-border/60 bg-input/30 px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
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

      <DeleteProjectButton
        jobId={project.id}
        projectTitle={project.title}
        disabled={isRunning}
        disabledReason={
          isRunning
            ? "Job sedang diproses dan belum dapat dihapus."
            : undefined
        }
        className="absolute top-2 right-2 z-20 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100"
      />
    </div>
  );
}
