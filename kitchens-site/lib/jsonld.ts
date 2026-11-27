import { siteConfig } from "@/site.config";

/** HomeAndConstructionBusiness (a LocalBusiness type). Deliberately no aggregateRating. */
export function businessJsonLd() {
  const c = siteConfig;
  return {
    "@context": "https://schema.org",
    "@type": "HomeAndConstructionBusiness",
    "@id": `${c.siteUrl}/#business`,
    name: c.name,
    alternateName: c.alternateName,
    slogan: c.tagline,
    description: c.description,
    url: `${c.siteUrl}/`,
    telephone: c.phone.e164,
    image: `${c.siteUrl}/images/gallery/kitchen-white-marble.jpg`,
    logo: `${c.siteUrl}/images/logo.png`,
    address: {
      "@type": "PostalAddress",
      streetAddress: c.address.street,
      addressLocality: c.address.locality,
      addressCountry: c.address.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: c.geo.lat, longitude: c.geo.lng },
    hasMap: c.mapsUrl,
    openingHoursSpecification: c.hours.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.dayOfWeek.map((d) => `https://schema.org/${d}`),
      opens: h.opens,
      closes: h.closes,
    })),
  };
}
