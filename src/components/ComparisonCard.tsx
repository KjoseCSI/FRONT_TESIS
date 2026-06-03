import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';

type Props = {
  caras: number;
  bandejas: number;
  /** Productos que el usuario declara esperar (caras × bandejas). */
  esperado: number;
  /** total_productos devuelto por la IA. */
  detectado: number;
};

/**
 * Compara el conteo esperado (formulario) con el detectado por YOLO.
 *
 * Asunción: el “esperado” total es caras × bandejas (productos declarados en el estante).
 * Si tu tesis usa otra fórmula, cambia solo cómo se calcula `esperado` en la pantalla de resultados.
 */
export function ComparisonCard({
  caras,
  bandejas,
  esperado,
  detectado,
}: Props) {
  const diff = detectado - esperado;
  const match = esperado === detectado;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Comparación con tu registro</Text>

      <View style={styles.row}>
        <Text style={styles.label}>Caras (formulario)</Text>
        <Text style={styles.value}>{caras}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Bandejas (formulario)</Text>
        <Text style={styles.value}>{bandejas}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Esperado (caras × bandejas)</Text>
        <Text style={styles.value}>{esperado}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Productos detectados (IA)</Text>
        <Text style={styles.value}>{detectado}</Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.row}>
        <Text style={styles.label}>Diferencia (detectado − esperado)</Text>
        <Text
          style={[
            styles.diffValue,
            diff === 0 ? styles.diffNeutral : styles.diffHighlight,
          ]}
        >
          {diff > 0 ? `+${diff}` : `${diff}`}
        </Text>
      </View>

      <View
        style={[
          styles.verdict,
          match ? styles.verdictOk : styles.verdictBad,
        ]}
      >
        <Text style={[styles.verdictText, match ? styles.verdictTextOk : null]}>
          {match ? 'Correcto' : 'Diferencia detectada'}
        </Text>
        <Text style={styles.verdictSub}>
          {match
            ? 'El conteo coincide con lo que registraste.'
            : 'El modelo no coincide con tu registro de caras × bandejas.'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    marginTop: 8,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 14,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    color: colors.textSecondary,
    flex: 1,
    paddingRight: 12,
  },
  value: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.cardBorder,
    marginVertical: 12,
  },
  diffValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  diffNeutral: {
    color: colors.success,
  },
  diffHighlight: {
    color: colors.primary,
  },
  verdict: {
    marginTop: 8,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  verdictOk: {
    backgroundColor: colors.successBg,
    borderColor: colors.success,
  },
  verdictBad: {
    backgroundColor: colors.errorBg,
    borderColor: colors.error,
  },
  verdictText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.error,
    marginBottom: 4,
  },
  verdictTextOk: {
    color: colors.success,
  },
  verdictSub: {
    fontSize: 13,
    color: colors.text,
    lineHeight: 18,
  },
});
