import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp, CommonActions } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ComparisonCard } from '../components/ComparisonCard';
import { DetectionConfidenceList } from '../components/DetectionConfidenceList';
import { ResultViewer } from '../components/ResultViewer';
import type { RootStackParamList } from '../types/navigation';
import { colors } from '../theme/colors';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Results'>;
  route: RouteProp<RootStackParamList, 'Results'>;
};

const DEBUG_JSON_MAX = 1800;

function truncateJson(value: unknown): string {
  try {
    const s = JSON.stringify(value, null, 2);
    if (s.length <= DEBUG_JSON_MAX) return s;
    return `${s.slice(0, DEBUG_JSON_MAX)}\n… (truncado; JSON completo en consola [usePolling])`;
  } catch {
    return String(value);
  }
}

export function ResultsScreen({ navigation, route }: Props) {
  const {
    imageUri,
    naturalWidth,
    naturalHeight,
    resultados,
    caras,
    bandejas,
    firstResponseDebug,
    secondResponseDebug,
  } = route.params;

  const esperado = caras * bandejas;

  const nuevoAnalisis = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      })
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12}>
            <Text style={styles.back}>← Volver</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Resultados del análisis</Text>
        </View>

        <ResultViewer
          imageUri={imageUri}
          naturalWidth={naturalWidth}
          naturalHeight={naturalHeight}
          resultados={resultados}
        />

        <DetectionConfidenceList objetos={resultados.objetos} />

        {firstResponseDebug != null || secondResponseDebug != null ? (
          <View style={styles.debugCard}>
            <Text style={styles.debugTitle}>Respuestas API (debug, truncado)</Text>
            {firstResponseDebug != null ? (
              <>
                <Text style={styles.debugLabel}>1.ª GET</Text>
                <Text style={styles.debugJson} selectable>
                  {truncateJson(firstResponseDebug)}
                </Text>
              </>
            ) : null}
            {secondResponseDebug != null ? (
              <>
                <Text style={[styles.debugLabel, styles.debugJsonSecond]}>2.ª GET</Text>
                <Text style={styles.debugJson} selectable>
                  {truncateJson(secondResponseDebug)}
                </Text>
              </>
            ) : null}
          </View>
        ) : null}

        <ComparisonCard
          caras={caras}
          bandejas={bandejas}
          esperado={esperado}
          detectado={resultados.total_productos}
        />

        <TouchableOpacity style={styles.cta} onPress={nuevoAnalisis}>
          <Text style={styles.ctaText}>Nuevo análisis</Text>
        </TouchableOpacity>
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
    paddingBottom: 40,
    gap: 16,
  },
  header: {
    marginBottom: 8,
  },
  back: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
  },
  cta: {
    marginTop: 8,
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
  },
  ctaText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '800',
  },
  debugCard: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderStyle: 'dashed',
  },
  debugTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.textSecondary,
    marginBottom: 8,
  },
  debugLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 4,
  },
  debugJson: {
    fontSize: 10,
    fontFamily: 'monospace',
    color: colors.text,
    lineHeight: 14,
  },
  debugJsonSecond: {
    marginTop: 12,
  },
});
