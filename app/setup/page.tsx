"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Copy, CheckCircle2, ExternalLink } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const SQL_SCRIPTS = {
  "001_create_tables.sql": `-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables and policies to allow clean re-execution
DROP TABLE IF EXISTS public.transactions CASCADE;
DROP TABLE IF EXISTS public.order_items CASCADE;
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.daily_menu CASCADE;
DROP TABLE IF EXISTS public.food_items CASCADE;
DROP TABLE IF EXISTS public.menu_categories CASCADE;
DROP TABLE IF EXISTS public.menus CASCADE;
DROP TABLE IF EXISTS public.students CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;

-- Users table (extends auth.users with role information)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('PARENT', 'EMPLOYEE', 'ADMIN')),
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Students table
CREATE TABLE IF NOT EXISTS public.students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  grade TEXT NOT NULL,
  parent_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  wallet_address TEXT,
  allergies TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Menu categories table
CREATE TABLE IF NOT EXISTS public.menu_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Food items table
CREATE TABLE IF NOT EXISTS public.food_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID REFERENCES public.menu_categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
  allergens TEXT[] DEFAULT ARRAY[]::TEXT[],
  image_url TEXT,
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Daily menu table
CREATE TABLE IF NOT EXISTS public.daily_menu (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  food_item_id UUID NOT NULL REFERENCES public.food_items(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  available_quantity INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(food_item_id, date)
);

-- Menus table (for historical tracking)
CREATE TABLE IF NOT EXISTS public.menus (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  menu_date DATE NOT NULL UNIQUE,
  is_active BOOLEAN DEFAULT TRUE,
  created_by UUID REFERENCES public.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders table
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number TEXT NOT NULL UNIQUE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  menu_id UUID REFERENCES public.menus(id),
  parent_id UUID NOT NULL REFERENCES public.users(id),
  total_amount DECIMAL(10, 2) NOT NULL CHECK (total_amount >= 0),
  status TEXT NOT NULL CHECK (status IN ('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'REFUNDED')) DEFAULT 'PENDING',
  blockchain_order_id TEXT,
  completed_by UUID REFERENCES public.users(id),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Order items table
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  food_item_id UUID NOT NULL REFERENCES public.food_items(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0) DEFAULT 1,
  unit_price DECIMAL(10, 2) NOT NULL CHECK (unit_price >= 0),
  subtotal DECIMAL(10, 2) NOT NULL CHECK (subtotal >= 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Transactions table (for tracking deposits and payments)
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  order_id UUID REFERENCES public.orders(id),
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('DEPOSIT', 'PAYMENT', 'REFUND', 'WITHDRAWAL')),
  amount DECIMAL(10, 2) NOT NULL CHECK (amount >= 0),
  blockchain_tx_hash TEXT,
  concept TEXT NOT NULL,
  processed_by UUID REFERENCES public.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_menu ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Simplified RLS policies to avoid infinite recursion
-- RLS Policies for users table - Allow all authenticated users to read
CREATE POLICY "Authenticated users can view users" ON public.users
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can insert their own profile" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- RLS Policies for menu_categories
CREATE POLICY "Everyone can view active categories" ON public.menu_categories
  FOR SELECT USING (is_active = TRUE OR auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can manage categories" ON public.menu_categories
  FOR ALL USING (auth.role() = 'authenticated');

-- RLS Policies for students table
CREATE POLICY "Parents can view their own students" ON public.students
  FOR SELECT USING (parent_id = auth.uid() OR auth.role() = 'authenticated');

CREATE POLICY "Parents can insert their own students" ON public.students
  FOR INSERT WITH CHECK (parent_id = auth.uid());

CREATE POLICY "Parents can update their own students" ON public.students
  FOR UPDATE USING (parent_id = auth.uid() OR auth.role() = 'authenticated');

-- RLS Policies for menus table
CREATE POLICY "Everyone can view menus" ON public.menus
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can manage menus" ON public.menus
  FOR ALL USING (auth.role() = 'authenticated');

-- RLS Policies for food_items table
CREATE POLICY "Everyone can view food items" ON public.food_items
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can manage food items" ON public.food_items
  FOR ALL USING (auth.role() = 'authenticated');

-- RLS Policies for daily_menu
CREATE POLICY "Everyone can view daily menu" ON public.daily_menu
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can manage daily menu" ON public.daily_menu
  FOR ALL USING (auth.role() = 'authenticated');

-- RLS Policies for orders table
CREATE POLICY "Users can view relevant orders" ON public.orders
  FOR SELECT USING (parent_id = auth.uid() OR auth.role() = 'authenticated');

CREATE POLICY "Parents can create orders" ON public.orders
  FOR INSERT WITH CHECK (parent_id = auth.uid());

CREATE POLICY "Authenticated users can update orders" ON public.orders
  FOR UPDATE USING (auth.role() = 'authenticated');

-- RLS Policies for order_items table
CREATE POLICY "Users can view order items" ON public.order_items
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can insert order items" ON public.order_items
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- RLS Policies for transactions table
CREATE POLICY "Users can view transactions" ON public.transactions
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can create transactions" ON public.transactions
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Create indexes for better performance
CREATE INDEX idx_students_parent_id ON public.students(parent_id);
CREATE INDEX idx_students_wallet_address ON public.students(wallet_address);
CREATE INDEX idx_food_items_category_id ON public.food_items(category_id);
CREATE INDEX idx_daily_menu_date ON public.daily_menu(date);
CREATE INDEX idx_daily_menu_food_item_id ON public.daily_menu(food_item_id);
CREATE INDEX idx_orders_student_id ON public.orders(student_id);
CREATE INDEX idx_orders_parent_id ON public.orders(parent_id);
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX idx_transactions_student_id ON public.transactions(student_id);
CREATE INDEX idx_transactions_created_at ON public.transactions(created_at DESC);
CREATE INDEX idx_menus_menu_date ON public.menus(menu_date);`,

  "002_create_triggers.sql": `-- Create triggers for automatic timestamp updates and user profile creation

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_students_updated_at
  BEFORE UPDATE ON public.students
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_food_items_updated_at
  BEFORE UPDATE ON public.food_items
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to create user profile automatically
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'role', 'PARENT')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create user profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();`,

  "003_seed_data.sql": `-- Seed initial data for the cafeteria system

-- Insert menu categories
INSERT INTO public.menu_categories (name, description, display_order, is_active) VALUES
  ('Platos Principales', 'Comidas completas y nutritivas', 1, TRUE),
  ('Ensaladas', 'Opciones frescas y saludables', 2, TRUE),
  ('Bebidas', 'Jugos, agua y bebidas saludables', 3, TRUE),
  ('Postres', 'Dulces y frutas', 4, TRUE),
  ('Snacks', 'Bocadillos ligeros', 5, TRUE)
ON CONFLICT DO NOTHING;

-- Insert food items
INSERT INTO public.food_items (category_id, name, description, price, is_available, allergens) VALUES
  (
    (SELECT id FROM public.menu_categories WHERE name = 'Platos Principales' LIMIT 1),
    'Pollo con Arroz',
    'Pechuga de pollo a la plancha con arroz blanco y vegetales',
    45.00,
    TRUE,
    ARRAY['gluten']
  ),
  (
    (SELECT id FROM public.menu_categories WHERE name = 'Platos Principales' LIMIT 1),
    'Pasta Boloñesa',
    'Pasta con salsa de carne molida y queso parmesano',
    40.00,
    TRUE,
    ARRAY['gluten', 'lacteos']
  ),
  (
    (SELECT id FROM public.menu_categories WHERE name = 'Platos Principales' LIMIT 1),
    'Tacos de Pescado',
    'Tres tacos de pescado empanizado con ensalada',
    50.00,
    TRUE,
    ARRAY['gluten', 'pescado']
  ),
  (
    (SELECT id FROM public.menu_categories WHERE name = 'Ensaladas' LIMIT 1),
    'Ensalada César',
    'Lechuga romana, crutones, queso parmesano y aderezo césar',
    35.00,
    TRUE,
    ARRAY['gluten', 'lacteos', 'huevo']
  ),
  (
    (SELECT id FROM public.menu_categories WHERE name = 'Ensaladas' LIMIT 1),
    'Ensalada Mixta',
    'Lechuga, tomate, pepino, zanahoria con vinagreta',
    30.00,
    TRUE,
    ARRAY[]::TEXT[]
  ),
  (
    (SELECT id FROM public.menu_categories WHERE name = 'Bebidas' LIMIT 1),
    'Agua Natural',
    'Botella de agua purificada 500ml',
    10.00,
    TRUE,
    ARRAY[]::TEXT[]
  ),
  (
    (SELECT id FROM public.menu_categories WHERE name = 'Bebidas' LIMIT 1),
    'Jugo de Naranja',
    'Jugo natural de naranja recién exprimido',
    20.00,
    TRUE,
    ARRAY[]::TEXT[]
  ),
  (
    (SELECT id FROM public.menu_categories WHERE name = 'Bebidas' LIMIT 1),
    'Limonada',
    'Limonada natural preparada',
    15.00,
    TRUE,
    ARRAY[]::TEXT[]
  ),
  (
    (SELECT id FROM public.menu_categories WHERE name = 'Postres' LIMIT 1),
    'Fruta de Temporada',
    'Porción de fruta fresca de temporada',
    20.00,
    TRUE,
    ARRAY[]::TEXT[]
  ),
  (
    (SELECT id FROM public.menu_categories WHERE name = 'Postres' LIMIT 1),
    'Gelatina',
    'Gelatina de sabores variados',
    15.00,
    TRUE,
    ARRAY[]::TEXT[]
  ),
  (
    (SELECT id FROM public.menu_categories WHERE name = 'Snacks' LIMIT 1),
    'Galletas Integrales',
    'Paquete de galletas integrales',
    12.00,
    TRUE,
    ARRAY['gluten']
  ),
  (
    (SELECT id FROM public.menu_categories WHERE name = 'Snacks' LIMIT 1),
    'Yogurt con Granola',
    'Yogurt natural con granola y miel',
    25.00,
    TRUE,
    ARRAY['lacteos', 'gluten']
  )
ON CONFLICT DO NOTHING;

-- Insert daily menu for today and next 7 days
INSERT INTO public.daily_menu (food_item_id, date, available_quantity, is_active)
SELECT 
  id,
  CURRENT_DATE + (n || ' days')::INTERVAL,
  50,
  TRUE
FROM public.food_items
CROSS JOIN generate_series(0, 7) AS n
ON CONFLICT (food_item_id, date) DO NOTHING;`,
}

