-- ElectroStore database (MySQL / MariaDB)
-- Import with: mysql -u root < sql/database.sql   (or phpMyAdmin > Import)

CREATE DATABASE IF NOT EXISTS electrostore CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE electrostore;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
    id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    full_name     VARCHAR(80)  NOT NULL,
    email         VARCHAR(120) NOT NULL UNIQUE,
    phone         VARCHAR(20)  NOT NULL DEFAULT '',
    password_hash VARCHAR(255) NOT NULL,
    role          ENUM('customer','staff') NOT NULL DEFAULT 'customer',
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE products (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    category    ENUM('Phones','Laptops','Accessories','Wearables') NOT NULL,
    price       DECIMAL(10,2) NOT NULL,
    stock       INT UNSIGNED NOT NULL DEFAULT 0,
    image       VARCHAR(500) NOT NULL DEFAULT '',
    archived    TINYINT(1) NOT NULL DEFAULT 0,
    created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE orders (
    id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id        INT UNSIGNED NOT NULL,
    status         ENUM('Pending','Processing','Shipped','Delivered') NOT NULL DEFAULT 'Pending',
    payment_method ENUM('COD','Card') NOT NULL,
    payment_status ENUM('Unpaid','Paid') NOT NULL DEFAULT 'Unpaid',
    card_brand     VARCHAR(20) DEFAULT NULL,
    card_last4     CHAR(4) DEFAULT NULL,
    ship_name      VARCHAR(80)  NOT NULL,
    ship_phone     VARCHAR(20)  NOT NULL,
    ship_address   VARCHAR(255) NOT NULL,
    total          DECIMAL(10,2) NOT NULL,
    created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB;

CREATE TABLE order_items (
    id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    order_id     INT UNSIGNED NOT NULL,
    product_id   INT UNSIGNED NOT NULL,
    product_name VARCHAR(100) NOT NULL,
    unit_price   DECIMAL(10,2) NOT NULL,
    quantity     INT UNSIGNED NOT NULL,
    FOREIGN KEY (order_id)   REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;

-- Seed products (same 8 products as the original index.js)
INSERT INTO products (name, category, price, stock, image) VALUES
('iPhone 15','Phones',800,15,'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=600&q=80'),
('Samsung Galaxy S24','Phones',750,20,'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80'),
('MacBook Air','Laptops',1200,8,'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=600&q=80'),
('Dell XPS 15','Laptops',1400,6,'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&q=80'),
('Wireless Headphones','Accessories',100,40,'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80'),
('Gaming Mouse','Accessories',50,60,'https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=600&q=80'),
('Apple Watch','Wearables',400,12,'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'),
('Smart Watch','Wearables',150,25,'https://images.unsplash.com/photo-1544117519-31a4b719223d?auto=format&fit=crop&w=600&q=80');

-- Seed staff account is created by running:  php sql/seed_staff.php
-- (kept out of the SQL file so no password hash is hard-coded)
