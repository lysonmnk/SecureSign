# SecureSign
### Sistem Digital Signature dan Verifikasi Keaslian Dokumen Digital Berbasis Web Menggunakan SHA-256 dan ECDSA P-256

<p align="center">
  <strong>Trust Every Signature. Verify Every Document.</strong>
</p>

<p align="center">
  Web-Based Digital Document Signing & Verification Platform
</p>

---

## 1. Gambaran Umum Proyek

**SecureSign** adalah aplikasi berbasis web yang dirancang untuk melakukan penandatanganan digital dan verifikasi keaslian dokumen dengan memanfaatkan teknologi kriptografi.

Aplikasi ini menggunakan algoritma **SHA-256 (Secure Hash Algorithm 256-bit)** untuk menghasilkan nilai hash dokumen dan **ECDSA (Elliptic Curve Digital Signature Algorithm) dengan kurva P-256** untuk menghasilkan serta memverifikasi tanda tangan digital.

SecureSign memungkinkan pengguna untuk membuat pasangan kunci kriptografi, menandatangani dokumen menggunakan private key, menyimpan tanda tangan digital dalam format terpisah (*detached digital signature*), dan melakukan verifikasi menggunakan public key.

Salah satu prinsip utama aplikasi ini adalah menjaga private key dan dokumen asli tetap berada di perangkat pengguna. Backend hanya mengelola informasi akun, public key, metadata tanda tangan, riwayat aktivitas, serta informasi verifikasi yang diperlukan.

Dengan pendekatan tersebut, SecureSign ditujukan untuk memperlihatkan bagaimana kriptografi dapat digunakan untuk membangun sistem yang mendukung:

1. **Authentication** — memberikan bukti kriptografis bahwa tanda tangan dibuat menggunakan private key yang berpasangan dengan public key tertentu.
2. **Integrity** — mendeteksi perubahan pada dokumen setelah dokumen ditandatangani.
3. **Non-Repudiation** — menyediakan bukti kriptografis yang dapat mendukung pembuktian bahwa suatu tanda tangan dibuat menggunakan private key tertentu.

> Catatan: Non-repudiation dalam aplikasi ini merupakan dukungan bukti kriptografis, bukan jaminan hukum yang berdiri sendiri. Identitas asli penandatangan, penguasaan private key, waktu tepercaya, serta prosedur operasional tetap menentukan kekuatan pembuktiannya.

---

## 2. Latar Belakang

Dokumen digital semakin sering digunakan dalam kegiatan akademik, administrasi, bisnis, dan komunikasi profesional. Namun, dokumen digital relatif mudah disalin, dimodifikasi, atau disebarkan tanpa cara yang mudah untuk memastikan keasliannya.

Permasalahan tersebut menimbulkan beberapa risiko:

- Dokumen dapat diubah setelah dibuat atau dikirim.
- Penerima kesulitan memastikan bahwa dokumen benar-benar berasal dari pihak yang mengklaim sebagai pengirim.
- Tidak selalu tersedia mekanisme untuk memverifikasi apakah sebuah dokumen masih sama dengan dokumen yang ditandatangani.
- Bukti autentikasi dan integritas dokumen sering kali tidak terpisah dari aplikasi pembuat dokumen.

SecureSign dikembangkan sebagai demonstrasi penerapan kriptografi untuk mengatasi permasalahan tersebut melalui penandatanganan dan verifikasi digital.

Aplikasi ini tidak menggantikan tanda tangan elektronik tersertifikasi atau penyedia identitas tepercaya. Fokusnya adalah mendemonstrasikan mekanisme kriptografi SHA-256 dan ECDSA secara transparan dan dapat diuji.

---

## 3. Tujuan Proyek

Tujuan utama pengembangan SecureSign adalah:

1. Mengimplementasikan pembangkitan pasangan kunci menggunakan ECDSA P-256.
2. Mengimplementasikan perhitungan hash dokumen menggunakan SHA-256.
3. Mengimplementasikan proses penandatanganan dokumen digital menggunakan private key.
4. Mengimplementasikan proses verifikasi tanda tangan menggunakan public key.
5. Menyediakan mekanisme ekspor dan impor private key dalam format terenkripsi.
6. Menyediakan direktori public key agar pengguna dapat mendaftarkan dan menemukan public key.
7. Menyajikan informasi kriptografis seperti hash, komponen tanda tangan `r` dan `s`, serta public key `Q`.
8. Menyediakan riwayat penandatanganan dan verifikasi.
9. Menunjukkan perbedaan hasil verifikasi dokumen asli, dokumen yang dimodifikasi, dan dokumen dengan public key yang salah.

---

## 4. Ruang Lingkup Aplikasi

### 4.1 Fitur Utama

SecureSign memiliki enam modul utama.

