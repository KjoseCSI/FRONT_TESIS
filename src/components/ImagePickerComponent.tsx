import * as ImagePicker from 'expo-image-picker';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { colors } from '../theme/colors';

export type PickedImage = {
  uri: string;
  width: number;
  height: number;
  mimeType?: string | null;
  fileName?: string | null;
};

type Props = {
  onImageSelected: (image: PickedImage) => void;
  disabled?: boolean;
};

/**
 * Permite elegir imagen desde cámara o galería (expo-image-picker).
 */
export function ImagePickerComponent({ onImageSelected, disabled }: Props) {
  const pick = async (mode: 'camera' | 'library') => {
    if (disabled) return;

    const perm =
      mode === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!perm.granted) {
      Alert.alert(
        'Permisos',
        mode === 'camera'
          ? 'Se necesita acceso a la cámara para tomar fotos.'
          : 'Se necesita acceso a la galería para elegir una imagen.'
      );
      return;
    }

    const result =
      mode === 'camera'
        ? await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            quality: 0.9,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            quality: 0.9,
          });

    if (result.canceled || !result.assets[0]) {
      console.log('[ImagePickerComponent] selección cancelada');
      return;
    }

    const asset = result.assets[0];
    const picked = {
      uri: asset.uri,
      width: asset.width ?? 1,
      height: asset.height ?? 1,
      mimeType: asset.mimeType,
      fileName: asset.fileName,
    };
    console.log('[ImagePickerComponent] asset listo', {
      uri: picked.uri.slice(0, 88),
      width: picked.width,
      height: picked.height,
      mimeType: picked.mimeType,
      fileName: picked.fileName,
    });
    onImageSelected(picked);
  };

  return (
    <View style={styles.row}>
      <TouchableOpacity
        style={[styles.btn, styles.btnPrimary, disabled && styles.btnDisabled]}
        onPress={() => pick('camera')}
        disabled={disabled}
        activeOpacity={0.85}
      >
        <Text style={styles.btnText}>Tomar foto</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.btn, styles.btnSecondary, disabled && styles.btnDisabled]}
        onPress={() => pick('library')}
        disabled={disabled}
        activeOpacity={0.85}
      >
        <Text style={[styles.btnText, styles.btnTextSecondary]}>Galería</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  btn: {
    flex: 1,
    minWidth: 140,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPrimary: {
    backgroundColor: colors.primary,
  },
  btnSecondary: {
    backgroundColor: colors.background,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  btnDisabled: {
    opacity: 0.45,
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  btnTextSecondary: {
    color: colors.primary,
  },
});
