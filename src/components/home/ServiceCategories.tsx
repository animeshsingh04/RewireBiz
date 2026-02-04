import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Home, Car, Wrench, Sparkles, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const categories = [
  {
    name: "House Help",
    slug: "house-help",
    description: "Cleaning, cooking, and household assistance",
    icon: Home,
    color: "bg-category-house",
    services: ["House Cleaning", "Cooking", "Laundry", "Babysitting"],
  },
  {
    name: "Car Services",
    slug: "car-services",
    description: "Vehicle maintenance, repair, and cleaning",
    icon: Car,
    color: "bg-category-car",
    services: ["Car Wash", "Car Repair", "Oil Change"],
  },
  {
    name: "Home Maintenance",
    slug: "home-maintenance",
    description: "Plumbing, electrical, and repairs",
    icon: Wrench,
    color: "bg-category-home",
    services: ["Plumbing", "Electrical", "Painting", "Carpentry"],
  },
  {
    name: "Other Services",
    slug: "other-services",
    description: "Personal assistance and more",
    icon: Sparkles,
    color: "bg-category-other",
    services: ["Gardening", "Pet Care", "Moving Help"],
  },
];

const ServiceCategories = () => {
  const navigate = useNavigate();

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
            Explore Our Services
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            From household chores to car repairs, find the perfect professional
            for any job.
          </p>
        </motion.div>

        {/* Categories Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category, index) => {
            const Icon = category.icon;
            return (
              <motion.div
                key={category.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card
                  className="group cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1"
                  onClick={() => navigate(`/services/${category.slug}`)}
                >
                  <CardContent className="p-6">
                    {/* Icon */}
                    <div
                      className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl ${category.color} text-white transition-transform duration-300 group-hover:scale-110`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>

                    {/* Content */}
                    <h3 className="font-display text-xl font-semibold">
                      {category.name}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {category.description}
                    </p>

                    {/* Services Preview */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {category.services.slice(0, 3).map((service) => (
                        <span
                          key={service}
                          className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
                        >
                          {service}
                        </span>
                      ))}
                    </div>

                    {/* Link */}
                    <div className="mt-4 flex items-center text-sm font-medium text-primary transition-colors group-hover:text-primary/80">
                      View All
                      <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ServiceCategories;
