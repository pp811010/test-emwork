
CREATE TABLE drug_allergies (
    id INT PRIMARY KEY AUTO_INCREMENT,
    patient_id INT NOT NULL,
    drug_id INT NOT NULL,
    symptoms TEXT, 
    UNIQUE(patient_id, drug_id)
);


CREATE TABLE prescriptions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    drug_id INT NOT NULL,
    prescribed_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    override_reason TEXT 
);

DELIMITER //    
CREATE TRIGGER prevent_allergic_drug_insert
BEFORE INSERT ON prescriptions
FOR EACH ROW
BEGIN
    DECLARE is_allergic INT DEFAULT 0;
    
    SELECT COUNT(*) INTO is_allergic 
    FROM drug_allergies 
    WHERE patient_id = NEW.patient_id AND drug_id = NEW.drug_id;
    
    IF is_allergic > 0 AND NEW.override_reason IS NULL THEN
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = 'FATAL ERROR: Patient is allergic to this drug! An override reason is required.';
    END IF;
END;
//

DELIMITER ;