-- 003_seed_data.sql: Rich seed catalog across Smartphones, Laptops, and Headphones (INR Pricing)

TRUNCATE TABLE
  public.price_history,
  public.retailer_listings,
  public.product_variants,
  public.product_spec_values,
  public.products,
  public.spec_definitions,
  public.retailers,
  public.categories
RESTART IDENTITY CASCADE;

DO $$
DECLARE
  cat_phones UUID;
  cat_laptops UUID;
  cat_audio UUID;

  ret_amazon UUID;
  ret_flipkart UUID;
  ret_croma UUID;
  ret_direct UUID;

  sp_chip UUID; sp_ram UUID; sp_storage UUID; sp_disp_size UUID; sp_disp_type UUID;
  sp_refresh UUID; sp_nits UUID; sp_main_cam UUID; sp_zoom UUID; sp_battery UUID;
  sp_charging UUID; sp_wireless UUID; sp_weight UUID; sp_ip UUID; sp_os_years UUID;

  lp_cpu UUID; lp_gpu UUID; lp_ram UUID; lp_ssd UUID; lp_disp_size UUID;
  lp_disp_res UUID; lp_refresh UUID; lp_nits UUID; lp_battery_wh UUID; lp_battery_hrs UUID;
  lp_weight UUID; lp_ports UUID; lp_upgradable UUID;

  au_type UUID; au_driver UUID; au_anc UUID; au_battery UUID; au_multipoint UUID;
  au_codecs UUID; au_ip UUID; au_weight UUID; au_usbc UUID;

  p_id UUID;
  v_id UUID;
  l_id UUID;
