<template>
  <div class="ar-terrain-viewer-container">
    <vc-viewer 
      ref="viewerRef"
      @ready="onViewerReady"
      :animation="false"
      :timeline="false"
      :base-layer-picker="false"
      :fullscreen-button="false"
      :geocoder="false"
      :home-button="false"
      :scene-mode-picker="false"
      :selection-indicator="false"
      :info-box="false"
      :scene-mode="3"
      :scene-3d-only="true"
      :camera="cameraOptions"
      :context-options="{
        webgl: {
          alpha: true,
          depth: true,
          stencil: false,
          antialias: true,
          premultipliedAlpha: true,
          preserveDrawingBuffer: true,
          failIfMajorPerformanceCaveat: true
        },
        orderIndependentTranslucency: false
      }"
    >
      <!-- 无人机位置标记 (仅作参考，可移除) -->
      <vc-entity :position="dronePosition" v-if="showDroneMarker">
        <vc-graphics-point
          :pixelSize="10"
          :color="'#ff0000'"
          :outlineColor="'white'"
          :outlineWidth="2"
        />
      </vc-entity>
    </vc-viewer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { CoordinateTransformer } from '@/utils/ArMath';

const props = defineProps({
  // 无人机经度
  longitude: {
    type: Number,
    required: true,
    default: 126.621658
  },
  // 无人机纬度
  latitude: {
    type: Number,
    required: true,
    default: 45.722273
  },
  // 无人机高度
  height: {
    type: Number,
    required: true,
    default: 43.1 // 更新默认高度为 43.1m
  },
  // 偏航角 (0为正北)
  yaw: {
    type: Number,
    default: 86.7 // 更新默认偏航角
  },
  // 俯仰角 (-90为垂直向下)
  pitch: {
    type: Number,
    default: 2.3 // 更新默认俯仰角
  },
  // 翻滚角
  roll: {
    type: Number,
    default: 0
  },
  // 视场角
  fov: {
    type: Number,
    default: 60
  },
  // 是否显示无人机标记
  showDroneMarker: {
    type: Boolean,
    default: false
  }
});

const viewerRef = ref(null);
let cesiumInstance: any = null;
let viewerInstance: any = null;
let annotationLayer: any = null;
let lastUpdatePos = { lng: 0, lat: 0 };

// 天地图API密钥
const apiKeys = [
  '1ae257dc274381bc5f14e3e8b8957312',
  '6519adb5c95e116ccef862284932b551',
  '08588d4ad5b078b22b6727eaab32e60a',
  '607b3eb7e11ce7a2676178b599bbeb16',
  '1c11ee425cb9824fa5011d052c72b6d5',
  'dfdaeaee8b34d13ffc3de3658a84f66a',
  'ee6077be753f24382d1c19c8484bf82c'
];

const getRandomApiKey = () => {
  return apiKeys[Math.floor(Math.random() * apiKeys.length)];
};

// 计算无人机位置 (用于标记)
const dronePosition = computed(() => {
  return {
    lng: props.longitude,
    lat: props.latitude,
    height: props.height
  };
});

// 相机初始化配置
const cameraOptions = computed(() => {
  // 初始加载时提供一个默认视角，实际控制由 watch 接管
  return {
    position: {
      lng: props.longitude,
      lat: props.latitude,
      height: props.height
    },
    heading: props.yaw, // 移除 +90 偏移，统一使用 North=0 标准 (由 CoordinateTransformer 保证一致性)
    pitch: props.pitch,
    roll: props.roll
  };
});

