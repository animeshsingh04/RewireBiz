-- =============================================
-- ServiceHub Database Schema - Phase 1 Foundation
-- =============================================

-- 1. Create role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'customer', 'provider');

-- 2. Create user_roles table (separate from profiles for security)
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL DEFAULT 'customer',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

-- Enable RLS on user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 3. Create profiles table
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    full_name TEXT,
    avatar_url TEXT,
    phone TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 4. Create service_categories table
CREATE TABLE public.service_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    icon TEXT,
    color TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on service_categories
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;

-- 5. Create services table (specific services under categories)
CREATE TABLE public.services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES public.service_categories(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    base_price DECIMAL(10,2),
    price_unit TEXT DEFAULT 'per hour',
    icon TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on services
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

-- 6. Create providers table
CREATE TABLE public.providers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    business_name TEXT,
    bio TEXT,
    experience_years INTEGER DEFAULT 0,
    hourly_rate DECIMAL(10,2),
    is_verified BOOLEAN DEFAULT false,
    is_available BOOLEAN DEFAULT true,
    approval_status TEXT DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
    rejection_reason TEXT,
    rating_average DECIMAL(3,2) DEFAULT 0,
    total_reviews INTEGER DEFAULT 0,
    total_bookings INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on providers
ALTER TABLE public.providers ENABLE ROW LEVEL SECURITY;

-- 7. Create provider_services junction table
CREATE TABLE public.provider_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider_id UUID REFERENCES public.providers(id) ON DELETE CASCADE NOT NULL,
    service_id UUID REFERENCES public.services(id) ON DELETE CASCADE NOT NULL,
    custom_price DECIMAL(10,2),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (provider_id, service_id)
);

-- Enable RLS on provider_services
ALTER TABLE public.provider_services ENABLE ROW LEVEL SECURITY;

-- 8. Create provider_availability table
CREATE TABLE public.provider_availability (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider_id UUID REFERENCES public.providers(id) ON DELETE CASCADE NOT NULL,
    day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_available BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (provider_id, day_of_week)
);

-- Enable RLS on provider_availability
ALTER TABLE public.provider_availability ENABLE ROW LEVEL SECURITY;

-- 9. Create bookings table
CREATE TABLE public.bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    provider_id UUID REFERENCES public.providers(id) ON DELETE SET NULL,
    service_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')),
    scheduled_date DATE NOT NULL,
    scheduled_time TIME NOT NULL,
    duration_hours DECIMAL(4,2) DEFAULT 1,
    address TEXT,
    notes TEXT,
    total_price DECIMAL(10,2),
    payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded')),
    stripe_payment_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on bookings
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- 10. Create reviews table
CREATE TABLE public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID REFERENCES public.bookings(id) ON DELETE CASCADE NOT NULL UNIQUE,
    customer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    provider_id UUID REFERENCES public.providers(id) ON DELETE CASCADE NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on reviews
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- =============================================
-- Security Definer Functions
-- =============================================

-- Function to check if user has a specific role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles
        WHERE user_id = _user_id AND role = _role
    )
$$;

-- Function to get user's primary role
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT role
    FROM public.user_roles
    WHERE user_id = _user_id
    ORDER BY 
        CASE role 
            WHEN 'admin' THEN 1 
            WHEN 'provider' THEN 2 
            ELSE 3 
        END
    LIMIT 1
$$;

-- =============================================
-- RLS Policies
-- =============================================

-- User Roles Policies
CREATE POLICY "Users can view their own roles"
ON public.user_roles FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles"
ON public.user_roles FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage roles"
ON public.user_roles FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Profiles Policies
CREATE POLICY "Profiles are viewable by everyone"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Service Categories Policies (public read)
CREATE POLICY "Service categories are viewable by everyone"
ON public.service_categories FOR SELECT
USING (true);

CREATE POLICY "Admins can manage service categories"
ON public.service_categories FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Services Policies (public read)
CREATE POLICY "Services are viewable by everyone"
ON public.services FOR SELECT
USING (true);

CREATE POLICY "Admins can manage services"
ON public.services FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Providers Policies
CREATE POLICY "Approved providers are viewable by everyone"
ON public.providers FOR SELECT
USING (approval_status = 'approved' OR auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can insert their own provider profile"
ON public.providers FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own provider profile"
ON public.providers FOR UPDATE
TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'))
WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- Provider Services Policies
CREATE POLICY "Provider services are viewable by everyone"
ON public.provider_services FOR SELECT
USING (true);

CREATE POLICY "Providers can manage their own services"
ON public.provider_services FOR ALL
TO authenticated
USING (provider_id IN (SELECT id FROM public.providers WHERE user_id = auth.uid()))
WITH CHECK (provider_id IN (SELECT id FROM public.providers WHERE user_id = auth.uid()));

-- Provider Availability Policies
CREATE POLICY "Provider availability is viewable by everyone"
ON public.provider_availability FOR SELECT
USING (true);

CREATE POLICY "Providers can manage their own availability"
ON public.provider_availability FOR ALL
TO authenticated
USING (provider_id IN (SELECT id FROM public.providers WHERE user_id = auth.uid()))
WITH CHECK (provider_id IN (SELECT id FROM public.providers WHERE user_id = auth.uid()));

-- Bookings Policies
CREATE POLICY "Users can view their own bookings"
ON public.bookings FOR SELECT
TO authenticated
USING (
    auth.uid() = customer_id 
    OR provider_id IN (SELECT id FROM public.providers WHERE user_id = auth.uid())
    OR public.has_role(auth.uid(), 'admin')
);

CREATE POLICY "Customers can create bookings"
ON public.bookings FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = customer_id);

