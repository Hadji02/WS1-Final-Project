-- ============================================================
-- BARANGAY SAN RAFAEL DOCUMENT SERVICES AND RESIDENT RECORDS SYSTEM
-- Complete Database Export (Schema + Seed Data)
-- Target: MySQL 8.4.3 / InnoDB
-- ============================================================

CREATE DATABASE IF NOT EXISTS barangay_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE barangay_db;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS document_request;
DROP TABLE IF EXISTS official;
DROP TABLE IF EXISTS document_type;
DROP TABLE IF EXISTS resident;
DROP TABLE IF EXISTS household;
DROP TABLE IF EXISTS zone;

SET FOREIGN_KEY_CHECKS = 1;

-- ------------------------------------------------------------
-- 1. ZONE
-- ------------------------------------------------------------
CREATE TABLE zone (
    zone_id   INT UNSIGNED NOT NULL,
    leader_id INT UNSIGNED NULL,

    PRIMARY KEY (zone_id),
    CONSTRAINT uq_zone_leader UNIQUE (leader_id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 2. HOUSEHOLD
-- ------------------------------------------------------------
CREATE TABLE household (
    house_no    INT UNSIGNED NOT NULL AUTO_INCREMENT,
    street_name VARCHAR(100) NOT NULL,
    zone_id     INT UNSIGNED NOT NULL,

    PRIMARY KEY (house_no),

    CONSTRAINT fk_household_zone
        FOREIGN KEY (zone_id) REFERENCES zone (zone_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 3. RESIDENT
-- ------------------------------------------------------------
CREATE TABLE resident (
    resident_id  INT UNSIGNED NOT NULL AUTO_INCREMENT,
    first_name   VARCHAR(50)  NOT NULL,
    last_name    VARCHAR(50)  NOT NULL,
    birth_date   DATE         NOT NULL,
    sex          VARCHAR(10)  NOT NULL,
    civil_status VARCHAR(15)  NOT NULL,
    contact_no   VARCHAR(15)  NULL,
    house_no     INT UNSIGNED NOT NULL,

    PRIMARY KEY (resident_id),

    CONSTRAINT fk_resident_household
        FOREIGN KEY (house_no) REFERENCES household (house_no)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CONSTRAINT chk_resident_sex
        CHECK (sex IN ('Male', 'Female')),

    CONSTRAINT chk_resident_civil_status
        CHECK (civil_status IN ('Single', 'Married', 'Widowed', 'Separated'))
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 4. DOCUMENT_TYPE
-- ------------------------------------------------------------
CREATE TABLE document_type (
    doctype_id   INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    doctype_name VARCHAR(50)   NOT NULL,
    fee          DECIMAL(8,2)  NOT NULL DEFAULT 0.00,

    PRIMARY KEY (doctype_id),
    CONSTRAINT uq_doctype_name UNIQUE (doctype_name),
    CONSTRAINT chk_doctype_fee CHECK (fee >= 0)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 5. OFFICIAL
-- ------------------------------------------------------------
CREATE TABLE official (
    official_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    resident_id INT UNSIGNED NOT NULL,
    position    VARCHAR(20)  NOT NULL,

    PRIMARY KEY (official_id),
    CONSTRAINT uq_official_resident UNIQUE (resident_id),

    CONSTRAINT fk_official_resident
        FOREIGN KEY (resident_id) REFERENCES resident (resident_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CONSTRAINT chk_official_position
        CHECK (position IN ('Captain', 'Kagawad', 'Secretary', 'Treasurer'))
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 6. DOCUMENT_REQUEST
-- ------------------------------------------------------------
CREATE TABLE document_request (
    request_id   INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    resident_id  INT UNSIGNED  NOT NULL,
    doctype_id   INT UNSIGNED  NOT NULL,
    official_id  INT UNSIGNED  NOT NULL,
    purpose      VARCHAR(100)  NOT NULL,
    requested_at DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    released_at  DATETIME      NULL,
    amount_paid  DECIMAL(8,2)  NOT NULL DEFAULT 0.00,

    PRIMARY KEY (request_id),

    CONSTRAINT fk_request_resident
        FOREIGN KEY (resident_id) REFERENCES resident (resident_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CONSTRAINT fk_request_doctype
        FOREIGN KEY (doctype_id) REFERENCES document_type (doctype_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CONSTRAINT fk_request_official
        FOREIGN KEY (official_id) REFERENCES official (official_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CONSTRAINT chk_request_amount_paid
        CHECK (amount_paid >= 0),

    CONSTRAINT chk_request_release_date
        CHECK (released_at IS NULL OR released_at >= requested_at)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 7. CIRCULAR FOREIGN KEY: zone.leader_id -> resident.resident_id
-- ------------------------------------------------------------
ALTER TABLE zone
    ADD CONSTRAINT fk_zone_leader
        FOREIGN KEY (leader_id) REFERENCES resident (resident_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE;

-- ------------------------------------------------------------
-- 8. SECONDARY INDEXES FOR FILTERING / SEARCHING
-- ------------------------------------------------------------
CREATE INDEX idx_request_requested_at ON document_request (requested_at);
CREATE INDEX idx_request_released_at  ON document_request (released_at);
CREATE INDEX idx_resident_last_name   ON resident (last_name);

-- ============================================================
-- SEED DATA
-- ============================================================

-- 1. ZONES (leader_id set after residents exist)
INSERT INTO zone (zone_id, leader_id) VALUES
(1, NULL),
(2, NULL),
(3, NULL);

-- 2. HOUSEHOLDS (house_no 1-8)
INSERT INTO household (house_no, street_name, zone_id) VALUES
(1, 'Rizal Street',     1),
(2, 'Rizal Street',     1),
(3, 'Mabini Street',    1),
(4, 'Mabini Street',    2),
(5, 'Bonifacio Street', 2),
(6, 'Bonifacio Street', 3),
(7, 'Luna Street',      3),
(8, 'Rizal Street',     3);

-- 3. RESIDENTS (resident_id 1-14)
INSERT INTO resident
    (first_name, last_name, birth_date, sex, civil_status, contact_no, house_no)
VALUES
('Antonio', 'Dela Cruz',  '1975-03-15', 'Male',   'Married',   '09171234501', 1),
('Elena',   'Dela Cruz',  '1978-07-20', 'Female', 'Married',   '09171234502', 1),
('Mark',    'Dela Cruz',  '2005-11-05', 'Male',   'Single',    '09171234503', 1),
('Sofia',   'Garcia',     '1992-01-10', 'Female', 'Single',    '09171234504', 2),
('Ramon',   'Garcia',     '1980-06-25', 'Male',   'Married',   '09171234505', 3),
('Liza',    'Garcia',     '1983-09-12', 'Female', 'Married',   '09171234506', 3),
('Daniel',  'Reyes',      '1987-04-18', 'Male',   'Single',    '09171234507', 4),
('Angela',  'Reyes',      '1989-12-30', 'Female', 'Married',   '09171234508', 4),
('Roberto', 'Mendoza',    '1970-02-14', 'Male',   'Married',   '09171234509', 5),
('Carla',   'Fernandez',  '1985-05-09', 'Female', 'Single',    '09171234510', 5),
('Miguel',  'Torres',     '1979-08-21', 'Male',   'Married',   '09171234511', 6),
('Nena',    'Villanueva', '1982-10-03', 'Female', 'Widowed',   '09171234512', 6),
('Pedro',   'Santos',     '1968-01-27', 'Male',   'Married',   NULL,          7),
('Maria',   'Lopez',      '1995-06-16', 'Female', 'Single',    '09171234514', 8);

-- 4. SET ZONE LEADERS
UPDATE zone SET leader_id = 1  WHERE zone_id = 1;
UPDATE zone SET leader_id = 5  WHERE zone_id = 2;
UPDATE zone SET leader_id = 13 WHERE zone_id = 3;

-- 5. DOCUMENT TYPES (doctype_id 1-4)
INSERT INTO document_type (doctype_name, fee) VALUES
('Barangay Clearance',       50.00),
('Certificate of Residency', 30.00),
('Certificate of Indigency',  0.00),
('Business Clearance',      100.00);

-- 6. OFFICIALS (official_id 1-4)
INSERT INTO official (resident_id, position) VALUES
(9,  'Captain'),
(10, 'Secretary'),
(11, 'Kagawad'),
(12, 'Treasurer');

-- 7. DOCUMENT REQUESTS (request_id 1-15)
INSERT INTO document_request
    (resident_id, doctype_id, official_id, purpose, requested_at, released_at, amount_paid)
VALUES
(1,  1, 2, 'Employment requirement',  '2026-01-05 09:00:00', '2026-01-05 14:00:00',  50.00),
(2,  2, 2, 'School requirement',      '2026-01-06 10:00:00', '2026-01-06 15:00:00',  30.00),
(3,  3, 2, 'Financial assistance',    '2026-01-07 11:00:00', NULL,                    0.00),
(4,  1, 2, 'First-time jobseeker',    '2026-01-08 08:30:00', '2026-01-08 13:00:00',   0.00),
(5,  4, 1, 'Business registration',   '2026-01-10 09:30:00', '2026-01-10 16:00:00', 100.00),
(6,  2, 2, 'School requirement',      '2026-01-12 10:30:00', NULL,                   30.00),
(7,  1, 3, 'Employment requirement',  '2026-01-15 13:00:00', '2026-01-15 17:00:00',  50.00),
(8,  3, 2, 'Medical assistance',      '2026-01-17 14:00:00', NULL,                    0.00),
(14, 1, 2, 'Passport application',    '2026-02-02 09:15:00', '2026-02-02 11:00:00',  50.00),
(13, 3, 3, 'Burial assistance',       '2026-02-03 10:00:00', '2026-02-03 15:30:00',   0.00),
(4,  2, 2, 'Scholarship application', '2026-02-10 08:45:00', '2026-02-11 09:00:00',  30.00),
(1,  4, 1, 'Business renewal',        '2026-02-14 13:20:00', '2026-02-14 16:45:00', 100.00),
(7,  2, 4, 'Bank requirement',        '2026-02-20 10:10:00', '2026-02-20 14:00:00',  30.00),
(12, 1, 2, 'Employment requirement',  '2026-03-01 09:00:00', NULL,                   50.00),
(9,  3, 3, 'Medical assistance',      '2026-03-04 11:30:00', '2026-03-04 15:00:00',   0.00);