// 初始化 Cesium
const onViewerReady = ({ Cesium, viewer }: { Cesium: any, viewer: any }) => {
  console.log('ArTerrainViewer: Cesium initialized');
  cesiumInstance = Cesium;
  viewerInstance = viewer;

  // 1. 设置背景透明
  viewer.scene.backgroundColor = new Cesium.Color(0, 0, 0, 0);
  viewer.scene.globe.baseColor = new Cesium.Color(0, 0, 0, 0);
  viewer.scene.globe.show = true;
  
  // 2. 移除天空盒、大气层等遮挡物
  viewer.scene.skyBox.show = false;
  viewer.scene.skyAtmosphere.show = false;
  viewer.scene.sun.show = false;
  viewer.scene.moon.show = false;
  viewer.scene.fog.enabled = false;
  
  // 3. 配置 WebGL 上下文以支持透明
  // 注意：VueCesium 可能在内部已经创建了 context，这里尝试修改 contextOptions 可能不生效
  // 关键是 css 样式 background: transparent
  
  // 4. 清除默认图层并添加注记层 (透明底图)
  viewer.imageryLayers.removeAll();
  
  // 加载真实地形数据 (Cesium World Terrain)
  try {
    viewer.terrainProvider = Cesium.createWorldTerrain({
      requestWaterMask: true,
      requestVertexNormals: true
    });
    console.log('ArTerrainViewer: World Terrain loaded');
  } catch (e) {
    console.error('ArTerrainViewer: Failed to load World Terrain', e);
  }
  
  const annotationProvider = new Cesium.WebMapTileServiceImageryProvider({
    url: `https://t0.tianditu.gov.cn/cva_w/wmts?tk=${getRandomApiKey()}`,
    layer: 'cva',
    style: 'default',
    format: 'image/png',
    tileMatrixSetID: 'w',
    maximumLevel: 18,
    minimumLevel: 3,
    credit: '天地图注记'
  });
  annotationLayer = viewer.imageryLayers.addImageryProvider(annotationProvider);
  
  // 5. 关闭地形深度检测 (防止标记被透明地球遮挡)
  // 在没有高精度地形数据匹配视频时，开启深度检测会导致标注被“不可见”的椭球体遮挡
  viewer.scene.globe.depthTestAgainstTerrain = false;
  
  // 6. 优化 Frustum (避免近处裁剪和 Z-fighting)
  if (viewer.scene.camera.frustum.near) {
    viewer.scene.camera.frustum.near = 0.5; // 针对无人机高度优化
  }

  // 7. 添加调试标注 (验证AR对齐)
  // addDebugAnnotations(viewer); // 用户要求去除模拟的AR标注
  
  // 8. 添加地面网格 (辅助透视对齐)
  // addGroundGrid(viewer); // 用户要求隐藏网格线，只保留地名

  // 9. 禁用所有交互 (AR模式下用户不应手动移动地图)
  viewer.scene.screenSpaceCameraController.enableRotate = false;
  viewer.scene.screenSpaceCameraController.enableTranslate = false;
  viewer.scene.screenSpaceCameraController.enableZoom = false;
  viewer.scene.screenSpaceCameraController.enableTilt = false;
  viewer.scene.screenSpaceCameraController.enableLook = false;
};

// 标准化 AR 标注添加函数
const addArAnnotation = (viewer: any, options: {
  position: any;
  label?: string;
  id?: string;
  description?: string;
  heightReference?: any;
}) => {
  if (!viewer || !cesiumInstance) return;
  const Cesium = cesiumInstance;

  const entityOptions: any = {
    position: options.position,
    id: options.id,
    description: options.description
  };

  // 1. 地面点 (使用 Ellipse 确保平躺在地面，替代 Point Billboard)
  entityOptions.ellipse = {
    semiMinorAxis: 1.0,
    semiMajorAxis: 1.0,
    material: Cesium.Color.RED.withAlpha(0.8),
    outline: true,
    outlineColor: Cesium.Color.WHITE,
    outlineWidth: 2,
    heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
    zIndex: 10 // 确保在其他图层之上
  };

  // 2. 文字标签 (Billboard)
  if (options.label) {
    entityOptions.label = {
      text: options.label,
      font: '16px monospace',
      style: Cesium.LabelStyle.FILL_AND_OUTLINE,
      fillColor: Cesium.Color.YELLOW,
      outlineColor: Cesium.Color.BLACK,
      outlineWidth: 2,
      // 关键对齐设置
      horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
      verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
      pixelOffset: new Cesium.Cartesian2(0, -10), // 略微上移，避免遮挡点
      
      // 高度参考：贴地
      heightReference: options.heightReference || Cesium.HeightReference.CLAMP_TO_GROUND,
      
      // 深度检测：设置为 undefined 或具体数值，不要用 POSITIVE_INFINITY 导致穿透
      // disableDepthTestDistance: 5000, // 可选：在5km内不进行深度检测，保证可见性
      disableDepthTestDistance: Number.POSITIVE_INFINITY, // 暂时保持可见性优先，视需求调整
      
      distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 3000) // 限制显示距离为3km，避免远景杂乱
    };
  }

  // 3. 辅助垂线 (如果需要展示高度差)
  // 如果是 CLAMP_TO_GROUND，垂线长度为0，这里仅作演示
  // 若要显示空中点，需改用 RELATIVE_TO_GROUND 並提供高度
  
  return viewer.entities.add(entityOptions);
};

