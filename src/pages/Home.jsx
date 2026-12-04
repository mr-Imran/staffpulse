import HeroSlider from "../components/home/HeroSlider";
import Services from "../components/home/Services";
import LiveStats from "../components/home/LiveStats";
import HowItWorks from "../components/home/HowItWorks";
import Testimonials from "../components/home/Testimonials";
import CallToAction from "../components/home/CallToAction";

export default function Home() {
  return (
    <>
      <HeroSlider />
      <Services />
      <LiveStats />
      <HowItWorks />
      <Testimonials />
      <CallToAction />
    </>
  );
}
