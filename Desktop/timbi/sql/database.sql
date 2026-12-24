CREATE DATABASE IF NOT EXISTS timbi_moto CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE timbi_moto;

-- Table des utilisateurs (passagers et taxis-motards)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    telephone VARCHAR(20) NOT NULL UNIQUE,
    mot_de_passe VARCHAR(255) NOT NULL,
    role ENUM('passager', 'conducteur') NOT NULL DEFAULT 'passager',
    plaque_moto VARCHAR(30) DEFAULT NULL,
    disponible TINYINT(1) DEFAULT 1,
    date_inscription TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table des courses
CREATE TABLE courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    passager_id INT DEFAULT NULL,
    conducteur_id INT DEFAULT NULL,
    depart VARCHAR(100) NOT NULL,
    destination VARCHAR(100) NOT NULL,
    telephone_client VARCHAR(20) NOT NULL,
    prix INT NOT NULL,
    commission INT NOT NULL,
    statut ENUM('en_attente', 'acceptee', 'en_cours', 'terminee', 'annulee') DEFAULT 'en_attente',
    date_course TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (passager_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (conducteur_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Table des avis et notes
CREATE TABLE avis (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom_client VARCHAR(100) NOT NULL,
    note TINYINT NOT NULL CHECK (note BETWEEN 1 AND 5),
    commentaire TEXT NOT NULL,
    date_avis TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
