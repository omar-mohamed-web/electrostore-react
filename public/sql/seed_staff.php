<?php
// Usage: php sql/seed_staff.php
// Creates the default staff account (staff@electrostore.com / Staff@123). Change the password after first login.
require __DIR__ . '/../api/config.php';
$pdo = db();
$hash = password_hash('Staff@123', PASSWORD_DEFAULT);
$st = $pdo->prepare("INSERT INTO users (full_name,email,phone,password_hash,role) VALUES ('Store Staff','staff@electrostore.com','01000000000',?, 'staff')
                     ON DUPLICATE KEY UPDATE password_hash=VALUES(password_hash), role='staff'");
$st->execute([$hash]);
echo "Staff account ready: staff@electrostore.com / Staff@123\n";
