<?php
// En local (MySQL standard) — à remplacer par les identifiants InfinityFree / Alwaysdata lors du déploiement
$host = 'sql108.infinityfree.com';
$dbname = 'timbi_moto';
$user = 'if0_43765513';
$pass = 'F1VbNPpspI';

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $user,
        $pass,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]
    );
} catch (PDOException $e) {
    die("Erreur de connexion à la base de données : " . $e->getMessage());
}