CREATE POLICY "Users can update their own bookings"
ON public.bookings FOR UPDATE
TO authenticated
USING (
    auth.uid() = customer_id 
    OR provider_id IN (SELECT id FROM public.providers WHERE user_id = auth.uid())
    OR public.has_role(auth.uid(), 'admin')
);

-- Reviews Policies
CREATE POLICY "Reviews are viewable by everyone"
ON public.reviews FOR SELECT
USING (true);

CREATE POLICY "Customers can create reviews for their bookings"
ON public.reviews FOR INSERT
TO authenticated
WITH CHECK (
    auth.uid() = customer_id 
    AND booking_id IN (SELECT id FROM public.bookings WHERE customer_id = auth.uid() AND status = 'completed')
);

-- =============================================
-- Triggers
-- =============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Apply triggers
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_providers_updated_at
    BEFORE UPDATE ON public.providers
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at
    BEFORE UPDATE ON public.bookings
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to create profile and assign role on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    -- Create profile
    INSERT INTO public.profiles (user_id, full_name)
    VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
    
    -- Assign default customer role
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'customer');
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update provider rating after new review
CREATE OR REPLACE FUNCTION public.update_provider_rating()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.providers
    SET 
        rating_average = (
            SELECT COALESCE(AVG(rating), 0)
            FROM public.reviews
            WHERE provider_id = NEW.provider_id
        ),
        total_reviews = (
            SELECT COUNT(*)
            FROM public.reviews
            WHERE provider_id = NEW.provider_id
        )
    WHERE id = NEW.provider_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER update_provider_rating_on_review
    AFTER INSERT ON public.reviews
    FOR EACH ROW EXECUTE FUNCTION public.update_provider_rating();

-- =============================================
-- Seed Data - Service Categories
-- =============================================

INSERT INTO public.service_categories (name, slug, description, icon, color, sort_order) VALUES
('House Help', 'house-help', 'Cleaning, cooking, and household assistance', 'Home', 'category-house', 1),
('Car Services', 'car-services', 'Vehicle maintenance, repair, and cleaning', 'Car', 'category-car', 2),
('Home Maintenance', 'home-maintenance', 'Plumbing, electrical, and repairs', 'Wrench', 'category-home', 3),
('Other Services', 'other-services', 'Personal assistance and miscellaneous services', 'Sparkles', 'category-other', 4);

-- Seed initial services
INSERT INTO public.services (category_id, name, slug, description, base_price, price_unit, icon) VALUES
-- House Help
((SELECT id FROM public.service_categories WHERE slug = 'house-help'), 'House Cleaning', 'house-cleaning', 'Professional house cleaning services', 25.00, 'per hour', 'Sparkles'),
((SELECT id FROM public.service_categories WHERE slug = 'house-help'), 'Cooking', 'cooking', 'Meal preparation and cooking services', 30.00, 'per hour', 'ChefHat'),
((SELECT id FROM public.service_categories WHERE slug = 'house-help'), 'Laundry', 'laundry', 'Washing, ironing, and folding services', 20.00, 'per hour', 'Shirt'),
((SELECT id FROM public.service_categories WHERE slug = 'house-help'), 'Babysitting', 'babysitting', 'Child care and supervision', 18.00, 'per hour', 'Baby'),
-- Car Services
((SELECT id FROM public.service_categories WHERE slug = 'car-services'), 'Car Wash', 'car-wash', 'Interior and exterior car washing', 35.00, 'per service', 'CarFront'),
((SELECT id FROM public.service_categories WHERE slug = 'car-services'), 'Car Repair', 'car-repair', 'General car repair and maintenance', 60.00, 'per hour', 'Wrench'),
((SELECT id FROM public.service_categories WHERE slug = 'car-services'), 'Oil Change', 'oil-change', 'Engine oil and filter replacement', 45.00, 'per service', 'Droplet'),
-- Home Maintenance
((SELECT id FROM public.service_categories WHERE slug = 'home-maintenance'), 'Plumbing', 'plumbing', 'Pipe repairs, installations, and maintenance', 50.00, 'per hour', 'Pipette'),
((SELECT id FROM public.service_categories WHERE slug = 'home-maintenance'), 'Electrical', 'electrical', 'Electrical repairs and installations', 55.00, 'per hour', 'Zap'),
((SELECT id FROM public.service_categories WHERE slug = 'home-maintenance'), 'Painting', 'painting', 'Interior and exterior painting', 40.00, 'per hour', 'Paintbrush'),
((SELECT id FROM public.service_categories WHERE slug = 'home-maintenance'), 'Carpentry', 'carpentry', 'Furniture repair and woodwork', 45.00, 'per hour', 'Hammer'),
-- Other Services
((SELECT id FROM public.service_categories WHERE slug = 'other-services'), 'Gardening', 'gardening', 'Lawn care and garden maintenance', 30.00, 'per hour', 'Flower'),
((SELECT id FROM public.service_categories WHERE slug = 'other-services'), 'Pet Care', 'pet-care', 'Pet sitting and walking services', 20.00, 'per hour', 'Dog'),
((SELECT id FROM public.service_categories WHERE slug = 'other-services'), 'Moving Help', 'moving-help', 'Packing and moving assistance', 35.00, 'per hour', 'PackageCheck');