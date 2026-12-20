<?php
// Orders. GET = my orders (or all with ?all=1 for staff). POST actions: place, status (staff)
require __DIR__ . '/config.php';

$in = input();
$pdo = db();

function load_orders(PDO $pdo, string $where, array $args): array {
    $st = $pdo->prepare("SELECT o.*, u.full_name AS customer, u.email AS customer_email FROM orders o JOIN users u ON u.id = o.user_id $where ORDER BY o.id DESC");
    $st->execute($args);
    $orders = $st->fetchAll();
    if (!$orders) return [];
    $ids = array_map(fn($o) => (int)$o['id'], $orders);
    $in = implode(',', $ids); // integers only
    $items = $pdo->query("SELECT order_id, product_id, product_name, unit_price, quantity FROM order_items WHERE order_id IN ($in)")->fetchAll();
    $by = [];
    foreach ($items as $i) { $by[$i['order_id']][] = ['product_id' => (int)$i['product_id'], 'name' => $i['product_name'], 'price' => (float)$i['unit_price'], 'quantity' => (int)$i['quantity']]; }
    foreach ($orders as &$o) { $o['id'] = (int)$o['id']; $o['total'] = (float)$o['total']; $o['items'] = $by[$o['id']] ?? []; unset($o['user_id']); }
    return $orders;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $u = require_login();
    if (!empty($_GET['all'])) { require_staff(); out(['ok' => true, 'orders' => load_orders($pdo, '', [])]); }
    out(['ok' => true, 'orders' => load_orders($pdo, 'WHERE o.user_id = ?', [$u['id']])]);
}

$action = $in['action'] ?? '';

if ($action === 'status') {
    require_staff();
    $id = (int)($in['id'] ?? 0);
    $new = $in['status'] ?? '';
    if (!in_array($new, STATUSES, true)) fail('Invalid status.');
    $st = $pdo->prepare('SELECT status, payment_method FROM orders WHERE id = ?');
    $st->execute([$id]);
    $o = $st->fetch();
    if (!$o) fail('Order not found.', 404);
    // Orders may only move one step forward: Pending > Processing > Shipped > Delivered.
    if (array_search($new, STATUSES, true) !== array_search($o['status'], STATUSES, true) + 1) fail('Orders can only move one step forward.', 409);
    // Cash on Delivery is considered paid once delivered.
    $pay = ($new === 'Delivered' && $o['payment_method'] === 'COD') ? ", payment_status = 'Paid'" : '';
    $pdo->prepare("UPDATE orders SET status = ? $pay WHERE id = ?")->execute([$new, $id]);
    out(['ok' => true]);
}

if ($action !== 'place') fail('Unknown action', 404);

$u = require_login();
if ($u['role'] !== 'customer') fail('Staff accounts cannot place orders.', 403);

$name    = clean((string)($in['ship_name'] ?? ''));
$phone   = preg_replace('/[\s-]/', '', (string)($in['ship_phone'] ?? ''));
$address = clean((string)($in['ship_address'] ?? ''));
$method  = $in['payment_method'] ?? '';
$cart    = $in['items'] ?? [];
$err = [];
if (!preg_match(RE_NAME, $name))                  $err['ship_name']    = 'Enter the receiver name.';
if (!preg_match(RE_PHONE, $phone))                $err['ship_phone']   = 'Enter a valid Egyptian mobile number.';
if (mb_strlen($address) < 10 || mb_strlen($address) > 255) $err['ship_address'] = 'Enter a full address (10-255 characters).';
if (!in_array($method, ['COD', 'Card'], true))    $err['payment_method'] = 'Choose a payment method.';
if (!is_array($cart) || !$cart)                   fail('Your cart is empty.');

$brand = null; $last4 = null;
if ($method === 'Card') {
    // SIMULATED payment: the card is validated, never stored (only brand + last 4 digits are kept).
    $num = preg_replace('/\s+/', '', (string)($in['card_number'] ?? ''));
    $exp = (string)($in['card_expiry'] ?? '');
    $cvv = (string)($in['card_cvv'] ?? '');
    $holder = clean((string)($in['card_name'] ?? ''));
    if (!preg_match('/^\d{13,19}$/', $num) || !luhn($num)) $err['card_number'] = 'Card number is not valid.';
    if (!preg_match(RE_EXPIRY, $exp, $m) || ((int)('20' . $m[2]) * 100 + (int)$m[1]) < (int)date('Ym')) $err['card_expiry'] = 'Card is expired or the date is invalid (MM/YY).';
    if (!preg_match(RE_CVV, $cvv))                        $err['card_cvv'] = 'CVV must be 3 or 4 digits.';
    if (!preg_match(RE_NAME, $holder))                    $err['card_name'] = 'Enter the name on the card.';
    if (!$err) {
        if (substr($num, -4) === '0002') fail('Payment declined by the (simulated) bank. Try another card.', 402, ['card_number' => 'This card was declined.']);
        $brand = $num[0] === '4' ? 'Visa' : (preg_match('/^(5[1-5]|2[2-7])/', $num) ? 'Mastercard' : 'Card');
        $last4 = substr($num, -4);
    }
}
if ($err) fail('Please fix the highlighted fields.', 422, $err);

try {
    $pdo->beginTransaction();
    $total = 0.0; $lines = [];
    foreach ($cart as $line) {
        $pid = (int)($line['id'] ?? 0); $qty = (int)($line['quantity'] ?? 0);
        if ($pid < 1 || $qty < 1 || $qty > 99) throw new RuntimeException('Invalid cart item.');
        $st = $pdo->prepare('SELECT id,name,price,stock,archived FROM products WHERE id = ? FOR UPDATE');
        $st->execute([$pid]);
        $p = $st->fetch();
        if (!$p || $p['archived']) throw new RuntimeException('An item in your cart is no longer available.');
        if ($p['stock'] < $qty) throw new RuntimeException("Only {$p['stock']} left in stock for {$p['name']}.");
        $total += (float)$p['price'] * $qty;      // price always comes from the database, never from the browser
        $lines[] = [$p, $qty];
    }
    $pdo->prepare('INSERT INTO orders (user_id,status,payment_method,payment_status,card_brand,card_last4,ship_name,ship_phone,ship_address,total) VALUES (?,?,?,?,?,?,?,?,?,?)')
        ->execute([$u['id'], 'Pending', $method, $method === 'Card' ? 'Paid' : 'Unpaid', $brand, $last4, $name, $phone, $address, $total]);
    $oid = (int)$pdo->lastInsertId();
    $ins = $pdo->prepare('INSERT INTO order_items (order_id,product_id,product_name,unit_price,quantity) VALUES (?,?,?,?,?)');
    $dec = $pdo->prepare('UPDATE products SET stock = stock - ? WHERE id = ?');
    foreach ($lines as [$p, $qty]) { $ins->execute([$oid, $p['id'], $p['name'], $p['price'], $qty]); $dec->execute([$qty, $p['id']]); }
    $pdo->commit();
    out(['ok' => true, 'order_id' => $oid, 'total' => $total], 201);
} catch (RuntimeException $e) {
    $pdo->rollBack();
    fail($e->getMessage(), 409);
}
