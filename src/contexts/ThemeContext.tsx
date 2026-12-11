import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { Palette, ThemeName, themes } from '@/constants/themes'
import { loadThemeName, saveThemeName } from '@/services/settings'

interface ThemeValue {
  colors: Palette
  themeName: ThemeName
  setTheme: (name: ThemeName) => void
}

const ThemeContext = createContext<ThemeValue | null>(null)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeName, setThemeName] = useState<ThemeName>('lavender')

  useEffect(() => {
    loadThemeName().then((saved) => {
      if (saved && saved in themes) setThemeName(saved as ThemeName)
    })
  }, [])

  const setTheme = useCallback((name: ThemeName) => {
    setThemeName(name)
    saveThemeName(name)
  }, [])

  const value = useMemo(() => ({ colors: themes[themeName], themeName, setTheme }), [themeName, setTheme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const value = useContext(ThemeContext)
  if (!value) throw new Error('useTheme must be used inside ThemeProvider')
  return value
}
