<?php
declare(strict_types=1);
require __DIR__ . '/lib.php';

const MAX_PER_HOUR = 10;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function reply(int $status, bool $ok, string $message): void
{
    http_response_code($status);
    echo json_encode(['ok' => $ok, 'message' => $message]);
    exit;
}

function field(string $name, int $max): string
{
    $v = $_POST[$name] ?? '';
    if (!is_string($v) || !mb_check_encoding($v, 'UTF-8')) {
        return '';
    }
    $v = trim((string) preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $v));
    return mb_substr($v, 0, $max);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    reply(405, false, 'Method not allowed.');
}

// Honeypot: bots fill it, people never see it.
if (field('website', 100) !== '') {
    reply(200, true, 'Thank you.');
}

$name    = field('fullName', 80);
$email   = mb_strtolower(field('email', 120));
$country = field('country', 60);
$phone   = field('phone', 30);
$message = field('message', 600);

if (mb_strlen($name) < 2 || mb_strlen($country) < 2 || !filter_var($email, FILTER_VALIDATE_EMAIL) || field('consent', 5) === '') {
    reply(422, false, 'Please fill in your name, a valid email and your country, and tick the consent box.');
}

$failed = 'Your signature could not be saved. Please try again later.';
if (!ensure_data_dir() || !($fh = fopen(SIG_FILE, 'c+'))) {
    reply(500, false, $failed);
}
flock($fh, LOCK_EX);
$raw  = (string) stream_get_contents($fh);
$ip   = ip_key();
$hour = time() - 3600;
$recent = 0;
foreach (parse_signatures($raw) as $row) {
    if ($row['email'] === $email) {
        reply(200, true, 'This email has already signed the petition. Thank you!');
    }
    if ($row['ip'] === $ip && strtotime($row['time']) > $hour) {
        $recent++;
    }
}
if ($recent >= MAX_PER_HOUR) {
    reply(429, false, 'Too many signatures from this connection. Please try again in an hour.');
}

$record = json_encode([
    'time'    => gmdate('c'),
    'name'    => $name,
    'email'   => $email,
    'country' => $country,
    'phone'   => $phone,
    'message' => $message,
    'ip'      => $ip,
], JSON_UNESCAPED_UNICODE);

$add = ($raw === '' ? GUARD : '') . $record . "\n";
fseek($fh, 0, SEEK_END);
if (fwrite($fh, $add) !== strlen($add) || !fflush($fh)) {
    reply(500, false, $failed);
}
flock($fh, LOCK_UN);
fclose($fh);

reply(200, true, 'Thank you for supporting electoral rights! Your signature has been recorded.');
