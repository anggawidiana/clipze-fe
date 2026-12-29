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
import { useDeleteCampaign } from "@/hooks/use-campaigns-mutations";
import { getApiErrorMessage } from "@/lib/api-error";

interface DeleteCampaignButtonProps {
  campaignId: string;
  campaignName: string;
}

export function DeleteCampaignButton({
  campaignId,
  campaignName,
}: DeleteCampaignButtonProps) {
  const [open, setOpen] = useState(false);
  const deleteCampaign = useDeleteCampaign();

  function handleOpenChange(nextOpen: boolean) {
    if (deleteCampaign.isPending) {
      return;
    }

    setOpen(nextOpen);

    if (!nextOpen) {
      deleteCampaign.reset();
    }
  }

  function handleConfirm() {
    deleteCampaign.mutate(campaignId, {
      onSuccess: () => {
        setOpen(false);
      },
    });
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        aria-label={`Hapus campaign ${campaignName}`}
        onClick={() => setOpen(true)}
        className="h-8 gap-1.5 rounded-full px-3 text-xs"
      >
        <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} className="size-3.5" />
        <span>Hapus</span>
      </Button>

      <AlertDialog open={open} onOpenChange={handleOpenChange}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus campaign?</AlertDialogTitle>
            <AlertDialogDescription>
              &quot;{campaignName}&quot; akan dihapus permanen. Proyek yang
              sudah dibuat tetap aman dan memakai salinan pengaturan campaign
              ini.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {deleteCampaign.isError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
            >
              <HugeiconsIcon
                icon={AlertCircleIcon}
                strokeWidth={2}
                className="mt-0.5 size-4 shrink-0"
              />
              <span>{getApiErrorMessage(deleteCampaign.error)}</span>
            </div>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel
              type="button"
              disabled={deleteCampaign.isPending}
              className="rounded-full"
            >
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              type="button"
              variant="destructive"
              disabled={deleteCampaign.isPending}
              onClick={handleConfirm}
              className="rounded-full"
            >
              {deleteCampaign.isPending ? "Menghapus..." : "Hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
