import { StyleSheet, Text, View } from 'react-native';

import type { ObjetoDetectado } from '../types/api';
import { colors } from '../theme/colors';

type Props = {
  objetos: ObjetoDetectado[];
};

function formatConfPct(c: number): string {
  if (c >= 0 && c <= 1) {
    return `${(c * 100).toFixed(0)}%`;
  }
  return `${c.toFixed(1)}%`;
}

/**
 * Lista legible de detecciones (confianza por ítem), según la 2.ª respuesta del backend.
 */
export function DetectionConfidenceList({ objetos }: Props) {
  const n = objetos.length;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Productos detectados: {n}</Text>
      {objetos.map((obj, i) => (
        <View key={`det-${i}-${obj.confianza}`} style={styles.row}>
          <Text style={styles.detTitle}>Detección {i + 1}:</Text>
          <Text style={styles.detBody}>Confianza: {formatConfPct(obj.confianza)}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    gap: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 4,
  },
  row: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  detTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  detBody: {
    fontSize: 15,
    color: colors.textSecondary,
    fontWeight: '600',
  },
});
