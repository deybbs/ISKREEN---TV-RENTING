<?php
// Saves a full copy of the ISKREEN database to backups/iskreen_YYYY-MM-DD_HHMM.sql
// Restore it in MySQL Workbench (Server → Data Import → Import from Self-Contained File).
//
// Run with:  backup-database.bat   (or: php database/backup.php)

declare(strict_types=1);
require __DIR__ . '/../api/db.php';

if (PHP_SAPI !== 'cli') { http_response_code(403); exit('Run this from the command line.'); }

$cfg = config();

// Find mysqldump (comes with MySQL Server, Laragon or XAMPP).
$candidates = array_merge(
    glob('C:/Program Files/MySQL/MySQL Server */bin/mysqldump.exe') ?: [],
    glob('C:/laragon/bin/mysql/*/bin/mysqldump.exe') ?: [],
    ['C:/xampp/mysql/bin/mysqldump.exe', 'mysqldump']
);
$dump = null;
foreach ($candidates as $c) {
    if ($c === 'mysqldump' || is_file($c)) { $dump = $c; break; }
}

$dir = __DIR__ . '/../backups';
if (!is_dir($dir)) mkdir($dir, 0775, true);
$file = realpath($dir) . DIRECTORY_SEPARATOR . $cfg['db_name'] . '_' . date('Y-m-d_Hi') . '.sql';

// Put the password in a temporary options file so it never appears on the command line.
$opts = tempnam(sys_get_temp_dir(), 'isk');
file_put_contents($opts, "[client]\nuser=\"{$cfg['db_user']}\"\npassword=\"" . addcslashes($cfg['db_pass'], "\"\\") . "\"\nhost=\"{$cfg['db_host']}\"\nport={$cfg['db_port']}\n");

$cmd = sprintf('"%s" --defaults-extra-file=%s --single-transaction --no-tablespaces --databases %s --result-file=%s 2>&1',
    $dump, escapeshellarg($opts), escapeshellarg($cfg['db_name']), escapeshellarg($file));
exec($cmd, $out, $code);
unlink($opts);

if ($code !== 0 || !is_file($file) || filesize($file) < 100) {
    echo "Backup FAILED.\n" . implode("\n", $out) . "\n";
    @unlink($file);
    exit(1);
}
echo "Backup saved:\n  $file\n  (" . number_format(filesize($file) / 1024, 1) . " KB)\n";
echo "Keep a copy somewhere else too (Google Drive, a USB stick).\n";
