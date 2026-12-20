<?php
// Dashboard totals (staff only)
require __DIR__ . '/config.php';
require_staff();
$pdo = db();

$status = array_fill_keys(STATUSES, 0);
foreach ($pdo->query('SELECT status, COUNT(*) c FROM orders GROUP BY status') as $r) $status[$r['status']] = (int)$r['c'];

out([
    'ok' => true,
    'revenue'        => (float)$pdo->query('SELECT COALESCE(SUM(total),0) FROM orders')->fetchColumn(),
    'orders'         => array_sum($status),
    'customers'      => (int)$pdo->query("SELECT COUNT(*) FROM users WHERE role='customer'")->fetchColumn(),
    'products'       => (int)$pdo->query('SELECT COUNT(*) FROM products WHERE archived = 0')->fetchColumn(),
    'archived'       => (int)$pdo->query('SELECT COUNT(*) FROM products WHERE archived = 1')->fetchColumn(),
    'low_stock'      => (int)$pdo->query('SELECT COUNT(*) FROM products WHERE archived = 0 AND stock <= 5')->fetchColumn(),
    'by_status'      => $status,
]);
