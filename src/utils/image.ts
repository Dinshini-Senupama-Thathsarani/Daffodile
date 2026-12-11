import * as ImagePicker from 'expo-image-picker'
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'
import { Alert } from 'react-native'

interface Options {
  maxWidth?: number
  quality?: number
  square?: boolean
}

async function compress(uri: string, width: number, { maxWidth = 720, quality = 0.5 }: Options): Promise<string> {
  let ctx = ImageManipulator.manipulate(uri)
  if (width > maxWidth) ctx = ctx.resize({ width: maxWidth })
  const image = await ctx.renderAsync()
  const result = await image.saveAsync({ compress: quality, format: SaveFormat.JPEG, base64: true })
  return `data:image/jpeg;base64,${result.base64}`
}

/**
 * Opens the gallery or camera and returns a small JPEG data URI.
 * Photos are resized + compressed so they fit comfortably inside a Firestore document (1 MB limit).
 */
export async function pickPhoto(source: 'gallery' | 'camera', options: Options = {}): Promise<string | null> {
  const pickerOptions: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    quality: 1,
    allowsEditing: !!options.square,
    aspect: options.square ? [1, 1] : undefined,
  }

  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync()
    if (!perm.granted) {
      Alert.alert('Camera permission needed', 'Allow camera access in your phone settings to take photos.')
      return null
    }
  } else {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!perm.granted) {
      Alert.alert('Photos permission needed', 'Allow photo access in your phone settings to attach pictures.')
      return null
    }
  }

  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(pickerOptions)
      : await ImagePicker.launchImageLibraryAsync(pickerOptions)
  if (result.canceled || !result.assets?.length) return null

  const asset = result.assets[0]
  return compress(asset.uri, asset.width, options)
}
