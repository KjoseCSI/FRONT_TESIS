import { Image, StyleSheet, Text, View } from 'react-native';

import { colors } from '../theme/colors';

type Props = {
  uri: string;
  naturalWidth?: number;
  naturalHeight?: number;
};

export function ImagePreview({ uri, naturalWidth, naturalHeight }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.caption}>Vista previa</Text>
      <Image source={{ uri }} style={styles.image} resizeMode="contain" />
      {naturalWidth != null && naturalHeight != null ? (
        <Text style={styles.meta}>
          {naturalWidth} × {naturalHeight} px
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    shadowColor: colors.primary,
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  caption: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 8,
    fontSize: 14,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  image: {
    width: '100%',
    height: 220,
    backgroundColor: colors.overlayDark,
  },
  meta: {
    paddingHorizontal: 14,
    paddingBottom: 12,
    fontSize: 12,
    color: colors.textSecondary,
  },
});
