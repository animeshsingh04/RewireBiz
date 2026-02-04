import { motion } from "framer-motion";
import { Search, Calendar, CreditCard, Star } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Browse Services",
    description:
      "Explore our wide range of services and find the perfect match for your needs.",
    icon: Search,
  },
  {
    number: "02",
    title: "Book Instantly",
    description:
      "Choose a date and time that works for you. Our system auto-matches you with available providers.",
    icon: Calendar,
  },
  {
    number: "03",
    title: "Pay Securely",
    description:
      "Pay online with confidence. Your payment is protected until the job is done.",
    icon: CreditCard,
  },
  {
    number: "04",
    title: "Rate & Review",
    description:
      "Share your experience to help others find great service providers.",
    icon: Star,
  },
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="bg-secondary/30 py-20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16 text-center"
        >
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            How It Works
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Getting help has never been easier. Follow these simple steps to
            book your service.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="relative">
          {/* Connection Line (Desktop) */}
          <div className="absolute left-0 right-0 top-20 hidden h-0.5 bg-gradient-to-r from-transparent via-border to-transparent lg:block" />

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15 }}
                  className="relative"
                >
                  {/* Card */}
                  <div className="relative rounded-2xl bg-card p-6 shadow-sm transition-shadow hover:shadow-md">
                    {/* Step Number */}
                    <div className="absolute -top-4 left-6">
                      <span className="inline-flex h-8 items-center justify-center rounded-full bg-primary px-3 text-sm font-bold text-primary-foreground">
                        {step.number}
                      </span>
                    </div>

                    {/* Icon */}
                    <div className="mb-4 mt-4 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-secondary">
                      <Icon className="h-7 w-7 text-primary" />
                    </div>

                    {/* Content */}
                    <h3 className="font-display text-xl font-semibold">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
