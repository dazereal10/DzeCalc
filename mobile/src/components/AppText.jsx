import { Text } from 'react-native'
import { COLORS, FONTS } from '../theme.js'

/**
 * Pembungkus teks Plus Jakarta Sans. `weight` menentukan ketebalan font,
 * sehingga kode layar tidak perlu mengulang fontFamily di mana-mana.
 */
export function Sans({
  weight = 'regular',
  color = 'ink',
  style,
  children,
  ...rest
}) {
  const fontFamily = {
    regular: FONTS.sansRegular,
    medium: FONTS.sansMedium,
    semibold: FONTS.sansSemiBold,
    bold: FONTS.sansBold,
  }[weight]

  return (
    <Text
      style={[{ fontFamily, color: COLORS[color] ?? color }, style]}
      {...rest}
    >
      {children}
    </Text>
  )
}

/** Pembungkus teks JetBrains Mono untuk angka, IP, dan biner. */
export function Mono({
  weight = 'medium',
  color = 'ink',
  style,
  children,
  ...rest
}) {
  const fontFamily = {
    regular: FONTS.monoRegular,
    medium: FONTS.monoMedium,
    semibold: FONTS.monoSemiBold,
    bold: FONTS.monoBold,
  }[weight]

  return (
    <Text
      style={[{ fontFamily, color: COLORS[color] ?? color }, style]}
      {...rest}
    >
      {children}
    </Text>
  )
}
