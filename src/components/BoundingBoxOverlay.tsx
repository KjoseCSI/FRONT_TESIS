import { StyleSheet, Text, View } from 'react-native';

import type { ObjetoDetectado } from '../types/api';
import { colors } from '../theme/colors';
import { computeContainLayout } from '../utils/imageLayout';

type Props = {
  /** Tamaño del contenedor donde se dibuja la imagen con `resizeMode="contain"`. */
  containerWidth: number;
  containerHeight: number;
  /** Dimensiones naturales de la imagen (mismo sistema de coords que el backend/YOLO). */
  naturalWidth: number;
  naturalHeight: number;
  objetos: ObjetoDetectado[];
};

function formatConfianza(c: number): string {
  // Típico en modelos: 0–1; si viniera 0–100, mostramos tal cual.
  if (c >= 0 && c <= 1) {
    return `${(c * 100).toFixed(1)}%`;
  }
  return `${c.toFixed(1)}%`;
}

/**
 * Rectángulos e indicador de confianza en coords de pantalla, alineados al escalado "contain".
 */
export function BoundingBoxOverlay({
  containerWidth,
  containerHeight,
  naturalWidth,
  naturalHeight,
  objetos,
}: Props) {
  const { scale, offsetX, offsetY } = computeContainLayout(
    containerWidth,
    containerHeight,
    naturalWidth,
    naturalHeight
  );

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {objetos.map((obj, index) => {
        const [x1, y1, x2, y2] = obj.bbox;
        const left = offsetX + x1 * scale;
        const top = offsetY + y1 * scale;
        const w = (x2 - x1) * scale;
        const h = (y2 - y1) * scale;

        return (
          <View
            key={`${index}-${obj.bbox.join('-')}`}
            style={[
              styles.box,
              {
                left,
                top,
                width: Math.max(w, 2),
                height: Math.max(h, 2),
              },
            ]}
          >
            <View style={styles.labelWrap}>
              <Text style={styles.labelText} numberOfLines={2}>
                {obj.etiqueta != null && obj.etiqueta !== ''
                  ? `Clase ${obj.etiqueta} · ${formatConfianza(obj.confianza)}`
                  : `Confianza: ${formatConfianza(obj.confianza)}`}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.primaryMuted,
    borderRadius: 4,
  },
  labelWrap: {
    position: 'absolute',
    left: -2,
    top: -28,
    maxWidth: 200,
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  labelText: {
    color: '#f8fafc',
    fontSize: 11,
    fontWeight: '600',
  },
});
