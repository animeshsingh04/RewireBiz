import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, Car, Wrench, Sparkles, ArrowRight } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Home,
  Car,
  Wrench,
  Sparkles,
};

const colorMap: Record<string, string> = {
  "category-house": "bg-category-house",
  "category-car": "bg-category-car",
  "category-home": "bg-category-home",
  "category-other": "bg-category-other",
};

interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  color: string | null;
}

interface Service {
  id: string;
  name: string;
  slug: string;
  category_id: string;
}

const Services = () => {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const [categoriesRes, servicesRes] = await Promise.all([
        supabase.from("service_categories").select("*").eq("is_active", true).order("sort_order"),
        supabase.from("services").select("*").eq("is_active", true),
      ]);

      if (categoriesRes.data) setCategories(categoriesRes.data);
      if (servicesRes.data) setServices(servicesRes.data);
      setIsLoading(false);
    };

    fetchData();
  }, []);

  const getServicesForCategory = (categoryId: string) => {
    return services.filter((s) => s.category_id === categoryId);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 pt-16">
        {/* Hero */}
        <section className="bg-gradient-to-br from-primary/5 via-background to-accent/5 py-16">
          <div className="container mx-auto px-4 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h1 className="font-display text-4xl font-bold sm:text-5xl">
                Browse All Services
              </h1>
              <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
                Find the perfect professional for any job. From house cleaning to car repairs, we've got you covered.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Categories */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            {isLoading ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-64 animate-pulse rounded-xl bg-muted" />
                ))}
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {categories.map((category, index) => {
                  const Icon = iconMap[category.icon || "Sparkles"] || Sparkles;
                  const colorClass = colorMap[category.color || "category-other"] || "bg-category-other";
                  const categoryServices = getServicesForCategory(category.id);

                  return (
                    <motion.div
                      key={category.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Link to={`/services/${category.slug}`}>
                        <Card className="group h-full cursor-pointer overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                          <CardContent className="p-6">
                            <div
                              className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl ${colorClass} text-white transition-transform duration-300 group-hover:scale-110`}
                            >
                              <Icon className="h-6 w-6" />
                            </div>

                            <h3 className="font-display text-xl font-semibold">
                              {category.name}
                            </h3>
                            <p className="mt-2 text-sm text-muted-foreground">
                              {category.description}
                            </p>

                            <div className="mt-4 flex flex-wrap gap-2">
                              {categoryServices.slice(0, 3).map((service) => (
                                <span
                                  key={service.id}
                                  className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground"
                                >
                                  {service.name}
                                </span>
                              ))}
                              {categoryServices.length > 3 && (
                                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                                  +{categoryServices.length - 3} more
                                </span>
                              )}
                            </div>

                            <div className="mt-4 flex items-center text-sm font-medium text-primary transition-colors group-hover:text-primary/80">
                              View Services
                              <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Services;
