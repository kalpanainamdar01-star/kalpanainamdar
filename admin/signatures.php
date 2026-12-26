<?php
declare(strict_types=1);
require __DIR__ . '/../api/lib.php';

const MAX_FAILS = 5;
const LOCK_SECONDS = 900;

header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');

session_set_cookie_params([
    'httponly' => true,
    'samesite' => 'Strict',
    'secure'   => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
]);
session_start();
$_SESSION['csrf'] = $_SESSION['csrf'] ?? bin2hex(random_bytes(16));

function h(string $s): string
{
    return htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
}

$hash  = is_file(PASS_FILE) ? (string) (require PASS_FILE) : '';
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && hash_equals($_SESSION['csrf'], (string) ($_POST['csrf'] ?? ''))) {
    if (isset($_POST['logout'])) {
        $_SESSION = [];
        session_destroy();
        header('Location: signatures.php');
        exit;
    }
    if ($hash !== '') {
        $file  = DATA_DIR . '/throttle.json';
        $fails = is_file($file) ? (array) json_decode((string) file_get_contents($file), true) : [];
        $fails = array_filter($fails, function ($f) { return $f['at'] > time() - LOCK_SECONDS; });
        $key   = ip_key();
        $count = $fails[$key]['n'] ?? 0;
        if ($count >= MAX_FAILS) {
            $error = 'Bahut zyada galat koshish. 15 minute baad try karein.';
        } elseif (password_verify((string) ($_POST['password'] ?? ''), $hash)) {
            session_regenerate_id(true);
            $_SESSION['signed_in'] = true;
            header('Location: signatures.php');
            exit;
        } else {
            $fails[$key] = ['n' => $count + 1, 'at' => time()];
            file_put_contents($file, json_encode($fails), LOCK_EX);
            $error = 'Password galat hai.';
        }
    }
}

$signedIn = $hash !== '' && !empty($_SESSION['signed_in']);
$rows = $signedIn ? array_reverse(read_signatures()) : [];
$columns = ['time' => 'Date (UTC)', 'name' => 'Name', 'email' => 'Email', 'country' => 'Country', 'phone' => 'Phone', 'message' => 'Message'];

if ($signedIn && isset($_GET['csv'])) {
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="signatures-' . gmdate('Y-m-d') . '.csv"');
    $out = fopen('php://output', 'w');
    fwrite($out, "\xEF\xBB\xBF"); // so Excel reads Hindi correctly
    fputcsv($out, array_values($columns));
    foreach ($rows as $row) {
        $line = [];
        foreach ($columns as $key => $label) {
            $v = (string) ($row[$key] ?? '');
            // stop spreadsheet apps from running a visitor's text as a formula
            $line[] = preg_match('/^[=+\-@]/', $v) ? "'" . $v : $v;
        }
        fputcsv($out, $line);
    }
    exit;
}
?>
<!DOCTYPE html>
<html lang="en" data-bs-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>Signatures | Admin — Kalpana Inamdar</title>
  <link rel="icon" href="../assets/img/kalpana-favicon.png" type="image/png">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH" crossorigin="anonymous">
</head>
<body>
<main class="container py-4">
<?php if ($hash === ''): ?>
  <h1 class="h4">Password abhi set nahi hai</h1>
  <p>Apne computer par site folder mein <code>php api/set-password.php</code> chalayein, phir <code>api/data/admin.php</code> server par upload karein.</p>
<?php elseif (!$signedIn): ?>
  <form method="post" class="col-sm-8 col-md-5 col-lg-4 mx-auto mt-5">
    <h1 class="h4 mb-3">Petition Signatures</h1>
    <?php if ($error !== ''): ?><div class="alert alert-danger"><?= h($error) ?></div><?php endif; ?>
    <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
    <label for="password" class="form-label">Password</label>
    <input type="password" class="form-control mb-3" id="password" name="password" required autocomplete="current-password">
    <button type="submit" class="btn btn-warning w-100">Login</button>
  </form>
<?php else: ?>
  <div class="d-flex flex-wrap gap-2 align-items-center justify-content-between mb-3">
    <h1 class="h4 mb-0">Petition Signatures: <?= count($rows) ?></h1>
    <div class="d-flex gap-2">
      <a class="btn btn-warning btn-sm" href="signatures.php?csv=1">Download CSV (Excel)</a>
      <a class="btn btn-outline-secondary btn-sm" href="index.html">Dashboard</a>
      <form method="post">
        <input type="hidden" name="csrf" value="<?= h($_SESSION['csrf']) ?>">
        <button type="submit" name="logout" value="1" class="btn btn-outline-secondary btn-sm">Logout</button>
      </form>
    </div>
  </div>
  <?php if (!$rows): ?>
    <p>Abhi tak koi signature nahi aaya.</p>
  <?php else: ?>
    <div class="table-responsive">
      <table class="table table-striped table-sm align-middle">
        <thead><tr><?php foreach ($columns as $label): ?><th><?= h($label) ?></th><?php endforeach; ?></tr></thead>
        <tbody>
        <?php foreach ($rows as $row): ?>
          <tr><?php foreach ($columns as $key => $label): ?><td><?= h((string) ($row[$key] ?? '')) ?></td><?php endforeach; ?></tr>
        <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  <?php endif; ?>
<?php endif; ?>
</main>
</body>
</html>
