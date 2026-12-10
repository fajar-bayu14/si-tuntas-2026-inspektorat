# Spec Delta

## Purpose

Mengelola autentikasi pengguna SI-Tuntas: login dengan captcha, pilihan ingat saya, dan perlindungan halaman yang hanya dapat diakses pengguna terautentikasi.

## ADDED Requirements

### Requirement: Perlindungan Halaman Pengguna

Sistem MUST mencegah pengguna tanpa token membuka halaman apa pun selain halaman login, dan MUST mengarahkan pengguna yang sudah memiliki token menjauh dari halaman login.

#### Scenario: Membuka halaman tanpa token

- **WHEN** pengguna tanpa token membuka halaman selain `/login`
- **THEN** sistem mengarahkan pengguna ke `/login`

#### Scenario: Membuka halaman dengan token

- **WHEN** pengguna yang memiliki token membuka halaman selain `/login`
- **THEN** sistem menampilkan halaman tersebut

#### Scenario: Membuka halaman login dengan token

- **WHEN** pengguna yang sudah memiliki token membuka `/login`
- **THEN** sistem mengarahkan pengguna ke `/dashboard`

#### Scenario: Membuka halaman login tanpa token

- **WHEN** pengguna tanpa token membuka `/login`
- **THEN** sistem menampilkan form login

### Requirement: Pilihan Ingat Saya

Sistem MUST menyimpan token hanya selama sesi browser ketika "Remember me" tidak dicentang, dan MUST menyimpannya secara persisten ketika dicentang. Hanya satu pilihan yang boleh aktif pada satu waktu.

#### Scenario: Login dengan ingat saya

- **WHEN** pengguna login dengan "Remember me" dicentang
- **THEN** token tetap tersedia setelah browser ditutup dan dibuka kembali
- **AND** token dari penyimpanan sesi sebelumnya tidak tertinggal

#### Scenario: Login tanpa ingat saya

- **WHEN** pengguna login dengan "Remember me" tidak dicentang
- **THEN** token hanya tersedia selama sesi browser
- **AND** token dari penyimpanan persisten sebelumnya tidak tertinggal

#### Scenario: Memuat ulang halaman

- **WHEN** pengguna yang sudah login memuat ulang halaman
- **THEN** token yang tersimpan masih tersedia untuk menjaga sesi

### Requirement: Captcha pada Form Login

Sistem MUST mengambil captcha dari backend sebelum login dapat dikirim, menampilkan gambarnya, dan mengirim kunci beserta jawaban captcha bersama kredensial.

#### Scenario: Form login dibuka

- **WHEN** pengguna membuka halaman login
- **THEN** sistem mengambil captcha dari backend dan menampilkan gambar serta kolom jawabannya

#### Scenario: Login dengan captcha terisi

- **WHEN** pengguna mengirim kredensial beserta jawaban captcha
- **THEN** sistem mengirim `captcha_key` dan jawaban `captcha` ke endpoint login

#### Scenario: Captcha gagal dimuat

- **WHEN** permintaan captcha gagal karena jaringan atau server
- **THEN** sistem menampilkan pesan error dan menyediakan cara memuat ulang captcha
- **AND** sistem tidak mengirim login tanpa captcha

### Requirement: Captcha Diperbarui Setelah Login Gagal

Sistem MUST mengambil captcha baru setelah setiap percobaan login gagal, karena captcha bersifat sekali pakai.

#### Scenario: Kredensial atau captcha salah

- **WHEN** backend menolak login dengan status `422`, `401`, atau `403`
- **THEN** sistem menampilkan pesan error yang sesuai
- **AND** sistem memuat captcha baru sebelum pengguna mencoba lagi
