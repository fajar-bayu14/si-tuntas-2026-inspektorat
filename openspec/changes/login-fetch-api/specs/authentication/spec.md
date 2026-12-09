# Spec Delta

## Purpose

Menyediakan autentikasi pengguna di frontend SI-Tuntas dengan mengirim kredensial ke API backend, menyimpan sesi, dan menampilkan pesan error yang jelas.

## ADDED Requirements

### Requirement: Login Berhasil Menyimpan Sesi
Sistem MUST mengirim identitas (`login`) dan kata sandi ke endpoint login API dan, bila berhasil, menyimpan token beserta identitas pengguna sehingga pengguna terautentikasi.

#### Scenario: Login dengan kredensial valid
- **WHEN** pengguna mengirimkan `login` dan kata sandi yang valid melalui form login
- **THEN** sistem menerima token dari API dan menyimpannya
- **AND** pengguna diarahkan ke halaman setelah login

### Requirement: Kredensial Salah Ditolak dengan Pesan
Sistem MUST menampilkan pesan error saat API menolak kredensial dengan status `401`, tanpa menyimpan token.

#### Scenario: Login dengan kata sandi salah
- **WHEN** API mengembalikan status `401` karena kredensial tidak cocok
- **THEN** sistem menampilkan pesan bahwa kredensial tidak valid
- **AND** tidak ada token yang disimpan

### Requirement: Akun Nonaktif atau Peran Tidak Diizinkan Ditolak
Sistem MUST menampilkan pesan error saat API menolak dengan status `403` (akun nonaktif atau peran tidak diizinkan).

#### Scenario: Login dengan akun nonaktif
- **WHEN** API mengembalikan status `403`
- **THEN** sistem menampilkan pesan bahwa akun nonaktif atau perannya tidak diizinkan
- **AND** tidak ada token yang disimpan

### Requirement: Kegagalan Jaringan Ditangani
Sistem MUST menampilkan pesan error saat permintaan gagal mencapai server (jaringan atau server tidak tersedia).

#### Scenario: Server API tidak dapat dihubungi
- **WHEN** permintaan login gagal karena jaringan atau server tidak tersedia
- **THEN** sistem menampilkan pesan bahwa tidak dapat terhubung ke server

### Requirement: Sesi Bertahan Setelah Muat Ulang
Sistem MUST menyimpan token secara persisten sehingga pengguna tetap terautentikasi setelah halaman dimuat ulang.

#### Scenario: Muat ulang halaman setelah login
- **WHEN** pengguna yang sudah login memuat ulang halaman
- **THEN** token yang tersimpan masih tersedia untuk memanggil endpoint yang membutuhkan autentikasi
