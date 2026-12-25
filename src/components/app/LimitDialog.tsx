import { AppLink } from "@/components/common/AppLink";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function LimitDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Free limit reached</DialogTitle>
          <DialogDescription>
            You have used this month&apos;s free allowance. Upgrade to Pro for more, or come back later.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Maybe later
          </Button>
          <Button asChild variant="outline">
            <AppLink href="/pricing">View plans</AppLink>
          </Button>
          <Button asChild>
            <AppLink href="/pricing">Upgrade</AppLink>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
