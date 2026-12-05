<?php
// Prepares ISKREEN for a PHP + MySQL web host (e.g. InfinityFree).
// Creates the deploy/ folder:
//   deploy/upload/                 the website files to upload (into htdocs)
//   deploy/iskreen-database.sql    your database, to import with the host's phpMyAdmin
//   deploy/HOW-TO-UPLOAD.txt       step-by-step instructions
// export-for-hosting.bat also zips deploy/upload into deploy/iskreen-upload.zip.
//
// Run with:  export-for-hosting.bat   (or: php database/export-for-hosting.php)

declare(strict_types=1);
require __DIR__ . '/../api/db.php';

if (PHP_SAPI !== 'cli') { http_response_code(403); exit('Run this from the command line.'); }

$root   = realpath(__DIR__ . '/..');
$deploy = $root . DIRECTORY_SEPARATOR . 'deploy';
$upload = $deploy . DIRECTORY_SEPARATOR . 'upload';

function rrmdir(string $dir): void {
    if (!is_dir($dir)) return;
    foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir, FilesystemIterator::SKIP_DOTS), RecursiveIteratorIterator::CHILD_FIRST) as $f) {
        $f->isDir() ? rmdir($f->getPathname()) : unlink($f->getPathname());
    }
    rmdir($dir);
}
function copy_into(string $from, string $to): void {
    if (is_dir($from)) {
        if (!is_dir($to)) mkdir($to, 0775, true);
        foreach (scandir($from) as $name) {
            if ($name !== '.' && $name !== '..') copy_into("$from/$name", "$to/$name");
        }
    } else {
        if (!is_dir(dirname($to))) mkdir(dirname($to), 0775, true);
        copy($from, $to);
    }
}

// ---------------------------------------------------------------- 1. website files
rrmdir($upload);
@unlink($deploy . '/iskreen-upload.zip');
mkdir($upload, 0775, true);
foreach (['index.html', 'style.css', 'script.js', '.htaccess', 'assets', 'api/api.php', 'api/db.php'] as $item) {
    copy_into("$root/$item", "$upload/$item");
}
// A config.php for the host, to fill in with the details from the hosting control panel.
file_put_contents("$upload/api/config.php", <<<'PHP'
<?php
// ISKREEN database login on your web host.
// Fill these in with the MySQL details from your hosting control panel
// (InfinityFree: Control Panel -> MySQL Databases).
return [
    'db_host'  => 'sqlXXX.infinityfree.com',   // "MySQL Host Name"
    'db_port'  => 3306,
    'db_name'  => 'if0_XXXXXXXX_iskreen',      // "MySQL DB Name"
    'db_user'  => 'if0_XXXXXXXX',              // "MySQL User Name"
    'db_pass'  => 'YOUR-VPANEL-PASSWORD',      // the hosting account (vPanel) password
    'timezone' => 'Asia/Manila',
];
PHP);
echo "Website files copied to deploy/upload\n";

// ---------------------------------------------------------------- 2. database file
$cfg = config();
$candidates = array_merge(
    glob('C:/Program Files/MySQL/MySQL Server */bin/mysqldump.exe') ?: [],
    glob('C:/laragon/bin/mysql/*/bin/mysqldump.exe') ?: [],
    ['C:/xampp/mysql/bin/mysqldump.exe']
);
$dump = 'mysqldump';
foreach ($candidates as $c) { if (is_file($c)) { $dump = $c; break; } }

$opts = tempnam(sys_get_temp_dir(), 'isk');
file_put_contents($opts, "[client]\nuser=\"{$cfg['db_user']}\"\npassword=\"" . addcslashes($cfg['db_pass'], "\"\\") . "\"\nhost=\"{$cfg['db_host']}\"\nport={$cfg['db_port']}\n");
$sqlFile = "$deploy/iskreen-database.sql";
// No --databases: the file must not contain CREATE DATABASE, because on a web host you
// import into the database the control panel already made for you.
$cmd = sprintf('"%s" --defaults-extra-file=%s --single-transaction --no-tablespaces --skip-comments --set-gtid-purged=OFF --skip-add-locks %s --ignore-table=%s --result-file=%s 2>&1',
    $dump, escapeshellarg($opts), escapeshellarg($cfg['db_name']), escapeshellarg($cfg['db_name'] . '.login_attempts'), escapeshellarg($sqlFile));
