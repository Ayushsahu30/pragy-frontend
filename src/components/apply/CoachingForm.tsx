"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Choices, FormError, TextArea, TextField } from "@/components/apply/fields";
import { ApplicationSent, StartWithCourse } from "@/components/apply/LastScreens";
import PhoneField, { readPhone } from "@/components/PhoneField";
import { buttonClass, Photo } from "@/components/ui";
import { phoneProblem } from "@/content/countries";
import { track } from "@/lib/analytics";
import { ApiError } from "@/lib/auth";
import { bodyGoals, improveOptions, ptApi, startOptions, trainingOptions, type PtApplication } from "@/lib/pt";
import { useSession } from "@/lib/session";

const BUDGET_YES = "Yes, I can";
const BUDGET_NO = "Not right now";

const nextSteps = [
  { title: "You send this form", text: "It takes about 2 minutes. Applying is free." },
  { title: "We message you on WhatsApp", text: "Our team replies to talk about your goals." },
  { title: "You pick a plan", text: "Only if it feels right for you." },
];

type Screen = "about" | "goals" | "sent" | "course";

/**
 * The personal coaching form. Step 1 (who they are) is saved at once, so the
 * team has it even if the person stops there. Step 2 adds their goals and
 * budget: "Not right now" leads to the video course, anything else to WhatsApp.
 * If saving fails for a reason they can't fix, they still get to WhatsApp.
 */
