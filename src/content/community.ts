import { prices, skoolPriceUsd } from "@/content/prices";
import type { Product } from "@/content/products";

/** The Skool community page (/video-course): what Google reads, its menu, and the lesson covers. */
export const community = {
  metaTitle: "Looksmaxing Community with Pragy Gurjar",
  metaDescription: `Join the Acenshun community on Skool: 40+ video lessons on skin, hair, face, body, posture and style, and answers from Pragy himself. $${skoolPriceUsd} a month.`,
  schemaType: "Course",
  title: "The Acenshun community",
  topics: [
    "Facial ratios and tracking progress",
    "Skincare routine and sunscreen",
    "Hair and beard",
    "Grooming and hygiene",
    "Eye area and dark circles",
    "Nose, cheekbones and midface",
    "Jawline",
    "Lips, teeth and gums",
    "Forward growth",
    "Posture and height",
    "Hormones, sleep and recovery",
    "Fat loss",
    "Muscle building and workouts",
    "Lighting",
    "Voice and fragrance",
  ],
  price: prices.videoCourse,
} satisfies Pick<Product, "metaTitle" | "metaDescription" | "schemaType" | "title" | "topics" | "price">;

export const communityPath = "/video-course";

/** The menu while this page is open: its own sections, so visitors stay on it. */
export const communityNavLinks = [
  { href: "#inside", label: "What’s inside" },
  { href: "#results", label: "Results" },
  { href: "#pragy", label: "Meet Pragy" },
  { href: "#coaching", label: "Coaching" },
  { href: "#faq", label: "FAQ" },
];

export type Lesson = { image: string; title: string };

// The covers from Skool, in public/images/lessons. The medicine, peptide and compound lessons are
// left out on purpose: payment and ad platforms are strict about them on a public page. For the same
// reason the "Fat loss" and "Lighting" covers here have a different title than on Skool.
export const topLessons: Lesson[] = [
  { image: "core-routine", title: "Core skincare routine" },
  { image: "dark-circles", title: "Dark circles" },
  { image: "jawline-guide", title: "Complete jawline guide" },
  { image: "beard", title: "Facial hair and beard" },
  { image: "posture-height", title: "Posture and height" },
  { image: "workout-routine", title: "Workout routine, upper and lower body" },
  { image: "face-ratios", title: "Face ratios and how to read them" },
  { image: "fragrance", title: "Fragrance and scent" },
];

/** Shown after "See all modules". */
export const moreLessons: Lesson[] = [
  { image: "introduction", title: "Introduction" },
  { image: "eyebrows-grooming", title: "Eyebrows and grooming" },
  { image: "hygiene", title: "Advanced hygiene" },
  { image: "nose-guide", title: "Complete nose guide" },
  { image: "cheekbone-midface", title: "Cheekbones and midface" },
  { image: "lips", title: "Lips" },
  { image: "teeth-gums", title: "Teeth and gums" },
  { image: "forward-growth", title: "Complete forward growth guide" },
  { image: "hormones-sleep", title: "Hormones, sleep and recovery" },
  { image: "fat-loss", title: "Fat loss" },
  { image: "lighting-angles", title: "Lighting and angles" },
  { image: "voice", title: "Voice" },
];
