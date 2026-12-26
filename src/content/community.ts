import { prices, skoolPriceUsd } from "@/content/prices";
import type { Product } from "@/content/products";

/** The Skool community page (/video-course): what Google reads, its menu, and the lesson covers. */
export const community = {
  metaTitle: "Looksmaxing Community with Pragy Gurjar",
  metaDescription: `Join the Acenshun community on Skool: 40+ video lessons on skin, hair, face, body, posture and style, and help from Pragy when you get stuck. $${skoolPriceUsd} a month.`,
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

// Every lesson cover on Skool, in public/images/lessons: the strongest eight first, then in the order of
// the modules. The covers that name medicines, peptides or compounds on Skool have a plain title here:
// payment and ad platforms are strict about those names on a public page.
export const lessons: { image: string; title: string }[] = [
  { image: "core-routine", title: "Core skincare routine" },
  { image: "dark-circles", title: "Dark circles" },
  { image: "jawline-guide", title: "Complete jawline guide" },
  { image: "beard", title: "Facial hair and beard" },
  { image: "posture-height", title: "Posture and height" },
  { image: "workout-routine", title: "Workout routine, upper and lower body" },
  { image: "face-ratios", title: "Face ratios and how to read them" },
  { image: "fragrance", title: "Fragrance and scent" },
  { image: "introduction", title: "Introduction" },
  { image: "bone-remodeling", title: "Bone remodeling reality" },
  { image: "wolffs-law", title: "Wolff’s law and reality" },
  { image: "ratios-introduction", title: "Introduction to face ratios" },
  { image: "track-progress", title: "How to track progress" },
  { image: "skin-introduction", title: "Introduction to skin" },
  { image: "sunscreen", title: "Why sunscreen matters" },
  { image: "actives", title: "Skincare actives" },
  { image: "skin-barrier", title: "Skin barrier" },
  { image: "microneedling", title: "Microneedling" },
  { image: "severe-acne", title: "Treating severe acne" },
  { image: "diet-for-skin", title: "Diet for skin" },
  { image: "hair-loss", title: "Hair loss" },
  { image: "hair-regrowth", title: "Hair regrowth" },
  { image: "eyebrows-grooming", title: "Eyebrows and grooming" },
  { image: "advanced-hygiene", title: "Advanced hygiene" },
  { image: "eye-area", title: "Eye area" },
  { image: "eye-bones", title: "The bone around the eyes" },
  { image: "nose-guide", title: "Complete nose guide" },
  { image: "nose-contour", title: "Nose contour" },
  { image: "cheekbone-contour", title: "Cheekbone contour" },
  { image: "cheekbone-midface", title: "Cheekbones and midface" },
  { image: "gua-sha", title: "Fascia release with gua sha" },
  { image: "mouth-chin-tuck", title: "Resisted mouth opening and chin tuck" },
  { image: "lips", title: "Lips" },
  { image: "teeth-gums", title: "Teeth and gums" },
  { image: "forward-growth", title: "Complete forward growth guide" },
  { image: "hormones-sleep", title: "Hormones, sleep and recovery" },
  { image: "fat-loss", title: "Fat loss" },
  { image: "muscle-growth", title: "How muscle grows" },
  { image: "complete-reference", title: "The complete reference" },
  { image: "lighting-angles", title: "Lighting and angles" },
  { image: "voice", title: "Voice" },
  { image: "halo-effect", title: "Halo effect" },
];
