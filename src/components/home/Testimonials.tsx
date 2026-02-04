import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Sarah Johnson",
    role: "Homeowner",
    avatar: "SJ",
    rating: 5,
    content:
      "ServiceHub has been a lifesaver! I found an amazing cleaning service within minutes. The booking process was seamless, and the quality was outstanding.",
  },
  {
    name: "Michael Chen",
    role: "Car Owner",
    avatar: "MC",
    rating: 5,
    content:
      "I was skeptical at first, but the car repair service I booked through ServiceHub exceeded my expectations. Fair pricing and excellent work!",
  },
  {
    name: "Emily Rodriguez",
    role: "Apartment Renter",
    avatar: "ER",
    rating: 5,
    content:
      "The plumber I found here fixed my leaky faucet in no time. Love how easy it is to compare providers and read reviews before booking.",
  },
  {
    name: "David Kim",
    role: "Busy Professional",
    avatar: "DK",
    rating: 5,
    content:
      "As someone with a hectic schedule, ServiceHub's same-day booking feature is invaluable. Quick, reliable, and professional every time.",
  },
];

const Testimonials = () => {
  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12 text-center"
        >
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            What Our Customers Say
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Join thousands of happy customers who trust ServiceHub for their
            home and car service needs.
          </p>
        </motion.div>

        {/* Testimonials Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardContent className="flex h-full flex-col p-6">
                  {/* Quote Icon */}
                  <Quote className="mb-4 h-8 w-8 text-primary/20" />

                  {/* Rating */}
                  <div className="mb-4 flex gap-1">
                    {Array.from({ length: testimonial.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-warning text-warning"
                      />
                    ))}
                  </div>

                  {/* Content */}
                  <p className="flex-1 text-sm text-muted-foreground">
                    "{testimonial.content}"
                  </p>

                  {/* Author */}
                  <div className="mt-6 flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src="" alt={testimonial.name} />
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {testimonial.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{testimonial.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {testimonial.role}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