| No. | Modul | Deskripsi |
|---|---|---|
| 1 | Key Management | Membuat, mengimpor, mengekspor, mendaftarkan, dan mencabut public key. |
| 2 | Document Signing | Menghitung SHA-256 dan menghasilkan tanda tangan ECDSA untuk dokumen. |
| 3 | Signature Verification | Memverifikasi dokumen menggunakan signature dan public key. |
| 4 | Public Key Directory | Menyediakan direktori public key pengguna. |
| 5 | Crypto Inspector | Menampilkan informasi hash, signature `r` dan `s`, serta public key `Q`. |
| 6 | Activity History | Menampilkan riwayat penandatanganan, verifikasi, dan aktivitas kunci. |

### 4.2 Format Dokumen yang Didukung

Aplikasi dirancang untuk menerima dokumen dengan format:

- PDF (`.pdf`)
- Microsoft Word (`.docx`)
- Gambar (`.png`, `.jpg`, `.jpeg`)
- Text (`.txt`)

Dokumen akan diproses sebagai data byte asli (*raw file bytes*). Aplikasi tidak mengubah isi, mengonversi, atau menyimpan ulang dokumen sebelum proses penandatanganan.

Hal ini penting karena perubahan satu byte saja dapat menghasilkan nilai hash yang berbeda.

### 4.3 Batasan Proyek

Untuk menjaga ruang lingkup tetap sesuai kebutuhan akademik:

- Tidak menggunakan blockchain.
- Tidak menggunakan Artificial Intelligence.
- Tidak memerlukan microservices.
- Tidak menggunakan Redis.
- Tidak menyimpan private key pada backend.
- Tidak menyimpan dokumen asli pada database.
- Tidak mengubah ECDSA menjadi mekanisme enkripsi dokumen.
- Tidak mengklaim tanda tangan sebagai tanda tangan elektronik tersertifikasi.

---

## 5. Teknologi yang Digunakan

Stack teknologi berikut merupakan stack utama yang digunakan dalam pengembangan SecureSign.

| Bagian | Teknologi | Fungsi |
|---|---|---|
| Frontend | Next.js | Membangun aplikasi web dan halaman antarmuka. |
| Bahasa Frontend | TypeScript | Menyediakan tipe data dan membantu mencegah kesalahan kode. |
| Styling | Tailwind CSS | Mengatur desain dan layout. |
| UI Components | shadcn/ui | Menyediakan komponen antarmuka. |
| Icons | Lucide React | Menyediakan ikon antarmuka. |
| Backend | Go | Membangun layanan backend. |
| Backend Framework | Gin | Menangani HTTP routing dan middleware. |
| ORM | GORM | Menghubungkan Go dengan database. |
| Database | MySQL 8.4 | Menyimpan data akun, public key, dan metadata. |
| Cryptography | Web Crypto API | Menjalankan proses kriptografi di browser. |
| Hashing | SHA-256 | Menghasilkan hash dokumen. |
| Digital Signature | ECDSA P-256 | Membuat dan memverifikasi tanda tangan digital. |
| Key Encryption | AES-256-GCM | Mengenkripsi private key untuk penyimpanan lokal. |
| Key Derivation | PBKDF2-HMAC-SHA-256 | Menghasilkan kunci enkripsi dari password. |
| Key Format | JWK | Format pertukaran public dan private key. |
| Local Development | Docker Compose | Menjalankan database dan lingkungan pengembangan. |
| Repository | GitHub | Menyimpan source code dan dokumentasi. |
| Deployment | Railway | Men-deploy frontend, backend, dan database. |

### 5.1 Arsitektur Pemrosesan Kriptografi

Proses kriptografi utama dilakukan pada browser pengguna melalui Web Crypto API.

Alasan penggunaan pendekatan ini:

- Private key tidak perlu dikirim ke backend.
- Dokumen asli tidak perlu diunggah ke server untuk ditandatangani.
- Pengguna memiliki kendali atas private key.
- Proses hash, sign, dan verify dapat dilakukan langsung pada perangkat pengguna.

Web Crypto API digunakan dari modul frontend yang berjalan di browser, bukan dari Server Components Next.js.

Web Crypto API membutuhkan secure context. Pengembangan melalui `localhost` diperbolehkan, sedangkan deployment produksi harus menggunakan HTTPS.

---

## 6. Konsep Dasar Kriptografi

Sebelum membangun aplikasi, penting untuk memahami hubungan antara komponen kriptografi yang digunakan.

### 6.1 SHA-256

SHA-256 merupakan algoritma hash yang mengubah data dengan ukuran berapa pun menjadi nilai hash sepanjang 256 bit atau 32 byte.

Hasilnya biasanya ditampilkan dalam format hexadecimal dengan panjang 64 karakter.

Contoh:

```text
Original Document:
surat-perjanjian.pdf

SHA-256:
a1b2c3d4e5f6...
```

Sifat utama SHA-256:

