<?php
// Shared configuration + helper functions for every API endpoint.
declare(strict_types=1);

define('DB_HOST', getenv('ES_DB_HOST') ?: '127.0.0.1');
define('DB_NAME', getenv('ES_DB_NAME') ?: 'electrostore');
define('DB_USER', getenv('ES_DB_USER') ?: 'root');
define('DB_PASS', getenv('ES_DB_PASS') ?: '');

const STATUSES   = ['Pending', 'Processing', 'Shipped', 'Delivered'];
const CATEGORIES = ['Phones', 'Laptops', 'Accessories', 'Wearables'];

// Regular expressions shared by all server-side validation.
const RE_NAME     = '/^[\p{L} .\'-]{2,60}$/u';
const RE_PHONE    = '/^(\+20|0)?1[0125][0-9]{8}$/';
const RE_PASSWORD = '/^(?=.*[A-Za-z])(?=.*\d).{8,64}$/';
const RE_EXPIRY   = '/^(0[1-9]|1[0-2])\/(\d{2})$/';
const RE_CVV      = '/^\d{3,4}$/';

session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax', 'path' => '/']);
session_start();

function db(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        try {
            $pdo = new PDO('mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4', DB_USER, DB_PASS, [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]);
        } catch (PDOException $e) {
            fail('Database connection failed. Check api/config.php and that MySQL is running.', 500);
        }
    }
    return $pdo;
}

function out($data, int $code = 200): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function fail(string $message, int $code = 400, array $fields = []): void {
    out(['ok' => false, 'error' => $message, 'fields' => (object)$fields], $code);
}

// Reads the JSON body. POST requests must be JSON, which blocks plain cross-site form posts (CSRF).
function input(): array {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') return $_GET;
    if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) fail('Content-Type must be application/json', 415);
    $data = json_decode(file_get_contents('php://input') ?: '', true);
    if (!is_array($data)) fail('Invalid JSON body');
    return $data;
}

function current_user(): ?array {
    if (empty($_SESSION['uid'])) return null;
    $st = db()->prepare('SELECT id, full_name, email, phone, role FROM users WHERE id = ?');
    $st->execute([$_SESSION['uid']]);
    return $st->fetch() ?: null;
}

function require_login(): array {
    $u = current_user();
    if (!$u) fail('Please log in first.', 401);
    return $u;
}

function require_staff(): array {
    $u = require_login();
    if ($u['role'] !== 'staff') fail('Staff access only.', 403);
    return $u;
}

function clean(string $s): string { return trim(preg_replace('/\s+/u', ' ', $s)); }

function luhn(string $num): bool {
    $sum = 0; $alt = false;
    for ($i = strlen($num) - 1; $i >= 0; $i--) {
        $d = (int)$num[$i];
        if ($alt) { $d *= 2; if ($d > 9) $d -= 9; }
        $sum += $d; $alt = !$alt;
    }
    return $sum % 10 === 0;
}
