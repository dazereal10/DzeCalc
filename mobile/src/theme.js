/**
 * Tema visual Dze Address Mobile.
 * Palet, font, dan token warna disamakan dengan versi website agar terasa
 * sebagai satu produk: obsidian, mint, amber, teal, dengan kaca gelap.
 */

export const COLORS = {
  obsidian: '#070a0d',
  panel: '#0b1116',
  panelDeep: '#0e171e',
  ink: '#f3f0e8',
  mist: '#93a2aa',
  faint: '#5f6d75',
  mint: '#a8e6c9',
  amber: '#f6c28b',
  teal: '#9bd4d9',
  coral: '#ff9f8a',
  white: '#ffffff',
  black: '#000000',
}

/** Nama family font sesuai yang dimuat lewat expo-font di App.jsx. */
export const FONTS = {
  sansRegular: 'PlusJakartaSans_400Regular',
  sansMedium: 'PlusJakartaSans_500Medium',
  sansSemiBold: 'PlusJakartaSans_600SemiBold',
  sansBold: 'PlusJakartaSans_700Bold',
  monoRegular: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
  monoSemiBold: 'JetBrainsMono_600SemiBold',
  monoBold: 'JetBrainsMono_700Bold',
}

/** Warna transparan siap pakai supaya StyleSheet tetap ringkas. */
export const ALPHA = {
  hairline: 'rgba(255,255,255,0.075)',
  hairlineStrong: 'rgba(255,255,255,0.14)',
  surface: 'rgba(255,255,255,0.03)',
  surfaceStrong: 'rgba(255,255,255,0.055)',
  deep: 'rgba(0,0,0,0.25)',
  deepStrong: 'rgba(0,0,0,0.4)',
  mist55: 'rgba(147,162,170,0.55)',
  mist60: 'rgba(147,162,170,0.6)',
  mist65: 'rgba(147,162,170,0.65)',
  mist70: 'rgba(147,162,170,0.7)',
  ink85: 'rgba(243,240,232,0.85)',
  ink90: 'rgba(243,240,232,0.9)',
}

/** Bayangan lembut untuk elemen kaca utama. */
export const SHADOW = {
  shadowColor: '#000000',
  shadowOpacity: 0.35,
  shadowRadius: 24,
  shadowOffset: { width: 0, height: 16 },
  elevation: 10,
}