- Menghasilkan panjang hash tetap.
- Perubahan kecil pada dokumen akan menghasilkan hash berbeda.
- Digunakan untuk mendeteksi perubahan dokumen.
- Tidak dapat digunakan untuk mengembalikan hash menjadi dokumen asli.

SHA-256 sendiri bukan algoritma enkripsi.

### 6.2 ECDSA P-256

ECDSA adalah algoritma tanda tangan digital yang menggunakan kriptografi kurva eliptik.

ECDSA menggunakan sepasang kunci:

**Private Key**
- Bersifat rahasia.
- Digunakan untuk menghasilkan tanda tangan digital.
- Tidak boleh dikirim atau disimpan pada backend.

**Public Key**
- Dapat dibagikan kepada orang lain.
- Digunakan untuk memverifikasi tanda tangan.
- Dapat didaftarkan ke public key directory.

SecureSign menggunakan kurva `P-256`, yang juga dikenal dengan nama `secp256r1`.

### 6.3 Hubungan SHA-256 dan ECDSA

Secara konseptual, proses penandatanganan adalah:

```text
Document Bytes
      |
      v
SHA-256 hashing
      |
      v
ECDSA signing using Private Key
      |
      v
Digital Signature (r, s)
```

Penerima melakukan verifikasi menggunakan public key.

**Ketentuan implementasi penting:** Web Crypto API melakukan hashing SHA-256 secara internal ketika `subtle.sign()` atau `subtle.verify()` dipanggil dengan parameter `{ name: "ECDSA", hash: "SHA-256" }`.

Oleh karena itu, saat menggunakan Web Crypto API:

- Hitung SHA-256 secara terpisah menggunakan `subtle.digest()` untuk ditampilkan dan disimpan sebagai metadata.
- Kirim byte dokumen asli ke `subtle.sign()`.
- Kirim byte dokumen asli ke `subtle.verify()`.
- Jangan mengirim hasil hash SHA-256 ke fungsi sign atau verify dengan konfigurasi yang sama, karena hal tersebut akan menyebabkan hashing ulang.

Contoh:

```typescript
const digest = await crypto.subtle.digest(
  "SHA-256",
  fileBytes
);

const signature = await crypto.subtle.sign(
  {
    name: "ECDSA",
    hash: "SHA-256",
  },
  privateKey,
  fileBytes
);
```

### 6.4 Format Tanda Tangan

Web Crypto API menghasilkan tanda tangan ECDSA dalam format IEEE-P1363.

Untuk kurva P-256:

```text
Signature = r || s
```

Ukuran:

- `r`: 32 byte.
- `s`: 32 byte.
- Total: 64 byte.

SecureSign menyimpan representasi `r` dan `s` sebagai Base64 dalam file signature JSON dan dapat menampilkan versi hexadecimal pada Crypto Inspector.

Saat melakukan verifikasi, kedua komponen harus direkonstruksi menjadi format raw 64 byte sebelum dikirim ke `subtle.verify()`.

### 6.5 Public Key Fingerprint

Setiap public key memiliki fingerprint untuk membantu membedakan dan mengidentifikasi kunci.

Fingerprint SecureSign menggunakan SHA-256 atas JWK thumbprint sesuai RFC 7638.

Untuk public key P-256, properti yang digunakan dalam representasi kanonis adalah:

```json
{
  "crv": "P-256",
  "kty": "EC",
  "x": "PUBLIC_KEY_X",
  "y": "PUBLIC_KEY_Y"
}
```

Properti tersebut disusun dalam urutan kanonis, di-encode sebagai UTF-8, kemudian dihitung menggunakan SHA-256.

Jangan menghitung fingerprint dari serialisasi JSON sembarang karena urutan properti atau field tambahan dapat membuat hasil tidak konsisten.

---

## 7. Alur Utama Aplikasi

### 7.1 Alur Registrasi dan Login

```text
User
 |
 v
Register Account
 |
 v
Backend Validates Input
 |
 v
Password Hashing
 |
 v
Save User to MySQL
 |
 v
Login
 |
 v
Create Secure Session
 |
 v
Dashboard
```

Password akun disimpan dalam bentuk hash menggunakan bcrypt atau Argon2id. Password akun berbeda dengan password yang digunakan untuk mengenkripsi private key.

### 7.2 Alur Pembuatan Key Pair

```text
User opens Key Management
          |
          v
Generate ECDSA P-256 Key Pair
          |
          v
   +------+------+
   |             |
   v             v
Private Key   Public Key
   |             |
   v             v
Encrypt locally  Export public JWK
   |             |
   v             v
Download .sskey  Register to Backend
```

Ketentuan:

- Private key tidak dikirim ke backend.
- Public key dapat dikirim ke backend.
- Private key dapat disimpan sebagai file terenkripsi `.sskey`.
- Public key dapat memiliki status `ACTIVE` atau `REVOKED`.

### 7.3 Alur Document Signing

