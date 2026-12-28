import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CalendarClock,
  HeartHandshake,
  Leaf,
  Milk,
  Quote,
  ShieldCheck,
  Snowflake,
  Sprout,
  Sunrise,
  Thermometer,
  Truck,
} from "lucide-react";

import bottling from "@/assets/bottling.jpg.asset.json";
import farmCow from "@/assets/farm-cow.jpg.asset.json";
import hero from "@/assets/hero-pasture.jpg.asset.json";
import { NewsletterForm } from "@/components/common/NewsletterForm";
import { SectionHeading } from "@/components/common/SectionHeading";
import { ErrorMessage } from "@/components/common/States";
import { ProductGrid } from "@/components/products/ProductCard";
import { Button } from "@/components/ui/button";
import { catalogQueryOptions } from "@/lib/catalog";
import { site } from "@/lib/site";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  head: () => ({
    meta: [
      { title: `${site.name} — Farm-fresh milk and dairy, delivered daily` },
      { name: "description", content: site.description },
      { property: "og:title", content: `${site.name} — Farm-fresh milk and dairy, delivered daily` },
      { property: "og:description", content: site.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
  errorComponent: HomeError,
  notFoundComponent: () => <div className="container-page py-24">Page not found.</div>,
});

function HomeError({ error }: ErrorComponentProps) {
  console.error(error);
  return (
    <div className="container-page py-24">
      <ErrorMessage>We couldn't load the page just now. Please refresh to try again.</ErrorMessage>
    </div>
  );
}

const reasons = [
  { icon: Sunrise, title: "Milked this morning", text: "Milk leaves the farm within hours of milking, never after days in a warehouse." },
  { icon: Leaf, title: "Nothing added", text: "No preservatives, no thickeners, no powders. Just milk from our own herd." },
  { icon: HeartHandshake, title: "Cows cared for", text: "Open sheds, green fodder and regular vet checks keep our herd healthy and calm." },
  { icon: ShieldCheck, title: "Tested every batch", text: "Each batch is checked for fat, purity and freshness before it is bottled." },
];

const steps = [
  { icon: Sprout, title: "Grown", text: "We grow much of our own green fodder and feed the herd a balanced diet." },
  { icon: Milk, title: "Milked", text: "Cows are milked hygienically at dawn with clean, sanitised equipment." },
  { icon: Snowflake, title: "Chilled", text: "Milk is chilled within minutes to lock in freshness, then tested and bottled." },
  { icon: Truck, title: "Delivered", text: "Insulated crates carry it straight to your door the same morning." },
];

const commitments = [
  { icon: Thermometer, text: "Chilled to 4°C within minutes of milking" },
  { icon: BadgeCheck, text: "Every batch tested before bottling" },
  { icon: ShieldCheck, text: "Equipment cleaned and sanitised after each milking" },
  { icon: Leaf, text: "No preservatives or adulterants, ever" },
];

const services = [
  { icon: Truck, title: "Daily milk delivery", text: "Fresh milk at your door every morning." },
  { icon: CalendarClock, title: "Subscriptions", text: "Set your days and quantities once, and we handle the rest." },
  { icon: Building2, title: "Hotels & restaurants", text: "Bulk supply shaped around your kitchen." },
];

// Sample testimonials: replace with real customer words.
const testimonials = [
  { quote: "The milk tastes the way it did at my grandmother's house. My kids finish their glass without being asked.", name: "Lakshmi R.", role: "Home customer" },
  { quote: "Delivery is on time every single morning, and the curd sets thick. We stopped buying packets months ago.", name: "Arun K.", role: "Subscription customer" },
  { quote: "Consistent quality and reliable bulk supply. Our tea and desserts have genuinely improved.", name: "Meera S.", role: "Café owner" },
];

function Index() {
  const { data } = useSuspenseQuery(catalogQueryOptions);
  const featured = data.products.filter((product) => product.isFeatured).slice(0, 6);

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <img
          src={hero.url}
          alt="Dairy cows grazing on a green hillside pasture"
          fetchPriority="high"
          width={1920}
          height={1280}
          className="absolute inset-0 -z-20 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-forest/90 via-forest/60 to-forest/10" />
        <div className="container-page flex min-h-[78vh] flex-col justify-center py-24 text-primary-foreground">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-wheat">
            Fresh from our farm · Delivered daily
          </p>
          <h1 className="mt-5 max-w-3xl text-5xl font-semibold leading-[1.05] text-balance sm:text-6xl lg:text-7xl">
            Pure milk, the way it should taste.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-primary-foreground/90">
            {site.name} brings milk, curd, butter and cheese from our own herd to your home, fresh
            every morning and honest in every drop.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild size="lg" variant="wheat">
              <Link to="/products">
                Explore products <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="onDark">
              <Link to="/contact">Contact us</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="container-page grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
        <div>
          <p className="eyebrow">Our farm</p>
          <h2 className="mt-3 text-3xl font-semibold text-forest text-balance sm:text-4xl">
            A family dairy that knows every cow by name
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            We raise our own herd, grow much of their fodder and bottle the milk ourselves. That
            means we can tell you exactly where your milk came from and how it was handled, from the
            pasture to your doorstep.
          </p>
          <Button asChild variant="link" className="mt-4 px-0 text-base">
            <Link to="/about">
              Read our story <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <img
          src={farmCow.url}
          alt="A black and white dairy cow standing in a green field"
          loading="lazy"
          width={1400}
          height={933}
          className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lift"
        />
      </section>

      <section className="bg-cream py-20 lg:py-28">
        <div className="container-page">
          <SectionHeading eyebrow="Fresh today" title="Featured dairy products">
            Made in small batches from our own milk.
          </SectionHeading>
          <div className="mt-12">
            <ProductGrid products={featured} />
          </div>
          <div className="mt-10 text-center">
            <Button asChild variant="outline" size="lg">
              <Link to="/products">
                View all products <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="container-page py-20 lg:py-28">
        <SectionHeading eyebrow="Why choose us" title="Freshness you can taste, care you can trust" />
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((item) => (
            <li key={item.title} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
              <span className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
                <item.icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-xl font-semibold text-forest">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-forest py-20 text-primary-foreground lg:py-28">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-wheat">Farm to home</p>
            <h2 className="mt-3 text-3xl font-semibold text-balance sm:text-4xl">
              From pasture to your doorstep in four steps
            </h2>
          </div>
          <ol className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step.title} className="relative">
                <span className="font-display text-5xl font-semibold text-wheat/40">0{index + 1}</span>
                <div className="mt-3 flex items-center gap-3">
                  <step.icon className="size-6 text-wheat" aria-hidden="true" />
                  <h3 className="text-xl font-semibold">{step.title}</h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-primary-foreground/80">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
        <img
          src={bottling.url}
          alt="Clean glass milk bottles lined up on a bottling line"
          loading="lazy"
          width={1400}
          height={933}
          className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lift"
        />
        <div>
          <p className="eyebrow">Quality & hygiene</p>
          <h2 className="mt-3 text-3xl font-semibold text-forest text-balance sm:text-4xl">
            Clean hands, clean sheds, clean milk
          </h2>
          <ul className="mt-7 space-y-4">
            {commitments.map((item) => (
              <li key={item.text} className="flex items-start gap-4">
                <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-primary">
                  <item.icon className="size-5" aria-hidden="true" />
                </span>
                <span className="pt-1.5 text-base text-foreground">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-cream py-20 lg:py-28">
        <div className="container-page">
          <SectionHeading eyebrow="Services" title="More than a bottle of milk">
            Regular deliveries for homes and dependable supply for businesses.
          </SectionHeading>
          <ul className="mt-12 grid gap-6 md:grid-cols-3">
            {services.map((item) => (
              <li key={item.title} className="rounded-2xl bg-card p-7 shadow-soft">
                <item.icon className="size-8 text-earth" aria-hidden="true" />
                <h3 className="mt-5 text-xl font-semibold text-forest">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </li>
            ))}
          </ul>
          <div className="mt-10 text-center">
            <Button asChild size="lg">
              <Link to="/services">
                See all services <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="container-page py-20 lg:py-28">
        <SectionHeading eyebrow="Kind words" title="What our customers say" />
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((item) => (
            <li key={item.name} className="flex flex-col rounded-2xl border border-border bg-card p-7 shadow-soft">
              <Quote className="size-7 text-wheat" aria-hidden="true" />
              <blockquote className="mt-4 flex-1 text-base leading-relaxed text-foreground">
                “{item.quote}”
              </blockquote>
              <p className="mt-6 text-sm">
                <span className="block font-semibold text-forest">{item.name}</span>
                <span className="text-muted-foreground">{item.role}</span>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-primary py-16 text-primary-foreground">
        <div className="container-page grid items-center gap-8 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-semibold text-balance sm:text-4xl">News from the farm</h2>
            <p className="mt-3 max-w-md text-primary-foreground/85">
              Seasonal products, new arrivals and stories from the herd, sent to your inbox.
            </p>
          </div>
          <div className="lg:justify-self-end">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  );
}
