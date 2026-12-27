# Dze Address — Kalkulator IPv4 Subnetting Interaktif

Dze Address adalah kalkulator **IPv4 subnetting** yang ramah pemula: cukup masukkan satu alamat IP (dengan prefix atau subnet mask), lalu semua jawaban penting langsung muncul. Setiap kartu hasil bisa diklik/diketuk untuk membuka penjelasan interaktif yang dihitung **langsung dari IP milikmu**.

Tersedia dalam dua versi dalam satu repositori:

| Versi | Lokasi | Teknologi |
| --- | --- | --- |
| Website | root proyek (`src/`) | React 19 + Vite + Tailwind CSS 4 + Framer Motion |
| Aplikasi Android / Mobile | `mobile/` | Expo SDK 58 (React Native 0.88) + Reanimated 4 + expo-blur |

## ✨ Fitur Utama

Satu input IP (contoh `192.168.1.10/24`, `192.168.1.10/255.255.255.0`, atau `192.168.1.10 255.255.255.0`) menghasilkan 11 keluaran:

1. Network Address
2. Broadcast Address
3. Subnet Mask
4. Wildcard Mask
5. Total Hosts
6. Usable Hosts
7. IP Host Range (host pertama – host terakhir)
8. IP Class (A/B/C/D/E)
9. Tipe IP (Public/Private)
10. Representasi Binary IP
11. Representasi Binary Subnet Mask

Setiap kartu bisa dibuka untuk melihat:

- **Konsep & analogi sederhana** mengapa hasilnya demikian.
- **Langkah perhitungan bertahap** menggunakan angka IP yang sedang dimasukkan (bukan contoh statis).
- **Visual biner 32-bit** dan intisari singkat.

Kasus khusus didukung dengan benar: prefix `/0` sampai `/32`, termasuk `/31` (RFC 3021) dan `/32` (host route).

## 📥 Download APK Android

APK rilis siap pasang tersedia di folder [`releases/`](releases/):

```text
releases/DzeAddress-v1.0.0.apk
```

- Ukuran & dukungan: lihat bagian [Rilis Android](#-rilis-android).
- Syarat: Android 7.0+ (API 24+) dengan arsitektur ARM64 (hampir semua HP Android modern).
- Tanda tangan: release key Dze Address (bukan debug build).

## 🚀 Menjalankan Website

```bash
npm install
npm run dev      # mode pengembangan
npm run lint     # cek kode
npm test         # 52 unit test logika & penjelasan
npm run build    # build produksi ke dist/
```

## 📱 Menjalankan Aplikasi Mobile (Expo Go)

```bash
cd mobile
npm install
npx expo start
```

Pindai QR yang muncul memakai aplikasi **Expo Go** di Android/iOS. Alternatif tanpa HP:

```bash
cd mobile
npm run web
```

Verifikasi mobile:

```bash
cd mobile
npm run lint
npm test
npx expo export --platform web
```

## 🤖 Rilis Android

Folder `mobile/android/` sudah diprebuild dari konfigurasi Expo. Untuk membuat ulang APK rilis di komputer dengan JDK 21 dan Android SDK (platform 37, build-tools 37.0.0, NDK 27.1.12297006, CMake 3.22.1):

```bash
cd mobile/android
./gradlew :app:assembleRelease
```

Hasil build ada di `mobile/android/app/build/outputs/apk/release/app-release.apk`.

**Catatan keamanan:** keystore rilis dan kata sandinya **tidak disimpan di repositori**. Simpan keystore milikmu sendiri di folder `mobile/credentials/` (sudah di-gitignore) beserta konfigurasi `DZE_RELEASE_STORE_FILE`, `DZE_RELEASE_STORE_PASSWORD`, `DZE_RELEASE_KEY_ALIAS`, dan `DZE_RELEASE_KEY_PASSWORD` di `~/.gradle/gradle.properties`. Pembaruan aplikasi harus ditandatangani dengan keystore yang sama.

## 🗂️ Struktur Proyek

```text
Dze_Address/
├── AGENTS.md                 # Panduan kerja & aturan proyek
├── index.html
├── package.json              # Website (React + Vite)
├── src/
│   ├── components/           # UI website (kartu, drawer, input, dll.)
│   ├── lib/                  # Logika subnetting murni + test
│   └── data/                 # Metadata kartu & konten penjelasan
├── public/
├── releases/                 # APK Android siap pasang
└── mobile/
    ├── App.js                # Root React Native (font, SafeArea, StatusBar)
    ├── app.json              # Konfigurasi Expo
    ├── assets/               # Ikon & splash bermerek
    ├── android/              # Proyek native Android (prebuild)
    ├── src/
    │   ├── theme.js
    │   ├── screens/          # HomeScreen
    │   ├── components/       # Bottom sheet penjelasan, kartu, input, dll.
    │   ├── lib/              # Salinan logika subnet dari website + test
    │   └── data/
    └── credentials/          # (lokal, tidak di-commit) keystore rilis
```

## 🎨 Catatan Desain

- Estetika **minimalist glassmorphism**: latar obsidian/deep slate, panel kaca `backdrop-filter: blur`, aksen mint/amber/teal yang lembut.
- Tipografi: **Plus Jakarta Sans** untuk teks dan **JetBrains Mono** untuk angka/IP.
- Animasi mulus dengan Framer Motion (website) dan React Native Reanimated (mobile), menghormati preferensi `prefers-reduced-motion`.
- Ikon aplikasi mobile bermerek: logo V bertitik tiga (node jaringan) dengan gradasi mint ke amber di atas latar obsidian.

## 👤 Pembuat

Dibuat oleh **Didas Dimas Rossi** untuk portofolio.
