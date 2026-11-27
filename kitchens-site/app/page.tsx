import { Footer } from "@/components/Footer";
import { Gallery } from "@/components/Gallery";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Location } from "@/components/Location";
import { Process } from "@/components/Process";
import { Reviews } from "@/components/Reviews";
import { Services } from "@/components/Services";
import { StickyWhatsApp } from "@/components/StickyWhatsApp";
import { siteConfig } from "@/site.config";

export default function HomePage() {
  const c = siteConfig;
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        {c.gallery.length > 0 && <Gallery items={c.gallery} />}
        {c.process.length > 0 && <Process steps={c.process} />}
        {c.services.length > 0 && <Services services={c.services} />}
        {c.reviews.length > 0 && <Reviews reviews={c.reviews} label={c.reviewLabel} rating={c.rating} />}
        <Location />
      </main>
      <Footer />
      <StickyWhatsApp />
    </>
  );
}
