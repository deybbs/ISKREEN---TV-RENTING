<?php
// ISKREEN API — the website calls this file as  api/api.php?action=...
// Every request returns JSON. Changes return the fresh "state" so the page can redraw.

declare(strict_types=1);
require __DIR__ . '/db.php';

const OPEN_TIME  = '07:00';
const CLOSE_TIME = '21:00';
const MAX_TRIES_PER_ACCOUNT = 5;   // wrong passwords for one account...
const MAX_TRIES_PER_DEVICE  = 20;  // ...or from one device...
const LOCK_MINUTES          = 15;  // ...within this many minutes pauses logins

// Allow the page to be opened with VS Code Live Server (port 5500/5501) on this same computer.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (preg_match('#^https?://(localhost|127\.0\.0\.1|\[::1\]|[\w.-]+):(5500|5501)$#', $origin, $m)
    && in_array($m[1], ['localhost', '127.0.0.1', '[::1]', explode(':', $_SERVER['HTTP_HOST'] ?? '')[0]], true)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Allow-Headers: Content-Type');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Vary: Origin');
}
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }

try {
    $action = $_GET['action'] ?? '';
    $in = $_SERVER['REQUEST_METHOD'] === 'POST' ? body() : [];
    if ($action !== 'state' && $_SERVER['REQUEST_METHOD'] !== 'POST') fail('Use POST for this action.', 405);

    switch ($action) {
        // ============================================================= session
        case 'state':
            reply(state(current_user()));

        case 'login': {
            $login = str($in, 'login');
            $pass  = (string)($in['password'] ?? '');
            $role  = ($in['role'] ?? 'user') === 'admin' ? 'admin' : 'user';
            if ($login === '' || $pass === '') fail('Please enter your username and password.');
            $ip = client_ip();
            if (login_locked($ip, $login)) {
                fail('Too many wrong passwords. Please wait ' . LOCK_MINUTES . ' minutes and try again.', 429);
            }
            $st = db()->prepare('SELECT * FROM users WHERE username = ? OR email = ? LIMIT 1');
            $st->execute([$login, $login]);
            $u = $st->fetch();
            if (!$u || !password_verify($pass, $u['password_hash'])) {
                db()->prepare('INSERT INTO login_attempts (ip, login) VALUES (?, ?)')->execute([$ip, strtolower($login)]);
                fail('Wrong username or password.');
            }
            db()->prepare('DELETE FROM login_attempts WHERE login = ? OR attempted_at < NOW() - INTERVAL 1 DAY')->execute([strtolower($login)]);
            if ($u['status'] === 'pending') fail('Your account is still waiting for Admin approval. Please check back later.');
            if ($u['status'] === 'rejected') {
                $why = rtrim((string)$u['reject_reason'], " .");
                fail('Your account was not approved' . ($why !== '' ? ": $why." : '.') . ' Please contact the Admin.');
            }
            if ($u['role'] !== $role) {
                fail($role === 'admin' ? 'This account is not an Admin account.' : 'This is an Admin account. Choose “Admin” below.');
            }
            start_session();
            session_regenerate_id(true);
            $_SESSION['uid'] = (int)$u['id'];
            reply(state($u));
        }

        case 'logout':
            start_session();
            $_SESSION = [];
            session_destroy();
            reply(['ok' => true]);

        case 'signup': {
            $name = str($in, 'name');
            $username = str($in, 'username');
            $email = str($in, 'email');
            $idNo = strtoupper(str($in, 'idNo'));
            $type = ($in['type'] ?? '') === 'Professor' ? 'Professor' : 'Student';
            $pass = (string)($in['password'] ?? '');
            if ($name === '' || $username === '' || $email === '' || $idNo === '' || $pass === '') fail('Please fill in all fields.');
            validate_user_fields($username, $email, $idNo, $type, true);
            check_password($pass);
            check_unique($username, $email, $idNo);
            db()->prepare('INSERT INTO users (name, username, email, id_no, password_hash, role, type, status) VALUES (?, ?, ?, ?, ?, "user", ?, "pending")')
                ->execute([$name, $username, $email, $idNo, password_hash($pass, PASSWORD_DEFAULT), $type]);
            reply(['ok' => true]);
        }

        // Forgot password: flag the account so the admin can give a temporary password.
        // Always gives the same answer, so nobody can use it to find out which accounts exist.
        case 'requestReset': {
            $login = str($in, 'login');
            if ($login === '') fail('Enter your username, email or ID number.');
            db()->prepare('UPDATE users SET reset_requested_at = NOW() WHERE (username = ? OR email = ? OR id_no = ?) AND role = "user" AND status = "approved"')
                ->execute([$login, $login, strtoupper($login)]);
            reply(['ok' => true]);
        }

        case 'changePassword': {
            $u = require_user();
            if (!password_verify((string)($in['old'] ?? ''), $u['password_hash'])) fail('Current password is incorrect.');
            $new = (string)($in['new'] ?? '');
            check_password($new);
            if (password_verify($new, $u['password_hash'])) fail('Please choose a different password from your current one.');
            db()->prepare('UPDATE users SET password_hash = ?, must_change_password = 0, reset_requested_at = NULL WHERE id = ?')
                ->execute([password_hash($new, PASSWORD_DEFAULT), $u['id']]);
            reply(state(current_user()));
        }

        case 'readNotifications': {
            $u = require_user();
            db()->prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0')->execute([$u['id']]);
            reply(state($u));
        }

        // ============================================================= renting
        case 'rent': {
            $u = require_user();
            if ($u['must_change_password']) fail('Please set a new password first.', 403);
            $tvId = (int)($in['tvId'] ?? 0);
            $date = str($in, 'date');
            $days = 1;                      // every rental is for one day
            $start = str($in, 'start');
            $end = str($in, 'end');

            $d = DateTime::createFromFormat('!Y-m-d', $date);
            if (!$d || $d->format('Y-m-d') !== $date) fail('Please pick a valid date.');
            if ($date < date('Y-m-d')) fail('Please pick today or a future date.');
            if (!valid_slot($start) || !valid_slot($end)) fail('Please choose a start and end time.');
            if ($start < OPEN_TIME || $end > CLOSE_TIME) fail('Rental hours are 7:00 AM – 9:00 PM.');
            if ($end <= $start) fail('End time must be after the start time.');
            if ($date === date('Y-m-d') && strtotime("$date $start") < time() - 30 * 60) fail('That start time has already passed.');
            $lastDay = (clone $d)->modify('+' . ($days - 1) . ' days')->format('Y-m-d');

            $pdo = db();
            $pdo->beginTransaction();
            // Lock the TV row so two people can't grab the same time at once.
            $st = $pdo->prepare('SELECT * FROM tvs WHERE id = ? FOR UPDATE');
            $st->execute([$tvId]);
            $tv = $st->fetch();
            if (!$tv) { $pdo->rollBack(); fail('That TV no longer exists.', 404); }

            $st = $pdo->prepare(
                'SELECT COUNT(*) FROM rentals
                  WHERE tv_id = ? AND status = "active"
                    AND rent_date <= ? AND ? <= DATE_ADD(rent_date, INTERVAL days - 1 DAY)
                    AND start_time < ? AND ? < end_time'
            );
            $st->execute([$tvId, $lastDay, $date, $end, $start]);
            if ((int)$st->fetchColumn() >= (int)$tv['units']) {
                $pdo->rollBack();
                fail('Already booked at that time. Please choose another time.', 409);
            }

            $price = (int)$tv['price_per_day'];
            $pdo->prepare('INSERT INTO rentals (user_id, tv_id, rent_date, days, start_time, end_time, price_per_day) VALUES (?, ?, ?, ?, ?, ?, ?)')
                ->execute([$u['id'], $tvId, $date, $days, $start, $end, $price]);
            notify((int)$u['id'], sprintf('Your rental of %s is confirmed for %s, %s – %s. Total: %s.',
                $tv['name'], nice_date($date), nice_time($start), nice_time($end), peso($price)));
            $pdo->commit();
            reply(state($u));
        }

        // Students cancel their own booking; the admin can cancel any booking (e.g. a no-show).
        case 'cancelRental': {
            $u = require_user();
            $r = find_rental((int)($in['id'] ?? 0));
            $isAdmin = $u['role'] === 'admin';
            if (!$isAdmin && (int)$r['user_id'] !== (int)$u['id']) fail('You can only cancel your own bookings.', 403);
            if ($r['status'] !== 'active') fail('This booking is already ' . $r['status'] . '.');
            if ($r['picked_up']) fail('This TV was already picked up. Return it to the ISKREEN desk instead.');
            $reason = mb_substr(str($in, 'reason'), 0, 255);
            db()->prepare('UPDATE rentals SET status = "cancelled", cancelled_at = NOW(), cancelled_by = ?, cancel_reason = ?, refund_due = paid WHERE id = ?')
                ->execute([$isAdmin ? 'admin' : 'user', $reason ?: null, $r['id']]);
            $tvName = $r['tv_name'] ?? 'your TV';
            $refund = $r['paid'] ? ' Your payment of ' . peso((int)$r['price_per_day'] * (int)$r['days']) . ' will be refunded at the ISKREEN desk.' : '';
            if ($r['user_id']) {
                notify((int)$r['user_id'], $isAdmin
                    ? sprintf('Your booking of %s on %s was cancelled by the Admin%s.%s', $tvName, nice_date($r['rent_date']), $reason ? " ($reason)" : '', $refund)
                    : sprintf('You cancelled your booking of %s on %s.%s', $tvName, nice_date($r['rent_date']), $refund));
            }
            reply(state($u));
        }

        case 'rentalStep': {
            $admin = require_admin();
            $r = find_rental((int)($in['id'] ?? 0));
            $tvName = $r['tv_name'] ?? 'your TV';
            $step = $in['step'] ?? '';
            $uid = $r['user_id'] ? (int)$r['user_id'] : null;

            if ($step === 'paid' && !$r['paid'] && $r['status'] !== 'cancelled') {
                db()->prepare('UPDATE rentals SET paid = 1, paid_at = NOW() WHERE id = ?')->execute([$r['id']]);
                if ($uid) notify($uid, sprintf('Payment of %s for %s received. Thank you!', peso((int)$r['price_per_day'] * (int)$r['days']), $tvName));
            } elseif ($step === 'pickup' && $r['status'] === 'active' && !$r['picked_up']) {
                db()->prepare('UPDATE rentals SET picked_up = 1, picked_up_at = NOW() WHERE id = ?')->execute([$r['id']]);
                $last = date('Y-m-d', strtotime($r['rent_date'] . ' +' . ($r['days'] - 1) . ' days'));
                if ($uid) notify($uid, sprintf('You picked up %s. Please return it by %s, %s.', $tvName, nice_date($last), nice_time($r['end_time'])));
            } elseif ($step === 'return' && $r['status'] === 'active' && $r['picked_up']) {
                db()->prepare('UPDATE rentals SET status = "returned", returned_at = NOW() WHERE id = ?')->execute([$r['id']]);
                if ($uid) notify($uid, sprintf('Thanks for returning %s. See you again!', $tvName));
            } elseif ($step === 'refunded' && $r['status'] === 'cancelled' && $r['refund_due']) {
                db()->prepare('UPDATE rentals SET refund_due = 0, paid = 0 WHERE id = ?')->execute([$r['id']]);
                if ($uid) notify($uid, sprintf('Your refund of %s for %s has been given back.', peso((int)$r['price_per_day'] * (int)$r['days']), $tvName));
            } elseif ($step === 'undo') {
                undo_last_step($r);
            } else {
                fail('That step was already done or is not allowed yet.');
            }
            reply(state($admin));
        }

        // ============================================================= TVs (admin)
        case 'saveTv': {
            $admin = require_admin();
            $id = (int)($in['id'] ?? 0);
            $name = str($in, 'name');
            $price = (int)($in['price'] ?? 0);
            $units = (int)($in['units'] ?? 0);
            $screen = in_array($in['screen'] ?? '', ['city', 'mountain', 'wave', 'sunset'], true) ? $in['screen'] : 'city';
            $specs = mb_substr(trim((string)($in['specs'] ?? '')), 0, 1000);
            if ($name === '' || mb_strlen($name) > 60) fail('Enter the TV model name (up to 60 characters).');
            if ($price < 1) fail('Enter a price greater than 0.');
            if ($units < 1) fail('Enter at least 1 unit.');
            if ($id) {
                $inUse = units_in_use_now($id);
                if ($units < $inUse) fail("$inUse unit(s) are in use right now.");
                db()->prepare('UPDATE tvs SET name = ?, price_per_day = ?, units = ?, screen = ?, specs = ? WHERE id = ?')->execute([$name, $price, $units, $screen, $specs, $id]);
            } else {
                db()->prepare('INSERT INTO tvs (name, price_per_day, units, screen, specs) VALUES (?, ?, ?, ?, ?)')->execute([$name, $price, $units, $screen, $specs]);
            }
            reply(state($admin));
        }

        case 'deleteTv': {
            $admin = require_admin();
            $id = (int)($in['id'] ?? 0);
            $st = db()->prepare('SELECT COUNT(*) FROM rentals WHERE tv_id = ? AND status = "active"');
            $st->execute([$id]);
            if ((int)$st->fetchColumn() > 0) fail('This TV has active rentals. Mark them returned or cancel them first.');
            db()->prepare('DELETE FROM tvs WHERE id = ?')->execute([$id]);
            reply(state($admin));
        }

        // ============================================================= users (admin)
        case 'addUser': {
            $admin = require_admin();
            $name = str($in, 'name');
            $username = str($in, 'username');
            $email = str($in, 'email');
            $idNo = strtoupper(str($in, 'idNo'));
            $pass = (string)($in['password'] ?? '');
            $type = ($in['type'] ?? '') === 'Professor' ? 'Professor' : 'Student';
            if ($name === '' || $username === '' || $pass === '') fail('Name, username and password are required.');
            validate_user_fields($username, $email, $idNo, $type, false);
            check_password($pass);
            check_unique($username, $email ?: null, $idNo ?: null);
            db()->prepare('INSERT INTO users (name, username, email, id_no, password_hash, role, type, status, must_change_password, approved_at) VALUES (?, ?, ?, ?, ?, "user", ?, "approved", 1, NOW())')
                ->execute([$name, $username, $email ?: null, $idNo ?: null, password_hash($pass, PASSWORD_DEFAULT), $type]);
            reply(state($admin));
        }

        case 'updateUser': {
            $admin = require_admin();
            $u = find_user((int)($in['id'] ?? 0));
            if ($u['role'] === 'admin') fail("Admin accounts can't be edited here.");
            $name = str($in, 'name');
            $email = str($in, 'email');
            $idNo = strtoupper(str($in, 'idNo'));
            $type = ($in['type'] ?? '') === 'Professor' ? 'Professor' : 'Student';
            if ($name === '') fail('Enter the full name.');
            validate_user_fields($u['username'], $email, $idNo, $type, false);
            check_unique('', $email ?: null, $idNo ?: null, (int)$u['id']);
            db()->prepare('UPDATE users SET name = ?, email = ?, id_no = ?, type = ? WHERE id = ?')
                ->execute([$name, $email ?: null, $idNo ?: null, $type, $u['id']]);
            reply(state($admin));
        }

        case 'resetPassword': {
            $admin = require_admin();
            $u = find_user((int)($in['id'] ?? 0));
            if ($u['role'] === 'admin') fail("Use Settings to change the Admin password.");
            $temp = temp_password();
            db()->prepare('UPDATE users SET password_hash = ?, must_change_password = 1, reset_requested_at = NULL WHERE id = ?')
                ->execute([password_hash($temp, PASSWORD_DEFAULT), $u['id']]);
            notify((int)$u['id'], 'Your password was reset by the Admin. Please set a new one now.');
            reply(['tempPassword' => $temp] + state($admin));
        }

        case 'approveUser': {
            $admin = require_admin();
            $u = find_user((int)($in['id'] ?? 0));
            if ($u['status'] === 'approved') fail('This account is already approved.');
            db()->prepare('UPDATE users SET status = "approved", reject_reason = NULL, approved_at = NOW() WHERE id = ?')->execute([$u['id']]);
            notify((int)$u['id'], "Welcome to ISKREEN, {$u['name']}! Your account has been approved. You can now rent a TV for your class.");
            reply(state($admin));
        }

        case 'rejectUser': {
            $admin = require_admin();
            $u = find_user((int)($in['id'] ?? 0));
            if ($u['status'] !== 'pending') fail('Only accounts waiting for approval can be rejected.');
            $reason = mb_substr(str($in, 'reason'), 0, 255);
            if ($reason === '') fail('Please give a reason so the student knows what to fix.');
            db()->prepare('UPDATE users SET status = "rejected", reject_reason = ? WHERE id = ?')->execute([$reason, $u['id']]);
            reply(state($admin));
        }

        case 'deleteUser': {
            $admin = require_admin();
            $u = find_user((int)($in['id'] ?? 0));
            if ($u['role'] === 'admin') fail("Admin accounts can't be removed here.");
            $st = db()->prepare('SELECT COUNT(*) FROM rentals WHERE user_id = ? AND status = "active"');
            $st->execute([$u['id']]);
            if ((int)$st->fetchColumn() > 0) fail('This user still has an active rental.');
            db()->prepare('DELETE FROM users WHERE id = ?')->execute([$u['id']]);
            reply(state($admin));
        }

        // ============================================================= settings (admin)
        case 'saveSettings': {
            $admin = require_admin();
            $vals = [];
            foreach (['contact_place', 'contact_hours', 'contact_info'] as $k) {
                $vals[$k] = mb_substr(str($in, $k), 0, 255);
            }
            if ($vals['contact_place'] === '') fail('Enter where students can find the Admin.');
            $st = db()->prepare('INSERT INTO settings (name, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)');
            foreach ($vals as $k => $v) $st->execute([$k, $v]);
            reply(state($admin));
        }

        default:
            fail('Unknown action.', 404);
    }
} catch (PDOException $e) {
    if (db_in_transaction()) db()->rollBack();
    $msg = $e->getMessage();
    if (str_contains($msg, 'Access denied') || str_contains($msg, 'Unknown database') || str_contains($msg, 'Connection refused') || str_contains($msg, 'No connection')) {
        fail("Can't connect to the ISKREEN database. Check that MySQL is running and that the database details in api/config.php are right.", 500);
    }
    if (str_contains($msg, 'Unknown column') || str_contains($msg, "doesn't exist")) {
        fail('The database needs an update. On the laptop run setup-database.bat; online, import the newest database file. Then try again.', 500);
    }
    if ((string)$e->getCode() === '23000') fail('That username, email or ID number is already used.', 409);
    error_log('ISKREEN API: ' . $msg);
    fail('Something went wrong on the server. Please try again.', 500);
} catch (Throwable $e) {
    error_log('ISKREEN API: ' . $e->getMessage());
    fail($e instanceof RuntimeException ? $e->getMessage() : 'Something went wrong on the server. Please try again.', 500);
}

