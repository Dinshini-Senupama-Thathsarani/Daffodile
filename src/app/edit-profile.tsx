import React, { useState } from 'react'
import { Alert, Pressable, View } from 'react-native'
import { Image } from 'expo-image'
import { Ionicons } from '@expo/vector-icons'
import { router } from 'expo-router'
import { FormScreen } from '@/components/ui/Layout'
import { AppText } from '@/components/ui/Text'
import { Button, Input } from '@/components/ui/Controls'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { pickPhoto } from '@/utils/image'
import { showError } from '@/utils/alerts'
import { friendlyError } from '@/utils/errors'

export default function EditProfileScreen() {
  const { user, profile, updateProfileInfo } = useAuth()
  const { colors } = useTheme()
  const [name, setName] = useState(profile?.displayName ?? user?.displayName ?? '')
  const [bio, setBio] = useState(profile?.bio ?? '')
  const [photo, setPhoto] = useState<string | null>(profile?.photo ?? null)
  const [nameError, setNameError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const choosePhoto = () =>
    Alert.alert('Profile picture', undefined, [
      { text: 'Take a photo', onPress: () => load('camera') },
      { text: 'Choose from gallery', onPress: () => load('gallery') },
      ...(photo ? [{ text: 'Remove photo', style: 'destructive' as const, onPress: () => setPhoto(null) }] : []),
      { text: 'Cancel', style: 'cancel' as const },
    ])

  const load = async (source: 'camera' | 'gallery') => {
    try {
      const uri = await pickPhoto(source, { maxWidth: 320, quality: 0.6, square: true })
      if (uri) setPhoto(uri)
    } catch {
      showError('Could not load that photo. Please try another one.')
    }
  }

  const save = async () => {
    if (name.trim().length < 2) return setNameError('Enter your name.')
    setNameError(null)
    setBusy(true)
    try {
      await updateProfileInfo({ displayName: name, bio: bio.trim(), photo })
      router.back()
    } catch (e) {
      showError(friendlyError(e))
      setBusy(false)
    }
  }

  return (
    <FormScreen title="Edit profile">
      <View style={{ alignItems: 'center', gap: 10 }}>
        <Pressable onPress={choosePhoto} accessibilityRole="button" accessibilityLabel="Change profile picture">
          {photo ? (
            <Image source={{ uri: photo }} style={{ width: 110, height: 110, borderRadius: 55 }} contentFit="cover" />
          ) : (
            <View style={{ width: 110, height: 110, borderRadius: 55, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="person" size={48} color={colors.link} />
            </View>
          )}
          <View style={{ position: 'absolute', right: 0, bottom: 0, width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="camera" size={18} color={colors.onPrimary} />
          </View>
        </Pressable>
        <AppText variant="caption" muted>
          {user?.email}
        </AppText>
      </View>
      <Input label="Name" value={name} onChangeText={setName} error={nameError} autoCapitalize="words" maxLength={40} />
      <Input label="About you" value={bio} onChangeText={setBio} multiline placeholder="A line about you" maxLength={160} style={{ minHeight: 90 }} />
      <Button title="Save profile" onPress={save} loading={busy} />
    </FormScreen>
  )
}
