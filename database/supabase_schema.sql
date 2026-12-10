-- ============================================================
-- BARANGAY SAN RAFAEL DOCUMENT SERVICES AND RESIDENT RECORDS SYSTEM
-- PostgreSQL Schema for Supabase
-- Converted from MySQL to PostgreSQL
-- ============================================================

-- ------------------------------------------------------------
-- 1. ZONE
-- ------------------------------------------------------------
CREATE TABLE zone (
    zone_id   INT NOT NULL,
    leader_id INT NULL,

    PRIMARY KEY (zone_id),
    CONSTRAINT uq_zone_leader UNIQUE (leader_id)
);

-- ------------------------------------------------------------
-- 2. HOUSEHOLD
-- ------------------------------------------------------------
CREATE TABLE household (
    house_no    SERIAL PRIMARY KEY,
    street_name VARCHAR(100) NOT NULL,
    zone_id     INT NOT NULL,

    CONSTRAINT fk_household_zone
        FOREIGN KEY (zone_id) REFERENCES zone (zone_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
);

-- ------------------------------------------------------------
-- 3. RESIDENT
-- ------------------------------------------------------------
CREATE TABLE resident (
    resident_id  SERIAL PRIMARY KEY,
    first_name   VARCHAR(50)  NOT NULL,
    last_name    VARCHAR(50)  NOT NULL,
    birth_date   DATE         NOT NULL,
    sex          VARCHAR(10)  NOT NULL,
    civil_status VARCHAR(15)  NOT NULL,
    contact_no   VARCHAR(15)  NULL,
    house_no     INT NOT NULL,

    CONSTRAINT fk_resident_household
        FOREIGN KEY (house_no) REFERENCES household (house_no)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CONSTRAINT chk_resident_sex
        CHECK (sex IN ('Male', 'Female')),

    CONSTRAINT chk_resident_civil_status
        CHECK (civil_status IN ('Single', 'Married', 'Widowed', 'Separated'))
);

-- ------------------------------------------------------------
-- 4. DOCUMENT_TYPE
-- ------------------------------------------------------------
CREATE TABLE document_type (
    doctype_id   SERIAL PRIMARY KEY,
    doctype_name VARCHAR(50)   NOT NULL,
    fee          DECIMAL(8,2)  NOT NULL DEFAULT 0.00,

    CONSTRAINT uq_doctype_name UNIQUE (doctype_name),
    CONSTRAINT chk_doctype_fee CHECK (fee >= 0)
);

-- ------------------------------------------------------------
-- 5. OFFICIAL
-- ------------------------------------------------------------
CREATE TABLE official (
    official_id SERIAL PRIMARY KEY,
    resident_id INT NOT NULL,
    position    VARCHAR(20)  NOT NULL,

    CONSTRAINT uq_official_resident UNIQUE (resident_id),

    CONSTRAINT fk_official_resident
        FOREIGN KEY (resident_id) REFERENCES resident (resident_id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CONSTRAINT chk_official_position
        CHECK (position IN ('Captain', 'Kagawad', 'Secretary', 'Treasurer'))
);

-- ------------------------------------------------------------
-- 6. DOCUMENT_REQUEST (Major Table - Full CRUD)
-- ------------------------------------------------------------
CREATE TABLE document_request (
    request_id   SERIAL PRIMARY KEY,
    resident_id  INT NOT NULL,
    doctype_id   INT NOT NULL,
    official_id  INT NOT NULL,
    purpose      VARCHAR(100) NOT NULL,
    requested_at TIMESTAMP NOT NULL DEFAULT NOW(),
    released_at  TIMESTAMP NULL,
    amount_paid  DECIMAL(8,2) NOT NULL DEFAULT 0.00,
    updated_at   TIMESTAMP NOT NULL DEFAULT NOW(),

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
);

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

-- ------------------------------------------------------------
-- 9. ROW LEVEL SECURITY - Lock tables from Supabase's public Data API
-- Express still has full access
-- ------------------------------------------------------------
ALTER TABLE zone ENABLE ROW LEVEL SECURITY;
ALTER TABLE household ENABLE ROW LEVEL SECURITY;
ALTER TABLE resident ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_type ENABLE ROW LEVEL SECURITY;
ALTER TABLE official ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_request ENABLE ROW LEVEL SECURITY;
