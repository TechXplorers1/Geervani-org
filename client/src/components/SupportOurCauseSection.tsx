import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertDonationSchema, type InsertDonation } from "@shared/schema";
import { launchRazorpayCheckout } from "@/lib/razorpay";
import { TestPaymentDialog } from "@/components/TestPaymentDialog";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  ArrowRight,
  Heart,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";

const PRESET_AMOUNTS = [500, 1000, 2000, 5000] as const;

const PROGRAM_OPTIONS: Array<{
  value: InsertDonation["program"];
  label: string;
}> = [
  { value: "general", label: "Where Most Needed" },
  { value: "education", label: "Education" },
  { value: "nutrition", label: "Nutrition" },
  { value: "healthcare", label: "Healthcare" },
];

export default function SupportOurCauseSection() {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(1000);
  const [customAmount, setCustomAmount] = useState("");
  const [isInitiating, setIsInitiating] = useState(false);
  const [testCheckoutDonation, setTestCheckoutDonation] =
    useState<InsertDonation | null>(null);
  const { toast } = useToast();

  const form = useForm<InsertDonation>({
    resolver: zodResolver(insertDonationSchema),
    defaultValues: {
      amount: 1000,
      donorName: "",
      donorEmail: "",
      program: "general",
    },
  });

  const handlePresetClick = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount("");
    form.setValue("amount", amount, { shouldValidate: true });
  };

  const handleCustomAmountChange = (value: string) => {
    setCustomAmount(value);
    setSelectedAmount(null);
    const parsed = parseInt(value, 10) || 0;
    form.setValue("amount", parsed, { shouldValidate: true });
  };

  const resetFormAfterSuccess = (paymentId: string) => {
    toast({
      title: "Payment successful!",
      description: `Payment ID: ${paymentId}`,
    });
    form.reset({
      amount: 1000,
      donorName: "",
      donorEmail: "",
      program: "general",
    });
    setSelectedAmount(1000);
    setCustomAmount("");
  };

  const onSubmit = async (data: InsertDonation) => {
    const finalAmount = selectedAmount ?? (parseInt(customAmount, 10) || 0);
    if (finalAmount < 1) {
      toast({
        title: "Invalid amount",
        description: "Please select or enter a valid donation amount.",
        variant: "destructive",
      });
      return;
    }

    const payload: InsertDonation = {
      ...data,
      amount: finalAmount,
    };

    setIsInitiating(true);
    try {
      await launchRazorpayCheckout(payload, finalAmount, {
        onSuccess: (paymentId) => {
          resetFormAfterSuccess(paymentId);
        },
        onError: (title, description) => {
          toast({ title, description, variant: "destructive" });
        },
        onTestModeFallback: () => {
          setTestCheckoutDonation(payload);
        },
      });
    } catch (error) {
      console.error("Payment initiation failed:", error);
      toast({
        title: "Payment Error",
        description: "Failed to initiate secure payment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsInitiating(false);
    }
  };

  const activeAmount = selectedAmount ?? (parseInt(customAmount, 10) || 0);

  return (
    <section
      id="get-involved-section"
      className="w-full py-16 md:py-24 bg-[#EFF6FF] scroll-mt-16"
    >
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* LEFT COLUMN – INFORMATION */}
          <motion.div
            className="lg:col-span-6 space-y-6"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] border border-[#3B82C4]/30 px-3.5 py-1.5 shadow-sm">
              <Heart className="h-3.5 w-3.5 text-[#1769AA]" aria-hidden="true" />
              <span className="font-heading text-[11px] font-bold uppercase tracking-[0.18em] text-[#1769AA]">
                MAKE AN IMPACT
              </span>
            </div>

            <div className="space-y-2">
              <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight tracking-tight text-[#081D42]">
                Support Our Cause
              </h2>
              <p className="font-heading text-lg sm:text-xl font-semibold text-[#1769AA]">
                Your Generosity Can Change Lives.
              </p>
            </div>

            <p className="font-sans text-base md:text-[17px] leading-relaxed text-[#52647D]">
              Every contribution helps us bring meaningful change to communities
              through education, youth development, healthcare and economic
              empowerment. Your support allows us to reach more people,
              strengthen grassroots initiatives and create opportunities for a
              better future.
            </p>

            <p className="font-sans text-base leading-relaxed text-[#52647D]">
              No contribution is too small. Together, we can turn compassion into
              action and make a lasting difference in people&apos;s lives.
            </p>

            <div className="pt-1">
              <Link href="/projects">
                <a
                  data-testid="link-discover-support"
                  className="group inline-flex items-center gap-2 font-heading text-sm sm:text-base font-semibold text-[#1769AA] hover:text-[#081D42] transition-colors"
                >
                  <span>Discover Where Your Support Goes</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </a>
              </Link>
            </div>
          </motion.div>

          {/* RIGHT COLUMN – DONATION AMOUNT SELECTOR */}
          <motion.div
            className="lg:col-span-6"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="rounded-3xl bg-[#FFFFFF] p-6 sm:p-8 shadow-[0_20px_50px_rgba(8,29,66,0.10)] border border-[#3B82C4]/20">
              <div className="mb-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-heading text-2xl font-bold text-[#081D42]">
                    Make a Donation
                  </h3>
                  <span className="inline-flex items-center rounded-full bg-[#EFF6FF] border border-[#3B82C4]/30 px-3 py-1 text-xs font-heading font-semibold text-[#1769AA]">
                    One-Time Donation
                  </span>
                </div>
                <p className="mt-1.5 font-sans text-sm text-[#52647D]">
                  Choose an amount and become a part of our mission.
                </p>
              </div>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  {/* Amount Buttons */}
                  <div>
                    <Label className="block font-heading text-sm font-semibold text-[#081D42] mb-2.5">
                      Select Amount (₹)
                    </Label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-3">
                      {PRESET_AMOUNTS.map((amount) => {
                        const isSelected = selectedAmount === amount;
                        return (
                          <motion.button
                            key={amount}
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            onClick={() => handlePresetClick(amount)}
                            data-testid={`button-donation-preset-${amount}`}
                            aria-pressed={isSelected}
                            className={`h-12 rounded-xl border font-heading text-sm sm:text-base font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769AA] ${
                              isSelected
                                ? "bg-[#081D42] text-[#FFFFFF] border-[#081D42] shadow-md ring-2 ring-[#3B82C4]/35"
                                : "bg-[#EFF6FF]/60 text-[#081D42] border-[#3B82C4]/25 hover:bg-[#EFF6FF] hover:border-[#1769AA] hover:text-[#1769AA]"
                            }`}
                          >
                            ₹{amount.toLocaleString("en-IN")}
                          </motion.button>
                        );
                      })}
                    </div>

                    <div className="relative">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-heading text-sm font-semibold text-[#52647D]"
                      >
                        ₹
                      </span>
                      <Input
                        type="number"
                        min={1}
                        inputMode="numeric"
                        placeholder="Enter custom amount"
                        value={customAmount}
                        onChange={(e) => handleCustomAmountChange(e.target.value)}
                        data-testid="input-donation-custom-amount"
                        aria-label="Custom donation amount in rupees"
                        className={`h-12 pl-8 rounded-xl border-[#3B82C4]/30 text-[#081D42] placeholder:text-[#52647D]/70 focus-visible:ring-[#1769AA] ${
                          selectedAmount === null && customAmount
                            ? "ring-2 ring-[#3B82C4]/40 border-[#1769AA]"
                            : ""
                        }`}
                      />
                    </div>
                  </div>

                  {/* Program selection */}
                  <FormField
                    control={form.control}
                    name="program"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-heading text-sm font-semibold text-[#081D42]">
                          Direct Your Support (Optional)
                        </FormLabel>
                        <div className="grid grid-cols-2 gap-2 pt-0.5">
                          {PROGRAM_OPTIONS.map((option) => {
                            const active = field.value === option.value;
                            return (
                              <button
                                key={option.value}
                                type="button"
                                onClick={() => field.onChange(option.value)}
                                data-testid={`button-donation-program-${option.value}`}
                                className={`h-10 rounded-lg border px-3 text-xs sm:text-sm font-sans font-medium text-left transition-all ${
                                  active
                                    ? "bg-[#EFF6FF] border-[#1769AA] text-[#081D42] font-semibold"
                                    : "bg-[#FFFFFF] border-[#3B82C4]/20 text-[#52647D] hover:bg-[#EFF6FF]/50 hover:text-[#081D42]"
                                }`}
                              >
                                {option.label}
                              </button>
                            );
                          })}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Donor details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <FormField
                      control={form.control}
                      name="donorName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-heading text-xs font-semibold text-[#081D42]">
                            Your Name (Optional)
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Amit Kumar"
                              data-testid="input-home-donor-name"
                              className="h-11 rounded-xl border-[#3B82C4]/30 text-[#081D42] focus-visible:ring-[#1769AA]"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="donorEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="font-heading text-xs font-semibold text-[#081D42]">
                            Email for Receipt *
                          </FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="email"
                              placeholder="amit@example.com"
                              data-testid="input-home-donor-email"
                              className="h-11 rounded-xl border-[#3B82C4]/30 text-[#081D42] focus-visible:ring-[#1769AA]"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Primary Donate CTA */}
                  <Button
                    type="submit"
                    size="lg"
                    disabled={isInitiating}
                    data-testid="button-home-donate-now"
                    className="w-full h-12 rounded-xl bg-[#081D42] hover:bg-[#1769AA] text-[#FFFFFF] font-heading text-base font-semibold shadow-md hover:shadow-lg transition-all duration-300"
                  >
                    {isInitiating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Initiating Secure Payment...
                      </>
                    ) : (
                      <span>
                        Donate Now
                        {activeAmount > 0
                          ? ` • ₹${activeAmount.toLocaleString("en-IN")}`
                          : ""}
                      </span>
                    )}
                  </Button>

                  {/* Security & Receipt Note */}
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 pt-1 text-xs text-[#52647D] text-center">
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 text-[#1769AA]" aria-hidden="true" />
                      Secure payment via Razorpay
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck
                        className="h-3.5 w-3.5 text-[#1769AA]"
                        aria-hidden="true"
                      />
                      80G tax-deductible receipt via email
                    </span>
                  </div>
                </form>
              </Form>
            </div>
          </motion.div>
        </div>
      </div>

      <TestPaymentDialog
        open={!!testCheckoutDonation}
        onOpenChange={(open) => {
          if (!open) setTestCheckoutDonation(null);
        }}
        donation={testCheckoutDonation}
        onSuccess={(paymentId) => {
          resetFormAfterSuccess(paymentId);
        }}
        onError={(title, description) => {
          toast({ title, description, variant: "destructive" });
        }}
      />
    </section>
  );
}
