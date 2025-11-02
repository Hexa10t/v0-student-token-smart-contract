-- Enable UUID extension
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

-- Added menu_categories table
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

-- Updated food_items to include category_id and allergens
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

-- Added daily_menu table for menu scheduling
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

-- RLS Policies for users table
CREATE POLICY "Users can view their own data" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own data" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all users" ON public.users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );

-- Added RLS policies for menu_categories
-- RLS Policies for menu_categories
CREATE POLICY "Everyone can view active categories" ON public.menu_categories
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Admins can manage categories" ON public.menu_categories
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );

-- RLS Policies for students table
CREATE POLICY "Parents can view their own students" ON public.students
  FOR SELECT USING (parent_id = auth.uid());

CREATE POLICY "Parents can insert their own students" ON public.students
  FOR INSERT WITH CHECK (parent_id = auth.uid());

CREATE POLICY "Parents can update their own students" ON public.students
  FOR UPDATE USING (parent_id = auth.uid());

CREATE POLICY "Employees can view all students" ON public.students
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('EMPLOYEE', 'ADMIN')
    )
  );

-- RLS Policies for menus table
CREATE POLICY "Everyone can view active menus" ON public.menus
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Admins can manage menus" ON public.menus
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );

-- RLS Policies for food_items table
CREATE POLICY "Everyone can view available food items" ON public.food_items
  FOR SELECT USING (is_available = TRUE);

CREATE POLICY "Admins can manage food items" ON public.food_items
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );

-- Added RLS policies for daily_menu
-- RLS Policies for daily_menu
CREATE POLICY "Everyone can view active daily menu" ON public.daily_menu
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Admins can manage daily menu" ON public.daily_menu
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'ADMIN'
    )
  );

-- RLS Policies for orders table
CREATE POLICY "Parents can view their own orders" ON public.orders
  FOR SELECT USING (parent_id = auth.uid());

CREATE POLICY "Parents can create orders" ON public.orders
  FOR INSERT WITH CHECK (parent_id = auth.uid());

CREATE POLICY "Employees can view all orders" ON public.orders
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('EMPLOYEE', 'ADMIN')
    )
  );

CREATE POLICY "Employees can update orders" ON public.orders
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('EMPLOYEE', 'ADMIN')
    )
  );

-- RLS Policies for order_items table
CREATE POLICY "Users can view order items for their orders" ON public.order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders 
      WHERE orders.id = order_items.order_id 
      AND (orders.parent_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('EMPLOYEE', 'ADMIN')
      ))
    )
  );

CREATE POLICY "Parents can insert order items" ON public.order_items
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.orders 
      WHERE orders.id = order_items.order_id 
      AND orders.parent_id = auth.uid()
    )
  );

-- RLS Policies for transactions table
CREATE POLICY "Users can view transactions for their students" ON public.transactions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.students 
      WHERE students.id = transactions.student_id 
      AND (students.parent_id = auth.uid() OR EXISTS (
        SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('EMPLOYEE', 'ADMIN')
      ))
    )
  );

CREATE POLICY "Authorized users can create transactions" ON public.transactions
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('PARENT', 'EMPLOYEE', 'ADMIN')
    )
  );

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
CREATE INDEX idx_menus_menu_date ON public.menus(menu_date);
