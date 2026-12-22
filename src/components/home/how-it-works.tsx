import { ShoppingBasket, Scale, ShieldCheck, Truck } from "lucide-react";

const steps = [
  {
    icon: ShoppingBasket,
    title: "Choose a Harvest",
    description: "Compare farms, prices and harvest dates to find the produce you want.",
  },
  {
    icon: Scale,
    title: "Pre-order in kg",
    description: "Check the minimum order and choose how many kilograms you need.",
  },
  {
    icon: ShieldCheck,
    title: "Pay Securely",
    description: "Review the total, including delivery, before paying online.",
  },
  {
    icon: Truck,
    title: "Get It Delivered After Harvest",
    description: "The farmer group packs and ships your order once the harvest is ready.",
  },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-it-works" className="bg-secondary">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-8 lg:py-20">
        <h2 id="how-it-works" className="text-center text-3xl text-primary sm:text-4xl">
          How KrishiHaat Works
        </h2>
        <ol className="mt-10 grid gap-y-9 lg:mt-14 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, description }, index) => (
            <li key={title} className="relative flex gap-5 lg:flex-col lg:items-center lg:px-4 lg:text-center">
              {index < steps.length - 1 && (
                <span aria-hidden className="absolute top-14 -bottom-9 left-7 border-l border-dashed border-primary/40 lg:top-9 lg:bottom-auto lg:left-1/2 lg:w-full lg:border-t lg:border-l-0" />
              )}
              <div className="relative grid size-14 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground lg:size-18">
                <Icon aria-hidden className="size-7 lg:size-8" strokeWidth={1.7} />
                <span aria-hidden className="absolute -top-1 -right-1 grid size-6 place-items-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
                  {index + 1}
                </span>
              </div>
              <div>
                <h3 className="text-xl text-primary">{title}</h3>
                <p className="mt-2 max-w-lg text-base leading-6 text-pretty text-muted-foreground">{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
