-- Gabbai CRM Test Data Seed
-- Run this after database-cleanup.sql to add fresh test data

-- Insert test families
INSERT INTO families (family_name, address_line1, address_line2, city, state, zip_code, home_phone, email, status, notes) VALUES
('Cohen Family', '123 Main Street', NULL, 'Brooklyn', 'NY', '11201', '(718) 555-0101', 'cohen.family@email.com', 'active', 'Long-time members, very active in community'),
('Levy Family', '456 Oak Avenue', 'Apt 2B', 'Queens', 'NY', '11375', '(718) 555-0102', 'levy@email.com', 'active', 'New members as of last year'),
('Goldstein Family', '789 Park Place', NULL, 'Manhattan', 'NY', '10021', '(212) 555-0103', 'goldstein.home@email.com', 'active', NULL),
('Rosenberg Family', '321 Elm Street', NULL, 'Bronx', 'NY', '10461', '(718) 555-0104', 'rosenberg@email.com', 'active', 'Board members'),
('Friedman Family', '654 Maple Drive', NULL, 'Brooklyn', 'NY', '11215', '(718) 555-0105', 'friedman.family@email.com', 'active', NULL),
('Durantt Family', '100 Test Street', NULL, 'Brooklyn', 'NY', '11230', '(718) 555-1234', 'durantt@email.com', 'active', 'Test family for development');

-- Insert members for Cohen Family (ID: 1)
INSERT INTO members (family_id, first_name, last_name, hebrew_first_name, hebrew_last_name, birth_date, email, mobile_phone, gender, member_type, relationship_to_head) VALUES
(1, 'David', 'Cohen', 'דוד', 'כהן', '1975-03-15', 'david.cohen@email.com', '(718) 555-0201', 'male', 'adult', 'head'),
(1, 'Sarah', 'Cohen', 'שרה', 'כהן', '1977-07-22', 'sarah.cohen@email.com', '(718) 555-0202', 'female', 'adult', 'spouse'),
(1, 'Rachel', 'Cohen', 'רחל', 'כהן', '2005-11-08', 'rachel.cohen@email.com', '(718) 555-0203', 'female', 'child', 'child'),
(1, 'Jacob', 'Cohen', 'יעקב', 'כהן', '2008-04-20', NULL, NULL, 'male', 'child', 'child');

-- Insert members for Levy Family (ID: 2)
INSERT INTO members (family_id, first_name, last_name, hebrew_first_name, hebrew_last_name, birth_date, email, mobile_phone, gender, member_type, relationship_to_head) VALUES
(2, 'Michael', 'Levy', 'מיכאל', 'לוי', '1980-06-10', 'michael.levy@email.com', '(718) 555-0204', 'male', 'adult', 'head'),
(2, 'Rebecca', 'Levy', 'רבקה', 'לוי', '1982-09-25', 'rebecca.levy@email.com', '(718) 555-0205', 'female', 'adult', 'spouse'),
(2, 'Daniel', 'Levy', 'דניאל', 'לוי', '2010-12-15', NULL, NULL, 'male', 'child', 'child');

-- Insert members for Goldstein Family (ID: 3)
INSERT INTO members (family_id, first_name, last_name, hebrew_first_name, hebrew_last_name, birth_date, email, mobile_phone, gender, member_type, relationship_to_head) VALUES
(3, 'Abraham', 'Goldstein', 'אברהם', 'גולדשטיין', '1945-02-28', 'abraham.goldstein@email.com', '(212) 555-0206', 'male', 'adult', 'head'),
(3, 'Miriam', 'Goldstein', 'מרים', 'גולדשטיין', '1948-05-12', 'miriam.goldstein@email.com', NULL, 'female', 'adult', 'spouse');

-- Insert members for Durantt Family (ID: 6)
INSERT INTO members (family_id, first_name, last_name, hebrew_first_name, hebrew_last_name, birth_date, email, mobile_phone, gender, member_type, relationship_to_head, notes) VALUES
(6, 'Erick', 'Durantt', 'אריק', 'דורנט', '1985-01-01', 'erick@email.com', '(718) 555-9999', 'male', 'adult', 'head', 'Primary account holder'),
(6, 'Spouse', 'Durantt', NULL, NULL, '1987-06-15', 'spouse@email.com', '(718) 555-9998', 'female', 'adult', 'spouse', NULL),
(6, 'Child', 'Durantt', NULL, NULL, '2015-03-20', NULL, NULL, 'male', 'child', 'child', NULL);

-- Summary
SELECT 
    'Data Seeded Successfully!' as status,
    (SELECT COUNT(*) FROM families) as total_families,
    (SELECT COUNT(*) FROM members) as total_members;