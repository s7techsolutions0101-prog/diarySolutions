// Business details shown across the site. Contact details are placeholders
// until the owner supplies the real ones.
export const site = {
  name: "S7 Dairy",
  tagline: "Pure milk, straight from our farm to your home",
  description:
    "S7 Dairy delivers farm-fresh milk, curd, butter, cheese and more, straight from our own herd to your doorstep.",
  phone: "+91 00000 00000",
  email: "hello@your-farm.example",
  address: "Your farm address, Village, District, State – PIN code",
  hours: [
    { days: "Monday – Saturday", time: "6:00 am – 8:00 pm" },
    { days: "Sunday", time: "6:00 am – 12:00 pm" },
  ],
  // Address of the Spring Boot + Ollama server that answers the chat window (see spring-backend/README.md).
  // "localhost" only works on the computer running that server; use its public https address once it is hosted.
  chatApiUrl: "http://localhost:8081",
  social: [
    { label: "Facebook", href: "https://www.facebook.com/" },
    { label: "Instagram", href: "https://www.instagram.com/" },
    { label: "YouTube", href: "https://www.youtube.com/" },
  ],
} as const;

const priceFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

export function formatPrice(amount: number): string {
  return priceFormat.format(amount);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