```text
User selects document
          |
          v
Read original file bytes
          |
          v
Calculate SHA-256
          |
          v
Import encrypted private key
          |
          v
ECDSA P-256 signing
          |
          v
Generate Signature (r, s)
          |
          v
Create detached signature JSON
          |
          v
Download .json file
          |
          v
Save signature metadata to backend
```

Pengguna harus memasukkan password untuk membuka private key yang terenkripsi.

Dokumen tetap berada di browser dan tidak dikirim ke backend.

### 7.4 Alur Verification

```text
User selects original document
             |
             v
Upload signature JSON
             |
             v
Select trusted public key
             |
             v
Read document bytes
             |
             v
Calculate SHA-256
             |
             v
Reconstruct signature (r, s)
             |
             v
Verify ECDSA signature
             |
       +-----+-----+
       |           |
       v           v
     VALID       INVALID
```

Verifikasi matematis harus menggunakan public key yang dipilih atau telah dipercaya oleh pengguna. Public key yang sekadar tertanam dalam file signature tidak otomatis dapat dipercaya.

---

## 8. Sistem File SecureSign

SecureSign menggunakan dua jenis file utama:

1. `.sskey` untuk menyimpan private key terenkripsi.
2. `.json` untuk menyimpan detached digital signature.

### 8.1 File Private Key: `.sskey`

Private key harus dienkripsi terlebih dahulu sebelum diekspor.

Format `.sskey` menggunakan struktur JSON berikut:

```json
{
  "format": "securesign-encrypted-key",
  "version": 1,
  "kdf": {
    "name": "PBKDF2",
    "hash": "SHA-256",
    "iterations": 600000,
    "salt": "BASE64_SALT"
  },
  "cipher": {
    "name": "AES-256-GCM",
    "iv": "BASE64_IV"
  },
  "encrypted_private_key": "BASE64_CIPHERTEXT"
}
```

Struktur ini merupakan format desain SecureSign, bukan format standar eksternal.

Ketentuan implementasi:

- Salt dihasilkan secara acak dengan ukuran 16 byte.
- IV AES-GCM dihasilkan secara acak dan unik untuk setiap proses enkripsi, dengan ukuran 12 byte.
- PBKDF2-HMAC-SHA-256 digunakan untuk memperoleh kunci AES dari password pengguna.
- Jumlah iterasi awal adalah 600.000 dan harus diuji pada perangkat target agar pengalaman pengguna tetap layak.
- AES-GCM menggunakan kunci 256 bit.
- Authentication tag GCM harus tetap disimpan bersama ciphertext.
- Password tidak pernah dikirim ke backend.
- Password tidak boleh ditulis ke log.
- Informasi versi, algoritma, dan parameter derivasi harus divalidasi saat impor.

Gunakan Additional Authenticated Data (AAD) untuk mengikat metadata format dan parameter enkripsi ke ciphertext, sehingga perubahan metadata dapat dideteksi saat proses dekripsi.

Alur enkripsi:

```text
Private JWK
    |
    v
Convert to UTF-8
    |
    v
Generate Random Salt
    |
    v
PBKDF2-HMAC-SHA-256
    |
    v
Derive AES-256 Key
    |
    v
Generate Random IV
    |
    v
AES-256-GCM Encryption
    |
    v
Build .sskey JSON
```

Alur dekripsi merupakan kebalikannya. Apabila password salah atau ciphertext telah dimodifikasi, proses dekripsi harus gagal.

### 8.2 File Digital Signature: `.json`

Contoh struktur signature:

```json
{
  "format": "securesign-signature",
  "version": 1,
  "document": {
    "file_name": "contract.pdf",
    "media_type": "application/pdf",
    "size_bytes": 102400,
    "hash_algorithm": "SHA-256",
    "sha256": "DOCUMENT_HASH_HEX"
  },
  "signature": {
    "algorithm": "ECDSA",
    "curve": "P-256",
    "hash": "SHA-256",
    "encoding": "IEEE-P1363",
    "r_base64": "SIGNATURE_R_BASE64",
    "s_base64": "SIGNATURE_S_BASE64",
    "value_base64": "FULL_SIGNATURE_BASE64"
  },
  "signer": {
    "display_name": "Example User",
    "email": "user@example.com",
    "public_key_fingerprint": "PUBLIC_KEY_FINGERPRINT"
  },
  "public_key": {
    "kty": "EC",
    "crv": "P-256",
    "x": "PUBLIC_KEY_X",
    "y": "PUBLIC_KEY_Y"
  },
  "metadata": {
    "signed_at": "2026-12-08T10:00:00.000Z",
    "application": "SecureSign"
  }
}
```

Catatan penting:

