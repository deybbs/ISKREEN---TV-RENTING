# ISKREEN — TV Renting System

TV renting system for **PUP Calauan Campus**. Students and professors book a TV for a class (one day, with a start and end time); the Admin approves accounts and tracks payment, pickup and return.

Built with HTML, CSS and JavaScript (front end), PHP (API) and MySQL (database).

> **Note:** the GitHub Pages copy only shows the design. Logging in and renting need the PHP server and MySQL database below.

## Features

**Students / professors**
- Sign up with a student number or employee ID; the Admin approves the account first
- Rent a TV for one day, choosing the date, start time and end time (7:00 AM – 9:00 PM)
- Warning when the TV is already booked at the chosen time
- See rentals, payment and status; cancel a booking before pickup
- Notifications for every step; forgot-password request

**Admin**
- Approve or reject accounts (with a reason), edit users, reset passwords
- Manage TVs (name, price, units)
- Manage rentals: mark Paid → Picked up → Returned, undo a mis-click, cancel no-shows, track refunds
- Dashboard and reports with a date range
- Edit the contact details students see

**Security**
- Passwords are stored hashed, never as plain text
- Login pauses for 15 minutes after 5 wrong passwords
- The site uses its own MySQL account that can only access the `iskreen` database
- The default Admin password must be changed at first login

## Requirements (Windows)

- **MySQL 8** (e.g. MySQL Community Server; MySQL Workbench is optional)
- **PHP 8.1+** with `pdo_mysql` — Laragon or XAMPP both include it

## Setup

1. Copy `api/config.example.php` to `api/config.php` and type your MySQL **root** password in `db_pass`.
2. Double-click **`setup-database.bat`**. It:
   - creates the `iskreen` database and tables (or upgrades an older one, keeping the data),
   - adds starting data (4 TVs and sample accounts),
   - creates a MySQL account `iskreen_app` for the website and switches `api/config.php` to it, so your root password is removed from the file.

## Running

Double-click **`start-iskreen.bat`** and keep its black window open. It opens **http://localhost:8000**.
Phones on the same Wi-Fi can use the address shown in that window (e.g. `http://192.168.1.5:8000`).

Starting accounts:

| Role  | Username                     | Password                               |
|-------|------------------------------|----------------------------------------|
| Admin | `admin`                      | `admin123` (must be changed at first login) |
| User  | `juan`, `maria`, `carlos`    | `1234`                                 |

## Backups

Double-click **`backup-database.bat`**. A full copy is saved in the `backups/` folder (not uploaded to GitHub).
To restore: MySQL Workbench → *Server → Data Import → Import from Self-Contained File*.

## Putting it online

`start-iskreen.bat` uses PHP's built-in server, which is fine for a laptop on a local network. For students to use it from anywhere, upload the project to a web host with **PHP 8 + MySQL** (Apache or Nginx with HTTPS), create the database there, and fill in `api/config.php` with the host's MySQL details.

## Project structure

```
index.html, style.css, script.js   Website (login, user and admin pages)
assets/                             Campus photo and PUP logo
api/api.php                         All server actions (login, rent, approve, ...)
api/db.php                          Database connection and helpers
api/config.example.php              Template for api/config.php (database login)
database/schema.sql                 Database tables
database/setup.php                  Creates / upgrades the database
database/backup.php                 Saves a backup with mysqldump
*.bat                               Double-click shortcuts for Windows
```
