<?php
session_start();
require_once 'config/db.php';

$erreur = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $telephone = trim($_POST['telephone'] ?? '');
    $mot_de_passe = $_POST['mot_de_passe'] ?? '';

    $stmt = $pdo->prepare("SELECT * FROM users WHERE telephone = ?");
    $stmt->execute([$telephone]);
    $user = $stmt->fetch();

    if ($user && password_verify($mot_de_passe, $user['mot_de_passe'])) {
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['user_nom'] = $user['nom'];
        $_SESSION['user_role'] = $user['role'];
        $_SESSION['user_tel'] = $user['telephone'];

        header('Location: index.php');
        exit;
    } else {
        $erreur = "Numéro de téléphone ou mot de passe incorrect.";
    }
}
?>
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Connexion — Timbi Moto</title>
  <link rel="stylesheet" href="css/style.css">
</head>
<body class="section-alt">
  <div class="container" style="max-width: 440px; padding: 60px 0;">
    <div class="card">
      <h2 style="margin-bottom: 6px;">Connexion</h2>
      <p class="muted" style="margin-bottom: 16px;">Accédez à votre espace Timbi Moto</p>

      <?php if ($erreur): ?>
        <p class="text-danger" style="font-weight: 700; margin-bottom: 12px;">
          <?= htmlspecialchars($erreur) ?>
        </p>
      <?php endif; ?>

      <form method="POST" action="connexion.php">
        <label for="telephone">Numéro de téléphone</label>
        <input type="tel" id="telephone" name="telephone" placeholder="Ex : 620 00 00 00" required>

        <label for="mot_de_passe">Mot de passe</label>
        <input type="password" id="mot_de_passe" name="mot_de_passe" placeholder="••••••••" required>

        <button type="submit" class="btn btn-primary btn-full">Se connecter</button>
      </form>

      <p class="muted" style="margin-top: 16px; text-align: center;">
        Pas encore inscrit ? <a href="inscription.php">Créer un compte</a><br>
        <a href="index.html">← Retour à l'accueil</a>
      </p>
    </div>
  </div>
</body>
</html>
