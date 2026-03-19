import { Color, VerticalOrigin, StripeOrientation } from "cesium";

export function usePointHooksPC() {
  // 点位样式选项
  const pointOption = (index) => ({
    billboard: {
      image: `data:image/svg+xml;base64,${btoa(`
        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
          <circle cx="16" cy="16" r="14" fill="#73aba1" stroke="white" stroke-width="2"/>
          <text x="16" y="20" text-anchor="middle" fill="white" font-size="12" font-weight="bold">${index}</text>
        </svg>
      `)}`,
      verticalOrigin: VerticalOrigin.BOTTOM,
      scale: 1,
      width: 32,
      height: 32
    }
  });

  // 条纹材质选项
  const stripeMaterialPropertyOption = {
    orientation: StripeOrientation.HORIZONTAL,
    evenColor: Color.WHITE.withAlpha(0.5),
    oddColor: Color.BLUE.withAlpha(0.5),
    repeat: 5,
    offset: 0
  };

  // 折线选项
  const polylineOption = {
    width: 3,
    material: Color.YELLOW.withAlpha(0.8),
    arcType: 1
  };

  // 白色折线选项
  const polylineWhiteOption = {
    width: 2,
    material: Color.WHITE.withAlpha(0.6),
    arcType: 1
  };

  // 蓝色折线选项
  const polylineBlubOption = {
    width: 2,
    material: Color.BLUE.withAlpha(0.6),
    arcType: 1
  };

  return {
    pointOption,
    stripeMaterialPropertyOption,
    polylineOption,
    polylineWhiteOption,
    polylineBlubOption
  };
}