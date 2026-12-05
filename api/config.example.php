<?php
// Copy this file to config.php and fill in your MySQL login, then run setup-database.bat.
// Setup creates a MySQL account just for ISKREEN and rewrites config.php to use it,
// so your root password does not stay in the file.
// config.php is kept out of git so no password is ever uploaded.
return [
    'db_host' => '127.0.0.1',
    'db_port' => 3306,
    'db_name' => 'iskreen',
    'db_user' => 'root',
    'db_pass' => '',            // <-- your MySQL root password (only needed for the first setup)
    'timezone' => 'Asia/Manila',
];
