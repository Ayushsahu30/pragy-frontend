import { track } from "@/lib/analytics";
import { readAttribution } from "@/lib/attribution";
import { ApiError, call } from "@/lib/auth";

/** Buying and webinars. The backend decides every price and checks every payment. */

export type NextWebinar = {
  id: string;
  title: string;
  startsAt: string;
  durationMinutes: number;
  /** For a free webinar: the normal price, shown crossed out (0 = none). */
  pricePaise: number;
  /** A paid webinar on offer: the higher normal price, shown crossed out. */
  normalPricePaise: number | null;
  isFree: boolean;
};

export type MyWebinar = {
  id: string;
  title: string;
  startsAt: string;
  durationMinutes: number;
  status: "UPCOMING" | "FINISHED" | "CANCELLED";
  meetingUrl: string | null;
};

export type CheckoutDetails = {
  orderId: string;
  razorpayOrderId: string;
  keyId: string;
  amountPaise: number;
  discountPaise: number;
  currency: string;
  description: string;
  prefill: { name: string; email: string; contact: string };
};

export type OrderStatus = "CREATED" | "PAID" | "FAILED" | "REFUNDED";

/** What a promo code takes off, for one product. */
export type PromoPreview = {
  code: string;
  /** The product it was checked for. */
  product: string;
  pricePaise: number;
  discountPaise: number;
  amountPaise: number;
};

export type OrderSummary = {
  id: string;
  status: OrderStatus;
  amountPaise: number;
  discountPaise: number;
  promoCode: string | null;
  manual: boolean;
  refundedAt: string | null;
  currency: string;
  buyer: { name: string | null; email: string; phone: string | null };
  /** Razorpay's payment id, once paid. */
  paymentId: string | null;
  product: { slug: string; name: string };
  webinar: { id: string; title: string; startsAt: string } | null;
  /** For courses: when access ends (null = never). */
  access: { endsAt: string | null } | null;
  /** For calls: the booked time and Meet link (PENDING until booked). */
  call: {
    startsAt: string;
    status: "BOOKED" | "NEEDS_NEW_TIME" | "CANCELLED" | "PENDING";
    meetingUrl: string | null;
    discountCode: string | null;
  } | null;
  paidAt: string | null;
};

/** One PDF lesson, with where this person is in it. */
export type CourseLesson = {
  id: string;
  title: string;
  description: string | null;
  pageCount: number;
  lastPage: number;
  completed: boolean;
};

export type CourseModule = { id: string; title: string; description: string; lessons: CourseLesson[] };

/** The PDF course for a user with access. No modules yet = "being prepared". */
export type CourseInfo = {
  title: string;
  endsAt: string | null;
  progress: { done: number; total: number };
  /** The lesson to open first (last read, else the first lesson). */
  resumeLessonId: string | null;
  modules: CourseModule[];
};

export const paymentsApi = {
  nextWebinar: () => call<{ webinar: NextWebinar | null }>("/webinars/next"),

  /** Seats you bought. `upcoming`: only ones not cancelled and not over yet. */
  myWebinars: (upcoming = false) =>
    call<{ webinars: MyWebinar[] }>(`/webinars/mine${upcoming ? "?upcoming=1" : ""}`),

  /** Books a seat in a free webinar. No login; the joining link is emailed. */
  bookFreeSeat: (webinarId: string, input: { email: string; name?: string; phone?: string }) =>
    call<{ ok: true }>(`/webinars/${encodeURIComponent(webinarId)}/signups`, {
      method: "POST",
      body: JSON.stringify({ ...input, attribution: readAttribution() }),
    }),

  startWebinarOrder: (webinarId: string, promoCode?: string) =>
    call<CheckoutDetails>("/payments/orders", {
      method: "POST",
      body: JSON.stringify({ product: "webinar", webinarId, promoCode , attribution: readAttribution() }),
    }),

  startCourseOrder: (promoCode?: string) =>
    call<CheckoutDetails>("/payments/orders", {
      method: "POST",
      body: JSON.stringify({ product: "pdf-course", promoCode , attribution: readAttribution() }),
    }),

  /** A paid call at the picked time. */
  startCallOrder: (product: "team-call" | "consultation", slotStart: string, promoCode?: string) =>
    call<CheckoutDetails>("/payments/orders", {
      method: "POST",
      body: JSON.stringify({ product, slotStart, promoCode , attribution: readAttribution() }),
    }),

  /** A personal coaching plan, e.g. "pt-2027-hero-3m". */
  startPlanOrder: (product: string, promoCode?: string) =>
    call<CheckoutDetails>("/payments/orders", { method: "POST", body: JSON.stringify({ product, promoCode , attribution: readAttribution() }) }),

  /** What a promo code would take off. Fails with the reason when it can't be used. */
  checkPromo: async (input: { product: string; webinarId?: string; promoCode: string }): Promise<PromoPreview> => ({
    ...(await call<Omit<PromoPreview, "product">>("/payments/promo-check", {
      method: "POST",
      body: JSON.stringify(input),
    })),
    product: input.product,
  }),

  confirm: (input: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }) =>
    call<{ orderId: string; status: OrderStatus }>("/payments/confirm", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  order: (orderId: string) => call<OrderSummary>(`/payments/orders/${encodeURIComponent(orderId)}`),
};

