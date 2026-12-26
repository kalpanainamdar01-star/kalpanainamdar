<?php
// Run on your own computer:  php api/set-password.php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require __DIR__ . '/lib.php';

echo "Signatures page ke liye naya password likhein (kam se kam 10 characters): ";
$password = rtrim((string) fgets(STDIN), "\r\n");
if (strlen($password) < 10) {
    echo "Password chhota hai. Kuch save nahi hua.\n";
    exit(1);
}
if (!ensure_data_dir()) {
    echo "api/data folder nahi ban paya.\n";
    exit(1);
}
$hash = password_hash($password, PASSWORD_DEFAULT);
file_put_contents(PASS_FILE, "<?php return " . var_export($hash, true) . ";\n");
echo "Password set ho gaya. Ab api/data/admin.php ko server par bhi upload karein.\n";
