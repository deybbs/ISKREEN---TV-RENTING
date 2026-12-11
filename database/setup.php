<?php
// Creates or updates the ISKREEN database in MySQL.
//  1. Creates the `iskreen` database and any missing tables.
//  2. Upgrades an older ISKREEN database to the newest structure (keeps all data).
//  3. Adds starting data (4 TVs, admin + 3 sample users) only if the database is empty.
//  4. If api/config.php still uses `root`, creates a separate MySQL account just for
//     ISKREEN (iskreen_app) and switches config.php to it, so the site never uses root.
// Safe to run again at any time.
//
// Run with:  setup-database.bat   (or: php database/setup.php)

declare(strict_types=1);
require __DIR__ . '/../api/db.php';

if (PHP_SAPI !== 'cli') { http_response_code(403); exit('Run this from the command line.'); }

function say(string $msg): void { echo $msg . PHP_EOL; }

function column_exists(PDO $pdo, string $table, string $column): bool {
    $st = $pdo->prepare('SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?');
    $st->execute([$table, $column]);
    return (int)$st->fetchColumn() > 0;
}

function column_type(PDO $pdo, string $table, string $column): string {
    $st = $pdo->prepare('SELECT COLUMN_TYPE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?');
    $st->execute([$table, $column]);
    return (string)$st->fetchColumn();
}

/** Bring a database made by an older ISKREEN version up to date. */
function migrate(PDO $pdo): array {
    $done = [];
    if (!str_contains(column_type($pdo, 'users', 'status'), 'rejected')) {
        $pdo->exec("ALTER TABLE users MODIFY status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending'");
        $done[] = 'users.status can now be "rejected"';
    }
    $userCols = [
        'reject_reason'        => "VARCHAR(255) NULL AFTER status",
        'must_change_password' => "TINYINT(1) NOT NULL DEFAULT 0 AFTER reject_reason",
        'reset_requested_at'   => "DATETIME NULL AFTER must_change_password",
    ];
    foreach ($userCols as $col => $def) {
        if (!column_exists($pdo, 'users', $col)) { $pdo->exec("ALTER TABLE users ADD COLUMN $col $def"); $done[] = "added users.$col"; }
    }
    if (!str_contains(column_type($pdo, 'rentals', 'status'), 'cancelled')) {
        $pdo->exec("ALTER TABLE rentals MODIFY status ENUM('active','returned','cancelled') NOT NULL DEFAULT 'active'");
        $done[] = 'rentals.status can now be "cancelled"';
    }
    $rentalCols = [
        'refund_due'    => "TINYINT(1) NOT NULL DEFAULT 0 AFTER picked_up",
        'cancelled_at'  => "DATETIME NULL AFTER returned_at",
        'cancelled_by'  => "ENUM('user','admin') NULL AFTER cancelled_at",
        'cancel_reason' => "VARCHAR(255) NULL AFTER cancelled_by",
    ];
    foreach ($rentalCols as $col => $def) {
        if (!column_exists($pdo, 'rentals', $col)) { $pdo->exec("ALTER TABLE rentals ADD COLUMN $col $def"); $done[] = "added rentals.$col"; }
    }
    if (!column_exists($pdo, 'tvs', 'specs')) { $pdo->exec("ALTER TABLE tvs ADD COLUMN specs TEXT NULL AFTER screen"); $done[] = "added tvs.specs"; }
    // An admin still using the starting password must pick a new one at next login.
    foreach ($pdo->query("SELECT id, password_hash FROM users WHERE role = 'admin' AND must_change_password = 0")->fetchAll() as $a) {
        if (password_verify('admin123', $a['password_hash'])) {
            $pdo->prepare('UPDATE users SET must_change_password = 1 WHERE id = ?')->execute([$a['id']]);
            $done[] = 'admin will be asked to replace the default password';
        }
    }
    return $done;
}

