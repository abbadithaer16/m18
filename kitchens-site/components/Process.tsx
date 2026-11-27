import { container } from "@/components/ui";

export function Process({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <section id="process" aria-labelledby="process-title" className="border-t border-stone/30 bg-white">
      <div className={`${container} py-16 lg:py-24`}>
        <h2 id="process-title" className="text-3xl font-bold sm:text-4xl">
          كيف بنشتغل
        </h2>
        <ol className="mt-10 grid gap-0 lg:grid-cols-5 lg:gap-6">
          {steps.map((s, i) => (
            <li
              key={s.title}
              className="relative border-s-2 border-stone/30 ps-6 pb-8 last:pb-0 lg:border-s-0 lg:border-t-2 lg:ps-0 lg:pt-6 lg:pb-0"
            >
              <span
                className="absolute -start-[7px] top-1 size-3 rounded-full border-2 border-white bg-brand lg:start-0 lg:-top-[7px]"
                aria-hidden="true"
              />
              <span className="block font-display text-sm font-bold tabular-nums text-brand">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-1 text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-stone-ink">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
