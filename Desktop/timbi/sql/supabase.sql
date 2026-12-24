-- Script SQL pour Supabase (PostgreSQL)
-- À exécuter dans Supabase -> SQL Editor -> New query -> Run

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    nom TEXT NOT NULL,
    telephone TEXT NOT NULL UNIQUE,
    mot_de_passe TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'passager',
    plaque_moto TEXT DEFAULT NULL,
    disponible BOOLEAN DEFAULT true,
    date_inscription TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS courses (
    id BIGSERIAL PRIMARY KEY,
    passager_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    conducteur_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    depart TEXT NOT NULL,
    destination TEXT NOT NULL,
    telephone_client TEXT NOT NULL,
    prix INTEGER NOT NULL,
    commission INTEGER NOT NULL,
    statut TEXT DEFAULT 'en_attente',
    date_course TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

CREATE TABLE IF NOT EXISTS avis (
    id BIGSERIAL PRIMARY KEY,
    nom_client TEXT NOT NULL,
    note INTEGER CHECK (note BETWEEN 1 AND 5),
    commentaire TEXT NOT NULL,
    date_avis TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Politiques RLS simples pour permettre les opérations depuis le frontend (à affiner en production)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE avis ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read/write users" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read/write courses" ON courses FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow public read/write avis" ON avis FOR ALL USING (true) WITH CHECK (true);