- `value_base64` berisi 64 byte tanda tangan IEEE-P1363.
- `r_base64` dan `s_base64` masing-masing berisi 32 byte.
- `x` dan `y` menggunakan Base64URL sebagaimana format JWK.
- Public key dalam signature file hanya membantu proses identifikasi dan verifikasi. Pengguna tetap harus memilih atau mengonfirmasi public key yang dipercaya.
- `signed_at` merupakan waktu yang dilaporkan oleh perangkat pengguna dan bukan bukti waktu tepercaya dari otoritas timestamp.

Pada versi pertama, tanda tangan dibuat terhadap byte asli dokumen. Dengan demikian, filename, timestamp, dan identitas yang berada di metadata tidak otomatis ikut ditandatangani. Jangan mengklaim metadata tersebut dilindungi tanda tangan digital. Pengembangan signed manifest dapat ditambahkan pada versi berikutnya apabila diperlukan.

---

## 9. Struktur Halaman dan Fitur Frontend

Aplikasi menggunakan Next.js, TypeScript, Tailwind CSS, shadcn/ui, dan Lucide React.

Desain yang direkomendasikan adalah **professional dark security dashboard** dengan tampilan modern, rapi, dan berorientasi pada informasi.

Gunakan warna dasar charcoal atau deep navy dengan aksen biru/cyan. Status `VALID` menggunakan hijau dan status `INVALID` menggunakan merah. Hindari animasi berlebihan agar informasi teknis tetap menjadi fokus utama.

### 9.1 Landing Page

Tujuan: memperkenalkan SecureSign kepada pengguna.

Komponen:

- Navbar.
- Logo SecureSign.
- Hero section.
- Deskripsi singkat aplikasi.
- Penjelasan cara kerja.
- Ringkasan fitur.
- CTA Register dan Login.
- Footer.

### 9.2 Authentication

Halaman:

- Register.
- Login.
- Logout.
- Profile.

Fungsi:

- Registrasi akun.
- Login menggunakan email dan password.
- Menampilkan informasi pengguna.
- Mengelola sesi pengguna.

### 9.3 Dashboard

Dashboard menampilkan ringkasan aktivitas pengguna.

Komponen:

- Total signature.
- Total verification.
- Jumlah public key aktif.
- Aktivitas terbaru.
- Tombol Sign Document.
- Tombol Verify Document.
- Status keamanan akun.

Data dashboard diambil dari backend berdasarkan akun yang sedang login.

### 9.4 Key Management

Halaman untuk mengelola pasangan kunci.

Fitur:

- Generate ECDSA P-256 key pair.
- Menampilkan key fingerprint.
- Export encrypted private key `.sskey`.
- Import encrypted private key `.sskey`.
- Register public key.
- Melihat daftar public key.
- Melihat status key.
- Revoke public key.

Jangan pernah menampilkan private key dalam bentuk plaintext secara permanen di UI atau mengirimkannya ke backend.

### 9.5 Document Signing

Halaman untuk melakukan tanda tangan digital.

Tahapan:

1. Memilih dokumen.
2. Melihat nama dan ukuran dokumen.
3. Menghitung SHA-256.
4. Memilih pasangan private key yang sesuai.
5. Memasukkan password `.sskey`.
6. Melakukan dekripsi private key secara lokal.
7. Menjalankan ECDSA signing.
8. Menghasilkan `r` dan `s`.
9. Membuat file signature JSON.
10. Mengunduh hasil signature.
11. Menyimpan metadata ke backend.

Tampilkan ringkasan file dan hasil proses sebelum pengguna mengunduh signature.

### 9.6 Signature Verification

Halaman untuk memverifikasi tanda tangan.

Input:

- Dokumen asli.
- File signature `.json`.
- Public key yang telah terdaftar atau public key yang diimpor untuk proses pemeriksaan.

Hasil:

- `VALID`
- `INVALID`
- `INDETERMINATE` atau kesalahan input apabila data tidak dapat diproses.

Informasi yang ditampilkan:

- Nama dokumen.
- Hash SHA-256 aktual.
- Hash SHA-256 yang terdapat pada signature file.
- Identitas yang diklaim oleh signature metadata.
- Fingerprint public key.
- Status public key.
- Hasil verifikasi ECDSA.
- Waktu yang tercantum di metadata.

`VALID` hanya diberikan apabila signature berhasil diverifikasi dengan public key yang dipilih dan hash dokumen sesuai dengan hash pada signature file.

Public key yang telah dicabut masih mungkin berhasil memverifikasi signature secara matematis. Karena itu, tampilan harus memisahkan **mathematical signature validity** dan **public key trust/revocation status**.

### 9.7 Crypto Inspector

Halaman untuk memperlihatkan komponen kriptografi secara lebih detail.

Informasi yang ditampilkan:

