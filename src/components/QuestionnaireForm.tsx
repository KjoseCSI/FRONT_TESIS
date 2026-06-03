import { StyleSheet, Text, TextInput, View } from 'react-native';

import { colors } from '../theme/colors';

type Props = {
  caras: string;
  bandejas: string;
  onCarasChange: (v: string) => void;
  onBandejasChange: (v: string) => void;
  carasError?: string;
  bandejasError?: string;
  disabled?: boolean;
};

/**
 * Formulario previo al envío: caras y bandejas (solo dígitos).
 */
export function QuestionnaireForm({
  caras,
  bandejas,
  onCarasChange,
  onBandejasChange,
  carasError,
  bandejasError,
  disabled,
}: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Datos del estante</Text>
      <Text style={styles.hint}>
        Indica caras y bandejas antes de enviar la foto al análisis.
      </Text>

      <Text style={styles.label}>Número de caras del producto</Text>
      <TextInput
        style={[styles.input, carasError ? styles.inputError : null]}
        value={caras}
        onChangeText={onCarasChange}
        keyboardType="number-pad"
        placeholder="Ej. 4"
        placeholderTextColor={colors.textSecondary}
        editable={!disabled}
      />
      {carasError ? <Text style={styles.fieldError}>{carasError}</Text> : null}

      <Text style={styles.label}>Número de bandejas</Text>
      <TextInput
        style={[styles.input, bandejasError ? styles.inputError : null]}
        value={bandejas}
        onChangeText={onBandejasChange}
        keyboardType="number-pad"
        placeholder="Ej. 2"
        placeholderTextColor={colors.textSecondary}
        editable={!disabled}
      />
      {bandejasError ? (
        <Text style={styles.fieldError}>{bandejasError}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    shadowColor: colors.primary,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 6,
  },
  hint: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 16,
    lineHeight: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
    marginBottom: 6,
    backgroundColor: colors.surface,
  },
  inputError: {
    borderColor: colors.error,
  },
  fieldError: {
    color: colors.error,
    fontSize: 12,
    marginBottom: 12,
  },
});
