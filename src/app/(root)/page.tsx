import HeroSection from "@/components/home/HeroSection";
import FeaturedListings from "@/components/home/FeaturedListings";
import PopularCategories from "@/components/home/PopularCategories";
import HowItWorks from "@/components/home/HowItWorks";
import WhyChooseBechedaw from "@/components/home/WhyChooseBechedaw";
import SellerCTA from "@/components/home/SellerCTA";
import Testimonials from "@/components/home/Testimonials";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturedListings />
      <PopularCategories />
      <HowItWorks />
      <WhyChooseBechedaw />
      <SellerCTA />
      <Testimonials />
    </>
  );
}