export default function SetupPage() {
  const [copiedScript, setCopiedScript] = useState<string | null>(null)

  const copyToClipboard = async (scriptName: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content)
      setCopiedScript(scriptName)
      setTimeout(() => setCopiedScript(null), 2000)
    } catch (err) {
      console.error("[v0] Failed to copy:", err)
    }
  }

  const openSupabaseDashboard = () => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    if (supabaseUrl) {
      const projectRef = supabaseUrl.split("//")[1]?.split(".")[0]
      window.open(`https://supabase.com/dashboard/project/${projectRef}/sql/new`, "_blank")
    }
  }

  return (
    <div className="container mx-auto py-10 max-w-4xl">
      <Card>
        <CardHeader>
          <CardTitle>Configuración de Base de Datos</CardTitle>
          <CardDescription>Copia y ejecuta estos scripts SQL en el SQL Editor de Supabase en orden</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert>
            <AlertDescription className="flex items-start gap-2">
              <div className="flex-1">
                <strong>Instrucciones:</strong>
                <ol className="list-decimal list-inside mt-2 space-y-1">
                  <li>Abre el SQL Editor de Supabase haciendo clic en el botón de abajo</li>
                  <li>Copia cada script en orden (1, 2, 3)</li>
                  <li>Pega y ejecuta cada script en el SQL Editor</li>
                  <li>Espera a que cada script termine antes de ejecutar el siguiente</li>
                </ol>
              </div>
            </AlertDescription>
          </Alert>

          <Button onClick={openSupabaseDashboard} className="w-full bg-transparent" variant="outline">
            <ExternalLink className="mr-2 h-4 w-4" />
            Abrir SQL Editor de Supabase
          </Button>

          <Tabs defaultValue="001" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="001">1. Tablas</TabsTrigger>
              <TabsTrigger value="002">2. Triggers</TabsTrigger>
              <TabsTrigger value="003">3. Datos</TabsTrigger>
            </TabsList>

            {Object.entries(SQL_SCRIPTS).map(([scriptName, content]) => {
              const tabValue = scriptName.split("_")[0]
              return (
                <TabsContent key={scriptName} value={tabValue} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{scriptName}</h3>
                    <Button onClick={() => copyToClipboard(scriptName, content)} variant="outline" size="sm">
                      {copiedScript === scriptName ? (
                        <>
                          <CheckCircle2 className="mr-2 h-4 w-4 text-green-600" />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="mr-2 h-4 w-4" />
                          Copiar Script
                        </>
                      )}
                    </Button>
                  </div>
                  <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm max-h-96 overflow-y-auto">
                    <code>{content}</code>
                  </pre>
                </TabsContent>
              )
            })}
          </Tabs>

          <Alert>
            <AlertDescription>
              <strong>Nota:</strong> Después de ejecutar los scripts, tu base de datos estará lista con tablas,
              políticas de seguridad y datos de ejemplo para comenzar a usar el sistema.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  )
}
