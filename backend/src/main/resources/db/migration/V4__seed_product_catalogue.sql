-- Seed the product catalogue so the storefront shows real products.
--
-- Mirrors the static catalogue in frontend/src/data/products.js (4 products per
-- category). Each block only runs when its table is still empty, so this
-- migration is safe to re-run and will not duplicate rows if products have
-- already been added.
--
-- Category keys used by the API map to tables as follows:
--   beauty -> beauty_products, sports -> sports_fitness, all others match.
DO $$
BEGIN
    -- ------------------------------ shoes ------------------------------
    IF NOT EXISTS (SELECT 1 FROM shoes) THEN
        INSERT INTO shoes (name, description, price, image_url, stock, original_price, is_new) VALUES
        ('AeroGlide Runner', 'A lightweight daily runner with responsive cushioning and a breathable knit upper that stays cool through long distances.', 129.99, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=futuristic%20neon%20running%20shoe%2C%20studio%20product%20photo%2C%20dark%20background&image_size=square', 20, 169.99, FALSE),
        ('Urban Trail Sneaker', 'A trail-ready sneaker with a grippy outsole and reinforced toe, built for wet pavements and mixed terrain.', 109.50, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=modern%20urban%20trail%20sneaker%20product%20photo%2C%20minimal%20studio%20lighting&image_size=square', 20, 139.00, TRUE),
        ('Velocity Court Shoe', 'A clean court silhouette with a padded collar and cushioned footbed for all-day comfort.', 98.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=white%20court%20sneaker%20product%20photo%20on%20light%20grey%20studio%20background&image_size=square', 20, NULL, TRUE),
        ('Nomad Leather Boot', 'A full-grain leather boot with a rugged lug sole and a cushioned insole that softens with wear.', 189.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=rugged%20brown%20leather%20boot%20product%20photo%2C%20moody%20studio%20lighting&image_size=square', 20, 239.00, FALSE);
    END IF;

    -- ----------------------------- clothes -----------------------------
    IF NOT EXISTS (SELECT 1 FROM clothes) THEN
        INSERT INTO clothes (name, description, price, image_url, stock, original_price, is_new) VALUES
        ('Nova Tech Hoodie', 'A heavyweight techwear hoodie with a water-repellent shell and hidden zip pockets.', 89.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=futuristic%20techwear%20hoodie%20flat%20lay%20product%20photo%2C%20dark%20studio&image_size=square', 20, 119.00, TRUE),
        ('Vertex Cargo Jacket', 'A utility cargo jacket with an adjustable hem and roomy zip pockets for everyday carry.', 149.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=modern%20cargo%20jacket%20product%20photo%20on%20plain%20background&image_size=square', 20, NULL, FALSE),
        ('Aria Knit Sweater', 'A soft mid-weight knit that layers cleanly over tees and shirts.', 69.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=soft%20knit%20sweater%20folded%20product%20photo%2C%20warm%20neutral%20backdrop&image_size=square', 20, 89.00, FALSE),
        ('Pulse Performance Tee', 'A moisture-wicking training tee that stays light and odour-free through long sessions.', 34.50, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=athletic%20performance%20t-shirt%20product%20photo%2C%20clean%20studio%20background&image_size=square', 20, 45.00, TRUE);
    END IF;

    -- ----------------------------- glasses -----------------------------
    IF NOT EXISTS (SELECT 1 FROM glasses) THEN
        INSERT INTO glasses (name, description, price, image_url, stock, original_price, is_new) VALUES
        ('Lumen Blue-Light Glasses', 'Lightweight clear frames with blue-light filtering lenses that ease long screen sessions.', 74.25, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=stylish%20clear-frame%20blue%20light%20glasses%20product%20photo%2C%20studio&image_size=square', 20, 99.00, FALSE),
        ('Eclipse Polarized Shades', 'Polarized lenses that cut glare on bright roads, water and snow.', 96.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=polarized%20sunglasses%20product%20photo%2C%20dark%20gradient%20backdrop&image_size=square', 20, NULL, TRUE),
        ('Horizon Aviator Frames', 'A classic aviator shape with lightweight metal arms and adjustable nose pads.', 128.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=classic%20aviator%20sunglasses%20product%20photo%2C%20warm%20editorial%20light&image_size=square', 20, 159.00, FALSE),
        ('Focus Sport Goggles', 'Wraparound sport goggles with an anti-slip nose bridge and impact-safe lenses.', 58.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=sport%20performance%20goggles%20product%20photo%2C%20dynamic%20studio%20light&image_size=square', 20, 74.00, TRUE);
    END IF;

    -- ---------------------------- skincare -----------------------------
    IF NOT EXISTS (SELECT 1 FROM skincare) THEN
        INSERT INTO skincare (name, description, price, image_url, stock, original_price, is_new) VALUES
        ('Hydra Glow Serum', 'A hyaluronic serum that plumps and hydrates for a lasting, healthy-looking glow.', 42.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=premium%20skincare%20serum%20glass%20bottle%20product%20photo%2C%20soft%20light&image_size=square', 20, 60.00, FALSE),
        ('Midnight Repair Cream', 'A rich overnight cream that supports the skin barrier while you sleep.', 55.40, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=luxury%20night%20repair%20face%20cream%20jar%20product%20photo%2C%20minimal&image_size=square', 20, NULL, TRUE),
        ('Vitamin C Day Fluid', 'A brightening day fluid that evens tone without feeling heavy under makeup.', 38.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=brightening%20vitamin%20c%20facial%20fluid%20bottle%20product%20photo%2C%20soft%20daylight&image_size=square', 20, 49.00, FALSE),
        ('Clay Detox Mask', 'A kaolin clay mask that lifts excess oil and refines pores in ten minutes.', 29.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=clay%20face%20mask%20jar%20with%20spatula%20product%20photo%2C%20spa%20styling&image_size=square', 20, 39.00, FALSE);
    END IF;

    -- ----------------------------- watches -----------------------------
    IF NOT EXISTS (SELECT 1 FROM watches) THEN
        INSERT INTO watches (name, description, price, image_url, stock, original_price, is_new) VALUES
        ('Aurora Chrono Watch', 'A chronograph movement with a sapphire-coated dial and a brushed steel bracelet.', 249.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=luxury%20chronograph%20wristwatch%20product%20photo%2C%20dark%20studio%20lighting&image_size=square', 20, 399.00, FALSE),
        ('Pulse Fitness Band', 'Tracks steps, heart rate and sleep with a ten-day battery life.', 79.99, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=slim%20fitness%20tracker%20band%20product%20photo%2C%20minimal%20background&image_size=square', 20, 119.99, TRUE),
        ('Meridian Dress Watch', 'A slim dress watch with a genuine leather strap and a minimal dial.', 320.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=elegant%20slim%20dress%20watch%20with%20leather%20strap%20product%20photo%2C%20studio&image_size=square', 20, 420.00, FALSE),
        ('Tracker Sport Watch', 'A rugged sport watch with GPS tracking and a swim-proof build.', 129.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=rugged%20sport%20smartwatch%20product%20photo%2C%20dark%20technical%20backdrop&image_size=square', 20, 169.00, TRUE);
    END IF;

    -- --------------------------- accessories ---------------------------
    IF NOT EXISTS (SELECT 1 FROM accessories) THEN
        INSERT INTO accessories (name, description, price, image_url, stock, original_price, is_new) VALUES
        ('Chrono Smart Watch', 'A smart watch with an always-on display and multi-day battery life.', 219.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=futuristic%20smartwatch%20product%20photo%2C%20glowing%20screen%2C%20dark%20studio&image_size=square', 20, 279.00, FALSE),
        ('Orbit Leather Wallet', 'A slim bifold wallet in full-grain leather with RFID shielding.', 63.75, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=minimal%20leather%20wallet%20product%20photo%2C%20neutral%20background&image_size=square', 20, NULL, FALSE),
        ('Pulse Wireless Earbuds', 'Active noise cancelling earbuds with a pocket-sized charging case.', 118.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=wireless%20earbuds%20case%20product%20photo%2C%20futuristic%2C%20dark%20background&image_size=square', 20, 179.00, FALSE),
        ('Nimbus Canvas Backpack', 'A water-resistant canvas backpack with a padded laptop sleeve.', 84.90, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=modern%20canvas%20backpack%20product%20photo%2C%20clean%20studio%20shot&image_size=square', 20, NULL, TRUE);
    END IF;

    -- ------------------------- beauty_products -------------------------
    IF NOT EXISTS (SELECT 1 FROM beauty_products) THEN
        INSERT INTO beauty_products (name, description, price, image_url, stock, original_price, is_new) VALUES
        ('Velvet Matte Lipstick', 'A long-wear matte lipstick with a comfortable, non-drying finish.', 28.50, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=luxury%20matte%20lipstick%20product%20photo%2C%20elegant%20dark%20backdrop&image_size=square', 20, 39.00, FALSE),
        ('Radiance Face Mist', 'A hydrating mist that refreshes makeup and skin on the go.', 34.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=refreshing%20face%20mist%20spray%20bottle%20product%20photo%2C%20soft%20pastel%20light&image_size=square', 20, NULL, TRUE),
        ('Silk Glow Foundation', 'A buildable foundation with a natural satin finish and breathable feel.', 46.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=liquid%20foundation%20glass%20bottle%20product%20photo%2C%20elegant%20studio%20light&image_size=square', 20, 59.00, FALSE),
        ('Botanical Hair Oil', 'A light botanical blend that smooths frizz and adds lasting shine.', 26.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=botanical%20hair%20oil%20dropper%20bottle%20product%20photo%2C%20green%20styling&image_size=square', 20, 34.00, FALSE);
    END IF;

    -- --------------------------- electronics ---------------------------
    IF NOT EXISTS (SELECT 1 FROM electronics) THEN
        INSERT INTO electronics (name, description, price, image_url, stock, original_price, is_new) VALUES
        ('Nova Wireless Headphones', 'Over-ear headphones with adaptive noise cancelling and up to 40 hours of playback.', 189.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=premium%20wireless%20over-ear%20headphones%20product%20photo%2C%20studio%20lighting&image_size=square', 20, 249.00, FALSE),
        ('Aero Fast Charger', 'A compact 65W charger that tops up laptops and phones quickly.', 59.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=compact%20fast%20charger%20gadget%20product%20photo%2C%20minimal%20tech%20background&image_size=square', 20, 89.00, TRUE),
        ('Pulse Bluetooth Speaker', 'A pocket-sized speaker with deep bass and an IPX7 water resistance rating.', 79.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=portable%20bluetooth%20speaker%20product%20photo%2C%20dark%20studio%20with%20neon%20rim%20light&image_size=square', 20, 99.00, FALSE),
        ('Nova 4K Action Cam', 'A 4K action camera with electronic stabilisation and a waterproof housing.', 249.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=compact%204k%20action%20camera%20product%20photo%2C%20dark%20technical%20background&image_size=square', 20, 319.00, TRUE);
    END IF;

    -- ------------------------------- bags ------------------------------
    IF NOT EXISTS (SELECT 1 FROM bags) THEN
        INSERT INTO bags (name, description, price, image_url, stock, original_price, is_new) VALUES
        ('Atlas Travel Duffel', 'A cabin-friendly duffel with a separate shoe compartment and detachable strap.', 139.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=premium%20travel%20duffel%20bag%20product%20photo%2C%20clean%20studio%20shot&image_size=square', 20, 189.00, FALSE),
        ('Metro Tote Bag', 'A structured tote that carries a laptop and daily essentials with ease.', 99.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=minimal%20leather%20tote%20bag%20product%20photo%2C%20neutral%20background&image_size=square', 20, NULL, TRUE),
        ('Summit Hiking Backpack', 'A ventilated 30L pack with a rain cover and adjustable harness for long hikes.', 159.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=technical%20hiking%20backpack%20product%20photo%2C%20outdoor%20studio%20lighting&image_size=square', 20, 199.00, FALSE),
        ('Nano Crossbody Bag', 'A compact crossbody with quick-access pockets for the everyday essentials.', 54.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=compact%20crossbody%20bag%20product%20photo%2C%20modern%20minimal%20styling&image_size=square', 20, 72.00, FALSE);
    END IF;

    -- --------------------------- sports_fitness ------------------------
    IF NOT EXISTS (SELECT 1 FROM sports_fitness) THEN
        INSERT INTO sports_fitness (name, description, price, image_url, stock, original_price, is_new) VALUES
        ('Kinetic Yoga Mat', 'A non-slip 6mm mat with alignment guides for daily practice.', 45.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=rolled%20premium%20yoga%20mat%20product%20photo%2C%20soft%20studio%20light&image_size=square', 20, 59.00, FALSE),
        ('Vanta Adjustable Dumbbell', 'An adjustable dumbbell that replaces a full rack in a single unit.', 129.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=adjustable%20dumbbell%20product%20photo%2C%20dark%20gym%20studio%20lighting&image_size=square', 20, 169.00, TRUE),
        ('Aero Sports Water Bottle', 'A vacuum-insulated bottle that keeps drinks cold for up to 24 hours.', 24.50, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=stainless%20steel%20sports%20water%20bottle%20product%20photo%2C%20clean%20background&image_size=square', 20, 32.00, FALSE),
        ('Kinetic Resistance Bands Set', 'A five-band set with handles, door anchor and a carry pouch.', 32.00, 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=set%20of%20resistance%20bands%20product%20photo%2C%20minimal%20fitness%20studio&image_size=square', 20, 44.00, TRUE);
    END IF;
END
$$;
