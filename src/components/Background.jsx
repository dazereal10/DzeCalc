/**
 * Latar belakang atmosferik: obsidian gelap dengan kabut jade, amber, dan teal
 * yang bergerak sangat pelan, plus kisi tipis dan tekstur butiran halus.
 * Semua elemen di sini murni dekoratif (aria-hidden) dan tidak menangkap klik.
 */
export default function Background() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-obsidian"
    >
      {/* Kisi tipis yang memudar dari atas */}
      <div className="absolute inset-0 bg-grid" />

      {/* Tiga "kabut" warna lembut; bergerak pelan hanya bila pengguna tidak memilih reduced motion */}
      <div className="absolute -left-40 -top-[20rem] h-[46rem] w-[46rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(127,217,179,0.20),rgba(127,217,179,0.05)_40%,transparent_70%)] blur-3xl motion-safe:animate-drift-a" />
      <div className="absolute -right-56 -top-[8rem] h-[42rem] w-[42rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(246,194,139,0.15),rgba(246,194,139,0.04)_42%,transparent_70%)] blur-3xl motion-safe:animate-drift-b" />
      <div className="absolute left-[28%] top-[58%] h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(155,212,217,0.09),transparent_68%)] blur-3xl" />

      {/* Cincin tipis dekoratif di sisi kanan atas, menggemakan tema jaringan */}
      <div className="absolute -right-56 top-24 hidden h-[38rem] w-[38rem] rounded-full border border-white/[0.045] lg:block">
        <div className="absolute inset-14 rounded-full border border-white/[0.035]" />
        <div className="absolute inset-32 rounded-full border border-dashed border-white/[0.04]" />
      </div>

      {/* Vignette agar bagian bawah tetap tenang dan fokus ke konten */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,transparent_30%,rgba(7,10,13,0.55)_100%)]" />
      <div className="absolute inset-0 bg-noise" />

      {/* Garis cahaya tipis di tepi atas layar */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
    </div>
  )
}
