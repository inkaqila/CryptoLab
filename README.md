# ⬡ CryptoLab — Simulator Kriptografi Klasik

<div align="center">

![Python](https://img.shields.io/badge/Python-3.11+-3b82f6?style=for-the-badge&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.0+-14b8a6?style=for-the-badge&logo=flask&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-CSS3-8b5cf6?style=for-the-badge&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-f59e0b?style=for-the-badge&logo=javascript&logoColor=black)

**Aplikasi web edukatif untuk simulasi enkripsi & dekripsi 5 algoritma kriptografi klasik secara interaktif, transparan, dan lengkap dengan penjelasan langkah demi langkah.**

[🚀 Live Demo](#) · [📖 Dokumentasi](#fitur-utama) · [🐛 Laporkan Bug](#)

</div>

---

## 📋 Daftar Isi

- [Tentang Proyek](#-tentang-proyek)
- [Algoritma yang Didukung](#-algoritma-yang-didukung)
- [Fitur Utama](#-fitur-utama)
- [Tampilan Aplikasi](#-tampilan-aplikasi)
- [Teknologi](#-teknologi)
- [Instalasi & Menjalankan](#-instalasi--menjalankan)
- [Struktur Proyek](#-struktur-proyek)
- [Cara Penggunaan](#-cara-penggunaan)
- [Deployment](#-deployment-ke-railway)
- [Penjelasan Algoritma](#-penjelasan-algoritma)

---

## 🔐 Tentang Proyek

**CryptoLab** adalah aplikasi web simulasi kriptografi klasik yang dibangun menggunakan **Python** dan **Flask**. Proyek ini dibuat sebagai tugas mata kuliah Kriptografi dengan tujuan membantu pengguna memahami cara kerja algoritma kriptografi klasik secara visual dan edukatif.

Tidak seperti kalkulator cipher biasa, CryptoLab menampilkan **setiap langkah perhitungan** secara detail — mulai dari nilai numerik setiap karakter, penerapan rumus, hingga hasil akhir — sehingga pengguna benar-benar memahami prosesnya, bukan sekadar melihat hasilnya.

---

## 🧮 Algoritma yang Didukung

| Algoritma | Formula | Jenis | Kunci |
|-----------|---------|-------|-------|
| **Caesar Cipher** | `C = (P + k) mod 26` | Substitusi Monoalfabetik | Shift 1–25 |
| **Vigenère Cipher** | `C = (P + K) mod 26` | Substitusi Polialfabetik | Kata kunci |
| **Affine Cipher** | `C = (aP + b) mod 26` | Substitusi Monoalfabetik | Dua integer (a, b) |
| **Hill Cipher** | `C = K × P (mod 26)` | Poligrafik / Matriks | Matriks 2×2 atau 3×3 |
| **Playfair Cipher** | Substitusi Digraf | Poligrafik | Kata kunci (tabel 5×5) |

---

## ✨ Fitur Utama

### 🔄 Enkripsi & Dekripsi
- Mendukung enkripsi dan dekripsi untuk semua 5 algoritma
- Menangani huruf besar dan kecil
- Karakter non-alfabet (spasi, tanda baca) dipertahankan

### 📐 Tampilan Langkah Demi Langkah
- Setiap karakter ditampilkan proses transformasinya
- Rumus matematika ditampilkan dengan nilai nyata yang disubstitusi
- **Hill Cipher**: visualisasi perkalian matriks per blok, matriks kunci K dan K⁻¹
- **Playfair Cipher**: tabel 5×5 interaktif + aturan per pasang huruf (digraf)
- **Affine Cipher**: perhitungan invers modular (a⁻¹) ditampilkan

### 📊 Visualisasi Matriks
- Hill Cipher: input matriks via grid interaktif (2×2 atau 3×3)
- Playfair: preview tabel 5×5 real-time saat mengetik kata kunci
- Tampilan matriks kunci dan invers berdampingan

### 🕓 Riwayat Operasi
- Menyimpan 20 operasi terakhir dalam sesi
- Menampilkan cipher yang digunakan, mode, input, dan output
- Bisa dihapus kapan saja

### 🎨 UI/UX Modern
- **Dark Mode & Light Mode** — toggle dengan satu klik, tersimpan di localStorage
- Desain profesional dengan warna aksen biru elektrik
- Responsif untuk desktop dan mobile
- Animasi smooth pada hover, klik, dan transisi

---

## 🖥️ Tampilan Aplikasi

```
┌─────────────────────────────────────────────────────┐
│  ⬡ CryptoLab   Caesar  Vigenère  Affine  Hill  Playfair   🕓 🌙  │
├─────────────────────────────────────────────────────┤
│                                                     │
│           Pahami  Kriptografi                       │
│     Simulasi interaktif 5 algoritma klasik          │
│                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐          │
│  │  Caesar  │  │ Vigenère │  │  Affine  │          │
│  └──────────┘  └──────────┘  └──────────┘          │
│        ┌──────────┐  ┌──────────┐                  │
│        │   Hill   │  │Playfair  │                  │
│        └──────────┘  └──────────┘                  │
└─────────────────────────────────────────────────────┘
```

---

## 🛠️ Teknologi

| Layer | Teknologi |
|-------|-----------|
| Backend | Python 3.11+, Flask 3.0 |
| Frontend | HTML5, CSS3, Vanilla JavaScript (ES6+) |
| Templating | Jinja2 |
| Font | Plus Jakarta Sans, JetBrains Mono |
| Deployment | Railway / Gunicorn |

---

## 🚀 Instalasi & Menjalankan

### Prasyarat
- Python 3.11 atau lebih baru
- pip (Python package manager)

### Langkah Instalasi

**1. Clone repository**
```bash
git clone  https://github.com/inkaqila/CryptoLab.git
cd cryptolab
```

**2. Buat virtual environment** *(opsional tapi direkomendasikan)*
```bash
python -m venv venv

# Windows
venv\Scripts\activate

# Mac/Linux
source venv/bin/activate
```

**3. Install dependensi**
```bash
pip install -r requirements.txt
```

**4. Jalankan aplikasi**
```bash
python app.py
```

**5. Buka di browser**
```
http://127.0.0.1:5000
```

> ⚠️ **Catatan:** Jangan tutup terminal selama aplikasi berjalan. Tekan `Ctrl+C` untuk menghentikan server.

---

## 📁 Struktur Proyek

```
TUGAS1/
├── app.py                      # Flask app utama — routes & API
├── requirements.txt            # Dependensi Python
├── Procfile                    # Konfigurasi deployment Railway
├── README.md                   # Dokumentasi ini
│
├── ciphers/                    # Modul algoritma kriptografi
│   ├── __init__.py
│   ├── caesar.py               # Caesar Cipher
│   ├── vigenere.py             # Vigenère Cipher
│   ├── affine.py               # Affine Cipher (+ invers modular)
│   ├── hill.py                 # Hill Cipher (2×2 & 3×3)
│   └── playfair.py             # Playfair Cipher (5×5 tabel)
│
├── templates/                  # Template HTML (Jinja2)
│   ├── base.html               # Layout utama (navbar, drawer, footer)
│   ├── index.html              # Halaman dashboard
│   ├── cipher.html             # Halaman simulator cipher
│   └── 404.html                # Halaman not found
│
└── static/
    ├── css/
    │   └── main.css            # Stylesheet utama (dark/light mode)
    └── js/
        ├── main.js             # Theme toggle, history drawer, toast
        └── cipher.js           # Logika interaksi per cipher + rendering steps
```

---

## 📖 Cara Penggunaan

### Enkripsi Teks

1. Pilih algoritma dari navbar atau kartu di halaman utama
2. Pastikan mode **"🔒 Enkripsi"** aktif
3. Masukkan kunci sesuai algoritma:
   - **Caesar**: Pilih nilai shift (1–25)
   - **Vigenère**: Ketik kata kunci (contoh: `RAHASIA`)
   - **Affine**: Pilih nilai `a` (harus koprima dengan 26) dan `b`
   - **Hill**: Isi matriks kunci 2×2 atau 3×3
   - **Playfair**: Ketik kata kunci (preview tabel muncul otomatis)
4. Masukkan teks di area **INPUT**
5. Klik tombol **Proses** (atau tekan `Ctrl+Enter`)
6. Hasil muncul di area **OUTPUT** beserta tabel langkah demi langkah
7. Klik **Salin Hasil** untuk menyalin output

### Dekripsi Teks

1. Klik **"🔓 Dekripsi"** di toggle mode
2. Masukkan kunci yang **sama** dengan saat enkripsi
3. Masukkan teks terenkripsi di area INPUT
4. Klik **Proses**

### Tips
- Gunakan `Ctrl+Enter` sebagai shortcut untuk memproses
- Klik ikon 🕓 di navbar untuk melihat riwayat operasi
- Klik 🌙/☀️ untuk ganti tema gelap/terang

---

## ☁️ Deployment ke Railway

1. Push project ke GitHub
2. Buka [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub**
3. Pilih repository ini
4. Railway otomatis mendeteksi Python dan menjalankan `python app.py`
5. Buka **Settings** → **Domains** → Generate domain

> Port sudah dikonfigurasi otomatis via `os.environ.get('PORT', 5000)` di `app.py`.

---

## 📚 Penjelasan Algoritma

### 🛡️ Caesar Cipher
Salah satu cipher tertua (~100 SM), digunakan Julius Caesar untuk komunikasi militer. Setiap huruf digeser sejumlah `k` posisi dalam alfabet.

```
Enkripsi: C = (P + k) mod 26
Dekripsi: P = (C - k + 26) mod 26

Contoh: "HELLO" dengan shift 3 → "KHOOR"
H(7) + 3 = K(10), E(4) + 3 = H(7), ...
```

### 🔑 Vigenère Cipher
Cipher polialfabetik yang menggunakan kata kunci berulang. Setiap huruf menggunakan shift berbeda sesuai huruf kata kunci, sehingga jauh lebih sulit dipecahkan dari Caesar.

```
Enkripsi: C_i = (P_i + K_i) mod 26
Dekripsi: P_i = (C_i - K_i + 26) mod 26

Contoh: "ATTACK" + key "LEMON"
A+L=L, T+E=X, T+M=F, A+O=O, C+N=P, K+L=V → "LXFOPV"
```

### 📈 Affine Cipher
Menggunakan fungsi linear. Kunci terdiri dari dua nilai: `a` (pengali) dan `b` (pergeseran). Syarat: `gcd(a, 26) = 1` agar dekripsi bisa dilakukan.

```
Enkripsi: C = (a × P + b) mod 26
Dekripsi: P = a⁻¹ × (C - b + 26) mod 26

Contoh: a=5, b=8, "H"(7) → (5×7+8) mod 26 = 43 mod 26 = 17 → "R"
```

### 🔢 Hill Cipher
Cipher poligrafik berbasis aljabar linear (1929). Teks dibagi menjadi blok `n` huruf, lalu dikalikan dengan matriks kunci `K` mod 26.

```
Enkripsi: C = K × P (mod 26)
Dekripsi: P = K⁻¹ × C (mod 26)

Syarat: det(K) harus koprima dengan 26
Mendukung matriks 2×2 dan 3×3
```

### 🗂️ Playfair Cipher
Cipher digraf (1854) yang mengenkripsi dua huruf sekaligus menggunakan tabel 5×5. Huruf J digabung dengan I.

**Aturan:**
- Baris sama → geser kanan (enkripsi) / kiri (dekripsi)
- Kolom sama → geser bawah (enkripsi) / atas (dekripsi)  
- Persegi panjang → tukar kolom

---

## 👤 Pembuat

**Inka Aqila Nurfalqi**  
NIM: [301230043]  
Program Studi: Teknik Informatika  
Mata Kuliah: Kriptografi — Semester 6

---

## 📄 Lisensi

Proyek ini dibuat untuk keperluan akademik. Bebas digunakan sebagai referensi belajar dengan mencantumkan sumber.

---

<div align="center">
  <sub>Dibuat dengan ❤️ menggunakan Python & Flask</sub>
</div>