// 添加调试标注
const addDebugAnnotations = (viewer: any) => {
  if (!cesiumInstance) return;
  const Cesium = cesiumInstance;
  
  // 目标点坐标 (用户提供的截图坐标)
  const targetLng = 126.621658;
  const targetLat = 45.722273;
  
  // 使用标准化函数添加主标记 (地面)
  addArAnnotation(viewer, {
    position: Cesium.Cartesian3.fromDegrees(targetLng, targetLat, 0),
    label: 'AR Target Point\n(Ground Clamped)',
    id: 'debug-target-point'
  });

  // 添加第二个调试点：无人机正下方 (用于快速定位)
  // 注意：這依賴於組件初始化的 props.longitude/latitude
  if (props.longitude && props.latitude) {
    addArAnnotation(viewer, {
      position: Cesium.Cartesian3.fromDegrees(props.longitude, props.latitude, 0),
      label: 'Drone Ground Projection',
      id: 'debug-drone-ground',
      description: 'Point directly below drone'
    });
  }

  // 2. 添加一个范围圆 (半径50米) - 保持原有逻辑，确保贴地
  viewer.entities.add({
    position: Cesium.Cartesian3.fromDegrees(targetLng, targetLat, 0),
    ellipse: {
      semiMinorAxis: 50.0,
      semiMajorAxis: 50.0,
      material: Cesium.Color.CYAN.withAlpha(0.3),
      outline: true,
      outlineColor: Cesium.Color.CYAN,
      heightReference: Cesium.HeightReference.CLAMP_TO_GROUND
    }
  });
  
  console.log('ArTerrainViewer: Debug annotations added at', targetLng, targetLat);
};

// 添加地面网格 (辅助对齐)
const addGroundGrid = (viewer: any) => {
  if (!cesiumInstance) return;
  const Cesium = cesiumInstance;

  // 创建一个覆盖大范围的地面网格
  // 使用 GridMaterialProperty 绘制经纬网
  viewer.entities.add({
    rectangle: {
      coordinates: Cesium.Rectangle.fromDegrees(-180, -90, 180, 90), // 全球覆盖
      material: new Cesium.GridMaterialProperty({
        color: Cesium.Color.WHITE.withAlpha(0.2),
        cellAlpha: 0.0,
        lineCount: new Cesium.Cartesian2(100, 100), // 网格密度
        lineThickness: new Cesium.Cartesian2(1.0, 1.0),
        lineOffset: new Cesium.Cartesian2(0.0, 0.0)
      }),
      heightReference: Cesium.HeightReference.CLAMP_TO_GROUND
    }
  });
  
  // 在目标点附近添加更密集的局部网格 (范围扩大到 50km x 50km，避免视觉上“太近”或看到边界)
  if (props.longitude && props.latitude) {
    const size = 0.5; // 约 50km (原为 0.01)
    const gridEntity = viewer.entities.add({
      rectangle: {
        coordinates: new Cesium.CallbackProperty(() => {
          // 动态更新网格位置，确保其始终在无人机正下方
          return Cesium.Rectangle.fromDegrees(
            props.longitude - size, props.latitude - size,
            props.longitude + size, props.latitude + size
          );
        }, false),
        material: new Cesium.GridMaterialProperty({
          color: Cesium.Color.YELLOW.withAlpha(0.3),
          cellAlpha: 0.05,
          lineCount: new Cesium.Cartesian2(100, 100), // 增加网格线数量以保持密度
          lineThickness: new Cesium.Cartesian2(2.0, 2.0)
        }),
        heightReference: Cesium.HeightReference.CLAMP_TO_GROUND
      }
    });
    // 存储实体引用以便后续更新（如果需要）
    viewer.gridEntity = gridEntity;
  }
};

