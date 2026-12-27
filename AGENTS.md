# AGENTS.md — Panduan Kerja Proyek "Dze Address"

Dokumen ini adalah rangkuman aturan tetap yang **wajib dibaca dan dipatuhi** oleh setiap agen AI yang bekerja di repositori ini.

## 1. Identitas Proyek

- **Nama aplikasi:** Dze Address
- **Fungsi:** Kalkulator IP Address (subnetting) yang ramah pemula.
- **Platform target:** Website dan Aplikasi Mobile.
- **Status saat ini:** FASE 1 (Website) dan FASE 2 (Aplikasi Mobile dengan Expo React Native) selesai diimplementasikan dan terverifikasi lewat lint, unit test, export web Expo, serta uji browser. Build APK/iOS menyusul saat diminta.

## 2. Aturan Komunikasi (System Rules)

1. **Bahasa:** Selalu menjawab dalam bahasa Indonesia yang santai, jelas, dan mudah dipahami pemula.
2. **Penjelasan istilah teknis:** Gunakan analogi sederhana agar konsep seperti subnet mask, broadcast, dan wildcard mudah dibayangkan.
3. **Verifikasi kode:** Pastikan semua package, library, dan sintaks yang dipakai adalah versi stabil terbaru dan bebas error. Selalu jalankan pengecekan build/lint sebelum menyatakan pekerjaan selesai.
4. **Peringatan pemula:** Di setiap akhir jawaban, wajib sertakan bagian **"⚠️ Hal yang Harus Diperhatikan"** yang memuat:
   - Cara menjalankan atau melihat hasil perubahan.
   - Kesalahan umum pemula pada langkah tersebut.
   - Tips keamanan dasar.
5. **Simpan aturan:** File `AGENTS.md` ini harus selalu diperbarui bila ada aturan baru.

## 3. Fitur Inti Wajib

### 3.1 Single-Input All-in-One Subnetting

Pengguna cukup memasukkan **satu input IP** (contoh: `192.168.1.10/24` atau IP + subnet mask), lalu aplikasi langsung menampilkan:

- Network Address
- Broadcast Address
- Subnet Mask
- Wildcard Mask
- Total Hosts
- Usable Hosts
- IP Host Range (First Usable – Last Usable)
- IP Class (A/B/C/D/E)
- Tipe IP (Public/Private)
- Representasi Binary (Biner) dari IP dan Subnet Mask

Validasi input harus ramah pemula: pesan jelas bila format salah ketik, disertai contoh yang benar.

### 3.2 Interactive "Click-to-Learn" Explanation

- **Setiap kartu/kotak hasil output wajib bisa diklik.**
- Saat diklik, muncul modal/drawer interaktif dengan animasi halus yang menjelaskan:
  1. **Mengapa hasilnya seperti itu** — konsep dasar dalam bahasa Indonesia yang mudah dipahami.
  2. **Bagaimana cara menghitungnya langkah demi langkah** — memakai angka IP yang sedang diinput pengguna, dengan perhitungan biner/desimal yang dihitung dinamis (bukan teks statis).

## 4. Aturan UI/UX

### 4.1 Larangan Keras (STRICT BAN)

Dilarang keras membuat desain "AI Slop", yaitu:

- Warna ungu/biru neon generik yang murahan.
- Tata letak kartu kaku yang membosankan.
- Teks bertumpuk tanpa hierarki.
- Ikon standar tanpa jiwa.

### 4.2 Wajib Minimalist Glassmorphism

- Estetika kaca transparan elegan (*frosted glass*) dengan `backdrop-filter: blur`.
- Border tipis bercahaya halus.
- Tipografi modern dan bersih: **Plus Jakarta Sans** untuk teks, **JetBrains Mono** untuk angka/IP.
- Palet warna berkelas: latar belakang *deep slate/obsidian* dengan aksen warna lembut dan elegan (hindari ungu/biru neon generik).

### 4.3 Animasi Super Mulus

- Wajib menggunakan **Framer Motion** (atau library setara).
- Animasi wajib terasa *buttery smooth*: setiap ketikan input, kemunculan kartu hasil, efek hover, dan transisi saat panel penjelasan dibuka.

## 5. Workflow

### FASE 1 — WEBSITE (SELESAI & TERVERIFIKASI)

- Stack: **React (Vite) + Tailwind CSS + Framer Motion + Lucide React**.
- Struktur folder rapi dan terpisah jelas (komponen, logika subnet, data penjelasan, styling).
- Seluruh kode penting diberi komentar penjelasan bahasa Indonesia.
- Jalankan `npm install` agar proyek siap dipakai.
- Verifikasi build, lint, dan unit test: `npm run lint`, `npm test`, lalu `npm run build`.