| Komponen | Keterangan |
|---|---|
| Document SHA-256 | Hash dokumen dalam hexadecimal. |
| Hash Base64 | Representasi hash dalam Base64. |
| Signature Algorithm | ECDSA. |
| Curve | P-256. |
| Hash Algorithm | SHA-256. |
| Signature Encoding | IEEE-P1363. |
| Signature r | Komponen pertama signature. |
| Signature s | Komponen kedua signature. |
| Public Key Q | Informasi public key berupa koordinat X dan Y. |
| Fingerprint | SHA-256 JWK thumbprint. |

Halaman ini membantu pengguna memahami bagaimana tanda tangan digital dibentuk dan diverifikasi.

### 9.8 Activity History

Menampilkan aktivitas yang telah dilakukan pengguna, seperti:

- Key pair generated.
- Public key registered.
- Public key revoked.
- Document signed.
- Signature verified.
- Verification failed.

Riwayat hanya menyimpan metadata dan status proses. Jangan menyimpan isi dokumen atau private key.

### 9.9 Settings

Pengaturan yang dapat disediakan:

- Informasi akun.
- Pengaturan profil.
- Informasi keamanan.
- Pengelolaan sesi.
- Logout.

---

## 10. Arsitektur Sistem

SecureSign menggunakan arsitektur frontend-backend dengan pemrosesan kriptografi di browser.

```text
+--------------------------------------------------+
|                    USER                          |
+--------------------------------------------------+
                     |
                     v
+--------------------------------------------------+
|                 FRONTEND                         |
|                                                  |
|                 Next.js                          |
|                 TypeScript                       |
|                                                  |
|  +---------------+  +-------------------------+  |
|  | User Interface|  | Client Crypto Modules   |  |
|  |               |  |                         |  |
|  | Dashboard     |  | SHA-256                 |  |
|  | Key Management|  | ECDSA P-256             |  |
|  | Signing       |  | AES-256-GCM             |  |
|  | Verification  |  | PBKDF2                  |  |
|  | Inspector     |  | JWK Import/Export       |  |
|  +---------------+  +-------------------------+  |
|           |                       |              |
+-----------|-----------------------|--------------+
            |                       |
            | HTTP API              | Local Crypto
            v                       v
+-------------------------+   +--------------------+
|       BACKEND           |   | USER DEVICE         |
|                         |   |                    |
|       Go + Gin          |   | Original Document  |
|                         |   | Private Key        |
|  Authentication        |   | Encrypted .sskey   |
|  Public Key Directory   |   | Signature Process  |
|  Signature Metadata    |   |                    |
|  Verification History  |   +--------------------+
|  Audit Log              |
+------------|------------+
             |
             v
+-------------------------+
|        MySQL 8.4        |
|                         |
|  users                  |
|  public_keys            |
|  signature_records      |
|  verification_records   |
|  user_sessions          |
|  audit_logs             |
+-------------------------+
```

### 10.1 Tanggung Jawab Frontend

Frontend bertanggung jawab atas:

- Tampilan aplikasi.
- Pengelolaan interaksi pengguna.
- Pembacaan dokumen lokal.
- Pembangkitan pasangan kunci.
- Perhitungan SHA-256.
- Proses signing dan verification.
- Enkripsi serta dekripsi private key.
- Impor dan ekspor file kriptografi.
- Pemanggilan API backend.

### 10.2 Tanggung Jawab Backend

Backend bertanggung jawab atas:

- Registrasi dan autentikasi akun.
- Manajemen sesi.
- Registrasi dan pencarian public key.
- Pengelolaan status public key.
- Penyimpanan metadata signature.
- Penyimpanan riwayat verifikasi.
- Audit log.
- Validasi request dan otorisasi.
- Penyediaan REST API.

Backend tidak menerima private key atau dokumen asli untuk proses signing dan verification.

### 10.3 Tanggung Jawab Database

MySQL digunakan untuk menyimpan informasi terstruktur, termasuk akun, public key, metadata signature, riwayat verifikasi, sesi, dan audit log.

Database tidak digunakan untuk menyimpan private key maupun dokumen asli.

---

## 11. Struktur Direktori Proyek

Struktur repository yang direkomendasikan:

```text
securesign/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   │   ├── login/
│   │   │   │   └── register/
│   │   │   │
│   │   │   ├── (dashboard)/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── keys/
│   │   │   │   ├── signing/
│   │   │   │   ├── verification/
│   │   │   │   ├── inspector/
│   │   │   │   ├── history/
│   │   │   │   └── settings/
│   │   │   │
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   │
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── layout/
│   │   │   ├── dashboard/
│   │   │   ├── keys/
│   │   │   ├── signing/
│   │   │   ├── verification/
│   │   │   └── inspector/
│   │   │
│   │   ├── hooks/
│   │   ├── lib/
│   │   │   ├── crypto/
│   │   │   │   ├── key-generation.ts
│   │   │   │   ├── key-import-export.ts
│   │   │   │   ├── hash.ts
│   │   │   │   ├── signing.ts
│   │   │   │   ├── verification.ts
│   │   │   │   ├── key-encryption.ts
│   │   │   │   ├── signature-format.ts
│   │   │   │   └── fingerprint.ts
│   │   │   │
│   │   │   ├── api/
│   │   │   │   ├── client.ts
│   │   │   │   ├── auth.ts
│   │   │   │   ├── keys.ts
│   │   │   │   ├── signatures.ts
│   │   │   │   └── verification.ts
│   │   │   │
│   │   │   └── utils/
│   │   │
│   │   ├── types/
│   │   │   ├── crypto.ts
│   │   │   ├── signature.ts
│   │   │   └── api.ts
│   │   │
│   │   └── styles/
│   │
│   ├── package.json
│   ├── tsconfig.json
│   └── next.config.ts
│
├── backend/
│   ├── cmd/
│   │   └── api/
│   │       └── main.go
│   │
│   ├── internal/
│   │   ├── config/
│   │   ├── handler/
│   │   ├── middleware/
│   │   ├── service/
│   │   ├── repository/
│   │   ├── model/
│   │   ├── database/
│   │   └── response/
│   │
│   ├── migrations/
│   ├── tests/
│   ├── go.mod
│   └── go.sum
│
├── infra/
│   └── docker-compose.yml
│
├── docs/
│   ├── architecture.md
│   ├── cryptography-flow.md
│   ├── database-design.md
│   ├── api-specification.md
│   ├── security-analysis.md
│   └── test-cases.md
│
├── .env.example
├── .gitignore
└── README.md
```

Struktur ini merupakan rancangan awal. Coding agent harus mengikutinya secara konsisten, tetapi boleh menyesuaikan detail implementasi selama pemisahan tanggung jawab tetap terjaga dan perubahan didokumentasikan.

---

## 12. Rancangan Database

Database menggunakan MySQL 8.4 dengan GORM sebagai ORM.

SecureSign memiliki enam tabel utama.

### 12.1 Tabel `users`

Menyimpan informasi akun pengguna.

| Field | Tipe Data | Keterangan |
|---|---|---|
| id | BIGINT | Primary key. |
| full_name | VARCHAR(150) | Nama pengguna. |
| email | VARCHAR(191) | Email unik. |
| password_hash | VARCHAR(255) | Hash password akun. |
| account_status | VARCHAR(20) | Status akun. |
| created_at | DATETIME(6) | Waktu pembuatan. |
| updated_at | DATETIME(6) | Waktu perubahan. |

Password wajib disimpan dalam bentuk hash menggunakan bcrypt atau Argon2id.

### 12.2 Tabel `public_keys`

Menyimpan public key yang didaftarkan oleh pengguna.

| Field | Tipe Data | Keterangan |
|---|---|---|
| id | BIGINT | Primary key. |
| user_id | BIGINT | Relasi ke users. |
| key_name | VARCHAR(100) | Nama kunci. |
| algorithm | VARCHAR(30) | ECDSA. |
| curve | VARCHAR(30) | P-256. |
| public_jwk | JSON | Public key dalam format JWK. |
| fingerprint_sha256 | VARCHAR(64) | JWK thumbprint. |
| status | VARCHAR(20) | ACTIVE atau REVOKED. |
| created_at | DATETIME(6) | Waktu pendaftaran. |
| revoked_at | DATETIME(6) | Waktu pencabutan. |

Private key tidak boleh disimpan dalam tabel ini.

### 12.3 Tabel `signature_records`

Menyimpan metadata tanda tangan digital.

| Field | Tipe Data | Keterangan |
|---|---|---|
| id | BIGINT | Primary key. |
| signer_user_id | BIGINT | Pengguna penandatangan. |
| public_key_id | BIGINT | Public key yang digunakan. |
| document_name | VARCHAR(255) | Nama dokumen. |
| document_size | BIGINT | Ukuran dokumen. |
| document_sha256 | VARCHAR(64) | Hash dokumen. |
| hash_algorithm | VARCHAR(30) | SHA-256. |
| signature_algorithm | VARCHAR(30) | ECDSA. |
| curve | VARCHAR(30) | P-256. |
| signature_r | VARCHAR(100) | Komponen r. |
| signature_s | VARCHAR(100) | Komponen s. |
| signature_encoding | VARCHAR(30) | IEEE-P1363. |
| client_signed_at | DATETIME(6) | Waktu dari perangkat pengguna. |
| created_at | DATETIME(6) | Waktu penerimaan metadata oleh backend. |

`client_signed_at` tidak dianggap sebagai waktu tepercaya. `created_at` menunjukkan waktu pencatatan pada server, bukan timestamp authority.

### 12.4 Tabel `verification_records`

Menyimpan riwayat verifikasi.

