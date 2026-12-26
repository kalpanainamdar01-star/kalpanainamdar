<?php
declare(strict_types=1);

const DATA_DIR  = __DIR__ . '/data';
const SIG_FILE  = DATA_DIR . '/signatures.php';
const PASS_FILE = DATA_DIR . '/admin.php';
const GUARD     = "<?php exit; ?>\n"; // first line: the file prints nothing if opened by URL

function ensure_data_dir(): bool
{
    if (!is_dir(DATA_DIR) && !mkdir(DATA_DIR, 0750, true)) {
        return false;
    }
    $deny = DATA_DIR . '/.htaccess';
    if (!is_file($deny)) {
        file_put_contents($deny, "Require all denied\n");
    }
    return true;
}

function ip_key(): string
{
    return substr(hash('sha256', __DIR__ . '|' . ($_SERVER['REMOTE_ADDR'] ?? '')), 0, 16);
}

function parse_signatures(string $raw): array
{
    $rows = [];
    foreach (explode("\n", $raw) as $line) {
        $row = json_decode($line, true);
        if (is_array($row)) {
            $rows[] = $row;
        }
    }
    return $rows;
}

function read_signatures(): array
{
    return is_file(SIG_FILE) ? parse_signatures((string) file_get_contents(SIG_FILE)) : [];
}
