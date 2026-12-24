<?php
session_start();
header('Content-Type: application/json');
require_once '../config/db.php';

$data = json_decode(file_get_contents('php://input'), true);

$depart = trim($data['depart'] ?? '');
$destination = trim($data['destination'] ?? '');
$telephone = trim($data['telephone'] ?? '');
$prix = (int)($data['prix'] ?? 0);

if ($depart === '' || $destination === '' || $telephone === '' || $prix <= 0) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Données invalides.']);
    exit;
}

$commission = (int) round($prix * 0.10);
$passager_id = $_SESSION['user_id'] ?? null;

$stmt = $pdo->prepare(
    "INSERT INTO courses (passager_id, depart, destination, telephone_client, prix, commission) VALUES (?, ?, ?, ?, ?, ?)"
);
$stmt->execute([$passager_id, $depart, $destination, $telephone, $prix, $commission]);

echo json_encode([
    'ok' => true,
    'course_id' => $pdo->lastInsertId(),
    'message' => 'Course enregistrée avec succès.'
]);