export default function CoachingForm() {
  const [screen, setScreen] = useState<Screen>("about");
  const [application, setApplication] = useState<PtApplication | null>(null);
  /** From step 1: lets this browser add the step 2 answers. Null = step 1 could not be saved. */
  const [token, setToken] = useState<string | null>(null);

  function show(next: Screen) {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  if (application && screen === "sent") return <ApplicationSent application={application} saved={token !== null} />;
  if (application && screen === "course") return <StartWithCourse application={application} saved={token !== null} />;

  return (
    <div className="mx-auto flex max-w-[1248px] items-start gap-16 px-6 pb-16 pt-8 lg:pb-24 lg:pt-16">
      <aside className="hidden w-[350px] flex-none flex-col gap-7 lg:flex">
        <Title />
        <p className="m-0 text-[19px] text-ink-soft">
          Tell us where you are today. Pragy and the team use this to see how they can help you.
        </p>
        <Photo
          src="/images/meet-pragy-post-2.jpg"
          alt="Pragy at the gym in a black tank top"
          sizes="350px"
          position="50% 13%"
          className="h-[320px] rounded-b-[28px] rounded-t-[175px]"
        />
        <ol className="m-0 flex list-none flex-col gap-4 p-0">
          {nextSteps.map((step, i) => (
            <li key={step.title} className="flex gap-3.5">
              <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-peach font-semibold">{i + 1}</span>
              <span>
                <span className="block font-serif text-[23px] font-medium leading-[1.2]">{step.title}</span>
                <span className="mt-0.5 block text-base text-ink-soft">{step.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-5 lg:rounded-[32px] lg:border lg:border-line lg:bg-cream lg:px-10 lg:pb-9 lg:pt-10">
        {screen === "about" ? (
          <>
            <div className="flex flex-col gap-4 lg:hidden">
              <Title />
              <p className="m-0 text-[17px] text-ink-soft">
                Tell us where you are today. It takes about 2 minutes, and applying is free.
              </p>
            </div>
            <AboutStep
              onSaved={(saved, key) => {
                setApplication(saved);
                setToken(key);
                show("goals");
              }}
            />
          </>
        ) : (
          <GoalsStep token={token} onSent={(budgetOk) => show(budgetOk ? "sent" : "course")} />
        )}
      </div>
    </div>
  );
}

function Title() {
  return (
    <p className="m-0 font-serif text-[40px] font-medium leading-[1.05] tracking-[-0.01em] lg:text-[54px]">
      Apply for <br />
      <em>personal coaching.</em>
    </p>
  );
}

/** "Step 1 of 2", its bar and its title. The title takes the focus when step 2 opens. */
function StepHeading({ step, title, text }: { step: 1 | 2; title: string; text: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (step === 2) heading.current?.focus({ preventScroll: true });
  }, [step]);

  return (
    <div className="flex flex-col gap-3.5">
      <span className="text-[15px] font-semibold text-rust">Step {step} of 2</span>
      <div aria-hidden="true" className="grid grid-cols-2 gap-1.5">
        <span className="h-1.5 rounded-full bg-ink" />
        <span className={`h-1.5 rounded-full ${step === 2 ? "bg-ink" : "bg-sand"}`} />
      </div>
      <h1
        ref={heading}
        tabIndex={-1}
        className="m-0 mt-2 font-serif text-[30px] font-medium leading-[1.05] outline-none lg:text-[32px]"
      >
        {title}
      </h1>
      <p className="m-0 text-base text-ink-soft">{text}</p>
    </div>
  );
}

/** Step 1: every answer is required. */
function AboutStep({ onSaved }: { onSaved: (application: PtApplication, token: string | null) => void }) {
  const session = useSession();
  const user = session.status === "signed-in" ? session.user : null;
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [busy, setBusy] = useState(false);

  // Logged in: fill in the saved name and email, without touching what is already typed.
  useEffect(() => {
    const form = formRef.current;
    if (!form || !user) return;
    for (const [name, value] of [["name", user.name], ["email", user.email]] as const) {
      const input = form.elements.namedItem(name) as HTMLInputElement;
      if (!input.value && value) input.value = value;
    }
  }, [user]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const read = (key: string) => String(data.get(key) ?? "").trim();

    const phone = readPhone(form);
    const problem = phoneProblem(phone);
    setError("");
    setPhoneError(problem ?? "");
    if (problem) {
      form.querySelector<HTMLInputElement>("[name=phone]")?.focus();
      return;
    }
    const application: PtApplication = {
      name: read("name"),
      email: read("email"),
      phone,
      age: Number(read("age")),
      heightCm: Number(read("height")),
      weightKg: Number(read("weight")),
      improve: data.getAll("improve").map(String),
    };
    if (application.improve.length === 0) {
      setError("Please choose at least one thing you want to work on.");
      return;
    }

    setBusy(true);
    let token: string | null = null;
    try {
      token = (await ptApi.apply(application)).token;
      track("generate_lead", { form: "coaching" });
    } catch (e) {
      // Wrong details: let them fix it. Anything else (server down, already applied): carry on to WhatsApp.
      if (e instanceof ApiError && e.status === 400) {
        setError(e.message);
        setBusy(false);
        return;
      }
    }
    onSaved(application, token);
  }

  return (
    <form ref={formRef} onSubmit={submit} className="flex flex-col gap-5">
      <StepHeading step={1} title="About you" text="Please answer everything on this step." />
      <div className="grid gap-5 lg:grid-cols-2 [&_label]:text-[15px]">
        <TextField label="Full name" name="name" autoComplete="name" minLength={2} maxLength={80} />
        <TextField label="Email" name="email" type="email" inputMode="email" autoComplete="email" maxLength={254} />
        <PhoneField
          key={user?.phone ?? "none"}
          label="WhatsApp number"
          hint="Our team will contact you on this number."
          defaultPhone={user?.phone ?? null}
          error={phoneError}
        />
        <div className="grid grid-cols-3 gap-3">
          <TextField label="Age" name="age" type="number" inputMode="numeric" min={16} max={80} />
          <TextField label="Height" unit="cm" name="height" type="number" inputMode="numeric" min={120} max={230} />
          <TextField label="Weight" unit="kg" name="weight" type="number" inputMode="numeric" min={30} max={250} />
        </div>
      </div>
      <Choices
        name="improve"
        legend="What do you want to work on?"
        hint="Choose one or more."
        options={improveOptions}
        type="checkbox"
        // Nine choices: three rows of three; on phones the last one takes the full width.
        columns="grid-cols-2 max-sm:[&>:last-child]:col-span-2 sm:grid-cols-3"
      />
      <FormError>{error}</FormError>
      <button type="submit" disabled={busy} className={buttonClass("dark", submitClass)}>
        {busy ? "Saving…" : "Continue"}
      </button>
      <p className="m-0 text-sm text-ink-soft">
        Your details are shared only with our team, so they can contact you. See our{" "}
        <a href="/privacy" target="_blank" className="font-semibold text-ink underline underline-offset-4">
          Privacy Policy
        </a>
        .
      </p>
    </form>
  );
}

const submitClass = "min-h-14 w-full cursor-pointer border-0 font-sans text-[17px] disabled:opacity-60";

/** Step 2: only the budget (the last question) is required. */
function GoalsStep({ token, onSent }: { token: string | null; onSent: (budgetOk: boolean) => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const read = (key: string) => String(data.get(key) ?? "").trim() || undefined;
    const budgetOk = read("budget") === BUDGET_YES;

    setError("");
    setBusy(true);
    try {
      if (token) {
        await ptApi.addDetails({
          token,
          concern: read("concern"),
          bodyGoal: read("bodyGoal"),
          training: read("training"),
          healthNote: read("healthNote"),
          startWhen: read("startWhen"),
          budgetOk,
        });
      }
    } catch (e) {
      if (e instanceof ApiError && e.status === 400) {
        setError(e.message);
        setBusy(false);
        return;
      }
    }
    track("coaching_budget", { answer: budgetOk ? "yes" : "no" });
    onSent(budgetOk);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <StepHeading
        step={2}
        title="Help us prepare"
        text="Only the last question is a must. The rest is optional, but it helps us prepare for our first chat."
      />
      <TextArea name="concern" label="What bothers you most about your appearance?" hint="One line is enough." />
      <Choices name="bodyGoal" legend="Your main body goal" options={bodyGoals} type="radio" columns="grid-cols-2 xl:grid-cols-4" />
      <Choices name="training" legend="Do you train now?" options={trainingOptions} type="radio" columns="sm:grid-cols-3" />
      <TextArea
        name="healthNote"
        label="Any injury, allergy or health condition?"
        hint="Share only what you’re comfortable with. Only our team sees it."
      />
      <Choices name="startWhen" legend="When do you want to start?" options={startOptions} type="radio" columns="sm:grid-cols-3" />
      <div className="border-t border-sand pt-6">
        <Choices
          name="budget"
          legend="Can you comfortably spend ₹10,000 or more a month on your appearance goals?"
          hint="Please answer this one. It helps us suggest the right option for you."
          options={[BUDGET_YES, BUDGET_NO]}
          type="radio"
          columns="grid-cols-2"
          required
        />
      </div>
      <FormError>{error}</FormError>
      <button type="submit" disabled={busy} className={buttonClass("dark", submitClass)}>
        {busy ? "Sending…" : "Send my application"}
      </button>
    </form>
  );
}

