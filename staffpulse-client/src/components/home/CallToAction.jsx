import { Link } from "react-router";
import { ArrowRight } from "lucide-react";

export default function CallToAction() {
  return (
    <section className="container-x pb-20 lg:pb-28">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-pulse-600 to-pulse-800 px-6 py-14 text-center sm:px-12">
        <div aria-hidden="true" className="absolute -top-24 -right-24 size-72 rounded-full bg-white/10 blur-2xl" />
        <h2 className="relative text-3xl font-extrabold tracking-tight text-balance text-white sm:text-4xl">
          Ready to see your team's pulse?
        </h2>
        <p className="relative mx-auto mt-3 max-w-xl text-pulse-50">
          Create an account as an employee or HR executive and start in under a minute.
        </p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/register" className="btn bg-white px-5 py-3 text-base text-pulse-800 hover:bg-pulse-50">
            Create an account <ArrowRight className="size-4" />
          </Link>
          <Link to="/contact-us" className="btn px-5 py-3 text-base text-white ring-1 ring-white/40 hover:bg-white/10">
            Contact sales
          </Link>
        </div>
      </div>
    </section>
  );
}
