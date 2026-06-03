import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ImagePickerComponent, PickedImage } from '../components/ImagePickerComponent';
import { ImagePreview } from '../components/ImagePreview';
import { QuestionnaireForm } from '../components/QuestionnaireForm';
import { API_BASE_URL } from '../config';
import { useImageUpload } from '../hooks/useImageUpload';
import type { RootStackParamList } from '../types/navigation';
import { colors } from '../theme/colors';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

function validateInt(raw: string, label: string): { ok: true; value: number } | { ok: false; error: string } {
  const t = raw.trim();
  if (!t) {
    return { ok: false, error: `${label} no puede estar vacío.` };
  }
  if (!/^\d+$/.test(t)) {
    return { ok: false, error: `${label}: solo números enteros positivos.` };
  }
  const n = parseInt(t, 10);
  if (n < 1) {
    return { ok: false, error: `${label} debe ser al menos 1.` };
  }
  return { ok: true, value: n };
}

export function HomeScreen({ navigation }: Props) {
  const [picked, setPicked] = useState<PickedImage | null>(null);
  const [caras, setCaras] = useState('');
  const [bandejas, setBandejas] = useState('');
  const [carasError, setCarasError] = useState<string>();
  const [bandejasError, setBandejasError] = useState<string>();

  const { uploadAndPoll, loading, error, clearError } = useImageUpload();

  const onImageSelected = (img: PickedImage) => {
    console.log('[HomeScreen] imagen seleccionada', {
      uri: img.uri.slice(0, 80),
      width: img.width,
      height: img.height,
      mimeType: img.mimeType,
      fileName: img.fileName,
    });
    clearError();
    setPicked(img);
  };

  const enviar = async () => {
    setCarasError(undefined);
    setBandejasError(undefined);
    clearError();

    const rCaras = validateInt(caras, 'Caras');
    const rBandejas = validateInt(bandejas, 'Bandejas');

    if (!rCaras.ok) setCarasError(rCaras.error);
    if (!rBandejas.ok) setBandejasError(rBandejas.error);
    if (!rCaras.ok || !rBandejas.ok) {
      console.log('[HomeScreen] validación fallida', { rCaras, rBandejas });
      return;
    }

    if (!picked) {
      console.log('[HomeScreen] sin imagen');
      Alert.alert('Imagen requerida', 'Toma una foto o elige una de la galería.');
      return;
    }

    console.log('[HomeScreen] enviar: validación OK', {
      caras: rCaras.value,
      bandejas: rBandejas.value,
    });

    const out = await uploadAndPoll(picked);

    if (out) {
      navigation.navigate('Results', {
        imageUri: picked.uri,
        naturalWidth: picked.width,
        naturalHeight: picked.height,
        resultados: out.resultados,
        caras: rCaras.value,
        bandejas: rBandejas.value,
        firstResponseDebug: out.firstResponse,
        secondResponseDebug: out.secondResponse,
      });
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.kicker}>Visión artificial · YOLO</Text>
        <Text style={styles.h1}>Detector de productos</Text>
        <Text style={styles.apiHint}>API: {API_BASE_URL}</Text>

        <QuestionnaireForm
          caras={caras}
          bandejas={bandejas}
          onCarasChange={(v) => setCaras(v.replace(/[^\d]/g, ''))}
          onBandejasChange={(v) => setBandejas(v.replace(/[^\d]/g, ''))}
          carasError={carasError}
          bandejasError={bandejasError}
          disabled={loading}
        />

        <Text style={styles.sectionLabel}>Imagen</Text>
        <ImagePickerComponent
          onImageSelected={onImageSelected}
          disabled={loading}
        />

        {picked ? (
          <View style={styles.section}>
            <ImagePreview
              uri={picked.uri}
              naturalWidth={picked.width}
              naturalHeight={picked.height}
            />

            <TouchableOpacity
              style={[styles.sendBtn, loading && styles.sendBtnDisabled]}
              onPress={enviar}
              disabled={loading}
              activeOpacity={0.88}
            >
              {loading ? (
                <View style={styles.loaderRow}>
                  <ActivityIndicator color="#fff" />
                  <Text style={styles.sendLabel}>Procesando imagen…</Text>
                </View>
              ) : (
                <Text style={styles.sendLabel}>Enviar al servidor</Text>
              )}
            </TouchableOpacity>

            {loading ? (
              <View style={styles.processingHint}>
                <Text style={styles.processingText}>
                  Consultando resultados (2 peticiones, 5 s entre ellas)…
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorTitle}>No se pudo completar la solicitud</Text>
            <Text style={styles.errorBody}>{error}</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    padding: 20,
    paddingBottom: 48,
    gap: 18,
  },
  kicker: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: colors.primary,
    textTransform: 'uppercase',
  },
  h1: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.6,
    marginTop: 4,
  },
  apiHint: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginTop: 8,
  },
  section: {
    gap: 14,
  },
  sendBtn: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryDark,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  sendBtnDisabled: {
    opacity: 0.72,
  },
  sendLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  loaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  processingHint: {
    padding: 14,
    backgroundColor: colors.primaryMuted,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  processingText: {
    color: colors.primaryDark,
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '600',
  },
  errorBox: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: colors.errorBg,
    borderWidth: 1,
    borderColor: colors.error,
  },
  errorTitle: {
    fontWeight: '800',
    color: colors.error,
    marginBottom: 8,
    fontSize: 15,
  },
  errorBody: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
});