export const courseApi = {
  /** Fails with ApiError code NO_ACCESS when the user has no active access. */
  info: () => call<CourseInfo>("/courses/pdf"),

  /** Remembers the page; reaching the last page finishes the lesson. */
  saveProgress: (lessonId: string, page: number) =>
    call<{ completed: boolean }>(`/courses/pdf/lessons/${encodeURIComponent(lessonId)}/progress`, {
      method: "PUT",
      body: JSON.stringify({ page }),
    }),

  /** "Mark as done", or undo it. */
  setDone: (lessonId: string, done: boolean) =>
    call<{ completed: boolean }>(`/courses/pdf/lessons/${encodeURIComponent(lessonId)}/done`, {
      method: "PUT",
      body: JSON.stringify({ done }),
    }),

  /** One watermarked page of a lesson, as an image. */
  async page(lessonId: string, page: number): Promise<Blob> {
    const res = await fetch(`/api/courses/pdf/lessons/${encodeURIComponent(lessonId)}/pages/${page}`, {
      credentials: "same-origin",
      cache: "no-store",
    });
    if (res.ok) return res.blob();
    const body = (await res.json().catch(() => null)) as { code?: string; message?: string } | null;
    throw new ApiError(body?.code ?? `HTTP_${res.status}`, body?.message ?? "This page could not be loaded.", res.status);
  },
};

/**
 * The whole payment, after the backend created the order: opens Razorpay's
 * window and, when paid, asks the backend to check Razorpay's signature.
 * Access is given by the backend, never by this function.
 */
export async function checkout(
  details: CheckoutDetails,
  brandName: string,
): Promise<{ result: "paid"; orderId: string } | { result: "closed" } | { result: "failed"; reason: string }> {
  const item = { item_name: details.description, price: details.amountPaise / 100, quantity: 1 };
  const money = { currency: details.currency, value: details.amountPaise / 100 };
  track("begin_checkout", { ...money, items: [item] });
  const outcome = await openCheckout(details, brandName);
  if (outcome.result !== "paid") return outcome;
  track("purchase", { ...money, transaction_id: details.orderId, items: [item] });
  await paymentsApi
    .confirm({
      razorpayOrderId: outcome.response.razorpay_order_id,
      razorpayPaymentId: outcome.response.razorpay_payment_id,
      razorpaySignature: outcome.response.razorpay_signature,
    })
    .catch(() => undefined); // Razorpay's webhook can still confirm it; the success page waits for it
  return { result: "paid", orderId: details.orderId };
}

/** "Sun, 14 Dec 2026, 7:00 pm IST". Webinars run on Indian time. */
export function formatIST(iso: string): string {
  const text = new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));
  return `${text} IST`;
}

/** "14 Dec, 7:00 pm IST": the short form, for phones. */
export function formatDayIST(iso: string): string {
  const text = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));
  return `${text} IST`;
}

/** Paise to "₹250" or "₹1,20,000". */
export function formatPaise(paise: number): string {
  return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(paise / 100)}`;
}

// ---- Razorpay's payment window (https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/) ----

type RazorpaySuccess = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayFailure = { error?: { description?: string } };

/** Closes the payment window just before the order expires (30 minutes, set in the backend). */
const CHECKOUT_TIMEOUT_SECONDS = 29 * 60;

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  /** Seconds until Razorpay closes the window, so nobody pays an expired order. */
  timeout: number;
  name: string;
  description: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  handler: (response: RazorpaySuccess) => void;
  modal: { ondismiss: () => void };
};

type RazorpayWindow = { open: () => void; on: (event: "payment.failed", cb: (r: RazorpayFailure) => void) => void };

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayWindow;
  }
}

let scriptPromise: Promise<void> | null = null;

/** Loads Razorpay's checkout script once. */
function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Razorpay could not load"));
    };
    document.body.appendChild(script);
  });
  return scriptPromise;
}

/**
 * Opens the payment window. Resolves with Razorpay's signed result when the
 * customer pays, or "closed" / "failed" (with Razorpay's reason) otherwise.
 */
export async function openCheckout(
  details: CheckoutDetails,
  brandName: string,
): Promise<{ result: "paid"; response: RazorpaySuccess } | { result: "closed" } | { result: "failed"; reason: string }> {
  await loadRazorpay();
  return new Promise((resolve) => {
    let lastFailure: string | null = null;
    const rzp = new window.Razorpay!({
      key: details.keyId,
      amount: details.amountPaise,
      currency: details.currency,
      order_id: details.razorpayOrderId,
      timeout: CHECKOUT_TIMEOUT_SECONDS,
      name: brandName,
      description: details.description,
      prefill: details.prefill,
      theme: { color: "#483c32" },
      handler: (response) => resolve({ result: "paid", response }),
      modal: {
        // Closed without paying. If a payment failed before, report that reason.
        ondismiss: () => resolve(lastFailure ? { result: "failed", reason: lastFailure } : { result: "closed" }),
      },
    });
    // The window lets the customer retry after a failure, so only remember it.
    rzp.on("payment.failed", (r) => {
      lastFailure = r.error?.description ?? "The payment did not go through.";
    });
    rzp.open();
  });
}