| Field | Tipe Data | Keterangan |
|---|---|---|
| id | BIGINT | Primary key. |
| verifier_user_id | BIGINT | Pengguna yang melakukan verifikasi. |
| public_key_id | BIGINT | Public key yang dipilih, dapat NULL. |
| signature_record_id | BIGINT | Referensi signature record, dapat NULL. |
| document_name | VARCHAR(255) | Nama dokumen. |
| expected_sha256 | VARCHAR(64) | Hash dari signature file. |
| actual_sha256 | VARCHAR(64) | Hash dari dokumen aktual. |
| result | VARCHAR(20) | VALID, INVALID, INDETERMINATE. |
| failure_code | VARCHAR(100) | Alasan kegagalan. |
| verified_at | DATETIME(6) | Waktu pencatatan. |

Riwayat ini hanya menyimpan hasil dan metadata. Dokumen asli tetap berada di perangkat pengguna.

### 12.5 Tabel `user_sessions`

Menyimpan informasi sesi pengguna.

| Field | Tipe Data | Keterangan |
|---|---|---|
| id | BIGINT | Primary key. |
| user_id | BIGINT | Relasi ke users. |
| session_hash | VARCHAR(64) | Hash token sesi. |
| expires_at | DATETIME(6) | Waktu kedaluwarsa. |
| revoked_at | DATETIME(6) | Waktu pencabutan. |
| created_at | DATETIME(6) | Waktu pembuatan sesi. |

Token sesi mentah tidak perlu disimpan di database. Simpan hash token sesi.

### 12.6 Tabel `audit_logs`

Menyimpan aktivitas penting.

| Field | Tipe Data | Keterangan |
|---|---|---|
| id | BIGINT | Primary key. |
| actor_user_id | BIGINT | Pengguna yang melakukan aktivitas, dapat NULL. |
| action | VARCHAR(100) | Jenis aktivitas. |
| target_type | VARCHAR(100) | Tipe objek. |
| target_id | VARCHAR(100) | ID objek. |
| details | JSON | Informasi tambahan yang aman. |
| created_at | DATETIME(6) | Waktu aktivitas. |

Jangan pernah menyimpan password, token sesi mentah, private key, atau isi dokumen ke dalam audit log.

### 12.7 Relasi Antar Tabel

```text
users
  |
  |------ public_keys
  |
  |------ signature_records
  |
  |------ verification_records
  |
  |------ user_sessions
  |
  |------ audit_logs

public_keys
  |
  |------ signature_records
  |
  |------ verification_records

signature_records
  |
  |------ verification_records
```

Gunakan foreign key, unique constraint, index, dan aturan penghapusan yang sesuai. Hindari menghapus public key yang masih diperlukan oleh riwayat signature. Gunakan pencabutan status daripada penghapusan permanen.

**Tidak ada tabel `private_keys` maupun `documents`**, karena private key dan dokumen asli tidak disimpan di backend.

---

## 13. Rancangan REST API

Backend menggunakan Go dan Gin.

Prefix API:

```text
/api/v1
```

Daftar endpoint berikut adalah kontrak API yang direncanakan. Implementasi harus mengikuti kontrak ini atau mendokumentasikan perubahan yang diperlukan.

### 13.1 Authentication

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/auth/register` | Membuat akun. |
| POST | `/auth/login` | Login. |
| POST | `/auth/logout` | Logout dan mencabut sesi. |
| GET | `/auth/me` | Mengambil informasi pengguna yang login. |

### 13.2 Public Key Management

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/public-keys` | Menampilkan direktori public key. |
| POST | `/public-keys` | Mendaftarkan public key. |
| GET | `/public-keys/:id` | Detail public key. |
| GET | `/public-keys/fingerprint/:fingerprint` | Mencari public key berdasarkan fingerprint. |
| POST | `/public-keys/:id/revoke` | Mencabut public key. |

### 13.3 Signature Metadata

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/signatures` | Menyimpan metadata signature. |
| GET | `/signatures` | Menampilkan daftar signature pengguna. |
| GET | `/signatures/:id` | Detail signature. |

### 13.4 Verification History

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/verifications` | Menyimpan hasil verifikasi dari frontend. |
| GET | `/verifications` | Menampilkan riwayat verifikasi. |
| GET | `/verifications/:id` | Detail riwayat verifikasi. |

### 13.5 Dashboard dan Health Check

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/health` | Memeriksa status backend. |
| GET | `/api/v1/dashboard/summary` | Mengambil ringkasan dashboard. |

### 13.6 Ketentuan API

Setiap endpoint harus memiliki:

- Validasi input.
- Penanganan error.
- Authentication jika diperlukan.
- Authorization berdasarkan kepemilikan data.
- Response JSON yang konsisten.
- HTTP status code yang sesuai.
- Logging yang aman.

Backend tidak boleh menerima request yang mengandung private JWK atau password untuk membuka file `.sskey`.

Penting: backend menerima hasil verifikasi dari frontend sebagai metadata laporan. Backend tidak dapat membuktikan sendiri bahwa hasil tersebut benar jika backend tidak menerima dokumen
