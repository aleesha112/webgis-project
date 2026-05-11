-- ============================================
-- WebGIS Assignment 4 — Database Setup
-- pgAdmin4 mein Query Tool mein paste karein
-- Password used: alesha123 | Port: 5432
-- ============================================

-- Step 1: Tables banao

CREATE TABLE IF NOT EXISTS cities (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    country     VARCHAR(100),
    city_type   VARCHAR(50),
    population  DECIMAL(5,2),
    latitude    DECIMAL(9,6),
    longitude   DECIMAL(9,6)
);

CREATE TABLE IF NOT EXISTS routes (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(150),
    description TEXT,
    route_type  VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS regions (
    id        SERIAL PRIMARY KEY,
    name      VARCHAR(150),
    area_km2  VARCHAR(50),
    capital   VARCHAR(100),
    color_hex VARCHAR(10)
);

-- Step 2: Cities data insert karo (Points Layer)
INSERT INTO cities (name, country, city_type, population, latitude, longitude) VALUES
('Islamabad',  'Pakistan',      'Capital',  1.10,  33.6844, 73.0479),
('Karachi',    'Pakistan',      'Megacity', 16.10, 24.8607, 67.0011),
('Lahore',     'Pakistan',      'City',     13.10, 31.5204, 74.3587),
('Mumbai',     'India',         'Megacity', 20.70, 19.0760, 72.8777),
('Delhi',      'India',         'Capital',  32.90, 28.6139, 77.2090),
('Kabul',      'Afghanistan',   'Capital',  4.60,  34.5553, 69.2075),
('Tehran',     'Iran',          'Capital',  9.30,  35.6892, 51.3890),
('Riyadh',     'Saudi Arabia',  'Capital',  7.60,  24.7136, 46.6753);

-- Step 3: Routes data insert karo (Lines Layer)
INSERT INTO routes (name, description, route_type) VALUES
('Karakoram Highway',     'Historic mountain trade route connecting Pakistan and China', 'Land Route'),
('Southern Sea Route',    'Maritime trade corridor along Indian Ocean',                  'Sea Route'),
('Lahore-Delhi Corridor', 'Cross-border land route between Pakistan and India',          'Land Route');

-- Step 4: Regions data insert karo (Polygons Layer)
INSERT INTO regions (name, area_km2, capital, color_hex) VALUES
('Pakistan Region',       '881,913 km²', 'Islamabad', '#2ecc71'),
('Indian Subcontinent',   '4.48M km²',   'New Delhi',  '#f39c12'),
('Persian Region',        '2.5M km²',    'Tehran',     '#e74c3c'),
('Central Asia Corridor', '1.2M km²',    'Kabul',      '#a29bfe');

-- Step 5: Verify — yeh result aana chahiye
SELECT 'Cities'  AS layer, COUNT(*) AS records FROM cities
UNION ALL
SELECT 'Routes',            COUNT(*) FROM routes
UNION ALL
SELECT 'Regions',           COUNT(*) FROM regions;