// 更新相机視角 (暴露給父組件調用)
const updateState = (state: {
  longitude: number;
  latitude: number;
  height: number;
  yaw: number;
  pitch: number;
  roll: number;
  fov: number; // 水平 FOV (度)
  aspectRatio: number; // 視頻寬高比
  magneticDeclination?: number; // 磁偏角
}) => {
  if (!viewerInstance || !cesiumInstance) return;

  const { longitude, latitude, height, yaw, pitch, roll, fov, aspectRatio, magneticDeclination } = state;

  // 0. 更新注记层显示范围 (仅显示无人机附近的注记，减少远景杂乱)
  // 优化：限制在无人机周围约 3km 范围内，且仅当移动超过一定距离时更新
  if (annotationLayer && cesiumInstance) {
    const distLimit = 0.001; // 触发更新的距离阈值 (~100m)
    const viewRadius = 0.008; // 显示半径 (~800m) - 缩小范围以避免远处地名悬浮
    
    if (Math.abs(longitude - lastUpdatePos.lng) > distLimit || Math.abs(latitude - lastUpdatePos.lat) > distLimit) {
      annotationLayer.rectangle = cesiumInstance.Rectangle.fromDegrees(
        longitude - viewRadius, latitude - viewRadius,
        longitude + viewRadius, latitude + viewRadius
      );
      lastUpdatePos = { lng: longitude, lat: latitude };
    }
  }

  // 0. 更新局部网格位置 (如果有)
  if (viewerInstance.gridEntity) {
     const size = 0.5; // 保持一致的 50km
     viewerInstance.gridEntity.rectangle.coordinates = new cesiumInstance.CallbackProperty(() => {
        return cesiumInstance.Rectangle.fromDegrees(
            longitude - size, latitude - size,
            longitude + size, latitude + size
        );
     }, false);
  }

  // 1. 計算垂直 FOV (Cesium PerspectiveFrustum 使用垂直 FOV)
  const fovHRad = CoordinateTransformer.toRadians(fov);
  const fovVRad = CoordinateTransformer.horizontalFovToVertical(fovHRad, aspectRatio);

  if (viewerInstance.camera.frustum instanceof cesiumInstance.PerspectiveFrustum) {
    viewerInstance.camera.frustum.fov = fovVRad;
    viewerInstance.camera.frustum.aspectRatio = aspectRatio;
  }

  // 2. 转换姿态角
  // 传入 magneticDeclination (如果需要)
  const hpr = CoordinateTransformer.djiToCesium(yaw, pitch, roll, magneticDeclination || 0);

  // 3. 更新相機
  viewerInstance.camera.setView({
    destination: cesiumInstance.Cartesian3.fromDegrees(
      longitude,
      latitude,
      height
    ),
    orientation: {
      heading: hpr.heading,
      pitch: hpr.pitch,
      roll: hpr.roll
    }
  });
};

// 獲取指定經緯度的地形高度 (異步)
const getTerrainHeight = async (longitude: number, latitude: number): Promise<number | null> => {
  if (!viewerInstance || !cesiumInstance) return null;
  
  const terrainProvider = viewerInstance.terrainProvider;
  if (!terrainProvider) return null;

  // 检查是否为 EllipsoidTerrainProvider (默认无地形)，它不支持 sampleTerrainMostDetailed
  if (terrainProvider instanceof cesiumInstance.EllipsoidTerrainProvider) {
    console.warn('ArTerrainViewer: Current terrain provider is Ellipsoid, cannot sample height.');
    return 0; // 椭球体高度为0
  }
  
  try {
    const positions = [cesiumInstance.Cartographic.fromDegrees(longitude, latitude)];
    // sampleTerrainMostDetailed 需要 provider 具有 availability 信息
    // 如果 provider 加载失败或未就绪，这里可能会报错
    const updatedPositions = await cesiumInstance.sampleTerrainMostDetailed(terrainProvider, positions);
    if (updatedPositions && updatedPositions.length > 0) {
      return updatedPositions[0].height;
    }
  } catch (error) {
    console.error('ArTerrainViewer: Failed to sample terrain height', error);
    // 降级尝试：如果 MostDetailed 失败，且不是 Ellipsoid，可能是网络问题或层级问题
    // 可以尝试返回 0 或 null
  }
  return null;
};

onMounted(() => {
  console.log('ArTerrainViewer: Component Mounted');
});

// 暴露 Viewer 实例 (如果父组件还需要直接操作)
defineExpose({
  getViewer: () => viewerInstance,
  getCesium: () => cesiumInstance,
  updateState,
  getTerrainHeight
});
</script>

<style scoped>
.ar-terrain-viewer-container {
  width: 100%;
  height: 100%;
  background: transparent !important;
  pointer-events: none; /* 穿透点击事件 */
}

:deep(.vc-viewer) {
  background: transparent !important;
}

:deep(.cesium-viewer),
:deep(.cesium-viewer-cesiumWidgetContainer),
:deep(.cesium-widget) {
  background: transparent !important;
}

:deep(canvas) {
  background: transparent !important;
}
</style>
