import React from "react";
import Header from "../components/Header";
import Hero from "../components/Hero";
import FeaturedTools from "../components/FeaturedTools";
import WhyChoose from "../components/WhyChoose";
import HowItWorks from "../components/HowItWorks";
import FaqSection from "../components/FaqSection";
import Footer from "../components/Footer";
import "../styles/Home.css";
import "../styles/Footer.css";

export default function Home() {
  return (
    <div className="home-page">
      <Header />
      <main>
        <Hero />
        <FeaturedTools />
        <WhyChoose />
        <HowItWorks />
        <FaqSection />
      </main>
      <Footer />
    </div>
  );
}
