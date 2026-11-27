import { ExternalLink, Star } from "lucide-react";

import { container } from "@/components/ui";

interface Props {
  reviews: string[];
  label: string;
  rating: { text: string; url: string };
}

/** Original Google review text, shown unedited in English. */
export function Reviews({ reviews, label, rating }: Props) {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="border-t border-stone/30 bg-white">
      <div className={`${container} grid gap-10 py-16 lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:py-24`}>
        <div>
          <h2 id="reviews-title" className="text-3xl font-bold sm:text-4xl">
            شو بحكوا عنّا
          </h2>
          <a
            href={rating.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-md border border-graphite/20 px-4 py-3 font-bold text-graphite transition-colors hover:border-graphite"
          >
            <Star className="size-5 fill-brand text-brand" aria-hidden="true" />
            {rating.text}
            <ExternalLink className="size-4 text-stone-ink" aria-hidden="true" />
          </a>
        </div>
        <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {reviews.map((r) => (
              <li key={r} className="border-t-2 border-oak/70 pt-5">
                <blockquote lang="en" dir="ltr" className="text-start text-lg leading-relaxed text-graphite">
                  <p>&ldquo;{r}&rdquo;</p>
                </blockquote>
                <p className="mt-3 text-sm text-stone-ink">{label}</p>
              </li>
            ))}
          </ul>
      </div>
    </section>
  );
}
