-- Insert sample admin user (you'll need to create this user in Supabase Auth first)
-- This is just a placeholder - the actual user will be created through sign up

-- Insert sample menu for today and tomorrow
INSERT INTO public.menus (menu_date, is_active) VALUES
  (CURRENT_DATE, TRUE),
  (CURRENT_DATE + INTERVAL '1 day', TRUE)
ON CONFLICT (menu_date) DO NOTHING;

-- Get menu IDs
DO $$
DECLARE
  today_menu_id UUID;
  tomorrow_menu_id UUID;
BEGIN
  SELECT id INTO today_menu_id FROM public.menus WHERE menu_date = CURRENT_DATE;
  SELECT id INTO tomorrow_menu_id FROM public.menus WHERE menu_date = CURRENT_DATE + INTERVAL '1 day';

  -- Insert sample food items for today
  INSERT INTO public.food_items (menu_id, name, description, price, food_type, is_available) VALUES
    (today_menu_id, 'Sándwich de Jamón', 'Sándwich fresco con jamón, queso y vegetales', 35.00, 'BREAKFAST', TRUE),
    (today_menu_id, 'Quesadillas', 'Quesadillas de queso con frijoles', 30.00, 'BREAKFAST', TRUE),
    (today_menu_id, 'Jugo de Naranja', 'Jugo natural de naranja recién exprimido', 15.00, 'DRINK', TRUE),
    (today_menu_id, 'Agua Natural', 'Botella de agua purificada', 10.00, 'DRINK', TRUE),
    (today_menu_id, 'Fruta Picada', 'Mezcla de frutas frescas de temporada', 20.00, 'SNACK', TRUE),
    (today_menu_id, 'Galletas', 'Paquete de galletas integrales', 12.00, 'SNACK', TRUE);

  -- Insert sample food items for tomorrow
  INSERT INTO public.food_items (menu_id, name, description, price, food_type, is_available) VALUES
    (tomorrow_menu_id, 'Torta de Pollo', 'Torta con pechuga de pollo, aguacate y vegetales', 40.00, 'LUNCH', TRUE),
    (tomorrow_menu_id, 'Tacos de Bistec', 'Tres tacos de bistec con cebolla y cilantro', 45.00, 'LUNCH', TRUE),
    (tomorrow_menu_id, 'Limonada', 'Limonada natural preparada', 15.00, 'DRINK', TRUE),
    (tomorrow_menu_id, 'Refresco', 'Refresco de 355ml', 18.00, 'DRINK', TRUE),
    (tomorrow_menu_id, 'Yogurt con Granola', 'Yogurt natural con granola y miel', 25.00, 'DESSERT', TRUE),
    (tomorrow_menu_id, 'Gelatina', 'Gelatina de sabores variados', 15.00, 'DESSERT', TRUE);
END $$;
