-- Seed initial data for the cafeteria system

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
ON CONFLICT (food_item_id, date) DO NOTHING;
