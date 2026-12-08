-- Customer Food App schema (SPEC §5).
-- Money is integer cents. Booleans are 0/1. Catalog ids are readable slugs.

CREATE TABLE categories (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  image_url   TEXT NOT NULL,
  sort_order  INTEGER NOT NULL
);

CREATE TABLE restaurants (
  id                      TEXT PRIMARY KEY,
  name                    TEXT NOT NULL,
  description             TEXT NOT NULL,
  rating                  REAL NOT NULL CHECK (rating BETWEEN 0 AND 5),
  rating_count            INTEGER NOT NULL,
  price_level             INTEGER NOT NULL CHECK (price_level BETWEEN 1 AND 3),
  delivery_fee_cents      INTEGER NOT NULL CHECK (delivery_fee_cents >= 0),
  delivery_min_minutes    INTEGER NOT NULL,
  delivery_max_minutes    INTEGER NOT NULL CHECK (delivery_max_minutes >= delivery_min_minutes),
  offers_delivery         INTEGER NOT NULL,
  offers_pickup           INTEGER NOT NULL,
  has_offer               INTEGER NOT NULL,
  accepts_online_payment  INTEGER NOT NULL,
  is_open                 INTEGER NOT NULL,
  opens_at                TEXT            -- display time, e.g. '5:00 PM', when closed
);

CREATE TABLE restaurant_images (
  restaurant_id  TEXT NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  position       INTEGER NOT NULL,
  url            TEXT NOT NULL,
  alt            TEXT NOT NULL,
  PRIMARY KEY (restaurant_id, position)
);

CREATE TABLE restaurant_categories (
  restaurant_id  TEXT NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  category_id    TEXT NOT NULL REFERENCES categories(id),
  PRIMARY KEY (restaurant_id, category_id)
);
CREATE INDEX restaurant_categories_by_category ON restaurant_categories(category_id);

CREATE TABLE dishes (
  id                TEXT PRIMARY KEY,
  restaurant_id     TEXT NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  category_id       TEXT NOT NULL REFERENCES categories(id),
  name              TEXT NOT NULL,
  tagline           TEXT NOT NULL,
  description       TEXT NOT NULL,
  image_url         TEXT NOT NULL,
  image_alt         TEXT NOT NULL,
  base_price_cents  INTEGER NOT NULL CHECK (base_price_cents >= 0),
  rating            REAL NOT NULL CHECK (rating BETWEEN 0 AND 5),
  is_popular        INTEGER NOT NULL,
  is_sold_out       INTEGER NOT NULL,
  sort_order        INTEGER NOT NULL
);
CREATE INDEX dishes_by_restaurant ON dishes(restaurant_id);
CREATE INDEX dishes_by_category ON dishes(category_id);

CREATE TABLE dish_sizes (
  id           INTEGER PRIMARY KEY,
  dish_id      TEXT NOT NULL REFERENCES dishes(id) ON DELETE CASCADE,
  label        TEXT NOT NULL,
  price_cents  INTEGER NOT NULL CHECK (price_cents >= 0),
  is_default   INTEGER NOT NULL,
  sort_order   INTEGER NOT NULL
);
CREATE INDEX dish_sizes_by_dish ON dish_sizes(dish_id);

CREATE TABLE dish_option_groups (
  id            INTEGER PRIMARY KEY,
  dish_id       TEXT NOT NULL REFERENCES dishes(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  selection     TEXT NOT NULL CHECK (selection IN ('single', 'multi')),
  is_required   INTEGER NOT NULL,
  max_selected  INTEGER NOT NULL,
  sort_order    INTEGER NOT NULL
);
CREATE INDEX dish_option_groups_by_dish ON dish_option_groups(dish_id);

CREATE TABLE dish_options (
  id            INTEGER PRIMARY KEY,
  group_id      INTEGER NOT NULL REFERENCES dish_option_groups(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  price_cents   INTEGER NOT NULL CHECK (price_cents >= 0),
  is_default    INTEGER NOT NULL,
  is_available  INTEGER NOT NULL,
  sort_order    INTEGER NOT NULL
);
CREATE INDEX dish_options_by_group ON dish_options(group_id);

CREATE TABLE ingredients (
  id    TEXT PRIMARY KEY,
  name  TEXT NOT NULL,
  icon  TEXT NOT NULL
);

CREATE TABLE dish_ingredients (
  dish_id        TEXT NOT NULL REFERENCES dishes(id) ON DELETE CASCADE,
  ingredient_id  TEXT NOT NULL REFERENCES ingredients(id),
  is_allergen    INTEGER NOT NULL,
  sort_order     INTEGER NOT NULL,
  PRIMARY KEY (dish_id, ingredient_id)
);

-- Orders (used from M4). Status is derived from placed_at, not stored (SPEC §1).
CREATE TABLE orders (
  id                  TEXT PRIMARY KEY,
  client_id           TEXT NOT NULL,
  idempotency_key     TEXT NOT NULL,
  request_hash        TEXT NOT NULL,   -- what the key was first used for (SHA-256 of the request)
  restaurant_id       TEXT NOT NULL REFERENCES restaurants(id),
  fulfillment         TEXT NOT NULL CHECK (fulfillment IN ('delivery', 'pickup')),
  address_label       TEXT,
  subtotal_cents      INTEGER NOT NULL,
  delivery_fee_cents  INTEGER NOT NULL,
  total_cents         INTEGER NOT NULL,
  placed_at           TEXT NOT NULL,
  cancel_at_step      TEXT,
  UNIQUE (client_id, idempotency_key)
);
CREATE INDEX orders_by_client ON orders(client_id, placed_at DESC);

CREATE TABLE order_items (
  id                INTEGER PRIMARY KEY,
  order_id          TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  dish_id           TEXT NOT NULL REFERENCES dishes(id),
  size_id           INTEGER,         -- with the options, enough to refill a cart
  dish_name         TEXT NOT NULL,
  size_label        TEXT,
  unit_price_cents  INTEGER NOT NULL,
  quantity          INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 20)
);

CREATE TABLE order_item_options (
  order_item_id  INTEGER NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
  option_id      INTEGER NOT NULL,
  option_name    TEXT NOT NULL,
  price_cents    INTEGER NOT NULL
);
