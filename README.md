# InfoBeasiswa — Website Informasi Beasiswa Mahasiswa

## Identitas
| | |
|---|---|
| Nama | Dimas Daus Kasally |
| NIM | 241091700010 |
| Nomor absensi | 6 |
| Tema proyek | Tema 6 — Website Informasi Beasiswa Mahasiswa |
| Mata kuliah | Pemrograman Web 1 (UAS Paket G) — Universitas Pamulang Kampus Serang |

## Deskripsi dan tujuan
InfoBeasiswa membantu mahasiswa menemukan beasiswa, memahami persyaratan, jadwal, dan dokumen yang dibutuhkan, lalu mencatat minat pendaftaran dalam satu halaman. Data beasiswa bersifat contoh untuk simulasi; cek situs resmi penyelenggara sebelum mendaftar.

## Fitur utama
- Halaman utama dengan ringkasan beasiswa yang sedang dibuka
- Daftar beasiswa (kartu) dengan detail syarat, dokumen, dan cara daftar
- Pencarian dan filter kategori
- Tabel jadwal pendaftaran dengan status otomatis (Dibuka / Belum dibuka / Ditutup)
- Checklist dokumen dengan progress bar
- Formulir minat beasiswa dengan validasi (nama, NIM 12 digit, email, HP 08xx 10–13 digit, IPK 0–4 dan cek IPK minimal)
- Tabel data pendaftar: tambah, hapus, tersimpan di localStorage
- Tampilan responsif komputer dan smartphone

## Teknologi
HTML5 semantik · CSS3 (Grid, Flexbox, media query) · JavaScript (DOM, event handling) · jQuery 3.7.1 · AJAX (`$.ajax` memuat `data/beasiswa.json`)

## Struktur folder
```
beasiswa-mahasiswa/
├── index.html
├── css/style.css
├── js/
│   ├── script.js     (JavaScript murni: validasi, array, DOM, localStorage)
│   └── jq.js         (jQuery: AJAX, efek, event, elemen dinamis)
├── data/beasiswa.json
├── img/
├── docs/naskah-video.md
└── README.md
```

## Cara menjalankan
Fitur AJAX tidak berjalan jika `index.html` dibuka langsung (`file://`). Gunakan salah satu cara:
1. **VS Code + Live Server**: klik kanan `index.html` → *Open with Live Server*
2. **Python**: `python -m http.server 8000` lalu buka `http://localhost:8000`
3. **GitHub Pages**: Settings → Pages → Branch `main` / root

## Tautan
- Website: [Github Pages](https://rakitpc.github.io/InfoBeasiswaMahasiswa/)
- Video tutorial: [Video](https://drive.google.com/file/d/1RFb-kUf1_QGJSAjHe2pIpxUauYL2570Q/view?usp=sharing)

## Screenshot
_Tambahkan screenshot ke folder `img/` lalu tampilkan di sini:_
```
![Tampilan desktop](img/desktop.png)
![Tampilan smartphone](img/mobile.png)
```
