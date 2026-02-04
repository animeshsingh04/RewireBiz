import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, Car, Wrench, Sparkles, ArrowLeft, Clock, DollarSign } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
  description: string | null;
  base_price: number | null;
  price_unit: string | null;
  icon: string | null;
  category_id: string;
}

const ServiceCategory = () => {
  const { slug } = useParams<{ slug: string }>();
  const [category, setCategory] = useState<ServiceCategory | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!slug) return;

      const { data: categoryData } = await supabase
        .from("service_categories")
        .select("*")
        .eq("slug", slug)
        .single();

      if (categoryData) {
        setCategory(categoryData);

        const { data: servicesData } = await supabase
          .from("services")
          .select("*")
          .eq("category_id", categoryData.id)
          .eq("is_active", true);

        if (servicesData) setServices(servicesData);
      }

      setIsLoading(false);
    };

    fetchData();
  }, [slug]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 pt-16">
          <div className="container mx-auto px-4 py-16">
            <div className="h-32 animate-pulse rounded-xl bg-muted" />
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-48 animate-pulse rounded-xl bg-muted" />
              ))}
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 pt-16">
          <div className="container mx-auto flex flex-col items-center justify-center px-4 py-32 text-center">
            <h1 className="font-display text-3xl font-bold">Category Not Found</h1>
            <p className="mt-4 text-muted-foreground">
              The service category you're looking for doesn't exist.
            </p>
            <Button asChild className="mt-8">
              <Link to="/services">Browse All Services</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const Icon = iconMap[category.icon || "Sparkles"] || Sparkles;
  const colorClass = colorMap[category.color || "category-other"] || "bg-category-other";

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 pt-16">
        {/* Hero */}
        <section className="bg-gradient-to-br from-primary/5 via-background to-accent/5 py-16">
          <div className="container mx-auto px-4">
            <Link
              to="/services"
              className="mb-6 inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to All Services
            </Link>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-4"
            >
              <div
                className={`inline-flex h-16 w-16 items-center justify-center rounded-2xl ${colorClass} text-white`}
              >
                <Icon className="h-8 w-8" />
              </div>
              <div>
                <h1 className="font-display text-4xl font-bold">{category.name}</h1>
                <p className="mt-1 text-lg text-muted-foreground">
                  {category.description}
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Services Grid */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="mb-8 font-display text-2xl font-bold">
              Available Services ({services.length})
            </h2>

            {services.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-muted/30 p-12 text-center">
                <p className="text-muted-foreground">
                  No services available in this category yet.
                </p>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {services.map((service, index) => (
                  <motion.div
                    key={service.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="group h-full transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                      <CardContent className="flex h-full flex-col p-6">
                        <h3 className="font-display text-xl font-semibold">
                          {service.name}
                        </h3>
                        <p className="mt-2 flex-1 text-sm text-muted-foreground">
                          {service.description}
                        </p>

                        <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <DollarSign className="h-4 w-4" />
                            <span className="font-semibold text-foreground">
                              ${service.base_price?.toFixed(2)}
                            </span>
                            <span>/ {service.price_unit}</span>
                          </div>
                          <Button size="sm">Book Now</Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default ServiceCategory;
