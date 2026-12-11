import React, { useEffect } from 'react'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { View } from 'react-native'
import { CormorantGaramond_600SemiBold, CormorantGaramond_700Bold, useFonts } from '@expo-google-fonts/cormorant-garamond'
import { Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold } from '@expo-google-fonts/nunito'
import { ThemeProvider, useTheme } from '@/contexts/ThemeContext'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import { DataProviders } from '@/contexts/DataProviders'
import { isFirebaseConfigured } from '@/services/firebase'
import { AppText } from '@/components/ui/Text'
import { Daffodil } from '@/components/ui/Daffodil'

SplashScreen.preventAutoHideAsync().catch(() => undefined)

function MissingConfig() {
  const { colors } = useTheme()
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12 }}>
      <Daffodil size={90} />
      <AppText variant="heading" align="center">
        Firebase is not set up yet
      </AppText>
      <AppText variant="body" muted align="center">
        Copy .env.example to .env, paste your Firebase web app keys, then restart with: npx expo start -c
      </AppText>
    </View>
  )
}

function Navigator() {
  const { user, initializing } = useAuth()
  const { colors } = useTheme()

  useEffect(() => {
    if (!initializing) SplashScreen.hideAsync().catch(() => undefined)
  }, [initializing])

  if (initializing) return null

  return (
    <>
      <StatusBar style={colors.dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Protected guard={!user}>
          <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
        </Stack.Protected>
        <Stack.Protected guard={!!user}>
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen name="journal-view" />
          <Stack.Screen name="journal-form" />
          <Stack.Screen name="task-form" />
          <Stack.Screen name="habit-form" />
          <Stack.Screen name="goal-form" />
          <Stack.Screen name="mood" />
          <Stack.Screen name="edit-profile" />
        </Stack.Protected>
      </Stack>
    </>
  )
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    CormorantGaramond_600SemiBold,
    CormorantGaramond_700Bold,
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
  })

  if (!fontsLoaded) return null

  return (
    <ThemeProvider>
      {isFirebaseConfigured ? (
        <AuthProvider>
          <DataProviders>
            <Navigator />
          </DataProviders>
        </AuthProvider>
      ) : (
        <MissingConfig />
      )}
    </ThemeProvider>
  )
}
