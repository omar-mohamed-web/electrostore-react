<?php
// Customer + staff authentication. Actions: me, register, login, logout
require __DIR__ . '/config.php';

$in = input();
$action = $in['action'] ?? '';

if ($action === 'me') {
    out(['ok' => true, 'user' => current_user()]);
}

if ($action === 'logout') {
    $_SESSION = [];
    session_destroy();
    out(['ok' => true]);
}

if ($action === 'register') {
    $name  = clean((string)($in['full_name'] ?? ''));
    $email = strtolower(trim((string)($in['email'] ?? '')));
    $phone = preg_replace('/[\s-]/', '', (string)($in['phone'] ?? ''));
    $pass  = (string)($in['password'] ?? '');
    $err = [];
    if (!preg_match(RE_NAME, $name))                         $err['full_name'] = 'Enter your full name (letters only, 2-60 characters).';
    if (!filter_var($email, FILTER_VALIDATE_EMAIL))          $err['email']     = 'Enter a valid email address.';
    if (!preg_match(RE_PHONE, $phone))                       $err['phone']     = 'Enter a valid Egyptian mobile number, e.g. 01012345678.';
    if (!preg_match(RE_PASSWORD, $pass))                     $err['password']  = 'Password needs 8+ characters with at least one letter and one number.';
    if ($err) fail('Please fix the highlighted fields.', 422, $err);

    $st = db()->prepare('SELECT id FROM users WHERE email = ?');
    $st->execute([$email]);
    if ($st->fetch()) fail('This email is already registered.', 409, ['email' => 'This email is already registered.']);

    $st = db()->prepare("INSERT INTO users (full_name,email,phone,password_hash,role) VALUES (?,?,?,?, 'customer')");
    $st->execute([$name, $email, $phone, password_hash($pass, PASSWORD_DEFAULT)]);
    session_regenerate_id(true);
    $_SESSION['uid'] = (int)db()->lastInsertId();
    out(['ok' => true, 'user' => current_user()], 201);
}

if ($action === 'login') {
    $email = strtolower(trim((string)($in['email'] ?? '')));
    $pass  = (string)($in['password'] ?? '');
    $staffOnly = !empty($in['staff']);

    // Basic brute-force throttle: 8 failed attempts per session, then a 60s lock.
    $_SESSION['fails'] = $_SESSION['fails'] ?? 0;
    if ($_SESSION['fails'] >= 8 && time() - ($_SESSION['fail_time'] ?? 0) < 60) fail('Too many attempts. Try again in a minute.', 429);

    $st = db()->prepare('SELECT * FROM users WHERE email = ?');
    $st->execute([$email]);
    $u = $st->fetch();
    $valid = $u && password_verify($pass, $u['password_hash']) && (!$staffOnly || $u['role'] === 'staff');
    if (!$valid) {
        $_SESSION['fails']++; $_SESSION['fail_time'] = time();
        fail('Wrong email or password.', 401);
    }
    session_regenerate_id(true);
    $_SESSION['uid'] = (int)$u['id'];
    $_SESSION['fails'] = 0;
    out(['ok' => true, 'user' => current_user()]);
}

fail('Unknown action', 404);
