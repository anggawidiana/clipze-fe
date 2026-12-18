import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { AlertCircleIcon, Delete02Icon } from "@hugeicons/core-free-icons";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDeleteJob } from "@/hooks/use-delete-job";
import { getApiErrorMessage } from "@/lib/api-error";
import { cn } from "@/lib/utils";

interface DeleteProjectButtonProps {
  jobId: string;
  projectTitle: string;
  variant?: "icon" | "labeled";
  className?: string;
  disabled?: boolean;
  disabledReason?: string;
  onDeleted?: () => void;
}

export function DeleteProjectButton({
  jobId,
  projectTitle,
  variant = "icon",
  className,
  disabled = false,
  disabledReason,
  onDeleted,
}: DeleteProjectButtonProps) {
  const [open, setOpen] = useState(false);
  const deleteJob = useDeleteJob();

  function handleOpenChange(nextOpen: boolean) {
    if (deleteJob.isPending) {
      return;
    }

    setOpen(nextOpen);

    if (!nextOpen) {
      deleteJob.reset();
    }
  }

  function handleConfirm() {
    deleteJob.mutate(jobId, {
      onSuccess: () => {
        setOpen(false);
        onDeleted?.();
      },
    });
  }

  const trigger = (
    <Button
      type="button"
      variant={variant === "labeled" ? "destructive" : "secondary"}
      size={variant === "labeled" ? "sm" : "icon-sm"}
      disabled={disabled}
      aria-label={`Hapus proyek ${projectTitle}`}
      onClick={() => setOpen(true)}
      className={cn(
        variant === "labeled" && "h-9 rounded-full px-4 text-xs font-semibold sm:h-10 sm:px-5 sm:text-sm",
      )}
    >
      <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
      {variant === "labeled" && <span>Hapus proyek</span>}
    </Button>
  );

  return (
    <>
      {disabled && disabledReason ? (
        <Tooltip>
          <TooltipTrigger
            render={<span className={cn("inline-flex", className)} />}
          >
            {trigger}
          </TooltipTrigger>
          <TooltipContent>{disabledReason}</TooltipContent>
        </Tooltip>
      ) : (
        <span className={cn("inline-flex", className)}>{trigger}</span>
      )}

      <AlertDialog open={open} onOpenChange={handleOpenChange}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus proyek ini?</AlertDialogTitle>
            <AlertDialogDescription>
              &quot;{projectTitle}&quot; akan dihapus permanen, termasuk video
              sumber, klip, dan thumbnail. Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {deleteJob.isError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
            >
              <HugeiconsIcon
                icon={AlertCircleIcon}
                strokeWidth={2}
                className="mt-0.5 size-4 shrink-0"
              />
              <span>{getApiErrorMessage(deleteJob.error)}</span>
            </div>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel
              type="button"
              disabled={deleteJob.isPending}
              className="rounded-full"
            >
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              type="button"
              variant="destructive"
              disabled={deleteJob.isPending}
              onClick={handleConfirm}
              className="rounded-full"
            >
              {deleteJob.isPending ? "Menghapus..." : "Hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
