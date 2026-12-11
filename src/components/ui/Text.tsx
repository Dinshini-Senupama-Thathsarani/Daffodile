import React from 'react'
import { Text, TextProps, TextStyle } from 'react-native'
import { useTheme } from '@/contexts/ThemeContext'
import { fonts } from '@/constants/fonts'

export type TextVariant = 'display' | 'title' | 'heading' | 'body' | 'bodyBold' | 'label' | 'caption'

const variants: Record<TextVariant, TextStyle> = {
  display: { fontFamily: fonts.displayBold, fontSize: 36, lineHeight: 42 },
  title: { fontFamily: fonts.displayBold, fontSize: 30, lineHeight: 36 },
  heading: { fontFamily: fonts.displayBold, fontSize: 22, lineHeight: 27 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22 },
  bodyBold: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fonts.body, fontSize: 12.5, lineHeight: 17 },
}

interface Props extends TextProps {
  variant?: TextVariant
  muted?: boolean
  color?: string
  align?: TextStyle['textAlign']
}

export function AppText({ variant = 'body', muted, color, align, style, ...rest }: Props) {
  const { colors } = useTheme()
  return (
    <Text
      {...rest}
      style={[variants[variant], { color: color ?? (muted ? colors.textMuted : colors.text), textAlign: align }, style]}
    />
  )
}
