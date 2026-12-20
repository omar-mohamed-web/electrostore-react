<?php
// Catalog. GET = public list. POST (staff) actions: create, update, archive, restore
require __DIR__ . '/config.php';

$in = input();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    if (!empty($_GET['all'])) {
        require_staff();
        $rows = db()->query('SELECT * FROM products ORDER BY archived, id')->fetchAll();
    } else {
        $rows = db()->query('SELECT * FROM products WHERE archived = 0 ORDER BY id')->fetchAll();
    }
    foreach ($rows as &$r) { $r['id'] = (int)$r['id']; $r['price'] = (float)$r['price']; $r['stock'] = (int)$r['stock']; $r['archived'] = (int)$r['archived']; }
    out(['ok' => true, 'products' => $rows]);
}

require_staff();
$action = $in['action'] ?? '';

function validate_product(array $in, bool $partial): array {
    $f = []; $err = [];
    if (!$partial || isset($in['name'])) {
        $n = clean((string)($in['name'] ?? ''));
        if (!preg_match('/^[\p{L}\p{N} .\'\-+\/()]{2,100}$/u', $n)) $err['name'] = 'Name must be 2-100 characters.'; else $f['name'] = $n;
    }
    if (!$partial || isset($in['category'])) {
        if (!in_array($in['category'] ?? '', CATEGORIES, true)) $err['category'] = 'Choose a valid category.'; else $f['category'] = $in['category'];
    }
    if (!$partial || isset($in['price'])) {
        $p = $in['price'] ?? '';
        if (!is_numeric($p) || (float)$p <= 0 || (float)$p > 1000000 || !preg_match('/^\d+(\.\d{1,2})?$/', (string)$p)) $err['price'] = 'Price must be a positive number (max 2 decimals).';
        else $f['price'] = (float)$p;
    }
    if (!$partial || isset($in['stock'])) {
        $s = $in['stock'] ?? '';
        if (!preg_match('/^\d{1,6}$/', (string)$s)) $err['stock'] = 'Stock must be a whole number, 0 or more.'; else $f['stock'] = (int)$s;
    }
    if (!$partial || isset($in['image'])) {
        $img = trim((string)($in['image'] ?? ''));
        if ($img !== '' && !preg_match('#^https?://\S{3,480}$#i', $img)) $err['image'] = 'Image must be an http(s) link.'; else $f['image'] = $img;
    }
    if ($err) fail('Please fix the highlighted fields.', 422, $err);
    return $f;
}

if ($action === 'create') {
    $f = validate_product($in, false);
    $st = db()->prepare('INSERT INTO products (name,category,price,stock,image) VALUES (?,?,?,?,?)');
    $st->execute([$f['name'], $f['category'], $f['price'], $f['stock'], $f['image']]);
    out(['ok' => true, 'id' => (int)db()->lastInsertId()], 201);
}

$id = (int)($in['id'] ?? 0);
$st = db()->prepare('SELECT id FROM products WHERE id = ?');
$st->execute([$id]);
if (!$st->fetch()) fail('Product not found.', 404);

if ($action === 'update') {
    $f = validate_product($in, true);
    if (!$f) fail('Nothing to update.');
    $sets = []; $vals = [];
    foreach ($f as $k => $v) { $sets[] = "$k = ?"; $vals[] = $v; }   // keys come from validate_product, never from the client
    $vals[] = $id;
    db()->prepare('UPDATE products SET ' . implode(',', $sets) . ' WHERE id = ?')->execute($vals);
    out(['ok' => true]);
}
if ($action === 'archive' || $action === 'restore') {
    db()->prepare('UPDATE products SET archived = ? WHERE id = ?')->execute([$action === 'archive' ? 1 : 0, $id]);
    out(['ok' => true]);
}
fail('Unknown action', 404);
