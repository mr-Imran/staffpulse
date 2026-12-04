import { Link } from "react-router";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Pagination, A11y } from "swiper/modules";
import { ArrowRight, Check, CircleDollarSign, Clock } from "lucide-react";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";

const slides = [
  {
    eyebrow: "Workload, made visible",
    title: "Every hour your team works, logged in seconds.",
    text: "Employees post their sales calls, support tickets and paperwork as they go. No spreadsheets passed around on Friday afternoon.",
    cta: { to: "/register", label: "Start logging work" },
    visual: "worksheet",
  },
  {
    eyebrow: "Payroll without the chase",
    title: "Salaries approved by HR, paid by admin, on record forever.",
    text: "HR sends a payment request for each verified employee. Admin pays it by card and the transaction ID lands in the employee's history.",
    cta: { to: "/dashboard", label: "Open your dashboard" },
    visual: "payroll",
  },
  {
    eyebrow: "Progress at a glance",
    title: "See who's doing what this month, and how much.",
    text: "Filter every work record by person and month, with the total hours added up for you. Spot overload before it turns into burnout.",
    cta: { to: "/contact-us", label: "Talk to our team" },
    visual: "progress",
  },
];

function WorksheetVisual() {
  const rows = [
    ["Sales", "3.5 h", "Today"],
    ["Support", "2 h", "Today"],
    ["Paper-work", "1.5 h", "Yesterday"],
  ];
  return (
    <div className="card w-full max-w-sm p-5">
      <p className="text-xs font-bold text-ink-400 uppercase">Work sheet</p>
      <div className="mt-3 grid grid-cols-[1fr_auto] gap-2 rounded-xl bg-pulse-50 p-2.5">
        <span className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-ink-700">Content · 2 h</span>
        <span className="rounded-lg bg-pulse-600 px-3 py-2 text-sm font-bold text-white">Add</span>
      </div>
      <ul className="mt-3 divide-y divide-ink-100">
        {rows.map(([task, h, d]) => (
          <li key={task} className="flex items-center justify-between py-2.5 text-sm">
            <span className="font-semibold text-ink-800">{task}</span>
            <span className="text-ink-500">{h} · {d}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PayrollVisual() {
  return (
    <div className="card w-full max-w-sm p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-ink-400 uppercase">Payroll · November</p>
        <span className="rounded-full bg-pulse-100 px-2.5 py-1 text-xs font-bold text-pulse-800">Paid</span>
      </div>
      <p className="mt-4 text-3xl font-extrabold text-ink-900">$4,250</p>
      <p className="text-sm text-ink-500">Nadia Rahman · Digital Marketer</p>
      <div className="mt-4 space-y-2 text-sm">
        {["Verified by HR", "Approved for November 2026", "Paid by card"].map((t) => (
          <p key={t} className="flex items-center gap-2 text-ink-700">
            <Check className="size-4 text-pulse-600" /> {t}
          </p>
        ))}
      </div>
      <p className="mt-4 flex items-center gap-2 rounded-lg bg-ink-50 px-3 py-2 font-mono text-xs text-ink-500">
        <CircleDollarSign className="size-4" /> pi_3QK…8fZ2
      </p>
    </div>
  );
}

function ProgressVisual() {
  const bars = [62, 80, 45, 92, 70, 55];
  return (
    <div className="card w-full max-w-sm p-5">
      <p className="text-xs font-bold text-ink-400 uppercase">Team progress</p>
      <p className="mt-2 flex items-center gap-2 text-2xl font-extrabold text-ink-900">
        <Clock className="size-5 text-pulse-600" /> 1,284 h
      </p>
      <p className="text-sm text-ink-500">logged this month</p>
      <div className="mt-5 flex h-28 items-end gap-2.5">
        {bars.map((h, i) => (
          <span key={i} className="flex-1 rounded-t-md bg-gradient-to-t from-pulse-600 to-pulse-300" style={{ height: `${h}%` }} />
        ))}
      </div>
    </div>
  );
}

const visuals = { worksheet: WorksheetVisual, payroll: PayrollVisual, progress: ProgressVisual };

export default function HeroSlider() {
  return (
    <section className="relative overflow-hidden bg-ink-900">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 -right-32 size-[32rem] rounded-full bg-pulse-500/25 blur-3xl" />
        <div className="absolute -bottom-48 -left-24 size-[28rem] rounded-full bg-ember-500/10 blur-3xl" />
        <svg className="absolute inset-x-0 bottom-10 h-24 w-full opacity-20" viewBox="0 0 1200 100" preserveAspectRatio="none">
          <path d="M0 60h380l40-40 50 75 45-55 35 20h650" fill="none" stroke="#2dc0aa" strokeWidth="2" />
        </svg>
      </div>

      <Swiper
        modules={[Autoplay, EffectFade, Pagination, A11y]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        autoplay={{ delay: 6000, disableOnInteraction: false, pauseOnMouseEnter: true }}
        pagination={{ clickable: true }}
        loop
        className="hero-swiper"
      >
        {slides.map((s) => {
          const Visual = visuals[s.visual];
          return (
            <SwiperSlide key={s.title} className="!bg-ink-900">
              <div className="container-x grid items-center gap-12 pt-16 pb-20 lg:grid-cols-[1.15fr_1fr] lg:pt-24 lg:pb-28">
                <div>
                  <p className="eyebrow !text-pulse-300">{s.eyebrow}</p>
                  <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-balance text-white sm:text-5xl lg:text-6xl">
                    {s.title}
                  </h1>
                  <p className="mt-5 max-w-xl text-lg text-pretty text-ink-200">{s.text}</p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link to={s.cta.to} className="btn-primary px-5 py-3 text-base">
                      {s.cta.label} <ArrowRight className="size-4" />
                    </Link>
                    <a href="#services" className="btn px-5 py-3 text-base text-white ring-1 ring-white/25 hover:bg-white/10">
                      See what we do
                    </a>
                  </div>
                </div>
                <div className="flex justify-center lg:justify-end">
                  <div className="w-full max-w-sm rotate-1 transition hover:rotate-0">
                    <Visual />
                  </div>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </section>
  );
}
