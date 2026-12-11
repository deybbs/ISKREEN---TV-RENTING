-- =====================================================================
-- ISKREEN — TV Renting System · PUP Calauan Campus
-- MySQL 8 database schema
--
-- Run it with:  setup-database.bat   (also adds starting data and
--               updates older ISKREEN databases to this version)
-- or by hand:   mysql -u root -p < database/schema.sql
-- =====================================================================

CREATE DATABASE IF NOT EXISTS iskreen
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE iskreen;

-- ---------------------------------------------------------------------
-- users: students, professors and admins
--   status: pending (waiting for the admin to check the ID number),
--           approved, or rejected (reject_reason says why)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id                   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name                 VARCHAR(100)  NOT NULL,
  username             VARCHAR(50)   NOT NULL,
  email                VARCHAR(120)  NULL,
  id_no                VARCHAR(40)   NULL COMMENT 'Student number or employee ID',
  password_hash        VARCHAR(255)  NOT NULL COMMENT 'password_hash() — never the plain password',
  role                 ENUM('user','admin')                NOT NULL DEFAULT 'user',
  type                 ENUM('Student','Professor','Admin') NOT NULL DEFAULT 'Student',
  status               ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  reject_reason        VARCHAR(255)  NULL,
  must_change_password TINYINT(1)    NOT NULL DEFAULT 0 COMMENT '1 = ask for a new password at next login',
  reset_requested_at   DATETIME      NULL COMMENT 'Set when the user clicks Forgot password',
  created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  approved_at          DATETIME NULL,
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email),
  UNIQUE KEY uq_users_id_no (id_no)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- tvs: the TV models that can be rented
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tvs (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(60)   NOT NULL,
  price_per_day INT UNSIGNED  NOT NULL DEFAULT 100 COMMENT 'Pesos',
  units         INT UNSIGNED  NOT NULL DEFAULT 1,
  screen        VARCHAR(20)   NOT NULL DEFAULT 'city' COMMENT 'Picture style shown on the TV card',
  specs         TEXT NULL COMMENT 'Specs shown to users, one per line',
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- rentals: one row per booking
--   The TV is used from start_time to end_time on each of the `days`
--   days starting at rent_date. Flow: booked → picked up → returned,
--   or cancelled (by the student, or by the admin for a no-show).
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS rentals (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id       INT UNSIGNED NULL,
  tv_id         INT UNSIGNED NULL,
  rent_date     DATE         NOT NULL,
  days          TINYINT UNSIGNED NOT NULL DEFAULT 1,
  start_time    TIME         NOT NULL,
  end_time      TIME         NOT NULL,
  price_per_day INT UNSIGNED NOT NULL COMMENT 'Price when booked, so later price changes do not affect it',
  status        ENUM('active','returned','cancelled') NOT NULL DEFAULT 'active',
  paid          TINYINT(1)   NOT NULL DEFAULT 0,
  picked_up     TINYINT(1)   NOT NULL DEFAULT 0,
  refund_due    TINYINT(1)   NOT NULL DEFAULT 0 COMMENT '1 = paid then cancelled, so the money must be given back',
  paid_at       DATETIME NULL,
  picked_up_at  DATETIME NULL,
  returned_at   DATETIME NULL,
  cancelled_at  DATETIME NULL,
  cancelled_by  ENUM('user','admin') NULL,
  cancel_reason VARCHAR(255) NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_rentals_tv_status_date (tv_id, status, rent_date),
  KEY idx_rentals_user (user_id),
  CONSTRAINT fk_rentals_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT fk_rentals_tv   FOREIGN KEY (tv_id)   REFERENCES tvs(id)   ON DELETE SET NULL,
  CONSTRAINT chk_rentals_days  CHECK (days BETWEEN 1 AND 30),
  CONSTRAINT chk_rentals_times CHECK (end_time > start_time)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- notifications: messages shown to a user (rental confirmed, approved…)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  message     VARCHAR(255) NOT NULL,
  is_read     TINYINT(1)   NOT NULL DEFAULT 0,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_notifications_user (user_id, is_read),
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- settings: values the admin can change in Settings (contact details)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS settings (
  name   VARCHAR(50)  NOT NULL PRIMARY KEY,
  value  VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

INSERT IGNORE INTO settings (name, value) VALUES
  ('contact_place', 'ISKREEN Desk, Admin Office'),
  ('contact_hours', 'Monday – Friday, 8:00 AM – 5:00 PM'),
  ('contact_info',  '');

-- ---------------------------------------------------------------------
-- login_attempts: failed logins, used to pause guessing after 5 tries
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS login_attempts (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  ip           VARCHAR(45)  NOT NULL,
  login        VARCHAR(120) NOT NULL,
  attempted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_login_attempts (login, attempted_at),
  KEY idx_login_attempts_ip (ip, attempted_at)
) ENGINE=InnoDB;
