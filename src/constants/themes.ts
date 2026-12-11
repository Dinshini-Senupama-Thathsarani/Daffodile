export type ThemeName = 'lavender' | 'blush' | 'sage' | 'midnight'

export interface Palette {
  name: ThemeName
  label: string
  dark: boolean
  bg: string
  surface: string
  surfaceAlt: string
  primary: string
  primarySoft: string
  onPrimary: string
  link: string
  text: string
  textMuted: string
  border: string
  danger: string
  success: string
  shadow: string
}

export const themes: Record<ThemeName, Palette> = {
  lavender: {
    name: 'lavender',
    label: 'Lavender',
    dark: false,
    bg: '#FFF8EE',
    surface: '#FFFFFF',
    surfaceAlt: '#F4E8EC',
    primary: '#A58ACB',
    primarySoft: '#DCCBEA',
    onPrimary: '#3A2D46',
    link: '#7B5FA8',
    text: '#51445D',
    textMuted: '#85788F',
    border: '#EADFEF',
    danger: '#BF5B76',
    success: '#6FAA8E',
    shadow: '#51445D',
  },
  blush: {
    name: 'blush',
    label: 'Blush',
    dark: false,
    bg: '#FFF5F6',
    surface: '#FFFFFF',
    surfaceAlt: '#FBE4EA',
    primary: '#D98BA3',
    primarySoft: '#F6D3DE',
    onPrimary: '#4A2E3A',
    link: '#A8506B',
    text: '#5B3F4A',
    textMuted: '#92717D',
    border: '#F3DCE3',
    danger: '#B84A63',
    success: '#6FAA8E',
    shadow: '#5B3F4A',
  },
  sage: {
    name: 'sage',
    label: 'Sage',
    dark: false,
    bg: '#F6F8F1',
    surface: '#FFFFFF',
    surfaceAlt: '#E8EFE0',
    primary: '#8FAE8B',
    primarySoft: '#D3E3CD',
    onPrimary: '#243324',
    link: '#4F7A4E',
    text: '#3F4C3F',
    textMuted: '#74846F',
    border: '#DDE7D6',
    danger: '#B65A63',
    success: '#4F7A4E',
    shadow: '#3F4C3F',
  },
  midnight: {
    name: 'midnight',
    label: 'Midnight',
    dark: true,
    bg: '#241D2B',
    surface: '#31283A',
    surfaceAlt: '#3B3046',
    primary: '#B79CE0',
    primarySoft: '#4A3B5C',
    onPrimary: '#241D2B',
    link: '#CDB6F0',
    text: '#F3EAF8',
    textMuted: '#B5A7C2',
    border: '#443852',
    danger: '#E58AA3',
    success: '#8FD0B0',
    shadow: '#000000',
  },
}

export const themeNames = Object.keys(themes) as ThemeName[]
