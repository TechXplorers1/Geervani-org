import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { recordConfirmedDonation } from "@/lib/razorpay";
import type { InsertDonation } from "@shared/schema";

const PROGRAM_LABELS: Record<InsertDonation["program"], string> = {
  general: "Where Most Needed",
  education: "Education",
  nutrition: "Nutrition",
  healthcare: "Healthcare",
};

type TestPaymentDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  donation: InsertDonation | null;
  onSuccess: (paymentId: string, donationId: string) => void;
  onError: (title: string, description: string) => void;
};

export function TestPaymentDialog({
  open,
  onOpenChange,
  donation,
  onSuccess,
  onError,
}: TestPaymentDialogProps) {
  const [isConfirming, setIsConfirming] = useState(false);

  if (!donation) return null;

  const handleConfirmTestPayment = async () => {
    setIsConfirming(true);
    try {
      const paymentId = `pay_test_${Date.now()}`;
      const orderId = `order_test_${Date.now()}`;
      const result = await recordConfirmedDonation(donation, donation.amount, {
        paymentId,
        orderId,
        paymentMethod: "test",
      });

      onOpenChange(false);
      onSuccess(result.paymentId, result.donationId);
      window.location.href = result.redirectUrl;
    } catch (err: any) {
      onError(
        "Donation Failed",
        err?.message || "Could not record the donation. Please try again."
      );
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 overflow-hidden bg-[#FFFFFF]">
        <div className="bg-[#081D42] px-6 py-5 text-[#FFFFFF]">
          <div className="flex items-center justify-between gap-3 pr-6">
            <div>
              <p className="font-heading text-xs uppercase tracking-widest text-[#EFF6FF]/75">
                RootSpring Foundation
              </p>
              <DialogTitle className="font-heading text-xl font-bold text-[#FFFFFF] mt-1">
                Complete Donation
              </DialogTitle>
            </div>
            <Badge className="bg-[#1769AA] text-[#FFFFFF] border-0 shrink-0">
              Test Mode
            </Badge>
          </div>
          <DialogDescription className="text-xs text-[#EFF6FF]/80 mt-2">
            Razorpay live/test API keys are not active on this server. Confirm
            below to record this donation in test mode.
          </DialogDescription>
        </div>

        <DialogHeader className="sr-only">
          <DialogTitle>Complete Donation in Test Mode</DialogTitle>
        </DialogHeader>

        <div className="p-6 space-y-5">
          <div className="rounded-xl border border-[#3B82C4]/25 bg-[#EFF6FF]/55 p-4 space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#52647D]">Donation Amount</span>
              <span className="font-heading text-lg font-bold text-[#081D42]">
                ₹{donation.amount.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#52647D]">Program</span>
              <span className="font-medium text-[#081D42]">
                {PROGRAM_LABELS[donation.program] || donation.program}
              </span>
            </div>
            {donation.donorName && (
              <div className="flex items-center justify-between">
                <span className="text-[#52647D]">Donor</span>
                <span className="font-medium text-[#081D42]">
                  {donation.donorName}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#52647D] shrink-0">Receipt Email</span>
              <span className="font-medium text-[#081D42] truncate">
                {donation.donorEmail}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={isConfirming}
              onClick={() => onOpenChange(false)}
              className="sm:flex-1 h-11 rounded-xl border-[#3B82C4]/30 text-[#081D42]"
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={isConfirming}
              onClick={handleConfirmTestPayment}
              data-testid="button-confirm-test-payment"
              className="sm:flex-[2] h-11 rounded-xl bg-[#081D42] hover:bg-[#1769AA] text-[#FFFFFF] font-semibold"
            >
              {isConfirming ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Recording Payment...
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Confirm Test Payment
                </>
              )}
            </Button>
          </div>

          <p className="flex items-center justify-center gap-1.5 text-xs text-[#52647D]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#1769AA]" />
            Marks payment as Received in Admin Payments
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