BEGIN
  INSERT INTO public.categories (slug, name, description, icon, display_order)
  VALUES ('smartphones', 'Smartphones', 'Compare flagship, mid-range, and camera-first phones side-by-side.', '📱', 1)
  RETURNING id INTO cat_phones;

  INSERT INTO public.categories (slug, name, description, icon, display_order)
  VALUES ('laptops', 'Laptops', 'Ultrabooks, creator workstations, and everyday notebooks compared by specs & battery.', '💻', 2)
  RETURNING id INTO cat_laptops;

  INSERT INTO public.categories (slug, name, description, icon, display_order)
  VALUES ('headphones', 'Headphones & Earbuds', 'Over-ear ANC headphones and true wireless earbuds evaluated on sound, ANC, and battery.', '🎧', 3)
  RETURNING id INTO cat_audio;

  INSERT INTO public.retailers (slug, name, website_url, trust_score) VALUES ('amazonin', 'Amazon.in', 'https://www.amazon.in', 4.8) RETURNING id INTO ret_amazon;
  INSERT INTO public.retailers (slug, name, website_url, trust_score) VALUES ('flipkart', 'Flipkart', 'https://www.flipkart.com', 4.7) RETURNING id INTO ret_flipkart;
  INSERT INTO public.retailers (slug, name, website_url, trust_score) VALUES ('croma', 'Croma', 'https://www.croma.com', 4.6) RETURNING id INTO ret_croma;
  INSERT INTO public.retailers (slug, name, website_url, trust_score) VALUES ('direct', 'Brand Direct', 'https://www.apple.com/in', 4.9) RETURNING id INTO ret_direct;

  -- Smartphone Spec Definitions
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_phones, 'chipset', 'Processor / SoC', 'Performance', 'text', NULL, 'neutral', false, 1) RETURNING id INTO sp_chip;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_phones, 'ram_gb', 'RAM', 'Performance', 'number', 'GB', 'higher', true, 2) RETURNING id INTO sp_ram;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_phones, 'storage_gb', 'Base Storage', 'Performance', 'number', 'GB', 'higher', true, 3) RETURNING id INTO sp_storage;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_phones, 'display_size', 'Screen Size', 'Display', 'number', 'in', 'neutral', true, 4) RETURNING id INTO sp_disp_size;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_phones, 'display_type', 'Panel Type', 'Display', 'text', NULL, 'neutral', false, 5) RETURNING id INTO sp_disp_type;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_phones, 'refresh_hz', 'Refresh Rate', 'Display', 'number', 'Hz', 'higher', true, 6) RETURNING id INTO sp_refresh;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_phones, 'peak_nits', 'Peak Brightness', 'Display', 'number', 'nits', 'higher', false, 7) RETURNING id INTO sp_nits;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_phones, 'main_cam_mp', 'Main Camera', 'Camera', 'number', 'MP', 'higher', false, 8) RETURNING id INTO sp_main_cam;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_phones, 'optical_zoom', 'Optical Zoom', 'Camera', 'number', 'x', 'higher', false, 9) RETURNING id INTO sp_zoom;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_phones, 'battery_mah', 'Battery Capacity', 'Battery & Charging', 'number', 'mAh', 'higher', true, 10) RETURNING id INTO sp_battery;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_phones, 'wired_charge_w', 'Wired Charging', 'Battery & Charging', 'number', 'W', 'higher', false, 11) RETURNING id INTO sp_charging;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_phones, 'wireless_charging', 'Wireless Charging', 'Battery & Charging', 'boolean', NULL, 'higher', true, 12) RETURNING id INTO sp_wireless;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_phones, 'weight_g', 'Weight', 'Build & Longevity', 'number', 'g', 'lower', false, 13) RETURNING id INTO sp_weight;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_phones, 'ip_rating', 'Water Resistance', 'Build & Longevity', 'text', NULL, 'neutral', false, 14) RETURNING id INTO sp_ip;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_phones, 'os_updates_yrs', 'OS Update Support', 'Build & Longevity', 'number', 'yrs', 'higher', false, 15) RETURNING id INTO sp_os_years;

  -- Laptop Spec Definitions
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_laptops, 'cpu', 'Processor', 'Performance', 'text', NULL, 'neutral', false, 1) RETURNING id INTO lp_cpu;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_laptops, 'gpu', 'Graphics', 'Performance', 'text', NULL, 'neutral', false, 2) RETURNING id INTO lp_gpu;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_laptops, 'ram_gb', 'Memory (RAM)', 'Performance', 'number', 'GB', 'higher', true, 3) RETURNING id INTO lp_ram;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_laptops, 'ssd_gb', 'SSD Storage', 'Performance', 'number', 'GB', 'higher', true, 4) RETURNING id INTO lp_ssd;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_laptops, 'display_size', 'Screen Size', 'Display', 'number', 'in', 'neutral', true, 5) RETURNING id INTO lp_disp_size;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_laptops, 'display_res', 'Resolution & Panel', 'Display', 'text', NULL, 'neutral', false, 6) RETURNING id INTO lp_disp_res;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_laptops, 'refresh_hz', 'Refresh Rate', 'Display', 'number', 'Hz', 'higher', true, 7) RETURNING id INTO lp_refresh;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_laptops, 'peak_nits', 'Brightness', 'Display', 'number', 'nits', 'higher', false, 8) RETURNING id INTO lp_nits;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_laptops, 'battery_wh', 'Battery Capacity', 'Battery & Portability', 'number', 'Wh', 'higher', false, 9) RETURNING id INTO lp_battery_wh;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_laptops, 'battery_hrs', 'Tested Battery Life', 'Battery & Portability', 'number', 'hrs', 'higher', true, 10) RETURNING id INTO lp_battery_hrs;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_laptops, 'weight_kg', 'Weight', 'Battery & Portability', 'number', 'kg', 'lower', true, 11) RETURNING id INTO lp_weight;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_laptops, 'ports', 'Ports & Connectivity', 'Build & Expansion', 'text', NULL, 'neutral', false, 12) RETURNING id INTO lp_ports;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_laptops, 'ram_upgradable', 'Upgradable RAM', 'Build & Expansion', 'boolean', NULL, 'higher', true, 13) RETURNING id INTO lp_upgradable;

  -- Audio Spec Definitions
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_audio, 'form_factor', 'Form Factor', 'Design', 'text', NULL, 'neutral', true, 1) RETURNING id INTO au_type;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_audio, 'driver_mm', 'Driver Size', 'Audio', 'number', 'mm', 'higher', false, 2) RETURNING id INTO au_driver;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_audio, 'anc_support', 'Active Noise Canceling', 'Audio', 'boolean', NULL, 'higher', true, 3) RETURNING id INTO au_anc;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_audio, 'codecs', 'Bluetooth Codecs', 'Audio', 'text', NULL, 'neutral', false, 4) RETURNING id INTO au_codecs;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_audio, 'battery_hrs', 'Total Battery (ANC On)', 'Battery & Connectivity', 'number', 'hrs', 'higher', true, 5) RETURNING id INTO au_battery;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_audio, 'multipoint', 'Bluetooth Multipoint', 'Battery & Connectivity', 'boolean', NULL, 'higher', true, 6) RETURNING id INTO au_multipoint;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_audio, 'usbc_audio', 'USB-C Lossless / Charging', 'Battery & Connectivity', 'boolean', NULL, 'higher', false, 7) RETURNING id INTO au_usbc;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_audio, 'ip_rating', 'Water Resistance', 'Build', 'text', NULL, 'neutral', false, 8) RETURNING id INTO au_ip;
  INSERT INTO public.spec_definitions (category_id, key, label, group_name, data_type, unit, better_direction, is_filterable, display_order)
  VALUES (cat_audio, 'weight_g', 'Weight', 'Build', 'number', 'g', 'lower', false, 9) RETURNING id INTO au_weight;

  -- SMARTPHONES
  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_phones, 'Apple', 'iPhone 16 Pro', 'apple-iphone-16-pro',
    'Titanium flagship with A18 Pro chip and 5x tetraprism telephoto.',
    'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=600&q=80',
    2024, '["Video Creators", "Ecosystem Users", "Compact Flagship"]'::jsonb,
    '["Class-leading 4K120 Dolby Vision video", "Titanium build with Camera Control", "5+ years of day-one iOS updates"]'::jsonb,
    '["25W wired charging lags rivals", "Base model starts at 128GB", "No charger in box"]'::jsonb,
    '{"performance": 96, "display": 94, "battery": 85, "camera": 96, "value": 81}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, sp_chip, 'Apple A18 Pro (3nm)', NULL, NULL), (p_id, sp_ram, '8 GB', 8, NULL), (p_id, sp_storage, '128 GB', 128, NULL),
    (p_id, sp_disp_size, '6.3 in', 6.3, NULL), (p_id, sp_disp_type, 'LTPO Super Retina XDR OLED', NULL, NULL), (p_id, sp_refresh, '120 Hz', 120, NULL),
    (p_id, sp_nits, '2000 nits', 2000, NULL), (p_id, sp_main_cam, '48 MP', 48, NULL), (p_id, sp_zoom, '5x', 5, NULL),
    (p_id, sp_battery, '3582 mAh', 3582, NULL), (p_id, sp_charging, '25 W', 25, NULL), (p_id, sp_wireless, 'Yes (25W MagSafe)', NULL, true),
    (p_id, sp_weight, '199 g', 199, NULL), (p_id, sp_ip, 'IP68', NULL, NULL), (p_id, sp_os_years, '6 yrs', 6, NULL);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, '256GB / Black Titanium', true, '{"storage":"256GB","color":"Black Titanium"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_amazon, 'https://www.amazon.in', 11490000, 12990000, 'INR', true, 'Free Prime 1-day delivery') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 12990000, now() - interval '90 days'), (l_id, 12290000, now() - interval '45 days'), (l_id, 11490000, now());
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_flipkart, 'https://www.flipkart.com', 11790000, 12990000, 'INR', true, 'Open-box delivery available');
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_croma, 'https://www.croma.com', 11990000, 12990000, 'INR', true, 'Store pickup available');

  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_phones, 'Samsung', 'Galaxy S25 Ultra', 'samsung-galaxy-s25-ultra',
    'Snapdragon 8 Elite powerhouse with anti-reflective AMOLED and S Pen.',
    'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=600&q=80',
    2025, '["Power Users", "Zoom Photography", "Productivity"]'::jsonb,
    '["Anti-reflective 6.9-inch display is unmatched outdoors", "Dual telephoto (3x + 5x) versatility", "7 years of Android OS & security updates"]'::jsonb,
    '["Large and heavy at 218g", "45W charging still trails Chinese flagships", "High launch MSRP"]'::jsonb,
    '{"performance": 98, "display": 98, "battery": 92, "camera": 97, "value": 80}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, sp_chip, 'Snapdragon 8 Elite (3nm)', NULL, NULL), (p_id, sp_ram, '12 GB', 12, NULL), (p_id, sp_storage, '256 GB', 256, NULL),
    (p_id, sp_disp_size, '6.9 in', 6.9, NULL), (p_id, sp_disp_type, 'Dynamic LTPO AMOLED 2X', NULL, NULL), (p_id, sp_refresh, '120 Hz', 120, NULL),
    (p_id, sp_nits, '2600 nits', 2600, NULL), (p_id, sp_main_cam, '200 MP', 200, NULL), (p_id, sp_zoom, '5x', 5, NULL),
    (p_id, sp_battery, '5000 mAh', 5000, NULL), (p_id, sp_charging, '45 W', 45, NULL), (p_id, sp_wireless, 'Yes (15W Qi2 Ready)', NULL, true),
    (p_id, sp_weight, '218 g', 218, NULL), (p_id, sp_ip, 'IP68', NULL, NULL), (p_id, sp_os_years, '7 yrs', 7, NULL);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, '256GB / Titanium Gray', true, '{"storage":"256GB","color":"Titanium Gray"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_amazon, 'https://www.amazon.in', 11999900, 12999900, 'INR', true, 'Free Prime delivery') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 12999900, now() - interval '90 days'), (l_id, 12499900, now() - interval '45 days'), (l_id, 11999900, now());
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_croma, 'https://www.croma.com', 12499900, 12999900, 'INR', true, 'Express store delivery');

  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_phones, 'Google', 'Pixel 9 Pro', 'google-pixel-9-pro',
    'Clean AI-first Android experience with class-leading still photography.',
    'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=600&q=80',
    2024, '["Still Photography", "Clean Android", "AI Features"]'::jsonb,
    '["Superb computational photography & Night Sight", "3000-nit LTPO OLED display", "7 years of Pixel drops & OS upgrades"]'::jsonb,
    '["Tensor G4 trails Snapdragon & Apple in gaming", "Starts at 128GB", "27W wired charging is modest"]'::jsonb,
    '{"performance": 84, "display": 95, "battery": 86, "camera": 96, "value": 86}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, sp_chip, 'Google Tensor G4 (4nm)', NULL, NULL), (p_id, sp_ram, '16 GB', 16, NULL), (p_id, sp_storage, '128 GB', 128, NULL),
    (p_id, sp_disp_size, '6.3 in', 6.3, NULL), (p_id, sp_disp_type, 'Super Actua LTPO OLED', NULL, NULL), (p_id, sp_refresh, '120 Hz', 120, NULL),
    (p_id, sp_nits, '3000 nits', 3000, NULL), (p_id, sp_main_cam, '50 MP', 50, NULL), (p_id, sp_zoom, '5x', 5, NULL),
    (p_id, sp_battery, '4700 mAh', 4700, NULL), (p_id, sp_charging, '27 W', 27, NULL), (p_id, sp_wireless, 'Yes (21W)', NULL, true),
    (p_id, sp_weight, '199 g', 199, NULL), (p_id, sp_ip, 'IP68', NULL, NULL), (p_id, sp_os_years, '7 yrs', 7, NULL);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, '256GB / Hazel', true, '{"storage":"256GB","color":"Hazel"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_flipkart, 'https://www.flipkart.com', 9499900, 10999900, 'INR', true, 'Free delivery') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 10999900, now() - interval '90 days'), (l_id, 9999900, now() - interval '45 days'), (l_id, 9499900, now());

  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_phones, 'OnePlus', 'OnePlus 13', 'oneplus-13',
    'Silicon-carbon 6000 mAh battery beast with 80W charging & Snapdragon 8 Elite.',
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
    2025, '["Battery Life", "Fast Charging", "Value Flagship"]'::jsonb,
    '["Massive 6000 mAh battery easily lasts 2 days", "80W wired + 50W wireless charging", "Bright 4500-nit peak display & IP69"]'::jsonb,
    '["Video recording slightly behind iPhone", "4 years OS updates vs 7 on Samsung/Google"]'::jsonb,
    '{"performance": 97, "display": 95, "battery": 99, "camera": 90, "value": 95}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, sp_chip, 'Snapdragon 8 Elite (3nm)', NULL, NULL), (p_id, sp_ram, '12 GB', 12, NULL), (p_id, sp_storage, '256 GB', 256, NULL),
    (p_id, sp_disp_size, '6.82 in', 6.82, NULL), (p_id, sp_disp_type, 'LTPO 4.1 AMOLED', NULL, NULL), (p_id, sp_refresh, '120 Hz', 120, NULL),
    (p_id, sp_nits, '4500 nits', 4500, NULL), (p_id, sp_main_cam, '50 MP', 50, NULL), (p_id, sp_zoom, '3x', 3, NULL),
    (p_id, sp_battery, '6000 mAh', 6000, NULL), (p_id, sp_charging, '80 W', 80, NULL), (p_id, sp_wireless, 'Yes (50W AirVOOC)', NULL, true),
    (p_id, sp_weight, '210 g', 210, NULL), (p_id, sp_ip, 'IP68 / IP69', NULL, NULL), (p_id, sp_os_years, '4 yrs', 4, NULL);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, '256GB / Midnight Ocean', true, '{"storage":"256GB","color":"Midnight Ocean"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_amazon, 'https://www.amazon.in', 6699900, 6999900, 'INR', true, 'Free Prime delivery') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 6999900, now() - interval '90 days'), (l_id, 6849900, now() - interval '30 days'), (l_id, 6699900, now());

  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_phones, 'Apple', 'iPhone 16', 'apple-iphone-16',
    'Everyday flagship iPhone with A18 chip, Action Button, and Camera Control.',
    'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=600&q=80',
    2024, '["Everyday Reliability", "Compact Hand-Feel", "Longevity"]'::jsonb,
    '["Fast A18 chip supports Apple Intelligence", "Lightweight 170g aluminum frame", "Strong resale value"]'::jsonb,
    '["Stuck at 60Hz display refresh rate", "No dedicated telephoto zoom lens", "USB 2.0 transfer speeds"]'::jsonb,
    '{"performance": 92, "display": 80, "battery": 84, "camera": 87, "value": 82}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, sp_chip, 'Apple A18 (3nm)', NULL, NULL), (p_id, sp_ram, '8 GB', 8, NULL), (p_id, sp_storage, '128 GB', 128, NULL),
    (p_id, sp_disp_size, '6.1 in', 6.1, NULL), (p_id, sp_disp_type, 'Super Retina XDR OLED', NULL, NULL), (p_id, sp_refresh, '60 Hz', 60, NULL),
    (p_id, sp_nits, '2000 nits', 2000, NULL), (p_id, sp_main_cam, '48 MP', 48, NULL), (p_id, sp_zoom, '2x (sensor crop)', 2, NULL),
    (p_id, sp_battery, '3561 mAh', 3561, NULL), (p_id, sp_charging, '25 W', 25, NULL), (p_id, sp_wireless, 'Yes (25W MagSafe)', NULL, true),
    (p_id, sp_weight, '170 g', 170, NULL), (p_id, sp_ip, 'IP68', NULL, NULL), (p_id, sp_os_years, '6 yrs', 6, NULL);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, '128GB / Ultramarine', true, '{"storage":"128GB","color":"Ultramarine"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_flipkart, 'https://www.flipkart.com', 7190000, 7990000, 'INR', true, 'Free delivery') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 7990000, now() - interval '90 days'), (l_id, 7490000, now() - interval '30 days'), (l_id, 7190000, now());

  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_phones, 'Samsung', 'Galaxy S25', 'samsung-galaxy-s25',
    'Pocket-sized Snapdragon 8 Elite flagship with 120Hz AMOLED and 7-year updates.',
    'https://images.unsplash.com/photo-1610792516307-ea5acd9c3b00?auto=format&fit=crop&w=600&q=80',
    2025, '["Compact Android", "One-Handed Use", "Long Support"]'::jsonb,
    '["Ultra-light 162g pocketable flagship", "Full Snapdragon 8 Elite performance", "120Hz LTPO display beats base iPhone 16"]'::jsonb,
    '["4000 mAh battery is smaller than S25+", "25W wired charging is slow", "Camera hardware unchanged from S24"]'::jsonb,
    '{"performance": 96, "display": 92, "battery": 82, "camera": 88, "value": 89}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, sp_chip, 'Snapdragon 8 Elite (3nm)', NULL, NULL), (p_id, sp_ram, '12 GB', 12, NULL), (p_id, sp_storage, '128 GB', 128, NULL),
    (p_id, sp_disp_size, '6.2 in', 6.2, NULL), (p_id, sp_disp_type, 'Dynamic LTPO AMOLED 2X', NULL, NULL), (p_id, sp_refresh, '120 Hz', 120, NULL),
    (p_id, sp_nits, '2600 nits', 2600, NULL), (p_id, sp_main_cam, '50 MP', 50, NULL), (p_id, sp_zoom, '3x', 3, NULL),
    (p_id, sp_battery, '4000 mAh', 4000, NULL), (p_id, sp_charging, '25 W', 25, NULL), (p_id, sp_wireless, 'Yes (15W)', NULL, true),
    (p_id, sp_weight, '162 g', 162, NULL), (p_id, sp_ip, 'IP68', NULL, NULL), (p_id, sp_os_years, '7 yrs', 7, NULL);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, '128GB / Navy', true, '{"storage":"128GB","color":"Navy"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_amazon, 'https://www.amazon.in', 7399900, 8099900, 'INR', true, 'Free Prime delivery') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 8099900, now() - interval '90 days'), (l_id, 7699900, now() - interval '45 days'), (l_id, 7399900, now());

  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_phones, 'Google', 'Pixel 8a', 'google-pixel-8a',
    'Unbeatable mid-range value with flagship camera processing and 7 years of updates.',
    'https://images.unsplash.com/photo-1580910051074-3eb694886505?auto=format&fit=crop&w=600&q=80',
    2024, '["Best Under ₹45,000", "Budget Camera", "Students"]'::jsonb,
    '["Best camera under ₹45,000", "120Hz OLED screen at mid-range price", "7 years of OS updates"]'::jsonb,
    '["Slow 18W wired charging", "Thick screen bezels", "No telephoto camera"]'::jsonb,
    '{"performance": 78, "display": 85, "battery": 81, "camera": 89, "value": 97}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, sp_chip, 'Google Tensor G3 (4nm)', NULL, NULL), (p_id, sp_ram, '8 GB', 8, NULL), (p_id, sp_storage, '128 GB', 128, NULL),
    (p_id, sp_disp_size, '6.1 in', 6.1, NULL), (p_id, sp_disp_type, 'Actua OLED', NULL, NULL), (p_id, sp_refresh, '120 Hz', 120, NULL),
    (p_id, sp_nits, '2000 nits', 2000, NULL), (p_id, sp_main_cam, '64 MP', 64, NULL), (p_id, sp_zoom, '1x (digital 8x)', 1, NULL),
    (p_id, sp_battery, '4492 mAh', 4492, NULL), (p_id, sp_charging, '18 W', 18, NULL), (p_id, sp_wireless, 'Yes (7.5W)', NULL, true),
    (p_id, sp_weight, '188 g', 188, NULL), (p_id, sp_ip, 'IP67', NULL, NULL), (p_id, sp_os_years, '7 yrs', 7, NULL);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, '128GB / Obsidian', true, '{"storage":"128GB","color":"Obsidian"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_flipkart, 'https://www.flipkart.com', 3799900, 5299900, 'INR', true, 'Free delivery') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 5299900, now() - interval '90 days'), (l_id, 4299900, now() - interval '45 days'), (l_id, 3799900, now());

  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_phones, 'Nothing', 'Phone (2a) Plus', 'nothing-phone-2a-plus',
    'Standout Glyph design with clean Nothing OS and strong battery efficiency.',
    'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?auto=format&fit=crop&w=600&q=80',
    2024, '["Budget Style", "Clean Software", "Battery Endurance"]'::jsonb,
    '["Bloat-free Nothing OS experience", "5000 mAh battery + 50W fast charging", "Unique transparent Glyph interface"]'::jsonb,
    '["No wireless charging", "IP54 splash resistance only", "Plastic back frame"]'::jsonb,
    '{"performance": 76, "display": 84, "battery": 90, "camera": 80, "value": 94}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, sp_chip, 'Dimensity 7350 Pro (4nm)', NULL, NULL), (p_id, sp_ram, '12 GB', 12, NULL), (p_id, sp_storage, '256 GB', 256, NULL),
    (p_id, sp_disp_size, '6.7 in', 6.7, NULL), (p_id, sp_disp_type, 'AMOLED', NULL, NULL), (p_id, sp_refresh, '120 Hz', 120, NULL),
    (p_id, sp_nits, '1300 nits', 1300, NULL), (p_id, sp_main_cam, '50 MP', 50, NULL), (p_id, sp_zoom, '1x', 1, NULL),
    (p_id, sp_battery, '5000 mAh', 5000, NULL), (p_id, sp_charging, '50 W', 50, NULL), (p_id, sp_wireless, 'No', NULL, false),
    (p_id, sp_weight, '190 g', 190, NULL), (p_id, sp_ip, 'IP54', NULL, NULL), (p_id, sp_os_years, '3 yrs', 3, NULL);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, '256GB / Metallic Gray', true, '{"storage":"256GB","color":"Metallic Gray"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_flipkart, 'https://www.flipkart.com', 2499900, 2799900, 'INR', true, 'Free delivery') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 2799900, now() - interval '90 days'), (l_id, 2599900, now() - interval '30 days'), (l_id, 2499900, now());

  -- LAPTOPS
  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_laptops, 'Apple', 'MacBook Air 13 (M4)', 'apple-macbook-air-13-m4',
    'Silent fanless ultrabook with 16GB standard RAM and all-day battery.',
    'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80',
    2025, '["Students & Writers", "Portability", "Battery Life"]'::jsonb,
    '["16GB RAM now standard at base price", "Silent fanless operation with M4 speed", "15+ hour real-world battery life"]'::jsonb,
    '["60Hz IPS display (no ProMotion)", "Only 2 Thunderbolt ports + MagSafe", "RAM & SSD are soldered"]'::jsonb,
    '{"performance": 91, "display": 86, "battery": 97, "portability": 96, "value": 94}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, lp_cpu, 'Apple M4 (10-core)', NULL, NULL), (p_id, lp_gpu, 'Apple 8/10-core Integrated', NULL, NULL), (p_id, lp_ram, '16 GB', 16, NULL),
    (p_id, lp_ssd, '256 GB', 256, NULL), (p_id, lp_disp_size, '13.6 in', 13.6, NULL), (p_id, lp_disp_res, '2560x1664 Liquid Retina IPS', NULL, NULL),
    (p_id, lp_refresh, '60 Hz', 60, NULL), (p_id, lp_nits, '500 nits', 500, NULL), (p_id, lp_battery_wh, '53.8 Wh', 53.8, NULL),
    (p_id, lp_battery_hrs, '15.5 hrs', 15.5, NULL), (p_id, lp_weight, '1.24 kg', 1.24, NULL), (p_id, lp_ports, '2x Thunderbolt 4, MagSafe 3, 3.5mm', NULL, NULL),
    (p_id, lp_upgradable, 'No', NULL, false);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, '16GB / 256GB / Sky Blue', true, '{"ram":"16GB","ssd":"256GB"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_amazon, 'https://www.amazon.in', 9290000, 9990000, 'INR', true, 'Free Prime delivery') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 9990000, now() - interval '90 days'), (l_id, 9590000, now() - interval '30 days'), (l_id, 9290000, now());
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_croma, 'https://www.croma.com', 9690000, 9990000, 'INR', true, 'Store pickup available');

  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_laptops, 'Apple', 'MacBook Pro 14 (M4 Pro)', 'apple-macbook-pro-14-m4-pro',
    'Mini-LED 120Hz creator powerhouse with sustained workstation performance.',
    'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=600&q=80',
    2024, '["Software Engineers", "Video Editors", "Display Quality"]'::jsonb,
    '["1600-nit Mini-LED XDR 120Hz display", "Blistering M4 Pro multi-core & GPU speeds", "HDMI, SD card slot, 3x Thunderbolt 5"]'::jsonb,
    '["Expensive upgrades for storage/RAM", "Heavier than MacBook Air at 1.60kg"]'::jsonb,
    '{"performance": 98, "display": 98, "battery": 94, "portability": 86, "value": 84}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, lp_cpu, 'Apple M4 Pro (12-core)', NULL, NULL), (p_id, lp_gpu, 'Apple 16-core GPU', NULL, NULL), (p_id, lp_ram, '24 GB', 24, NULL),
    (p_id, lp_ssd, '512 GB', 512, NULL), (p_id, lp_disp_size, '14.2 in', 14.2, NULL), (p_id, lp_disp_res, '3024x1964 Liquid Retina XDR Mini-LED', NULL, NULL),
    (p_id, lp_refresh, '120 Hz', 120, NULL), (p_id, lp_nits, '1600 nits', 1600, NULL), (p_id, lp_battery_wh, '72.4 Wh', 72.4, NULL),
    (p_id, lp_battery_hrs, '14.5 hrs', 14.5, NULL), (p_id, lp_weight, '1.60 kg', 1.60, NULL), (p_id, lp_ports, '3x TB5, HDMI 2.1, SDXC, MagSafe 3', NULL, NULL),
    (p_id, lp_upgradable, 'No', NULL, false);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, '24GB / 512GB / Space Black', true, '{"ram":"24GB","ssd":"512GB"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_amazon, 'https://www.amazon.in', 18490000, 19990000, 'INR', true, 'Free Prime delivery') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 19990000, now() - interval '90 days'), (l_id, 18990000, now() - interval '30 days'), (l_id, 18490000, now());

  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_laptops, 'Dell', 'XPS 13 (Core Ultra 7 258V)', 'dell-xps-13-lunar-lake',
    'Machined aluminum Windows ultrabook with marathon battery and OLED option.',
    'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=600&q=80',
    2024, '["Windows Ultrabook", "Travel", "Build Quality"]'::jsonb,
    '["16+ hours battery life via Intel Lunar Lake", "Compact 1.18 kg CNC aluminum chassis", "32GB RAM included in 258V config"]'::jsonb,
    '["Capacitive touch function row polarizes users", "Only 2x Thunderbolt 4 ports (no headphone jack)"]'::jsonb,
    '{"performance": 86, "display": 93, "battery": 95, "portability": 97, "value": 82}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, lp_cpu, 'Intel Core Ultra 7 258V', NULL, NULL), (p_id, lp_gpu, 'Intel Arc 140V', NULL, NULL), (p_id, lp_ram, '32 GB', 32, NULL),
    (p_id, lp_ssd, '1024 GB', 1024, NULL), (p_id, lp_disp_size, '13.4 in', 13.4, NULL), (p_id, lp_disp_res, '2880x1800 Tandem OLED', NULL, NULL),
    (p_id, lp_refresh, '60 Hz', 60, NULL), (p_id, lp_nits, '400 nits', 400, NULL), (p_id, lp_battery_wh, '55 Wh', 55, NULL),
    (p_id, lp_battery_hrs, '16.0 hrs', 16.0, NULL), (p_id, lp_weight, '1.18 kg', 1.18, NULL), (p_id, lp_ports, '2x Thunderbolt 4', NULL, NULL),
    (p_id, lp_upgradable, 'No', NULL, false);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, '32GB / 1TB / Graphite', true, '{"ram":"32GB","ssd":"1TB"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_croma, 'https://www.croma.com', 14999000, 16999000, 'INR', true, 'Free express shipping') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 16999000, now() - interval '90 days'), (l_id, 15999000, now() - interval '45 days'), (l_id, 14999000, now());

  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_laptops, 'ASUS', 'Zenbook 14 OLED', 'asus-zenbook-14-oled',
    'High-value 120Hz OLED laptop with rich port selection and light footprint.',
    'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80',
    2024, '["Best Value Windows", "OLED Display", "Everyday Work"]'::jsonb,
    '["Vibrant 120Hz 3K OLED under ₹95,000", "Includes HDMI 2.1, USB-A, and 2x Thunderbolt", "Light 1.20 kg chassis"]'::jsonb,
    '["Speakers are average", "Keyboard flex under heavy pressure"]'::jsonb,
    '{"performance": 85, "display": 92, "battery": 88, "portability": 94, "value": 96}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, lp_cpu, 'Intel Core Ultra 7 155H', NULL, NULL), (p_id, lp_gpu, 'Intel Arc Graphics', NULL, NULL), (p_id, lp_ram, '16 GB', 16, NULL),
    (p_id, lp_ssd, '1024 GB', 1024, NULL), (p_id, lp_disp_size, '14.0 in', 14.0, NULL), (p_id, lp_disp_res, '2880x1800 Lumina OLED', NULL, NULL),
    (p_id, lp_refresh, '120 Hz', 120, NULL), (p_id, lp_nits, '600 nits', 600, NULL), (p_id, lp_battery_wh, '75 Wh', 75, NULL),
    (p_id, lp_battery_hrs, '11.5 hrs', 11.5, NULL), (p_id, lp_weight, '1.20 kg', 1.20, NULL), (p_id, lp_ports, '2x TB4, 1x USB-A, HDMI 2.1, 3.5mm', NULL, NULL),
    (p_id, lp_upgradable, 'No', NULL, false);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, '16GB / 1TB / Ponder Blue', true, '{"ram":"16GB","ssd":"1TB"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_amazon, 'https://www.amazon.in', 8999000, 10999000, 'INR', true, 'Free shipping') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 10999000, now() - interval '90 days'), (l_id, 9499000, now() - interval '30 days'), (l_id, 8999000, now());

  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_laptops, 'Lenovo', 'ThinkPad X1 Carbon Gen 12', 'lenovo-thinkpad-x1-carbon-gen-12',
    'Carbon-fiber business flagship with legendary keyboard and enterprise ports.',
    'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80',
    2024, '["Business & Typing", "Featherweight 14-inch", "Linux Friendly"]'::jsonb,
    '["Best-in-class tactile keyboard", "Featherweight 1.09 kg carbon-fiber body", "Full port set including 2x USB-A & HDMI"]'::jsonb,
    '["High MSRP without sales", "Base IPS screen is dimmer than OLED option"]'::jsonb,
    '{"performance": 84, "display": 87, "battery": 88, "portability": 98, "value": 78}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, lp_cpu, 'Intel Core Ultra 7 155U', NULL, NULL), (p_id, lp_gpu, 'Intel Graphics', NULL, NULL), (p_id, lp_ram, '32 GB', 32, NULL),
    (p_id, lp_ssd, '1024 GB', 1024, NULL), (p_id, lp_disp_size, '14.0 in', 14.0, NULL), (p_id, lp_disp_res, '2880x1800 OLED', NULL, NULL),
    (p_id, lp_refresh, '120 Hz', 120, NULL), (p_id, lp_nits, '400 nits', 400, NULL), (p_id, lp_battery_wh, '57 Wh', 57, NULL),
    (p_id, lp_battery_hrs, '11.0 hrs', 11.0, NULL), (p_id, lp_weight, '1.09 kg', 1.09, NULL), (p_id, lp_ports, '2x TB4, 2x USB-A, HDMI 2.1, 3.5mm', NULL, NULL),
    (p_id, lp_upgradable, 'No', NULL, false);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, '32GB / 1TB / Black', true, '{"ram":"32GB","ssd":"1TB"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_amazon, 'https://www.amazon.in', 16999000, 19499000, 'INR', true, 'Free shipping') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 19499000, now() - interval '90 days'), (l_id, 17999000, now() - interval '45 days'), (l_id, 16999000, now());

  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_laptops, 'ASUS', 'ROG Zephyrus G14', 'asus-rog-zephyrus-g14',
    'Sleek CNC aluminum 14-inch gaming & creator laptop with RTX 4060 & OLED.',
    'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=600&q=80',
    2024, '["Portable Gaming", "3D / AI Creators", "High Refresh OLED"]'::jsonb,
    '["Dedicated RTX 4060 in a 1.50 kg frame", "G-Sync 120Hz 3K OLED display", "Best-in-class Windows laptop speakers"]'::jsonb,
    '["Runs warm under heavy gaming loads", "RAM is soldered on 2024 chassis"]'::jsonb,
    '{"performance": 95, "display": 95, "battery": 80, "portability": 88, "value": 89}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, lp_cpu, 'AMD Ryzen 9 8945HS', NULL, NULL), (p_id, lp_gpu, 'NVIDIA RTX 4060 (90W)', NULL, NULL), (p_id, lp_ram, '16 GB', 16, NULL),
    (p_id, lp_ssd, '1024 GB', 1024, NULL), (p_id, lp_disp_size, '14.0 in', 14.0, NULL), (p_id, lp_disp_res, '2880x1800 ROG Nebula OLED', NULL, NULL),
    (p_id, lp_refresh, '120 Hz', 120, NULL), (p_id, lp_nits, '500 nits', 500, NULL), (p_id, lp_battery_wh, '73 Wh', 73, NULL),
    (p_id, lp_battery_hrs, '8.5 hrs', 8.5, NULL), (p_id, lp_weight, '1.50 kg', 1.50, NULL), (p_id, lp_ports, 'USB4, USB-C, 2x USB-A, HDMI 2.1, microSD', NULL, NULL),
    (p_id, lp_upgradable, 'No', NULL, false);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, 'RTX 4060 / 16GB / 1TB', true, '{"gpu":"RTX 4060","ram":"16GB"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_flipkart, 'https://www.flipkart.com', 13499000, 15999000, 'INR', true, 'Free delivery') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 15999000, now() - interval '90 days'), (l_id, 14499000, now() - interval '30 days'), (l_id, 13499000, now());

  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_laptops, 'Framework', 'Laptop 13 (Ryzen 7)', 'framework-laptop-13-amd',
    'Modular, fully repairable ultrabook with swappable ports and upgradable RAM.',
    'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=600&q=80',
    2024, '["Repairability", "Upgradability", "Developers"]'::jsonb,
    '["10/10 iFixit repairability & swappable Expansion Cards", "Dual SO-DIMM upgradable RAM up to 96GB", "Official Linux support"]'::jsonb,
    '["Speakers and trackpad are mid-tier", "Battery life lags Apple Silicon & Lunar Lake"]'::jsonb,
    '{"performance": 85, "display": 84, "battery": 78, "portability": 90, "value": 87}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, lp_cpu, 'AMD Ryzen 7 7840U', NULL, NULL), (p_id, lp_gpu, 'AMD Radeon 780M', NULL, NULL), (p_id, lp_ram, '16 GB', 16, NULL),
    (p_id, lp_ssd, '512 GB', 512, NULL), (p_id, lp_disp_size, '13.5 in', 13.5, NULL), (p_id, lp_disp_res, '2880x1920 Matte IPS', NULL, NULL),
    (p_id, lp_refresh, '120 Hz', 120, NULL), (p_id, lp_nits, '500 nits', 500, NULL), (p_id, lp_battery_wh, '61 Wh', 61, NULL),
    (p_id, lp_battery_hrs, '9.5 hrs', 9.5, NULL), (p_id, lp_weight, '1.30 kg', 1.30, NULL), (p_id, lp_ports, '4x Modular Expansion Card Slots', NULL, NULL),
    (p_id, lp_upgradable, 'Yes (Dual SO-DIMM)', NULL, true);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, '16GB / 512GB / Pre-built', true, '{"ram":"16GB","ssd":"512GB"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_direct, 'https://frame.work', 10499000, 10999000, 'INR', true, 'Free shipping') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 10999000, now() - interval '60 days'), (l_id, 10499000, now());

  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_laptops, 'Acer', 'Swift Go 14', 'acer-swift-go-14',
    'Affordable everyday laptop with Core Ultra 5, 16GB RAM, and solid ports.',
    'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=600&q=80',
    2024, '["Best Under ₹65,000", "Students", "Home Office"]'::jsonb,
    '["Strong performance-per-rupee under ₹65,000", "Includes microSD, HDMI, and 2x USB-C", "Lightweight 1.32 kg body"]'::jsonb,
    '["Average 300-nit screen outdoors", "Plastic touchpad feel"]'::jsonb,
    '{"performance": 80, "display": 76, "battery": 83, "portability": 89, "value": 96}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, lp_cpu, 'Intel Core Ultra 5 125H', NULL, NULL), (p_id, lp_gpu, 'Intel Arc Graphics', NULL, NULL), (p_id, lp_ram, '16 GB', 16, NULL),
    (p_id, lp_ssd, '512 GB', 512, NULL), (p_id, lp_disp_size, '14.0 in', 14.0, NULL), (p_id, lp_disp_res, '1920x1200 IPS', NULL, NULL),
    (p_id, lp_refresh, '60 Hz', 60, NULL), (p_id, lp_nits, '300 nits', 300, NULL), (p_id, lp_battery_wh, '65 Wh', 65, NULL),
    (p_id, lp_battery_hrs, '10.0 hrs', 10.0, NULL), (p_id, lp_weight, '1.32 kg', 1.32, NULL), (p_id, lp_ports, '2x TB4, 2x USB-A, HDMI, microSD', NULL, NULL),
    (p_id, lp_upgradable, 'No', NULL, false);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, '16GB / 512GB / Silver', true, '{"ram":"16GB","ssd":"512GB"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_amazon, 'https://www.amazon.in', 5999000, 7499000, 'INR', true, 'Free Prime delivery') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 7499000, now() - interval '90 days'), (l_id, 6499000, now() - interval '30 days'), (l_id, 5999000, now());

  -- HEADPHONES
  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_audio, 'Sony', 'WH-1000XM5', 'sony-wh-1000xm5',
    'Industry-benchmark ANC over-ear headphones with LDAC and 30-hour battery.',
    'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=600&q=80',
    2023, '["Flights & Commute", "Noise Canceling", "Android Hi-Res"]'::jsonb,
    '["Class-leading active noise cancelation", "Featherlight 250g clamping comfort", "Crystal-clear voice call mic array"]'::jsonb,
    '["Does not fold flat like XM4", "No official IP water resistance rating", "USB-C port does not carry digital audio"]'::jsonb,
    '{"sound": 90, "anc": 97, "battery": 91, "comfort": 94, "value": 89}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, au_type, 'Over-Ear Wireless', NULL, NULL), (p_id, au_driver, '30 mm', 30, NULL), (p_id, au_anc, 'Yes', NULL, true),
    (p_id, au_codecs, 'LDAC, AAC, SBC', NULL, NULL), (p_id, au_battery, '30 hrs', 30, NULL), (p_id, au_multipoint, 'Yes', NULL, true),
    (p_id, au_usbc, 'Charging only', NULL, false), (p_id, au_ip, 'None', NULL, NULL), (p_id, au_weight, '250 g', 250, NULL);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, 'Black', true, '{"color":"Black"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_amazon, 'https://www.amazon.in', 2799000, 3499000, 'INR', true, 'Free Prime delivery') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 3499000, now() - interval '90 days'), (l_id, 2999000, now() - interval '30 days'), (l_id, 2799000, now());

  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_audio, 'Bose', 'QuietComfort Ultra Headphones', 'bose-quietcomfort-ultra',
    'Plush all-day travel headphones with top-tier ANC and foldable hinges.',
    'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=600&q=80',
    2023, '["All-Day Comfort", "Travel", "Foldable Design"]'::jsonb,
    '["Tied for best ANC with ultra-plush earpads", "Folds compactly into travel case", "aptX Adaptive support"]'::jsonb,
    '["24-hour battery trails Sony & Sennheiser", "High ₹35,900 MSRP when not discounted"]'::jsonb,
    '{"sound": 89, "anc": 98, "battery": 84, "comfort": 97, "value": 82}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, au_type, 'Over-Ear Wireless', NULL, NULL), (p_id, au_driver, '35 mm', 35, NULL), (p_id, au_anc, 'Yes', NULL, true),
    (p_id, au_codecs, 'aptX Adaptive, AAC, SBC', NULL, NULL), (p_id, au_battery, '24 hrs', 24, NULL), (p_id, au_multipoint, 'Yes', NULL, true),
    (p_id, au_usbc, 'Charging only', NULL, false), (p_id, au_ip, 'None', NULL, NULL), (p_id, au_weight, '252 g', 252, NULL);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, 'White Smoke', true, '{"color":"White Smoke"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_croma, 'https://www.croma.com', 3190000, 3590000, 'INR', true, 'Free shipping') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 3590000, now() - interval '90 days'), (l_id, 3390000, now() - interval '45 days'), (l_id, 3190000, now());

  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_audio, 'Apple', 'AirPods Max (USB-C)', 'apple-airpods-max-usbc',
    'Anodized aluminum Apple-ecosystem headphones with seamless Spatial Audio.',
    'https://images.unsplash.com/photo-1628202926206-c63a34b1618f?auto=format&fit=crop&w=600&q=80',
    2024, '["Apple Ecosystem", "Transparency Mode", "Build Luxury"]'::jsonb,
    '["Natural Transparency Mode is unmatched", "Premium aluminum & stainless steel build", "Instant switching across Mac, iPhone & iPad"]'::jsonb,
    '["Heavy 386g weight on long flights", "Smart Case leaves headband exposed", "Expensive at ₹59,900"]'::jsonb,
    '{"sound": 91, "anc": 95, "battery": 78, "comfort": 82, "value": 74}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, au_type, 'Over-Ear Wireless', NULL, NULL), (p_id, au_driver, '40 mm', 40, NULL), (p_id, au_anc, 'Yes', NULL, true),
    (p_id, au_codecs, 'AAC, SBC', NULL, NULL), (p_id, au_battery, '20 hrs', 20, NULL), (p_id, au_multipoint, 'Apple Auto-Switch only', NULL, false),
    (p_id, au_usbc, 'Yes (USB-C Audio & Charging)', NULL, true), (p_id, au_ip, 'None', NULL, NULL), (p_id, au_weight, '386 g', 386, NULL);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, 'Midnight', true, '{"color":"Midnight"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_amazon, 'https://www.amazon.in', 5490000, 5990000, 'INR', true, 'Free Prime delivery') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 5990000, now() - interval '90 days'), (l_id, 5690000, now() - interval '30 days'), (l_id, 5490000, now());

  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_audio, 'Sennheiser', 'Momentum 4 Wireless', 'sennheiser-momentum-4',
    'Audiophile-tuned wireless headphones with a gigantic 60-hour battery.',
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    2023, '["Audiophile Tuning", "60-Hour Battery", "Value Over-Ear"]'::jsonb,
    '["60-hour battery life is double most competitors", "Rich, detailed audiophile sound signature", "Supports USB-C lossless audio"]'::jsonb,
    '["ANC is very good, just behind Sony & Bose", "Touch controls can be sensitive"]'::jsonb,
    '{"sound": 96, "anc": 88, "battery": 100, "comfort": 90, "value": 95}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, au_type, 'Over-Ear Wireless', NULL, NULL), (p_id, au_driver, '42 mm', 42, NULL), (p_id, au_anc, 'Yes', NULL, true),
    (p_id, au_codecs, 'aptX Adaptive, AAC, SBC', NULL, NULL), (p_id, au_battery, '60 hrs', 60, NULL), (p_id, au_multipoint, 'Yes', NULL, true),
    (p_id, au_usbc, 'Yes (USB-C Audio & Charging)', NULL, true), (p_id, au_ip, 'None', NULL, NULL), (p_id, au_weight, '293 g', 293, NULL);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, 'Black / Copper', true, '{"color":"Black"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_amazon, 'https://www.amazon.in', 2299000, 3499000, 'INR', true, 'Free Prime delivery') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 3499000, now() - interval '90 days'), (l_id, 2699000, now() - interval '30 days'), (l_id, 2299000, now());

  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_audio, 'Apple', 'AirPods Pro (2nd Gen USB-C)', 'apple-airpods-pro-2',
    'Pocketable everyday earbuds with strong ANC, Adaptive Audio, and IP54 durability.',
    'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=600&q=80',
    2023, '["Pocket EDC", "Workouts", "iPhone Companion"]'::jsonb,
    '["Incredible ANC & Transparency in a tiny case", "IP54 dust & sweat resistance", "Find My speaker built into MagSafe case"]'::jsonb,
    '["Limited customization on Android", "6 hrs per bud charge vs 8 hrs on Sony"]'::jsonb,
    '{"sound": 88, "anc": 93, "battery": 84, "comfort": 95, "value": 93}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, au_type, 'True Wireless Earbuds', NULL, NULL), (p_id, au_driver, '11 mm', 11, NULL), (p_id, au_anc, 'Yes', NULL, true),
    (p_id, au_codecs, 'AAC, SBC', NULL, NULL), (p_id, au_battery, '30 hrs (w/ case)', 30, NULL), (p_id, au_multipoint, 'Apple Auto-Switch only', NULL, false),
    (p_id, au_usbc, 'Charging only', NULL, false), (p_id, au_ip, 'IP54', NULL, NULL), (p_id, au_weight, '50.8 g (w/ case)', 50.8, NULL);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, 'USB-C MagSafe Case', true, '{"case":"USB-C"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_flipkart, 'https://www.flipkart.com', 1899900, 2490000, 'INR', true, 'Free delivery') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 2490000, now() - interval '90 days'), (l_id, 2099900, now() - interval '30 days'), (l_id, 1899900, now());

  INSERT INTO public.products (category_id, brand, name, slug, tagline, image_url, release_year, best_for, pros, cons, computed_scores)
  VALUES (
    cat_audio, 'Sony', 'WF-1000XM5 Earbuds', 'sony-wf-1000xm5',
    'Hi-Res LDAC earbuds with foam tips for passive + active isolation.',
    'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=600&q=80',
    2023, '["Hi-Res Earbuds", "Android", "Isolation"]'::jsonb,
    '["LDAC Hi-Res wireless support & deep EQ", "8 hours per bud with ANC on", "Multipoint across any two devices"]'::jsonb,
    '["Foam ear tips wear down over months", "Glossy shell can feel slippery"]'::jsonb,
    '{"sound": 93, "anc": 94, "battery": 86, "comfort": 86, "value": 87}'::jsonb
  ) RETURNING id INTO p_id;
  INSERT INTO public.product_spec_values (product_id, spec_def_id, raw_value, numeric_value, bool_value) VALUES
    (p_id, au_type, 'True Wireless Earbuds', NULL, NULL), (p_id, au_driver, '8.4 mm', 8.4, NULL), (p_id, au_anc, 'Yes', NULL, true),
    (p_id, au_codecs, 'LDAC, AAC, SBC', NULL, NULL), (p_id, au_battery, '24 hrs (w/ case)', 24, NULL), (p_id, au_multipoint, 'Yes', NULL, true),
    (p_id, au_usbc, 'Charging only', NULL, false), (p_id, au_ip, 'IPX4', NULL, NULL), (p_id, au_weight, '50.8 g (w/ case)', 50.8, NULL);
  INSERT INTO public.product_variants (product_id, sku_label, is_default, variant_attributes)
  VALUES (p_id, 'Black', true, '{"color":"Black"}'::jsonb) RETURNING id INTO v_id;
  INSERT INTO public.retailer_listings (variant_id, retailer_id, product_url, current_price_cents, original_price_cents, currency, in_stock, shipping_text)
  VALUES (v_id, ret_amazon, 'https://www.amazon.in', 1999000, 2499000, 'INR', true, 'Free Prime delivery') RETURNING id INTO l_id;
  INSERT INTO public.price_history (listing_id, price_cents, recorded_at) VALUES
    (l_id, 2499000, now() - interval '90 days'), (l_id, 2199000, now() - interval '30 days'), (l_id, 1999000, now());

END $$;
