import { queryClient } from "@/lib/queryClient";
import { createDonation } from "@/lib/rtdb";
import type { InsertDonation } from "@shared/schema";

/** Dynamically loads the Razorpay Checkout script once. */
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (
      document.querySelector(
        'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
      )
    ) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export type ConfirmedPaymentMeta = {
  paymentId: string;
  orderId?: string;
  paymentMethod: "razorpay" | "test";
};

/** Saves a confirmed donation in RTDB and returns the receipt redirect URL. */
export async function recordConfirmedDonation(
  donation: InsertDonation,
  amount: number,
  meta: ConfirmedPaymentMeta
): Promise<{ donationId: string; paymentId: string; redirectUrl: string }> {
  const saved = await createDonation({
    ...donation,
    amount,
    paymentId: meta.paymentId,
    ...(meta.orderId ? { orderId: meta.orderId } : {}),
    status: "received",
    paymentMethod: meta.paymentMethod,
  });

  await queryClient.invalidateQueries({ queryKey: ["donations"] });

  const query = new URLSearchParams({
    donationId: saved.id || "",
    paymentId: meta.paymentId,
    email: donation.donorEmail || "",
    name: donation.donorName || "",
    amount: String(amount),
    program: donation.program || "general",
    status: "received",
  }).toString();

  return {
    donationId: saved.id || "",
    paymentId: meta.paymentId,
    redirectUrl: `/payment-success?${query}`,
  };
}

type RazorpayCallbacks = {
  onSuccess: (paymentId: string, donationId: string) => void;
  onError: (title: string, description: string) => void;
  onTestModeFallback: () => void;
};

/**
 * Creates a Razorpay order on the server and opens the Razorpay Checkout modal.
 * Falls back to the interactive test payment dialog if Razorpay API credentials
 * are unavailable or rejected.
 */
export async function launchRazorpayCheckout(
  donation: InsertDonation,
  amount: number,
  callbacks: RazorpayCallbacks
): Promise<void> {
  const orderResponse = await fetch("/api/create-order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ amount, currency: "INR" }),
  });

  const orderData = await orderResponse.json().catch(() => ({}));

  if (!orderResponse.ok) {
    if (
      orderResponse.status === 401 ||
      orderResponse.status === 503 ||
      orderData?.code === "RAZORPAY_AUTH_FAILED" ||
      orderData?.code === "RAZORPAY_NOT_CONFIGURED"
    ) {
      callbacks.onTestModeFallback();
      return;
    }

    callbacks.onError(
      "Payment Error",
      orderData?.message || "Failed to initiate secure payment. Please try again."
    );
    return;
  }

  const { orderId, keyId, amount: orderAmount } = orderData;

  const loaded = await loadRazorpayScript();
  if (!loaded) {
    callbacks.onError(
      "Payment SDK failed to load",
      "Please check your internet and try again."
    );
    return;
  }

  const RazorpayCtor = (window as any).Razorpay;
  if (!RazorpayCtor) {
    callbacks.onError(
      "Payment SDK not available",
      "Razorpay SDK not found on window. Please retry."
    );
    return;
  }

  const options = {
    key: keyId,
    amount: orderAmount,
    currency: "INR",
    name: "RootSpring Foundation",
    description: "Donation",
    order_id: orderId,
    handler: async function (response: any) {
      try {
        const result = await recordConfirmedDonation(donation, amount, {
          paymentId: response.razorpay_payment_id,
          orderId: response.razorpay_order_id || orderId,
          paymentMethod: "razorpay",
        });

        callbacks.onSuccess(result.paymentId, result.donationId);
        window.location.href = result.redirectUrl;
      } catch (err: any) {
        callbacks.onError(
          "Receipt Recording Failed",
          err?.message ||
            "Payment succeeded, but saving your donation record failed."
        );
      }
    },
    prefill: {
      name: donation.donorName || "",
      email: donation.donorEmail || "",
    },
    notes: {
      program: donation.program || "general",
    },
    theme: {
      color: "#081D42",
    },
  };

  const razorpay = new RazorpayCtor(options);
  razorpay.on("payment.failed", (resp: any) => {
    callbacks.onError(
      "Payment Failed",
      resp?.error?.description || "The payment was not completed."
    );
  });
  razorpay.open();
}