function seed(PDO $pdo): void {
    $pdo->beginTransaction();
    $addUser = $pdo->prepare('INSERT INTO users (name, username, email, id_no, password_hash, role, type, status, must_change_password, approved_at) VALUES (?, ?, ?, ?, ?, ?, ?, "approved", ?, NOW())');
    $users = [
        ['Admin',          'admin',  'admin@iskreen.local',  null,              'admin123', 'admin', 'Admin',     1],
        ['Juan Dela Cruz', 'juan',   'juan@iskreen.local',   '2023-00101-CL-0', '1234',     'user',  'Student',   0],
        ['Maria Santos',   'maria',  'maria@iskreen.local',  '2023-00102-CL-0', '1234',     'user',  'Student',   0],
        ['Carlos Reyes',   'carlos', 'carlos@iskreen.local', 'EMP-0103',        '1234',     'user',  'Professor', 0],
    ];
    $ids = [];
    foreach ($users as [$name, $username, $email, $idNo, $pass, $role, $type, $mustChange]) {
        $addUser->execute([$name, $username, $email, $idNo, password_hash($pass, PASSWORD_DEFAULT), $role, $type, $mustChange]);
        $ids[$username] = (int)$pdo->lastInsertId();
    }
    $addTv = $pdo->prepare('INSERT INTO tvs (name, price_per_day, units, screen) VALUES (?, 100, 1, ?)');
    $tv = [];
    foreach ([['Smart TV 32"', 'city'], ['Smart TV 43"', 'mountain'], ['Smart TV 50"', 'wave'], ['Smart TV 55"', 'sunset']] as [$name, $screen]) {
        $addTv->execute([$name, $screen]);
        $tv[$name] = (int)$pdo->lastInsertId();
    }
    $addRental = $pdo->prepare(
        'INSERT INTO rentals (user_id, tv_id, rent_date, days, start_time, end_time, price_per_day, status, paid, picked_up, created_at)
         VALUES (?, ?, DATE_ADD(CURDATE(), INTERVAL ? DAY), ?, ?, ?, 100, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? HOUR))'
    );
    foreach ([
        ['carlos', 'Smart TV 50"', -9, 1, '08:00', '12:00', 'returned', 1, 1, -216],
        ['juan',   'Smart TV 32"', -6, 1, '13:00', '17:00', 'returned', 1, 1, -144],
        ['carlos', 'Smart TV 32"', -1, 1, '09:00', '11:30', 'returned', 1, 1, -24],
        ['maria',  'Smart TV 55"',  0, 1, '10:00', '15:00', 'active',   1, 1, -2],
        ['juan',   'Smart TV 43"',  0, 1, '07:30', '12:00', 'active',   0, 0, -1],
    ] as [$user, $tvName, $offset, $days, $start, $end, $status, $paid, $picked, $hours]) {
        $addRental->execute([$ids[$user], $tv[$tvName], $offset, $days, $start, $end, $status, $paid, $picked, $hours]);
    }
    $pdo->prepare('INSERT INTO notifications (user_id, message, is_read, created_at) VALUES (?, ?, 0, DATE_SUB(NOW(), INTERVAL 1 HOUR)), (?, ?, 1, DATE_SUB(NOW(), INTERVAL 3 DAY))')
        ->execute([$ids['juan'], 'Your rental of Smart TV 43" is confirmed. Good luck with your class!',
                   $ids['juan'], 'Thanks for returning Smart TV 32". See you again!']);
    $pdo->commit();
}

/** Create a MySQL account that can only use the ISKREEN database, and switch config.php to it. */
function create_app_user(PDO $root, array $cfg): string {
    $appUser = 'iskreen_app';
    $pass = rtrim(strtr(base64_encode(random_bytes(18)), '+/', 'Ab'), '=');
    $db = str_replace('`', '', $cfg['db_name']);
    $root->exec("CREATE USER IF NOT EXISTS '$appUser'@'localhost' IDENTIFIED BY " . $root->quote($pass));
    $root->exec("ALTER USER '$appUser'@'localhost' IDENTIFIED BY " . $root->quote($pass));
    $root->exec("GRANT ALL PRIVILEGES ON `$db`.* TO '$appUser'@'localhost'");
    $root->exec('FLUSH PRIVILEGES');

    $new = array_merge($cfg, ['db_user' => $appUser, 'db_pass' => $pass]);
    $php = "<?php\n"
         . "// ISKREEN database login. NOT uploaded to GitHub (see .gitignore).\n"
         . "// Created by database/setup.php: '$appUser' is a MySQL account that can only use the\n"
         . "// `$db` database, so the website never uses your MySQL root password.\n"
         . 'return ' . var_export($new, true) . ";\n";
    file_put_contents(__DIR__ . '/../api/config.php', $php);
    return $appUser;
}

try {
    $cfg = config();
    say("Connecting to MySQL at {$cfg['db_host']}:{$cfg['db_port']} as {$cfg['db_user']}...");
    $server = db(false);
    say('  Connected. MySQL version ' . $server->query('SELECT VERSION()')->fetchColumn());

    // Run schema.sql statement by statement (comments removed).
    $sql = preg_replace('/^\s*--.*$/m', '', file_get_contents(__DIR__ . '/schema.sql'));
    $sql = str_replace('iskreen', $cfg['db_name'], $sql);
    $dbExists = (bool)$server->query('SHOW DATABASES LIKE ' . $server->quote($cfg['db_name']))->fetchColumn();
    foreach (array_filter(array_map('trim', explode(';', $sql))) as $stmt) {
        if ($dbExists && stripos($stmt, 'CREATE DATABASE') === 0) continue; // the app account may not create databases
        $server->exec($stmt);
    }
    say("  Database `{$cfg['db_name']}` is ready: users, tvs, rentals, notifications, settings, login_attempts.");

    $pdo = db();
    foreach (migrate($pdo) as $change) say("  Updated: $change");

    if ((int)$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn() === 0) {
        seed($pdo);
        say('  Added starting data: 4 TVs (₱100/day, 1 unit each), 5 sample rentals, and these accounts:');
        say('     Admin  ->  admin / admin123   (you will be asked to change it at first login)');
        say('     Users  ->  juan, maria, carlos / 1234');
    } else {
        say('  Existing data kept.');
    }

    if (strtolower($cfg['db_user']) === 'root') {
        $app = create_app_user($server, $cfg);
        say("  Created MySQL account '$app' for the website (it can only use `{$cfg['db_name']}`).");
        say('  api/config.php now uses that account; your root password was removed from it.');
    }
    say('Done.');
} catch (PDOException $e) {
    say('');
    say('ERROR: ' . $e->getMessage());
    if (str_contains($e->getMessage(), 'Access denied')) {
        say('-> The MySQL username or password in api/config.php is wrong. Fix it and run this again.');
    } elseif (str_contains($e->getMessage(), 'refused') || str_contains($e->getMessage(), 'No connection')) {
        say('-> MySQL is not running. Start the MySQL80 service and run this again.');
    }
    exit(1);
} catch (Throwable $e) {
    say('ERROR: ' . $e->getMessage());
    exit(1);
}
