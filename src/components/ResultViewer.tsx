import { useState } from 'react';
import {
  Image,
  LayoutChangeEvent,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { ResultadosResponse } from '../types/api';
import { colors } from '../theme/colors';
import { BoundingBoxOverlay } from './BoundingBoxOverlay';

type Props = {
  imageUri: string;
  naturalWidth: number;
  naturalHeight: number;
  resultados: ResultadosResponse;
};

export function ResultViewer({
  imageUri,
  naturalWidth,
  naturalHeight,
  resultados,
}: Props) {
  const [layout, setLayout] = useState({ w: 0, h: 0 });

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setLayout({ w: width, h: height });
  };

  return (
    <View style={styles.block}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Detección IA</Text>

        <View style={[styles.badgeRow, resultados.total_productos > 0 ? styles.badgePositive : styles.badgeNeutral]}>
          <Text style={styles.badgeText}>
            {resultados.total_productos > 0 ? 'Objetos en imagen' : 'Sin objetos en imagen'}
          </Text>
        </View>

        <View style={styles.stage} onLayout={onLayout}>
          <Image
            source={{ uri: imageUri }}
            style={StyleSheet.absoluteFillObject}
            resizeMode="contain"
          />
          {layout.w > 0 && layout.h > 0 ? (
            <BoundingBoxOverlay
              containerWidth={layout.w}
              containerHeight={layout.h}
              naturalWidth={naturalWidth}
              naturalHeight={naturalHeight}
              objetos={resultados.objetos}
            />
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    marginTop: 4,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 12,
  },
  badgeRow: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    marginBottom: 14,
  },
  badgePositive: {
    backgroundColor: colors.successBg,
    borderWidth: 1,
    borderColor: colors.success,
  },
  badgeNeutral: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  stage: {
    position: 'relative',
    width: '100%',
    height: 300,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: colors.overlayDark,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
});
