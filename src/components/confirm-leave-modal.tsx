import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const ConfirmLeaveModal = ({
  open,
  setOpen,
  onConfirm,
  title,
  desc,
  cancelLabel = "Cancel",
  confirmLabel = "Yes",
}: {
  open: boolean;
  setOpen: (value: boolean) => void;
  onConfirm: () => void;
  title: string;
  desc: string;
  cancelLabel?: string;
  confirmLabel?: string;
}) => {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {desc}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex justify-end gap-3">
          <DialogClose asChild>
            <Button variant="outline" className="rounded-xl">{cancelLabel}</Button>
          </DialogClose>
          <Button
            variant="destructive"
            className="rounded-xl"
            onClick={() => {
              onConfirm();
              setOpen(false);
            }}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmLeaveModal;
