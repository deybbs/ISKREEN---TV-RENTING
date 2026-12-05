<?php
// Shared helpers: MySQL connection, JSON replies, and the logged-in user.

declare(strict_types=1);

function config(): array {
    static $cfg = null;
    if ($cfg === null) {
        $file = __DIR__ . '/config.php';
        if (!is_file($file)) {
            throw new RuntimeException('Missing api/config.php. Copy api/config.example.php to api/config.php and add your MySQL password.');
        }
        $cfg = require $file;
        date_default_timezone_set($cfg['timezone'] ?? 'Asia/Manila');
    }
    return $cfg;
}

/** Connect to MySQL. Pass $withDb = false to connect before the database exists (used by setup). */
function db(bool $withDb = true): PDO {
    static $pdo = null;
    if ($withDb && $pdo) return $pdo;
    $c = config();
    $dsn = "mysql:host={$c['db_host']};port={$c['db_port']};charset=utf8mb4" . ($withDb ? ";dbname={$c['db_name']}" : '');
    $conn = new PDO($dsn, $c['db_user'], $c['db_pass'], [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
    // Keep MySQL's clock in the same time zone as PHP (Philippines time).
    $offset = (new DateTime('now'))->format('P');
    $conn->exec("SET time_zone = '$offset'");
    if ($withDb) $pdo = $conn;
    return $conn;
}

function reply(array $data, int $code = 200): never {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function fail(string $message, int $code = 400): never {
    reply(['error' => $message], $code);
}

function body(): array {
    $data = json_decode(file_get_contents('php://input') ?: '[]', true);
    return is_array($data) ? $data : [];
}

function str(array $in, string $key): string {
    return trim((string)($in[$key] ?? ''));
}

function start_session(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    session_name('ISKREENSESSID');
    // On an HTTPS host the login cookie is only ever sent over HTTPS.
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
          || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
    session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax', 'path' => '/', 'secure' => $https]);
    session_start();
}

/** The logged-in, approved user, or null. */
function current_user(): ?array {
    start_session();
    if (empty($_SESSION['uid'])) return null;
    $st = db()->prepare('SELECT * FROM users WHERE id = ? AND status = "approved"');
    $st->execute([$_SESSION['uid']]);
    return $st->fetch() ?: null;
}

function require_user(): array {
    $u = current_user();
    if (!$u) fail('Please log in again.', 401);
    return $u;
}

function require_admin(): array {
    $u = require_user();
    if ($u['role'] !== 'admin') fail('Only the Admin can do that.', 403);
    return $u;
}

function notify(int $userId, string $message): void {
    db()->prepare('INSERT INTO notifications (user_id, message) VALUES (?, ?)')->execute([$userId, $message]);
}

// Formatting used in notification messages
function nice_date(string $ymd): string { return date('M j, Y', strtotime($ymd)); }
function nice_time(string $hm): string  { return date('g:i A', strtotime($hm)); }
function peso(int $n): string            { return '₱' . number_format($n); }
