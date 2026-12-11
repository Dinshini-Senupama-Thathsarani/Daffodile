import React, { useState } from 'react'
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from 'react-native'
import { Image } from 'expo-image'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/contexts/ThemeContext'
import { pickPhoto } from '@/utils/image'
import { showError } from '@/utils/alerts'
import { AppText } from './ui/Text'

interface Props {
  photos: string[]
  onChange: (photos: string[]) => void
  max?: number
}

/** Row of photo thumbnails with an "add" tile (camera or gallery). */
export function PhotoPicker({ photos, onChange, max = 3 }: Props) {
  const { colors } = useTheme()
  const [busy, setBusy] = useState(false)

  const add = async (source: 'gallery' | 'camera') => {
    setBusy(true)
    try {
      const uri = await pickPhoto(source, { maxWidth: 720, quality: 0.5 })
      if (uri) onChange([...photos, uri])
    } catch {
      showError('Could not load that photo. Please try another one.')
    } finally {
      setBusy(false)
    }
  }

  const choose = () =>
    Alert.alert('Add a photo', undefined, [
      { text: 'Take a photo', onPress: () => add('camera') },
      { text: 'Choose from gallery', onPress: () => add('gallery') },
      { text: 'Cancel', style: 'cancel' },
    ])

  return (
    <View style={{ gap: 6 }}>
      <AppText variant="label" muted>
        {`Photos (${photos.length}/${max})`}
      </AppText>
      <View style={styles.row}>
        {photos.map((uri, index) => (
          <View key={index} style={styles.thumbWrap}>
            <Image source={{ uri }} style={styles.thumb} contentFit="cover" />
            <Pressable
              onPress={() => onChange(photos.filter((_, i) => i !== index))}
              hitSlop={8}
              accessibilityLabel="Remove photo"
              style={[styles.remove, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Ionicons name="close" size={14} color={colors.text} />
            </Pressable>
          </View>
        ))}
        {photos.length < max ? (
          <Pressable
            onPress={choose}
            disabled={busy}
            accessibilityLabel="Add photo"
            style={[styles.add, { borderColor: colors.primary, backgroundColor: colors.surface }]}
          >
            {busy ? <ActivityIndicator color={colors.primary} /> : <Ionicons name="camera-outline" size={26} color={colors.link} />}
          </Pressable>
        ) : null}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  thumbWrap: { width: 92, height: 92 },
  thumb: { width: 92, height: 92, borderRadius: 16 },
  remove: { position: 'absolute', top: -6, right: -6, width: 24, height: 24, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  add: { width: 92, height: 92, borderRadius: 16, borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
})
