/**
 * Words on the hidden personal coaching plans page (design approved by Pragy,
 * 28 Dec 2026). The prices are not here: the backend sends them (GET /pt/plans),
 * because they change by themselves when the offer ends.
 */

export type PtPlanId = "standard" | "premium" | "hero" | "diamond";
export type PlanDuration = "3m" | "6m";

export const planDurations: { id: PlanDuration; label: string; months: number }[] = [
  { id: "3m", label: "3 months", months: 3 },
  { id: "6m", label: "6 months", months: 6 },
];

/** Indian cards can't pay more than this at once on Razorpay, so bigger plans are paid by bank transfer. */
export const MAX_ONLINE_RUPEES = 75_000;

export const ptPlansPage = {
  eyebrow: "Personal coaching",
  title: "Pick your plan.",
  intro: "One on one with Pragy. Choose how much of his time you want.",
  steps: [
    {
      title: "Reserve your place",
      text: "Complete your payment securely through Razorpay, or by bank transfer for a plan above ₹75,000.",
    },
    { title: "A personal welcome", text: "Our team contacts you on WhatsApp and prepares everything for your start." },
    {
      title: "Your transformation begins",
      text: "Pragy reviews your features in detail, designs your personal plan, and meets you on your first call.",
    },
  ],
  smallPrint:
    "Calls are booked in advance, and unused calls do not move to the next month. We never ask for your OTP, UPI PIN or card CVV. Pay only on this page.",
};

export type PtPlan = {
  id: PtPlanId;
  name: string;
  tagline: string;
  calls: { video: string; voice: string; doubts: string; total: number };
  /** Heading of the features. Calls are not counted, so nobody adds up the calls of two plans. */
  featuresTitle: string;
  features: string[];
};

export const ptPlans: PtPlan[] = [
  {
    id: "standard",
    name: "Standard",
    tagline: "A clear plan made for you, with a call every month.",
    calls: { video: "1 a month", voice: "–", doubts: "–", total: 1 },
    featuresTitle: "6 features included",
    features: [
      "Personalised face, skin, posture and diet plans",
      "Tongue and mouth habit correction",
      "Guidance on what is holding your looks back",
      "General workout and hair routines for your age and gender",
      "Routine updated once a month",
      "Chat support",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    tagline: "More calls, and help with your daily choices.",
    calls: { video: "2 a month", voice: "1 a week", doubts: "–", total: 6 },
    featuresTitle: "All 6 Standard features, plus 3 more",
    features: [
      "Routine updated twice a month",
      "Help choosing skin and grooming products",
      "Help with everyday food choices",
    ],
  },
  {
    id: "hero",
    name: "Hero",
    tagline: "Every part made only for you, with Pragy beside you each week.",
    calls: { video: "1 a week", voice: "1 a week", doubts: "1 a week", total: 12 },
    featuresTitle: "All 9 Premium features, plus 5 more",
    features: [
      "Face, skin, posture and diet plans, fully personalised",
      "Workout and hair routines, fully personalised",
      "Routine updated every week",
      "Reference videos for gym form",
      "Skool community included",
    ],
  },
  {
    id: "diamond",
    name: "Diamond",
    // The backend stops selling Diamond at 5 clients (DIAMOND_CLIENTS in pt-plans.ts there).
    tagline: "The most time with Pragy. Only 5 clients at a time.",
    calls: { video: "2 a week", voice: "2 a week", doubts: "1 a week", total: 20 },
    featuresTitle: "All 14 Hero features, plus 3 more",
    features: [
      "Priority replies on chat",
      "Routine updated weekly / when needed",
      "Send your gym video and Pragy corrects your form",
    ],
  },
];

/** true = a tick, false = a dash. In the order of ptPlans. */
type Cells = [string | boolean, string | boolean, string | boolean, string | boolean];

/** The comparison. `short` and `shortCells` are for phones, where the whole chart fits one screen. */
export const planComparison: { label: string; short: string; cells: Cells; shortCells?: Cells; strong?: boolean }[] = [
  {
    label: "Face, skin, posture and diet plans",
    short: "Face, skin, posture, diet",
    cells: ["Personal", "Personal", "Fully personal", "Fully personal"],
    shortCells: ["Personal", "Personal", "Full", "Full"],
  },
  {
    label: "Workout and hair routines",
    short: "Workout and hair",
    cells: ["General", "General", "Fully personal", "Fully personal"],
    shortCells: ["General", "General", "Full", "Full"],
  },
  { label: "Tongue and mouth habit correction", short: "Habit correction", cells: [true, true, true, true] },
  {
    label: "Video calls",
    short: "Video calls",
    cells: ["1 a month", "2 a month", "1 a week", "2 a week"],
    shortCells: ["1/month", "2/month", "1/week", "2/week"],
  },
  {
    label: "Voice calls",
    short: "Voice calls",
    cells: [false, "1 a week", "1 a week", "2 a week"],
    shortCells: [false, "1/week", "1/week", "2/week"],
  },
  {
    label: "Extra sessions for doubts",
    short: "Doubt sessions",
    cells: [false, false, "1 a week", "1 a week"],
    shortCells: [false, false, "1/week", "1/week"],
  },
  { label: "Total calls a month", short: "Total calls a month", cells: ["1", "6", "12", "20"], strong: true },
  {
    label: "Routine updates",
    short: "Routine updates",
    cells: ["Once a month", "Twice a month", "Every week", "Weekly / when needed"],
    shortCells: ["Once a month", "Twice a month", "Weekly", "Weekly / when needed"],
  },
  { label: "Help choosing products and food", short: "Product and food help", cells: [false, true, true, true] },
  { label: "Reference videos for gym form", short: "Gym reference videos", cells: [false, false, true, true] },
  { label: "Pragy corrects your gym video", short: "Your gym video corrected", cells: [false, false, false, true] },
  {
    label: "Chat",
    short: "Chat",
    cells: [true, true, true, "Priority reply"],
    shortCells: [true, true, true, "Priority"],
  },
  { label: "Skool community", short: "Skool community", cells: [false, false, true, true] },
];
