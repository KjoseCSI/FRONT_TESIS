/**
 * Calcula escala y offsets para `resizeMode="contain"`:
 * la imagen natural encaja dentro del contenedor manteniendo proporción.
 */
export function computeContainLayout(
  containerWidth: number,
  containerHeight: number,
  naturalWidth: number,
  naturalHeight: number
) {
  if (
    containerWidth <= 0 ||
    containerHeight <= 0 ||
    naturalWidth <= 0 ||
    naturalHeight <= 0
  ) {
    return {
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      displayedWidth: 0,
      displayedHeight: 0,
    };
  }

  const scale = Math.min(
    containerWidth / naturalWidth,
    containerHeight / naturalHeight
  );
  const displayedWidth = naturalWidth * scale;
  const displayedHeight = naturalHeight * scale;
  const offsetX = (containerWidth - displayedWidth) / 2;
  const offsetY = (containerHeight - displayedHeight) / 2;

  return {
    scale,
    offsetX,
    offsetY,
    displayedWidth,
    displayedHeight,
  };
}
