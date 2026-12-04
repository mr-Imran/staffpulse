import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, A11y } from "swiper/modules";
import { Quote, Star } from "lucide-react";
import SectionTitle from "../ui/SectionTitle";
import Avatar from "../shared/Avatar";
import "swiper/css";
import "swiper/css/pagination";

const testimonials = [
  {
    name: "Farhana Akter",
    role: "HR Executive, Meridian Textiles",
    quote: "Month-end used to mean chasing forty timesheets. Now I open Progress, pick the month, and the total hours are already there.",
  },
  {
    name: "Tanvir Hasan",
    role: "Sales Assistant, Northline Foods",
    quote: "Logging my calls takes ten seconds. I can see every salary I've been paid with its transaction ID, which ended a lot of awkward questions.",
  },
  {
    name: "Sadia Chowdhury",
    role: "Operations Director, Brightway Logistics",
    quote: "The rule that a month can't be paid twice saved us from a double payment in our first week. That alone paid for the switch.",
  },
  {
    name: "Rafiq Islam",
    role: "Social Media Executive, Lumen Studio",
    quote: "I was promoted to HR last spring. The next time I logged in, my dashboard had already changed to the HR tools. No setup, no ticket.",
  },
  {
    name: "Mehnaz Karim",
    role: "Founder, Pathway Tutors",
    quote: "We're a small team, so I need payroll to be boring. StaffPulse made it boring in the best way.",
  },
];

export default function Testimonials() {
  return (
    <section className="py-20 lg:py-28">
      <div className="container-x">
        <SectionTitle
          eyebrow="Testimonials"
          title="Teams that stopped chasing timesheets"
          subtitle="What employees, HR and leaders say after their first few months on StaffPulse."
        />
        <Swiper
          modules={[Autoplay, Pagination, A11y]}
          spaceBetween={20}
          slidesPerView={1}
          breakpoints={{ 768: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }}
          autoplay={{ delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true }}
          pagination={{ clickable: true }}
          loop
          className="testimonial-swiper mt-12 !pb-12"
        >
          {testimonials.map((t) => (
            <SwiperSlide key={t.name} className="!h-auto">
              <figure className="card flex h-full flex-col p-6">
                <div className="flex items-center justify-between">
                  <Quote className="size-8 text-pulse-200" />
                  <div className="flex gap-0.5 text-ember-400" aria-label="5 out of 5 stars">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="size-4 fill-current" />
                    ))}
                  </div>
                </div>
                <blockquote className="mt-4 flex-1 text-[0.95rem] leading-relaxed text-ink-700">“{t.quote}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-ink-100 pt-5">
                  <Avatar name={t.name} className="size-11" />
                  <div>
                    <p className="text-sm font-bold text-ink-900">{t.name}</p>
                    <p className="text-xs text-ink-500">{t.role}</p>
                  </div>
                </figcaption>
              </figure>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}
