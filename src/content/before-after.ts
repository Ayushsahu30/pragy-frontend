// Real clients' before/after collages, on the home page ("What we work on") and the coaching form
// (before on the left, after on the right). Leave `image` empty to show the
// plain coloured card instead.
export const beforeAfter: { title: string; image: string; alt: string; card: string; muted: string }[] = [
  {
    title: "Physique & Nutrition",
    image: "/images/card-physique-nutrition-before-after.jpg",
    alt: "Client before and after: from a soft midsection to a leaner, more muscular physique",
    card: "bg-peach text-ink",
    muted: "text-ink-soft",
  },
  {
    title: "Facial Aesthetics",
    image: "/images/card-facial-aesthetics-before-after.jpg",
    alt: "Client before and after: a sharper, more defined face",
    card: "bg-ink text-white",
    muted: "text-mist",
  },
  {
    title: "Skin, Hair & Grooming",
    image: "/images/card-skin-hair-grooming-before-after.jpg",
    alt: "Client before and after: a styled haircut and clearer skin",
    card: "border border-ink bg-cream text-ink",
    muted: "text-ink-soft",
  },
  {
    title: "Posture, Style & Presence",
    image: "/images/card-posture-style-presence-before-after.jpg",
    alt: "Client before and after: a more confident look, hairstyle and presence",
    card: "bg-sand text-ink",
    muted: "text-ink-soft",
  },
];
