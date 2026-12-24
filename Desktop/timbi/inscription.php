<?php
session_start();
require_once 'config/db.php';

$message = '';
$type = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $nom = trim($_POST['nom'] ?? '');
    $telephone = trim($_POST['telephone'] ?? '');
    $mot_de_passe = $_POST['mot_de_passe'] ?? '';
    $role = $_POST['role'] ?? 'passager';
    $plaque = trim($_POST['plaque_moto'] ?? '') ?: null;

    if ($nom === '' || $telephone === '' || strlen($mot_de_passe) < 4) {
        $message = "Veuillez remplir tous les champs (mot de passe d'au moins 4 caractères).";
        $type = 'error';
    } else {
        // Vérifier si le numéro existe déjà
        $check = $pdo->prepare("SELECT id FROM users WHERE telephone = ?");
        $check->execute([$telephone]);

        if ($check->fetch()) {
            $message = "Ce numéro de téléphone est déjà inscrit.";
            $type = 'error';
        } else {
            $hash = password_hash($mot_de_passe, PASSWORD_DEFAULT);
            $stmt = $pdo->prepare(
                "INSERT INTO users (nom, telephone, mot_de_passe, role, plaque_moto) VALUES (?, ?, ?, ?, ?)"
            );
            $stmt->execute([$nom, $telephone, $hash, $role, $role === 'conducteur' ? $plaque : null]);

            $message = "Inscription réussie ! Vous pouvez maintenant vous connecter.";
            $type = 'success';
        }
    }
}
?>
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Inscription — Timbi Moto</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body class="section-alt">
  <div class="container" style="max-width: 460px; padding: 60px 0;">
    <div class="card">
      <h2 style="margin-bottom: 6px;">Créer un compte</h2>
      <p class="muted" style="margin-bottom: 16px;">Rejoignez la plateforme Timbi Moto</p>

      <?php if ($message): ?>
        <p class="<?= $type === 'success' ? 'text-green' : 'text-danger' ?>" style="font-weight: 700; margin-bottom: 12px;">
          <?= htmlspecialchars($message) ?>
        </p>
      <?php endif; ?>

      <form method="POST" action="inscription.php">
        <label for="role">Je suis :</label>
        <select id="role" name="role" onchange="document.getElementById('plaqueBox').style.display = this.value === 'conducteur' ? 'block' : 'none';">
          <option value="passager">Passager</option>
          <option value="conducteur">Taxi-motard (Conducteur)</option>
        </select>

        <label for="nom">Nom complet</label>
        <input type="text" id="nom" name="nom" placeholder="Ex : Mamadou Diallo" required>

        <label for="telephone">Numéro de téléphone</label>
        <input type="tel" id="telephone" name="telephone" placeholder="Ex : 620 00 00 00" required>

        <div id="plaqueBox" style="display: none;">
          <label for="plaque_moto">Plaque / Modèle de moto</label>
          <input type="text" id="plaque_moto" name="plaque_moto" placeholder="Ex : TVS - TM-204">
        </div>

        <label for="mot_de_passe">Mot de passe</label>
        <input type="password" id="mot_de_passe" name="mot_de_passe" placeholder="••••••••" required>

        <button type="submit" class="btn btn-primary btn-full">S'inscrire</button>
      </form>

      <p class="muted" style="margin-top: 16px; text-align: center;">
        Déjà un compte ? <a href="connexion.php">Se connecter</a><br>
        <a href="index.html">← Retour à l'accueil</a>
      </p>
    </div>
  </div>
</body>
</html>
