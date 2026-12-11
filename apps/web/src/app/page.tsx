import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import CircuitBoard from "@/components/CircuitBoard";
import ChipSection from "@/components/ChipSection";
import BudgetSlider from "@/components/BudgetSlider";
import MotherboardCategories from "@/components/MotherboardCategories";
import TraceRule from "@/components/TraceRule";
import ProductShowcase from "@/components/ProductShowcase";
import { BrandMarquee, BuildsGrid, Deals, Faq, Footer, ReelsStrip, Stats, WhatsAppFloat } from "@/components/sections";

export default function Home() {
  return (
    <>
      <CircuitBoard />
      <Navbar />
      <main>
        <Hero />
        <BrandMarquee />
        <MotherboardCategories />
        <TraceRule flip />
        <ProductShowcase />
        <TraceRule />
        <ChipSection />
        <TraceRule flip />
        <BuildsGrid />
        <TraceRule />
        <BudgetSlider />
        <TraceRule flip />
        <Deals />
        <TraceRule />
        <ReelsStrip />
        <Stats />
        <TraceRule />
        <Faq />
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
