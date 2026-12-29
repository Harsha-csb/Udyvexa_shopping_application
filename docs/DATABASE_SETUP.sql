-- UDYVEXA Shopping Application - database setup and schema reference.
--
-- The backend normally creates and manages these tables automatically:
--   * Hibernate (spring.jpa.hibernate.ddl-auto=update) generates the tables
--     from the entity classes.
--   * Flyway applies backend/src/main/resources/db/migration/*.sql on startup.
--
-- This script documents the resulting schema and can be used to create the
-- database manually if needed. Run it as a PostgreSQL administrator.

-- 1. Create the database (run this while connected to the default "postgres" DB).
CREATE DATABASE udyvexa_db;

-- 2. Connect to udyvexa_db before running the statements below.

-- ---------------------------------------------------------------------------
-- users
-- ---------------------------------------------------------------------------
CREATE TABLE users (
    id          BIGSERIAL    PRIMARY KEY,
    full_name   VARCHAR(255) NOT NULL,
    email       VARCHAR(255) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    role        VARCHAR(20)  NOT NULL DEFAULT 'CUSTOMER',
    phone       VARCHAR(255),
    created_at  TIMESTAMP WITHOUT TIME ZONE
);

-- ---------------------------------------------------------------------------
-- product catalog
-- Every product category table has the same structure (ProductBase entity).
-- ---------------------------------------------------------------------------
CREATE TABLE shoes (
    id              BIGSERIAL      PRIMARY KEY,
    name            VARCHAR(255)   NOT NULL,
    description     TEXT,
    price           NUMERIC(10, 2) NOT NULL,
    image_url       TEXT,
    stock           INTEGER        DEFAULT 0,
    created_at      TIMESTAMP WITHOUT TIME ZONE,
    original_price  NUMERIC(10, 2),
    is_new          BOOLEAN        NOT NULL DEFAULT FALSE
);

CREATE TABLE clothes (
    id              BIGSERIAL      PRIMARY KEY,
    name            VARCHAR(255)   NOT NULL,
    description     TEXT,
    price           NUMERIC(10, 2) NOT NULL,
    image_url       TEXT,
    stock           INTEGER        DEFAULT 0,
    created_at      TIMESTAMP WITHOUT TIME ZONE,
    original_price  NUMERIC(10, 2),
    is_new          BOOLEAN        NOT NULL DEFAULT FALSE
);

CREATE TABLE glasses (
    id              BIGSERIAL      PRIMARY KEY,
    name            VARCHAR(255)   NOT NULL,
    description     TEXT,
    price           NUMERIC(10, 2) NOT NULL,
    image_url       TEXT,
    stock           INTEGER        DEFAULT 0,
    created_at      TIMESTAMP WITHOUT TIME ZONE,
    original_price  NUMERIC(10, 2),
    is_new          BOOLEAN        NOT NULL DEFAULT FALSE
);

CREATE TABLE skincare (
    id              BIGSERIAL      PRIMARY KEY,
    name            VARCHAR(255)   NOT NULL,
    description     TEXT,
    price           NUMERIC(10, 2) NOT NULL,
    image_url       TEXT,
    stock           INTEGER        DEFAULT 0,
    created_at      TIMESTAMP WITHOUT TIME ZONE,
    original_price  NUMERIC(10, 2),
    is_new          BOOLEAN        NOT NULL DEFAULT FALSE
);

CREATE TABLE watches (
    id              BIGSERIAL      PRIMARY KEY,
    name            VARCHAR(255)   NOT NULL,
    description     TEXT,
    price           NUMERIC(10, 2) NOT NULL,
    image_url       TEXT,
    stock           INTEGER        DEFAULT 0,
    created_at      TIMESTAMP WITHOUT TIME ZONE,
    original_price  NUMERIC(10, 2),
    is_new          BOOLEAN        NOT NULL DEFAULT FALSE
);

CREATE TABLE accessories (
    id              BIGSERIAL      PRIMARY KEY,
    name            VARCHAR(255)   NOT NULL,
    description     TEXT,
    price           NUMERIC(10, 2) NOT NULL,
    image_url       TEXT,
    stock           INTEGER        DEFAULT 0,
    created_at      TIMESTAMP WITHOUT TIME ZONE,
    original_price  NUMERIC(10, 2),
    is_new          BOOLEAN        NOT NULL DEFAULT FALSE
);

CREATE TABLE beauty_products (
    id              BIGSERIAL      PRIMARY KEY,
    name            VARCHAR(255)   NOT NULL,
    description     TEXT,
    price           NUMERIC(10, 2) NOT NULL,
    image_url       TEXT,
    stock           INTEGER        DEFAULT 0,
    created_at      TIMESTAMP WITHOUT TIME ZONE,
    original_price  NUMERIC(10, 2),
    is_new          BOOLEAN        NOT NULL DEFAULT FALSE
);

CREATE TABLE electronics (
    id              BIGSERIAL      PRIMARY KEY,
    name            VARCHAR(255)   NOT NULL,
    description     TEXT,
    price           NUMERIC(10, 2) NOT NULL,
    image_url       TEXT,
    stock           INTEGER        DEFAULT 0,
    created_at      TIMESTAMP WITHOUT TIME ZONE,
    original_price  NUMERIC(10, 2),
    is_new          BOOLEAN        NOT NULL DEFAULT FALSE
);

CREATE TABLE bags (
    id              BIGSERIAL      PRIMARY KEY,
    name            VARCHAR(255)   NOT NULL,
    description     TEXT,
    price           NUMERIC(10, 2) NOT NULL,
    image_url       TEXT,
    stock           INTEGER        DEFAULT 0,
    created_at      TIMESTAMP WITHOUT TIME ZONE,
    original_price  NUMERIC(10, 2),
    is_new          BOOLEAN        NOT NULL DEFAULT FALSE
);

CREATE TABLE sports_fitness (
    id              BIGSERIAL      PRIMARY KEY,
    name            VARCHAR(255)   NOT NULL,
    description     TEXT,
    price           NUMERIC(10, 2) NOT NULL,
    image_url       TEXT,
    stock           INTEGER        DEFAULT 0,
    created_at      TIMESTAMP WITHOUT TIME ZONE,
    original_price  NUMERIC(10, 2),
    is_new          BOOLEAN        NOT NULL DEFAULT FALSE
);

-- ---------------------------------------------------------------------------
-- orders
-- ---------------------------------------------------------------------------
CREATE TABLE orders (
    id                  BIGSERIAL      PRIMARY KEY,
    order_number        VARCHAR(40)    NOT NULL,
    idempotency_key     VARCHAR(80)    NOT NULL,
    request_fingerprint VARCHAR(64)    NOT NULL,
    customer_id         BIGINT         NOT NULL,
    total_amount        NUMERIC(12, 2) NOT NULL,
    shipping_fee        NUMERIC(12, 2) NOT NULL,
    order_status        VARCHAR(20)    NOT NULL DEFAULT 'PENDING',
    payment_status      VARCHAR(20)    NOT NULL DEFAULT 'PENDING',
    payment_method      VARCHAR(30)    NOT NULL,
    shipping_address    TEXT           NOT NULL,
    created_at          TIMESTAMP WITHOUT TIME ZONE NOT NULL,
    updated_at          TIMESTAMP WITHOUT TIME ZONE NOT NULL,
    CONSTRAINT uk_orders_order_number    UNIQUE (order_number),
    CONSTRAINT uk_orders_idempotency_key UNIQUE (idempotency_key),
    CONSTRAINT fk_orders_customer        FOREIGN KEY (customer_id) REFERENCES users (id)
);

CREATE INDEX idx_orders_customer_created ON orders (customer_id, created_at);
CREATE INDEX idx_orders_created          ON orders (created_at);
CREATE INDEX idx_orders_status_created   ON orders (order_status, created_at);
CREATE INDEX idx_orders_payment_status   ON orders (payment_status);

-- ---------------------------------------------------------------------------
-- order_items
-- ---------------------------------------------------------------------------
CREATE TABLE order_items (
    id               BIGSERIAL      PRIMARY KEY,
    order_id         BIGINT         NOT NULL,
    product_id       BIGINT         NOT NULL,
    product_name     VARCHAR(200)   NOT NULL,
    product_image    TEXT,
    product_category VARCHAR(40)    NOT NULL,
    quantity         INTEGER        NOT NULL,
    unit_price       NUMERIC(12, 2) NOT NULL,
    subtotal         NUMERIC(12, 2) NOT NULL,
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders (id)
);

CREATE INDEX idx_order_items_order   ON order_items (order_id);
CREATE INDEX idx_order_items_product ON order_items (product_category, product_id);

-- ---------------------------------------------------------------------------
-- Bookkeeping tables (created automatically, listed here for completeness)
-- ---------------------------------------------------------------------------
-- flyway_schema_history : created and managed by Flyway; do not create manually.
-- extra                 : legacy table not mapped to any entity; safe to ignore.
