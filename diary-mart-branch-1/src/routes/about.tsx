import { createFileRoute, Link } from "@tanstack/react-router";
import { Droplets, FlaskConical, HeartPulse, Recycle, Sun, Target, Telescope, Wheat } from "lucide-react";

import barn from "@/assets/farm-barn.jpg.asset.json";
import field from "@/assets/farm-field.jpg.asset.json";
import jersey from "@/assets/farm-jersey.jpg.asset.json";
import sunset from "@/assets/farm-sunset.jpg.asset.json";
import { PageHero } from "@/components/common/PageHero";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/site";

const title = `About us — ${site.name}`;
const description = `The story behind ${site.name}: how we farm, care for our herd, keep our dairy clean and look after the land.`;

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const practices = [
  { icon: Wheat, title: "Dairy farming practices", text: "Our cows eat green fodder we grow ourselves, balanced with grains and minerals. Milking happens twice a day on a steady routine, because calm cows give better milk." },
  { icon: HeartPulse, title: "Animal welfare", text: "The herd lives in open, well-ventilated sheds with soft bedding, clean water at all times and room to walk. A vet checks every animal regularly, and no cow is pushed for yield." },
  { icon: Droplets, title: "Farm hygiene", text: "Sheds are washed daily, udders are cleaned before every milking and all equipment is sanitised after use. Milk never touches an open container on its way to the chiller." },
  { icon: FlaskConical, title: "Quality assurance", text: "Every batch is tested for fat, solids, purity and freshness before bottling. If a batch doesn't meet our standard, it doesn't leave the farm." },
];

const sustainability = [
  { icon: Recycle, title: "Returnable bottles", text: "Glass bottles are collected, washed and reused to keep plastic out of your home." },
  { icon: Sun, title: "Nothing wasted", text: "Manure goes back to our fields as compost, feeding the fodder that feeds the herd." },
  { icon: Droplets, title: "Careful with water", text: "Wash water is reused for irrigation wherever it is safe to do so." },
];

function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About us" title="An honest dairy, run by people who love their cows" image={sunset.url}>
        {site.name} is a working farm first and a brand second. Everything we sell starts with our
        own herd.
      </PageHero>

      <section className="container-page grid items-center gap-12 py-20 lg:grid-cols-2">
        <div>
          <p className="eyebrow">Who we are</p>
          <h2 className="mt-3 text-3xl font-semibold text-forest sm:text-4xl">Our story</h2>
          <p className="mt-5 leading-relaxed text-muted-foreground">
            {site.name} began as a small family herd supplying milk to neighbours. People kept
            coming back for the taste, and then told their friends. Over time the herd grew, a
            chilling and bottling room was added, and deliveries reached more and more homes.
          </p>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            What hasn't changed is how we work: we still milk at dawn, still know each animal, and
            still deliver the same day. We sell directly to the families and kitchens we serve, so
            there is no one between the farm and you.
          </p>
        </div>
        <img
          src={jersey.url}
          alt="A brown Jersey cow looking toward the camera"
          loading="lazy"
          width={1200}
          height={1200}
          className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lift"
        />
      </section>

      <section className="bg-cream py-20">
        <div className="container-page grid gap-6 md:grid-cols-2">
          <article className="rounded-3xl bg-card p-8 shadow-soft sm:p-10">
            <Target className="size-9 text-earth" aria-hidden="true" />
            <h2 className="mt-5 text-2xl font-semibold text-forest">Our mission</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              To put pure, fresh, fairly priced dairy on every table we serve, produced with respect
              for our animals, our customers and our land.
            </p>
          </article>
          <article className="rounded-3xl bg-forest p-8 text-primary-foreground shadow-soft sm:p-10">
            <Telescope className="size-9 text-wheat" aria-hidden="true" />
            <h2 className="mt-5 text-2xl font-semibold">Our vision</h2>
            <p className="mt-3 leading-relaxed text-primary-foreground/85">
              A community where everyone knows the farm their milk comes from, and where good
              farming is rewarded with trust.
            </p>
          </article>
        </div>
      </section>

      <section className="container-page py-20">
        <SectionHeading eyebrow="How we farm" title="Care at every step">
          Good milk is the result of hundreds of small, careful habits.
        </SectionHeading>
        <ul className="mt-12 grid gap-6 md:grid-cols-2">
          {practices.map((item) => (
            <li key={item.title} className="flex gap-5 rounded-2xl border border-border bg-card p-7 shadow-soft">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                <item.icon className="size-6" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-xl font-semibold text-forest">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="relative isolate overflow-hidden py-20 text-primary-foreground">
        <img src={field.url} alt="" loading="lazy" width={1600} height={900} className="absolute inset-0 -z-20 size-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-forest/80" />
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-wheat">Sustainability</p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">Looking after the land that feeds us</h2>
          </div>
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {sustainability.map((item) => (
              <li key={item.title} className="rounded-2xl border border-primary-foreground/20 bg-primary-foreground/10 p-6 backdrop-blur-sm">
                <item.icon className="size-7 text-wheat" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-primary-foreground/85">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-page grid items-center gap-10 py-20 lg:grid-cols-2">
        <img src={barn.url} alt="A red barn beside a green pasture" loading="lazy" width={1400} height={760} className="aspect-[16/9] w-full rounded-3xl object-cover shadow-lift" />
        <div>
          <h2 className="text-3xl font-semibold text-forest sm:text-4xl">Taste the difference yourself</h2>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Browse what we made this week, or get in touch to arrange a regular delivery.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to="/products">Explore products</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/contact">Contact us</Link></Button>
          </div>
        </div>
      </section>
    </>
  );
}