exec($cmd, $out, $code);
// login_attempts: structure only (failed logins from this laptop aren't needed online)
$cmd2 = sprintf('"%s" --defaults-extra-file=%s --no-data --no-tablespaces --skip-comments --set-gtid-purged=OFF %s login_attempts 2>&1',
    $dump, escapeshellarg($opts), escapeshellarg($cfg['db_name']));
exec($cmd2, $out2, $code2);
unlink($opts);
if ($code !== 0 || $code2 !== 0 || !is_file($sqlFile) || filesize($sqlFile) < 500) {
    echo "Database export FAILED:\n" . implode("\n", array_merge($out, $out2)) . "\n";
    exit(1);
}
// MySQL 8 writes "utf8mb4_0900_ai_ci" for some defaults; most free hosts run MariaDB, which
// doesn't know it. The ISKREEN tables use utf8mb4_unicode_ci, which works on both.
$sql = file_get_contents($sqlFile) . "\n" . implode("\n", $out2) . "\n";
$sql = str_replace('utf8mb4_0900_ai_ci', 'utf8mb4_unicode_ci', $sql);
$header = "-- ISKREEN database, exported " . date('Y-m-d H:i') . "\n"
        . "-- Import this in your host's phpMyAdmin: open your database, click Import, choose this file, click Go.\n"
        . "-- It creates the tables and copies all accounts, TVs, rentals and settings from the laptop.\n\n";
file_put_contents($sqlFile, $header . $sql);
$counts = [];
foreach (['users', 'tvs', 'rentals'] as $t) $counts[] = db()->query("SELECT COUNT(*) FROM $t")->fetchColumn() . " $t";
echo "Database exported to deploy/iskreen-database.sql (" . implode(', ', $counts) . ")\n";

// ---------------------------------------------------------------- 3. instructions
file_put_contents("$deploy/HOW-TO-UPLOAD.txt", <<<'TXT'
ISKREEN — PUT THE SYSTEM ONLINE (free PHP + MySQL hosting, e.g. InfinityFree)
=============================================================================

A. CREATE THE HOSTING ACCOUNT
  1. Go to https://www.infinityfree.com and sign up (free).
  2. Click "Create Account". Pick a free subdomain, e.g.  iskreen.infinityfreeapp.com
  3. Open the account's Control Panel (vPanel). Write down the vPanel password
     (Account details -> "Show" password). The database uses this same password.

B. CREATE THE DATABASE
  1. Control Panel -> "MySQL Databases".
  2. New database name:  iskreen   -> Create.
  3. Write down: MySQL Host Name (e.g. sql123.infinityfree.com),
                 MySQL DB Name   (e.g. if0_12345678_iskreen),
                 MySQL User Name (e.g. if0_12345678).

C. IMPORT YOUR DATA
  1. On the same page, click "Admin" next to the database (opens phpMyAdmin).
  2. Click "Import" -> "Choose File" -> select  deploy\iskreen-database.sql  -> "Go".
  3. You should see the tables: users, tvs, rentals, notifications, settings, login_attempts.

D. UPLOAD THE WEBSITE
  1. Account page -> "File Manager" -> open the  htdocs  folder.
  2. Delete the default files in htdocs (index2.html etc.).
  3. Upload  deploy\iskreen-upload.zip  into htdocs, then right-click it -> "Extract".
     (Or upload everything inside  deploy\upload\  with FileZilla.)
     htdocs must now contain: index.html, style.css, script.js, .htaccess, assets\, api\
  4. Delete the zip from htdocs.

E. CONNECT THE WEBSITE TO THE DATABASE
  1. In File Manager open  htdocs/api/config.php  and click Edit.
  2. Replace the XXX values with the details from step B and the vPanel password.
  3. Save.

F. TURN ON HTTPS (free)
  1. Control Panel -> "Free SSL Certificates" -> request one for your domain.
  2. When it says "Active", open https://your-domain

G. TEST
  1. Open your site. Log in as admin (you'll be asked to set a new password).
  2. Log in as a student on your phone and book a TV.

Notes
  * Bookings made online are saved on the host. The laptop (start-iskreen.bat) has its own
    separate copy — after going online, use the online site for everything.
  * To update the site later: run export-for-hosting.bat again and upload only the changed
    files (index.html, style.css, script.js, api/api.php, api/db.php). Do NOT re-import the
    database file, or online data would be replaced by the laptop's data.
  * Back up the online database: phpMyAdmin -> Export -> Go.
TXT);
echo "Instructions written to deploy/HOW-TO-UPLOAD.txt\n";
