// client/src/pages/payment-success.tsx

import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2 } from "lucide-react";

const PROGRAM_LABELS: Record<string, string> = {
  general: "Where Most Needed",
  education: "Education",
  nutrition: "Nutrition",
  healthcare: "Healthcare",
};

export default function PaymentSuccess() {
  const params =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : new URLSearchParams();

  const paymentId = params.get("paymentId") || "";
  const amountRaw = params.get("amount") || "";
  const amount = amountRaw ? Number(amountRaw) : null;
  const program = params.get("program") || "";
  const name = params.get("name") || "";
  const email = params.get("email") || "";

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#EFF6FF]/60 px-4 py-12">
      <div className="max-w-lg w-full bg-[#FFFFFF] border border-[#3B82C4]/25 rounded-2xl p-6 sm:p-8 shadow-sm text-center space-y-5">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-8 w-8" />
        </div>

        <div className="space-y-2">
          <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-50">
            Payment Received
          </Badge>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#081D42]">
            Payment Successful
          </h1>
          <p className="font-sans text-sm sm:text-base text-[#52647D]">
            Thank you for your generous support. Your contribution has been
            recorded successfully.
          </p>
        </div>

        {(amount || paymentId || email) && (
          <div className="rounded-xl border border-[#3B82C4]/20 bg-[#EFF6FF]/50 p-4 text-left text-sm space-y-2">
            {amount !== null && !Number.isNaN(amount) && (
              <div className="flex justify-between gap-4">
                <span className="text-[#52647D]">Amount Paid</span>
                <span className="font-heading font-bold text-[#081D42]">
                  ₹{amount.toLocaleString("en-IN")}
                </span>
              </div>
            )}
            {program && (
              <div className="flex justify-between gap-4">
                <span className="text-[#52647D]">Program</span>
                <span className="font-medium text-[#081D42]">
                  {PROGRAM_LABELS[program] || program}
                </span>
              </div>
            )}
            {name && (
              <div className="flex justify-between gap-4">
                <span className="text-[#52647D]">Donor</span>
                <span className="font-medium text-[#081D42]">{name}</span>
              </div>
            )}
            {email && (
              <div className="flex justify-between gap-4">
                <span className="text-[#52647D]">Receipt Email</span>
                <span className="font-medium text-[#081D42] truncate">
                  {email}
                </span>
              </div>
            )}
            {paymentId && (
              <div className="flex justify-between gap-4">
                <span className="text-[#52647D]">Payment ID</span>
                <span className="font-mono text-xs text-[#081D42]">
                  {paymentId}
                </span>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link href="/">
            <Button className="w-full sm:w-auto bg-[#081D42] hover:bg-[#1769AA] text-[#FFFFFF]">
              Back to Home
            </Button>
          </Link>
          <Link href="/programs">
            <Button
              variant="outline"
              className="w-full sm:w-auto border-[#3B82C4]/30 text-[#081D42]"
            >
              View Programs
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
