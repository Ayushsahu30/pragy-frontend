import Link from "next/link";
import type { ReactNode } from "react";
import { prices, skoolPriceUsd } from "@/content/prices";
import { formatINR } from "@/lib/format";

/**
 * The articles at /blog. To add one, copy an entry and change it.
 *
 * `approved: false` keeps an article off the live site: it shows only on your
 * computer and on staging. Set it to true once Pragy has read and approved it.
 *
 * Rules: no medical claims, no promised results, nothing about medicines,
 * peptides or hormones (payment and ad platforms are strict about them).
 */
export type Article = {
  /** The address: /blog/<slug>. Never change it after the article is live. */
  slug: string;
  title: string;
  /** Title in Google, when `title` is too long. */
  metaTitle?: string;
  /** The grey text in Google and on the article list. */
  description: string;
  /** Year-month-day. */
  date: string;
  updated?: string;
  approved: boolean;
  /** The question answered in 2 or 3 sentences. AI search tools like to quote this. */
  shortAnswer: string;
  body: ReactNode;
};

export const articles: Article[] = [
  {
    slug: "what-is-looksmaxing",
    title: "What is looksmaxing? A simple, sensible guide",
    metaTitle: "What Is Looksmaxing? A Simple Guide",
    description: "What looksmaxing (or looksmaxxing) means, what it covers, what to avoid, and how to start with habits that are safe and realistic.",
    date: "2026-12-24",
    approved: false,
    shortAnswer:
      "Looksmaxing, also spelled looksmaxxing, means improving your appearance in a planned way. The useful part is simple: fitness, skin, hair, grooming, posture and style, worked on in the right order. The risky part is extreme advice from the internet, which you should skip.",
    body: (
      <>
        <h2>What does looksmaxing cover?</h2>
        <p>Most of what changes how you look falls into a few areas:</p>
        <ul>
          <li><strong>Physique:</strong> building muscle and reaching a healthy level of body fat.</li>
          <li><strong>Skin:</strong> a basic routine and daily sun protection.</li>
          <li><strong>Hair and beard:</strong> a cut that suits your face, and regular upkeep.</li>
          <li><strong>Grooming:</strong> eyebrows, nails, teeth and fragrance.</li>
          <li><strong>Posture:</strong> how you stand, sit and walk.</li>
          <li><strong>Style:</strong> clothes that fit you well.</li>
        </ul>

        <h2>What is the difference between softmaxxing and hardmaxxing?</h2>
        <p>
          People online use “softmaxxing” for everyday changes such as training, skincare, haircuts and clothes. They use
          “hardmaxxing” for surgery and other extreme steps. Almost everyone should start with the everyday changes. They
          cost less, carry less risk, and many people never need anything more.
        </p>

        <h2>What should you avoid?</h2>
        <ul>
          <li>Hitting or pressing on the bones of your face. It can injure you, and it is not a way to shape them.</li>
          <li>Crash diets and skipping meals to look leaner quickly.</li>
          <li>Medicines or injections that a doctor has not prescribed for you.</li>
          <li>Rating sites and forums that leave you feeling worse about yourself.</li>
        </ul>
        <p>
          If you are under 18, your face and body are still developing. Keep to good food, sleep, sport and basic
          grooming, and talk to a parent or a doctor before trying anything else.
        </p>

        <h2>How do you start?</h2>
        <p>
          Pick one or two areas where a change would be easy to notice, and work on them for a few weeks before adding
          more. Our <Link href="/blog/looksmaxing-for-beginners">beginner’s guide</Link> gives you an order to follow.
        </p>
        <p>
          If how you look worries you for much of the day or stops you from doing things, please talk to a doctor or a
          counsellor. That is common, and it can be helped.
        </p>
      </>
    ),
  },
  {
    slug: "looksmaxing-for-beginners",
    title: "Looksmaxing for beginners: what to work on first",
    description: "A simple order for beginners: sleep, food and training first, then haircut, skin, posture and clothes. With a plan for your first 30 days.",
    date: "2026-12-24",
    approved: false,
    shortAnswer:
      "Start with the changes that are cheap, safe and easy to notice: a haircut that suits you, a basic skin routine, clothes that fit, and better posture. At the same time, begin the slow work on sleep, food and training, because that takes months to show.",
    body: (
      <>
        <h2>Quick changes: the first two weeks</h2>
        <ul>
          <li><strong>Haircut:</strong> take 2 or 3 photos of styles you like to a good barber, and ask which one suits your hair type.</li>
          <li><strong>Eyebrows, beard and nails:</strong> keep them neat. Tidy up the edges instead of changing the shape a lot.</li>
          <li><strong>Clothes:</strong> check the fit at the shoulders and the waist first. Fit matters more than the brand.</li>
          <li><strong>Posture:</strong> raise your phone and screen closer to eye level, and get up regularly when you sit for long.</li>
        </ul>

        <h2>A basic skin routine</h2>
        <ul>
          <li><strong>Morning:</strong> gentle face wash, moisturiser, and a broad-spectrum sunscreen of SPF 30 or higher.</li>
          <li><strong>Night:</strong> gentle face wash and moisturiser.</li>
        </ul>
        <p>
          Add one new product at a time, so you know what caused it if your skin reacts. For painful or lasting acne, see a
          dermatologist.
        </p>

        <h2>Slow changes: the next few months</h2>
        <ul>
          <li><strong>Sleep:</strong> most adults need at least 7 hours a night.</li>
          <li><strong>Training:</strong> 2 to 4 strength sessions a week is a good start. Learn the form before you add weight.</li>
          <li><strong>Food:</strong> eat enough protein, vegetables and fruit, and cut down on sugary drinks and fried snacks.</li>
        </ul>

        <h2>Your first 30 days</h2>
        <ul>
          <li><strong>Day 1:</strong> take a front and a side photo in daylight, with a relaxed face.</li>
          <li><strong>Week 1:</strong> get the haircut, start the skin routine and fix your sleep time.</li>
          <li><strong>Week 2:</strong> begin training, and sort out which clothes fit.</li>
          <li><strong>Weeks 3 and 4:</strong> change nothing new. Just repeat it.</li>
          <li><strong>Day 30:</strong> take the same photos in the same light, and compare.</li>
        </ul>
        <p>
          Do not judge yourself in the mirror every day. Light, sleep and salt can change how your face looks from one
          morning to the next.
        </p>

        <h2>Not sure what your priority is?</h2>
        <p>
          In the <Link href="/team-call">discovery session</Link>, our team looks at your goals and helps you decide where to
          start. If you prefer to read, see <Link href="/pdf-course">The Acenshun Guidebook</Link>.
        </p>
      </>
    ),
  },
  {
    slug: "how-to-reduce-face-bloating",
    title: "How to reduce face bloating: what helps and what doesn’t",
    metaTitle: "How to Reduce Face Bloating (Debloating)",
    description: "Why your face looks puffy in the morning, which habits can help with debloating, what does not work, and when to see a doctor.",
    date: "2026-12-24",
    approved: false,
    shortAnswer:
      "A puffy face in the morning is often water, not fat. Salty food, alcohol and poor sleep are common reasons, and it usually settles during the day. Less salt, regular sleep and less alcohol can help. Puffiness that stays, hurts or appears suddenly needs a doctor.",
    body: (
      <>
        <h2>Is it bloating or face fat?</h2>
        <p>
          Bloating changes quickly. Your face may look fuller in the morning and sharper by the evening. Face fat stays
          about the same from day to day, and changes slowly along with your overall body fat.
        </p>

        <h2>What can help with bloating?</h2>
        <ul>
          <li>
            <strong>Eat less salt.</strong> The World Health Organization advises adults to stay under 5 grams of salt a day,
            which is about one teaspoon. Pickles, papad, chips, instant noodles and restaurant food add up fast.
          </li>
          <li><strong>Sleep at regular times.</strong> Most adults need at least 7 hours.</li>
          <li><strong>Drink less alcohol,</strong> especially late in the evening.</li>
          <li><strong>Drink water through the day.</strong> You do not need extreme amounts.</li>
          <li><strong>Move in the morning.</strong> A walk and a cool face wash can help you look more awake.</li>
        </ul>

        <h2>What about face fat?</h2>
        <p>
          You cannot choose to lose fat only from your face. When you lose body fat slowly through food and training, your
          face usually gets leaner too. How much depends on your genetics. Some people have naturally fuller cheeks, and
          that is normal.
        </p>

        <h2>What does not work?</h2>
        <ul>
          <li>Cutting out water. It is unsafe and does not remove fat.</li>
          <li>Water tablets (diuretics) without a prescription. They can be dangerous.</li>
          <li>Face massage tools as a way to lose fat. Any change is small and does not last.</li>
        </ul>

        <h2>When should you see a doctor?</h2>
        <p>
          See a doctor if the swelling is only on one side, is painful, does not go away, or started after a new medicine.
          If your face, lips or tongue swell suddenly, or you find it hard to breathe, get emergency help at once.
        </p>
      </>
    ),
  },
  {
    slug: "how-to-get-a-better-jawline",
    title: "How to get a better jawline: what you can and can’t change",
    metaTitle: "How to Get a Better Jawline Naturally",
    description: "What really makes a jawline look sharper: body fat, posture, beard and haircut. Plus an honest look at mewing and jaw exercises.",
    date: "2026-12-24",
    approved: false,
    shortAnswer:
      "Your bone structure is set mostly by genetics, but how clearly your jawline shows can change. A healthy level of body fat, good posture, and the right beard and haircut make the biggest difference. There is little good evidence that mewing or jaw exercisers reshape an adult’s jaw.",
    body: (
      <>
        <h2>What decides how your jawline looks?</h2>
        <ul>
          <li><strong>Bones:</strong> the shape of your jaw and chin. Habits do not change this in adults.</li>
          <li><strong>Body fat:</strong> fat under the chin and along the jaw hides the line.</li>
          <li><strong>Water:</strong> <Link href="/blog/how-to-reduce-face-bloating">face bloating</Link> can blur it for a day.</li>
          <li><strong>Posture:</strong> a head that sits too far forward makes the area under the chin look fuller.</li>
        </ul>

        <h2>What can you do?</h2>
        <ul>
          <li><strong>Lose extra body fat slowly,</strong> if you have it to lose. Avoid crash diets.</li>
          <li><strong>Train your whole body,</strong> including your back and shoulders, which support good posture.</li>
          <li><strong>Use your beard.</strong> A clean neckline and slightly shorter sides can make the jaw look more defined.</li>
          <li><strong>Choose the right haircut.</strong> Shorter sides usually bring out the lower part of the face.</li>
        </ul>

        <h2>Does mewing work?</h2>
        <p>
          Mewing means resting your tongue on the roof of your mouth. Many videos say it reshapes the jaw, but there is no
          good evidence that it does so in adults. If you have trouble with your bite or your breathing, see a dentist, an
          orthodontist or a doctor.
        </p>

        <h2>Do jaw exercisers and hard gum help?</h2>
        <p>
          Chewing a lot can make the chewing muscles work harder, but it does not remove fat or change bone. Too much of it
          can cause jaw pain or make it worse. Stop if your jaw hurts, clicks or locks.
        </p>

        <h2>How long does it take?</h2>
        <p>
          A beard trim or a haircut changes how you look the same day. Changes from losing fat usually take months. Take a
          photo once a month in the same light, and compare those instead of checking every day.
        </p>
      </>
    ),
  },
  {
    slug: "looksmaxing-coach-cost-india",
    title: "How much does a looksmaxing coach cost in India?",
    metaTitle: "Looksmaxing Coach Cost in India",
    description: "What Acenshun’s looksmaxing courses and calls cost, what changes the price of coaching, and what to ask before you pay any coach.",
    date: "2026-12-24",
    approved: false,
    shortAnswer: `There is no standard price, because coaches offer very different things. At Acenshun, a 30-minute call with our team costs ${formatINR(prices.teamCall.amount)}, and a private 30-minute consultation with Pragy Gurjar costs ${formatINR(prices.consultation.amount)}. Personal coaching depends on the plan, and we share its price after you apply.`,
    body: (
      <>
        <h2>What does Acenshun charge?</h2>
        <ul>
          <li>
            <Link href="/pdf-course">The Acenshun Guidebook</Link>: {formatINR(prices.pdfCourse.amount)} for 30 days of online access.
          </li>
          <li>
            <Link href="/video-course">Video course and community</Link>: ${skoolPriceUsd} a month (about {formatINR(prices.videoCourse.amount)}), paid on Skool.
          </li>
          <li>
            <Link href="/team-call">Discovery session with our team</Link>: {formatINR(prices.teamCall.amount)}, refundable if you
            attend and decide not to join a programme.
          </li>
          <li>
            <Link href="/consultation">Private consultation with Pragy</Link>: {formatINR(prices.consultation.amount)} for 30 minutes,
            non-refundable.
          </li>
          <li>
            <Link href="/personal-training">Personal coaching</Link>: depends on the plan. Applying is free.
          </li>
        </ul>

        <h2>What changes the price of coaching?</h2>
        <ul>
          <li>Whether you talk to the coach or to a team member.</li>
          <li>Whether the plan is made for you or is the same for everyone.</li>
          <li>How often your progress is checked and your plan is changed.</li>
          <li>How many months the coaching lasts.</li>
        </ul>

        <h2>What should you ask before you pay?</h2>
        <ul>
          <li>Who exactly will guide me, and how often?</li>
          <li>Can I see results from real clients who agreed to share them?</li>
          <li>What is the refund policy, in writing?</li>
          <li>What happens if I have a health condition?</li>
        </ul>
        <p>
          Be careful with anyone who guarantees a result, promises to change your bones, or tells you to take medicines. A
          coach is not a doctor.
        </p>

        <h2>Do you need a coach at all?</h2>
        <p>
          No. Many people do well with a course or free information, if they stay consistent. A coach helps most when you do
          not know what to work on first, or when you often start and stop.
        </p>
      </>
    ),
  },
];

/** The live site shows only approved articles. Staging and your computer show all of them. */
export const visibleArticles = articles.filter((article) => article.approved || process.env.VERCEL_ENV !== "production");