// =====================================================================
// Helpers
// =====================================================================

function db_in_transaction(): bool {
    try { return db()->inTransaction(); } catch (Throwable) { return false; }
}

function client_ip(): string {
    return substr((string)($_SERVER['REMOTE_ADDR'] ?? 'unknown'), 0, 45);
}

function login_locked(string $ip, string $login): bool {
    $st = db()->prepare('SELECT
        SUM(login = ? AND attempted_at > NOW() - INTERVAL ' . LOCK_MINUTES . ' MINUTE),
        SUM(ip = ? AND attempted_at > NOW() - INTERVAL ' . LOCK_MINUTES . ' MINUTE)
        FROM login_attempts');
    $st->execute([strtolower($login), $ip]);
    [$perAccount, $perDevice] = array_map('intval', $st->fetch(PDO::FETCH_NUM));
    return $perAccount >= MAX_TRIES_PER_ACCOUNT || $perDevice >= MAX_TRIES_PER_DEVICE;
}

/** Password rule: 8+ characters with at least one letter and one number. */
function check_password(string $p): void {
    if (strlen($p) < 8 || !preg_match('/[A-Za-z]/', $p) || !preg_match('/[0-9]/', $p)) fail('Password needs at least 8 characters, with letters and numbers.');
}

function valid_slot(string $t): bool {
    return (bool)preg_match('/^([01]\d|2[0-3]):(00|30)$/', $t);
}

function validate_user_fields(string $username, string $email, string $idNo, string $type, bool $required): void {
    if (!preg_match('/^[A-Za-z0-9._-]{3,50}$/', $username)) fail('Username needs 3+ characters (letters, numbers, . _ -).');
    if (($required || $email !== '') && !filter_var($email, FILTER_VALIDATE_EMAIL)) fail('Please enter a valid email.');
    if (($required || $idNo !== '') && (strlen($idNo) < 4 || strlen($idNo) > 40)) {
        fail('Please enter the full ' . ($type === 'Student' ? 'student number.' : 'employee ID.'));
    }
}

function check_unique(string $username, ?string $email, ?string $idNo, int $exceptId = 0): void {
    $st = db()->prepare('SELECT username, email, id_no, status FROM users WHERE id <> ? AND (username = ? OR email = ? OR id_no = ?)');
    $st->execute([$exceptId, $username, $email, $idNo]);
    foreach ($st->fetchAll() as $row) {
        $rejected = $row['status'] === 'rejected' ? ' It was not approved before — please contact the Admin.' : '';
        if ($username !== '' && strcasecmp($row['username'], $username) === 0) fail('That username is already taken.');
        if ($email && $row['email'] && strcasecmp($row['email'], $email) === 0) fail('That email already has an account.' . $rejected);
        if ($idNo && $row['id_no'] && strcasecmp($row['id_no'], $idNo) === 0) fail('That ID number already has an account.' . $rejected);
    }
}

function find_user(int $id): array {
    $st = db()->prepare('SELECT * FROM users WHERE id = ?');
    $st->execute([$id]);
    return $st->fetch() ?: fail('User not found.', 404);
}

function find_rental(int $id): array {
    $st = db()->prepare('SELECT r.*, t.name AS tv_name FROM rentals r LEFT JOIN tvs t ON t.id = r.tv_id WHERE r.id = ?');
    $st->execute([$id]);
    return $st->fetch() ?: fail('Rental not found.', 404);
}

/** Reverse the most recent admin step on a rental (returned → picked up → paid). */
function undo_last_step(array $r): void {
    if ($r['status'] === 'cancelled') fail("Cancelled bookings can't be undone.");
    $steps = [];
    if ($r['status'] === 'returned') $steps['return'] = $r['returned_at'] ?? '9999';
    if ($r['picked_up'] && $r['status'] === 'active') $steps['pickup'] = $r['picked_up_at'] ?? '0000';
    if ($r['paid']) $steps['paid'] = $r['paid_at'] ?? '0000';
    if (!$steps) fail('There is nothing to undo.');
    arsort($steps);                       // newest step first
    $last = array_key_first($steps);
    $sql = [
        'return' => 'UPDATE rentals SET status = "active", returned_at = NULL WHERE id = ?',
        'pickup' => 'UPDATE rentals SET picked_up = 0, picked_up_at = NULL WHERE id = ?',
        'paid'   => 'UPDATE rentals SET paid = 0, paid_at = NULL WHERE id = ?',
    ][$last];
    db()->prepare($sql)->execute([$r['id']]);
}

function temp_password(): string {
    $chars = 'abcdefghjkmnpqrstuvwxyz23456789';  // no look-alike letters (l, 1, o, 0)
    $out = '';
    for ($i = 0; $i < 8; $i++) $out .= $chars[random_int(0, strlen($chars) - 1)];
    return $out;
}

/** How many units of a TV are being used at this very moment. */
function units_in_use_now(int $tvId): int {
    $st = db()->prepare(
        'SELECT COUNT(*) FROM rentals
          WHERE tv_id = ? AND status = "active"
            AND rent_date <= CURDATE() AND CURDATE() <= DATE_ADD(rent_date, INTERVAL days - 1 DAY)
            AND start_time <= CURTIME() AND CURTIME() < end_time'
    );
    $st->execute([$tvId]);
    return (int)$st->fetchColumn();
}

/**
 * Everything the page needs, in the shape script.js expects.
 * Students only see their own rentals in full; other people's bookings come
 * with times only (no names), so the page can warn about clashes.
 */
function state(?array $me): array {
    if (!$me) return ['user' => null];
    $isAdmin = $me['role'] === 'admin';
    $pdo = db();

    $tvs = array_map(fn($t) => [
        'id' => (string)$t['id'], 'name' => $t['name'], 'price' => (int)$t['price_per_day'],
        'units' => (int)$t['units'], 'screen' => $t['screen'], 'specs' => (string)($t['specs'] ?? ''),
    ], $pdo->query('SELECT * FROM tvs ORDER BY id')->fetchAll());

    $sql = 'SELECT id, user_id, tv_id, rent_date, days, TIME_FORMAT(start_time, "%H:%i") AS start_hm,
                   TIME_FORMAT(end_time, "%H:%i") AS end_hm, price_per_day, status, paid, picked_up, refund_due,
                   cancelled_by, cancel_reason, UNIX_TIMESTAMP(created_at) * 1000 AS created_ms
              FROM rentals';
    if ($isAdmin) {
        $rows = $pdo->query("$sql ORDER BY created_at DESC, id DESC")->fetchAll();
    } else {
        $st = $pdo->prepare("$sql WHERE user_id = ? OR status = 'active' ORDER BY created_at DESC, id DESC");
        $st->execute([$me['id']]);
        $rows = $st->fetchAll();
    }
    $rentals = array_map(function ($r) use ($isAdmin, $me) {
        $base = [
            'id' => (string)$r['id'], 'tvId' => $r['tv_id'] === null ? null : (string)$r['tv_id'],
            'date' => $r['rent_date'], 'days' => (int)$r['days'], 'start' => $r['start_hm'], 'end' => $r['end_hm'],
            'status' => $r['status'],
        ];
        if (!$isAdmin && (int)$r['user_id'] !== (int)$me['id']) return $base + ['userId' => null];
        return $base + [
            'userId' => $r['user_id'] === null ? null : (string)$r['user_id'],
            'price' => (int)$r['price_per_day'], 'paid' => (bool)$r['paid'], 'pickedUp' => (bool)$r['picked_up'],
            'refundDue' => (bool)$r['refund_due'], 'cancelledBy' => $r['cancelled_by'], 'cancelReason' => $r['cancel_reason'],
            'created' => (int)$r['created_ms'],
        ];
    }, $rows);

    $userSql = 'SELECT *, UNIX_TIMESTAMP(created_at) * 1000 AS created_ms, UNIX_TIMESTAMP(reset_requested_at) * 1000 AS reset_ms FROM users';
    if ($isAdmin) {
        $userRows = $pdo->query("$userSql ORDER BY created_at, id")->fetchAll();
    } else {
        $st = $pdo->prepare("$userSql WHERE id = ?");
        $st->execute([$me['id']]);
        $userRows = $st->fetchAll();
    }
    $users = array_map(fn($u) => [
        'id' => (string)$u['id'], 'name' => $u['name'], 'username' => $u['username'], 'email' => $u['email'] ?? '',
        'idNo' => $u['id_no'], 'role' => $u['role'], 'type' => $u['type'], 'status' => $u['status'],
        'rejectReason' => $u['reject_reason'], 'mustChangePassword' => (bool)$u['must_change_password'],
        'resetRequested' => $u['reset_ms'] === null ? null : (int)$u['reset_ms'],
        'created' => $u['created_ms'] === null ? null : (int)$u['created_ms'],
    ], $userRows);

    $st = $pdo->prepare('SELECT id, message, is_read, UNIX_TIMESTAMP(created_at) * 1000 AS ts FROM notifications WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 100');
    $st->execute([$me['id']]);
    $notifications = array_map(fn($n) => [
        'id' => (string)$n['id'], 'userId' => (string)$me['id'], 'text' => $n['message'],
        'ts' => (int)$n['ts'], 'read' => (bool)$n['is_read'],
    ], $st->fetchAll());

    $settings = [];
    foreach ($pdo->query('SELECT name, value FROM settings')->fetchAll() as $s) $settings[$s['name']] = $s['value'];

    $self = array_values(array_filter($users, fn($u) => $u['id'] === (string)$me['id']))[0] ?? null;
    return ['user' => $self, 'users' => $users, 'tvs' => $tvs, 'rentals' => $rentals,
            'notifications' => $notifications, 'settings' => $settings];
}