### FASE 2 — APLIKASI MOBILE (SELESAI & SIAP DICOBA VIA EXPO GO)

- Stack: **Expo React Native** SDK 58 (JavaScript), animasi **react-native-reanimated** 4, kaca **expo-blur**, ikon **lucide-react-native**, font lokal Plus Jakarta Sans + JetBrains Mono, clipboard **expo-clipboard**, haptic **expo-haptics**, logo SVG **react-native-svg**.
- Folder aplikasi: `mobile/` (terpisah dari website di root; website tidak diubah).
- Logika subnetting murni (`src/lib/subnet.js`), format, deskripsi hasil, metadata kartu, dan konten penjelasan dipakai ulang dari website; **jangan menulis ulang rumus subnet dengan versi berbeda**. Salinan di `mobile/src/lib/` harus disinkronkan bila logika website berubah.
- `format.js` mobile hanya berisi `formatNumber`, `cn`, dan `buildSummaryText`; penyalinan clipboard memakai `expo-clipboard` (tanpa API browser `navigator`/`document`).
- Tema & font ada di `src/theme.js` + `src/components/AppText.jsx` (`Sans`/`Mono`); latar & kaca memakai `Background.jsx` dan `GlassPanel.jsx`.
- Panel penjelasan mobile berupa **bottom sheet** (`ExplanationDrawer.jsx`) yang memakai `Modal` RN + animasi Reanimated; state buka/tutup diatur `HomeScreen.jsx` agar animasi keluar selesai sebelum unmount.
- Target tahap ini: bisa dicoba lewat **Expo Go** di HP (`cd mobile && npm start`, pindai QR). Build APK/iOS menyusul saat diminta.
- Verifikasi wajib di folder `mobile/`: `npm run lint`, `npm test` (52 unit test logika), dan `npx expo export --platform web` (bukti bundling). Uji browser opsional lewat `dist/` yang disajikan lokal.
- Jangan mengubah kode website di root saat mengerjakan mobile, kecuali memang diminta.

## 6. Struktur Folder Website

```text
Dze_Address/
├── AGENTS.md
├── index.html
├── package.json
├── vite.config.js
├── eslint.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css
│   ├── components/     # Komponen UI (input, kartu hasil, drawer penjelasan, dll.)
│   ├── lib/            # Logika subnetting murni, utilitas & penjelasan (beserta *.test.js)
│   └── data/           # Metadata kartu hasil & konten edukasi Click-to-Learn
└── public/
```

## 7. Struktur Folder Mobile

```text
Dze_Address/mobile/
├── App.js                # Memuat font lokal, SafeAreaProvider, StatusBar
├── app.json              # Konfigurasi Expo (nama, slug, ikon, plugin expo-font)
├── eslint.config.js      # ESLint flat config (eslint-config-expo)
├── index.js              # registerRootComponent
└── src/
    ├── theme.js
    ├── screens/
    │   └── HomeScreen.jsx      # State input, hasil valid terakhir, buka/tutup panel
    ├── components/
    │   ├── AppText.jsx         # Sans / Mono (Plus Jakarta Sans & JetBrains Mono)
    │   ├── Background.jsx      # Gradasi obsidian + glow mint/amber
    │   ├── GlassPanel.jsx      # Kaca expo-blur
    │   ├── Brand.jsx           # Logo SVG + wordmark
    │   ├── Header.jsx
    │   ├── Hero.jsx
    │   ├── IpConsole.jsx       # Input IP + validasi + peta 32 bit + chip contoh
    │   ├── BitVisuals.jsx      # OctetBits, BitStrip, BitOperation
    │   ├── CardBodies.jsx      # Isi 11 kartu hasil
    │   ├── ResultCard.jsx
    │   ├── ResultsGrid.jsx     # Daftar kartu, salin ringkasan, empty state
    │   ├── StepVisual.jsx      # Visual langkah (octets, formula, checks, class-table)
    │   ├── ExplanationDrawer.jsx # Bottom sheet Click-to-Learn
    │   ├── HowItWorks.jsx
    │   ├── Footer.jsx          # Kredit Didas Dimas Rossi + portofolio
    │   └── icons.js
    ├── lib/               # subnet.js, format.js, describe.js, explanations.js + test
    └── data/resultMeta.js
```

## 8. Prinsip Teknis Subnetting

- Semua perhitungan dilakukan pada bilangan bulat 32-bit tanpa tanda (`>>> 0`) agar aman dari overflow dan bit shift JavaScript.
- Prefix `/0` sampai `/32` harus ditangani dengan benar, termasuk kasus khusus `/31` (RFC 3021) dan `/32`.
- Logika subnetting dipisahkan dari UI dan diuji dengan unit test.
- Penjelasan dinamis harus memakai data IP pengguna saat ini, bukan angka contoh hardcoded.
