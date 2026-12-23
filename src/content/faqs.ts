import { prices, skoolPriceUsd } from "@/content/prices";
import { formatINR } from "@/lib/format";

/** Questions and answers on the product pages. The home page has its own (landing/Faq.tsx). */
export type Question = { q: string; a: string };

const team = formatINR(prices.teamCall.amount);

export const guidebookFaqs: Question[] = [
  {
    q: "Who is the Guidebook for?",
    a: "Anyone who wants to understand looksmaxing and prefers to read and learn at their own pace. It is a practical introduction, so you don’t need to know anything before you start.",
  },
  {
    q: "Can I download it?",
    a: "No. You read it online, inside your private dashboard on this website. You can open it on your phone or your laptop.",
  },
  {
    q: "What happens after 30 days?",
    a: "Your access ends. It is one payment and does not renew, so you are never charged again automatically.",
  },
  {
    q: "Should I take the Guidebook or the video course?",
    a: `Choose the Guidebook if you like to read and want a one-time payment of ${formatINR(prices.pdfCourse.amount)}. Choose the video course if you want detailed video lessons and a community, for $${skoolPriceUsd} a month.`,
  },
];

export const videoCourseFaqs: Question[] = [
  {
    q: "Where do I watch the lessons?",
    a: "On Skool, an online learning platform. The video course and the community are both there.",
  },
  {
    q: "How do I pay?",
    a: `You join and pay on Skool, not on this website. It costs $${skoolPriceUsd} a month (about ${formatINR(prices.videoCourse.amount)}). Your bank converts the amount.`,
  },
  {
    q: "Is it different from the Guidebook?",
    a: "Yes. The Guidebook is a course you read. The video course has detailed video lessons on more topics, and includes access to the community.",
  },
];

export const discoveryFaqs: Question[] = [
  {
    q: "Who will I talk to?",
    a: "Our team. If you want to speak with Pragy himself, book the private consultation instead.",
  },
  {
    q: "How long is the call, and where is it?",
    a: "It is a 30-minute call on Google Meet, so you can join from anywhere.",
  },
  {
    q: `Do I get my ${team} back?`,
    a: "Yes, if you attend the call and decide not to join a programme. Ask for the refund on WhatsApp within 15 days of booking. A missed call is not refunded.",
  },
];

export const consultationFaqs: Question[] = [
  {
    q: "Is the consultation with Pragy himself?",
    a: "Yes. It is a private, one-on-one session with Pragy Gurjar, the founder of Acenshun.",
  },
  {
    q: "How long is it, and where is it?",
    a: "It lasts 30 minutes and takes place on Google Meet, so you can join from anywhere.",
  },
  {
    q: "How is it different from the discovery session?",
    a: `The ${team} discovery session is with our team and helps you choose a course or coaching option. The consultation is with Pragy, and is about your own situation and what he would prioritise.`,
  },
];

export const coachingFaqs: Question[] = [
  {
    q: "How much does personal coaching cost?",
    a: "It depends on the plan and how long you want guidance. Our team shares the prices with you after you apply. Applying is free.",
  },
  {
    q: "What happens after I apply?",
    a: "WhatsApp opens with your details already written. Send the message, and our team will reply to talk about your goals.",
  },
  {
    q: "Do I have to live in Indore?",
    a: "No. We are based in Indore, but we work with people online.",
  },
  {
    q: "Are results guaranteed?",
    a: "No. Results vary from person to person. They depend on your starting point and on how consistently you follow your plan.",
  },
];
