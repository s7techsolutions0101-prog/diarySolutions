import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, CalendarClock, Container, Store, Truck } from "lucide-react";

import bottling from "@/assets/bottling.jpg.asset.json";
import { PageHero } from "@/components/common/PageHero";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/site";

const title = `Services — ${site.name}`;
const description = `Daily milk delivery, subscriptions, bulk milk supply, dairy distribution and custom supply for hotels and restaurants from ${site.name}.`;

export const Route = createFileRoute("/services")({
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
  component: ServicesPage,
});

const services = [
  { icon: Truck, title: "Daily fresh milk delivery", text: "Milk from the morning's milking, at your door before breakfast. Choose the milk and quantity that suits your household.", points: ["Same-day fresh", "Insulated delivery crates", "Returnable glass bottles available"] },
  { icon: CalendarClock, title: "Subscription-based delivery", text: "Set your delivery days and quantities once. Add curd, butter or other products to any delivery, and tell us when you're away.", points: ["Flexible days and quantities", "Add other dairy products", "Pause when you travel"] },
  { icon: Container, title: "Bulk milk supply", text: "Chilled milk in bulk for events, sweet shops, caterers and institutions, tested and delivered in sanitised cans.", points: ["Batch-tested milk", "Sanitised cans", "Planned around your schedule"] },
  { icon: Store, title: "Dairy product distribution", text: "We supply our curd, butter, cream and cheese to local shops and retailers who want genuinely fresh stock on their shelves.", points: ["Regular restocking", "Small-batch products", "Cold-chain handling"] },
  { icon: Building2, title: "Hotels & restaurants", text: "Customised supply for professional kitchens: the fat content, pack sizes and delivery times your menu needs.", points: ["Tailored to your kitchen", "Consistent quality", "A single point of contact"] },
];

const steps = [
  { title: "Tell us what you need", text: "Send a message with your location and the products or quantities you have in mind." },
  { title: "We confirm the details", text: "We check that we deliver to you and agree on quantities and delivery days." },
  { title: "Fresh dairy arrives", text: "Your order is prepared the same morning and brought to your door." },
];

function ServicesPage() {
  return (
    <>
      <PageHero eyebrow="Services" title="Fresh dairy, delivered the way you need it" image={bottling.url}>
        For homes, shops and professional kitchens, straight from the farm.
      </PageHero>

      <section className="container-page py-20">
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {services.map((item) => (
            <li key={item.title} className="flex flex-col rounded-2xl border border-border bg-card p-7 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift">
              <span className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
                <item.icon className="size-6" aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-xl font-semibold text-forest">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              <ul className="mt-5 space-y-2 border-t border-border pt-5 text-sm text-foreground">
                {item.points.map((point) => (
                  <li key={point} className="flex items-center gap-2.5">
                    <span className="size-1.5 shrink-0 rounded-full bg-earth" aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>
            </li>
          ))}
          <li className="flex flex-col justify-center rounded-2xl bg-forest p-7 text-primary-foreground shadow-soft">
            <h2 className="text-2xl font-semibold">Need something else?</h2>
            <p className="mt-2 text-sm leading-relaxed text-primary-foreground/85">
              Tell us what you have in mind and we'll see how we can help.
            </p>
            <Button asChild variant="wheat" className="mt-6 self-start">
              <Link to="/contact">Talk to us</Link>
            </Button>
          </li>
        </ul>
      </section>

      <section className="bg-cream py-20">
        <div className="container-page">
          <SectionHeading eyebrow="How it works" title="Getting started is simple" />
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="rounded-2xl bg-card p-7 shadow-soft">
                <span className="font-display text-4xl font-semibold text-wheat">0{index + 1}</span>
                <h3 className="mt-3 text-xl font-semibold text-forest">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg"><Link to="/contact">Request a service</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/products">Browse products</Link></Button>
          </div>
        </div>
      </section>
    </>
  );
}
