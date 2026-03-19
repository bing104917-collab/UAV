<template>
  <div class="relative w-full h-full">
    <vc-viewer
      class="w-full h-full block"
      @ready="onViewerReady"
      :camera="camera"
      :animation="false"
      :timeline="false"
      :showCredit="false"
      :base-layer-picker="false"
      :selectionIndicator="false"
      :infoBox="false"
    >
      <!-- Navigation controls removed for custom style -->
      <!-- <vc-navigation :offset="[10, 30]" /> -->

      <!-- Custom Bottom Info Bar -->
      <div v-if="hasValidStats" class="absolute bottom-0 left-0 w-full bg-gray-100 border-t border-gray-200 text-gray-800 text-xs flex justify-around items-center py-2 px-1 z-50">
        <div v-if="isValid(stats.gsd)" class="flex flex-col items-center">
          <span class="text-gray-500 scale-90 mb-0.5">GSD(可见光)</span>
          <span class="font-bold">{{ stats.gsd }} cm/px</span>
        </div>
        <div v-if="isValid(stats.area)" class="flex flex-col items-center">
          <span class="text-gray-500 scale-90 mb-0.5">面积</span>
          <span class="font-bold">{{ stats.area }}</span>
        </div>
        <div v-if="isValid(stats.length)" class="flex flex-col items-center">
          <span class="text-gray-500 scale-90 mb-0.5">航线总长度</span>
          <span class="font-bold">{{ stats.length }}</span>
        </div>
        <div v-if="isValid(stats.time)" class="flex flex-col items-center">
          <span class="text-gray-500 scale-90 mb-0.5">预计总时间</span>
          <span class="font-bold">{{ stats.time }}</span>
        </div>
        <div v-if="isValid(stats.photos)" class="flex flex-col items-center">
          <span class="text-gray-500 scale-90 mb-0.5">总照片数</span>
          <span class="font-bold">{{ stats.photos }}</span>
        </div>
        <div v-if="isValid(stats.waypointCount)" class="flex flex-col items-center">
          <span class="text-gray-500 scale-90 mb-0.5">航点数</span>
          <span class="font-bold">{{ stats.waypointCount }}</span>
        </div>
      </div>

      <!-- 起飞点 - 默认图标 -->
      <vc-entity
        v-if="takeoffPointObj"
        :position="takeoffPointObj"
        :billboard="{
          image: TakeOffPointMap,
          fill: 'white',
          scale: 0.8, // Slightly smaller for preview
          horizontalOrigin: 0,
          verticalOrigin: 0,
          width: 32,
          height: 32,
          zIndex: 100,
        }"
        :label="{
          text: '起飞点',
          font: '12px sans-serif', // Smaller font
          pixelOffset: [0, -15],
          horizontalOrigin: 0,
          verticalOrigin: 1,
          fillColor: 'white',
          outlineColor: 'black',
          outlineWidth: 2,
        }"
      />

      <!-- Takeoff Point to First Waypoint Line -->
      <vc-entity v-if="takeoffToWaypointPositions.length >= 2">
        <vc-graphics-polyline
          :positions="takeoffToWaypointPositions"
          :material="'#09ed8b'"
          :width="2"
          :dash-pattern="[5, 5]"
        />
      </vc-entity>

      <!-- 航点 Waypoints -->
      <vc-entity
        v-for="(wp, index) in waypoints"
        :key="'wp-' + index"
        :position="{
          lng: wp.lng || wp.longitude,
          lat: wp.lat || wp.latitude,
          height: wp.height,
        }"
        :point="pointGraphics"
        :label="{
          text: (index + 1).toString(),
          font: '12px sans-serif',
          pixelOffset: [0, -15],
          horizontalOrigin: 0,
          verticalOrigin: 1,
          fillColor: 'white',
          outlineColor: 'black',
          outlineWidth: 2,
        }"
      />

      <!-- Polygon Area (Patrol Mode) -->
      <vc-entity v-if="isPatrolMode && waypoints.length > 2">
        <vc-graphics-polygon
          :hierarchy="waypointPositions"
          :material="'rgba(52, 152, 219, 0.3)'"
          :outline="true"
          :outlineWidth="2"
          :outlineColor="'#2d8cf0'"
        />
      </vc-entity>

      <!-- Connection Lines (Normal Mode) -->
      <vc-entity v-else-if="!isPatrolMode && waypointPositions.length > 1">
        <vc-graphics-polyline
          :positions="waypointPositions"
          :material="'#09ed8b'"
          :width="2"
        />
      </vc-entity>

      <!-- Generated Scan Path (S-Shape) -->
      <vc-entity v-if="isPatrolMode && scanPath.length > 1">
        <vc-graphics-polyline
          :positions="scanPathPositions"
          :material="'#09ed8b'"
          :width="2"
        />
      </vc-entity>
    </vc-viewer>
  </div>
</template>

<script setup>
import { ref, computed, watch, onUnmounted } from "vue";
import TakeOffPointMap from "@/assets/svgs/takeoff-point-map.svg";
// Adjust import path for hooks
import {
  getCesiumHPRFromDjiSpecifications,
  createDroneArrowEntity,
  djiYawToCesiumHeading,
  convertDjiToCesiumAngles
} from "../WayLineGenerator/hooks/helper.ts";

const props = defineProps({
  waypoints: {
    type: Array,
    default: () => [],
  },
  isClosedLoop: {
    type: Boolean,
    default: false,
  },
  isPatrolMode: {
    type: Boolean,
    default: false,
  },
  scanPath: {
    type: Array,
    default: () => [],
  },
  takeoffPoint: {
    type: String,
    default: "",
  },
  center: {
    type: Object,
    default: () => ({
      lng: 0,
      lat: 0,
    }),
  },
  initialHeight: {
    type: Number,
    default: 2000,
  },
  stats: {
    type: Object,
    default: () => ({}),
  }
});

const isValid = (val) => {
  return val !== undefined && val !== null && val !== '-' && val !== '0' && val !== 0 && val !== '0.00';
};

const hasValidStats = computed(() => {
  const s = props.stats;
  return isValid(s.gsd) || isValid(s.area) || isValid(s.length) || isValid(s.time) || isValid(s.photos) || isValid(s.waypointCount);
});

watch(() => props.waypoints, () => {
  if (viewerInstance) zoomToFit();
}, { deep: true });

watch(() => props.scanPath, () => {
  if (viewerInstance) zoomToFit();
}, { deep: true });

watch(() => props.takeoffPoint, () => {
  if (viewerInstance) zoomToFit();
});

const camera = ref({
  position: {
    lng: 104.39,
    lat: 31.09,
    height: props.initialHeight,
  },
  heading: 360,
  pitch: -90,
  roll: 0,
});

const pointGraphics = {
  pixelSize: 8, // Smaller points for preview
  color: "red",
  outlineColor: "white",
  outlineWidth: 1,
};

let cesiumInstance = null;
let viewerInstance = null;

// Parse takeoff point string
const parseTakeoffPoint = (pointStr) => {
  if (!pointStr) return null;
  const [lat, lng, height] = pointStr.split(",").map(Number);
  
  if (isNaN(lat) || isNaN(lng)) {
    return null;
  }
  
  return { 
    lat, 
    lng, 
    height: isNaN(height) ? 0 : height 
  };
};

const takeoffPointObj = computed(() => {
  return parseTakeoffPoint(props.takeoffPoint);
});

const takeoffToWaypointPositions = computed(() => {
  const positions = [];
  const takeoff = takeoffPointObj.value;
  if (takeoff) {
    positions.push(takeoff);
    if (props.isPatrolMode) {
      if (Array.isArray(props.scanPath) && props.scanPath.length > 0) {
        const firstPoint = props.scanPath[0];
        positions.push({
          lng: firstPoint.lng || firstPoint.longitude || 0,
          lat: firstPoint.lat || firstPoint.latitude || 0,
          height: firstPoint.height || 0,
        });
      }
    } else {
      if (Array.isArray(props.waypoints) && props.waypoints.length > 0) {
        const firstWaypoint = props.waypoints[0];
        positions.push({
          lng: firstWaypoint.lng || firstWaypoint.longitude || 0,
          lat: firstWaypoint.lat || firstWaypoint.latitude || 0,
          height: firstWaypoint.height || 0,
        });
      }
    }
  }
  return positions;
});

const waypointPositions = computed(() => {
  if (!Array.isArray(props.waypoints)) {
    return [];
  }
  
  const positions = props.waypoints.map((wp) => ({
    lng: wp.lng || wp.longitude || 0,
    lat: wp.lat || wp.latitude || 0,
    height: wp.height || 0,
  }));
  
  if (!props.isPatrolMode && props.isClosedLoop && positions.length >= 2) {
    positions.push(positions[0]);
  }
  return positions;
});

const scanPathPositions = computed(() => {
  if (!Array.isArray(props.scanPath)) {
    return [];
  }
  
  return props.scanPath.map((wp) => ({
    lng: wp.lng || wp.longitude || 0,
    lat: wp.lat || wp.latitude || 0,
    height: wp.height || 0,
  }));
});

const isValidCoordinate = (coord) => {
  if (!coord || typeof coord !== 'object') return false;
  const { lng, lat } = coord;
  return (
    typeof lng === 'number' && 
    typeof lat === 'number' && 
    lng >= -180 && lng <= 180 && 
    lat >= -90 && lat <= 90 &&
    lng !== 0 && 
    lat !== 0
  );
};

const isChinaCoordinate = (coord) => {
  if (!isValidCoordinate(coord)) return false;
  const { lng, lat } = coord;
  return lng >= 73 && lng <= 135 && lat >= 18 && lat <= 54;
};

const zoomToFit = () => {
  if (!viewerInstance || !cesiumInstance) return;
  
  const positions = [];
  
  // Add takeoff point
  const takeoff = takeoffPointObj.value;
  if (takeoff) {
    positions.push(cesiumInstance.Cartesian3.fromDegrees(takeoff.lng, takeoff.lat, takeoff.height));
  }
  
  // Add waypoints
  if (Array.isArray(props.waypoints)) {
    props.waypoints.forEach(wp => {
      const lng = wp.lng || wp.longitude;
      const lat = wp.lat || wp.latitude;
      const height = wp.height || 0;
      if (lng && lat) {
        positions.push(cesiumInstance.Cartesian3.fromDegrees(lng, lat, height));
      }
    });
  }
  
  // Add scan path
  if (Array.isArray(props.scanPath)) {
    props.scanPath.forEach(wp => {
      const lng = wp.lng || wp.longitude;
      const lat = wp.lat || wp.latitude;
      const height = wp.height || 0;
      if (lng && lat) {
        positions.push(cesiumInstance.Cartesian3.fromDegrees(lng, lat, height));
      }
    });
  }

  if (positions.length > 0) {
    const boundingSphere = cesiumInstance.BoundingSphere.fromPoints(positions);
    viewerInstance.camera.flyToBoundingSphere(boundingSphere, {
      duration: 0.5,
      offset: new cesiumInstance.HeadingPitchRange(
        0, 
        cesiumInstance.Math.toRadians(-90), 
        boundingSphere.radius * 3.0 // Zoom factor (higher = further away)
      ) 
    });
  } else {
    getCurrentPosition();
  }
};

const updateMapCenter = (center) => {
  if (!viewerInstance || !center) return;
  
  // If we have route data, prefer zoomToFit
  if ((props.waypoints && props.waypoints.length > 0) || (props.scanPath && props.scanPath.length > 0)) {
    zoomToFit();
    return;
  }

  const { lng, lat } = center;
  if (isChinaCoordinate(center)) {
    camera.value.position.lng = lng;
    camera.value.position.lat = lat;
    camera.value.position.height = props.initialHeight; 
    return true;
  }
  return false;
};

const getCurrentPosition = () => {
  if (isValidCoordinate(props.center)) {
    updateMapCenter(props.center);
    return;
  }
  // Default fallback if no center provided
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { longitude, latitude } = position.coords;
        camera.value.position.lng = longitude;
        camera.value.position.lat = latitude;
        camera.value.position.height = props.initialHeight;
      },
      (error) => {
        camera.value.position.lng = 116.4074;
        camera.value.position.lat = 39.9042;
        camera.value.position.height = props.initialHeight;
      }
    );
  } else {
    camera.value.position.lng = 116.4074;
    camera.value.position.lat = 39.9042;
    camera.value.position.height = props.initialHeight;
  }
};

watch(() => props.center, (newCenter) => {
  if (isValidCoordinate(newCenter)) {
    updateMapCenter(newCenter);
  }
}, { deep: true });

const onViewerReady = async ({ Cesium, viewer }) => {
  console.log("Preview Viewer ready");
  cesiumInstance = Cesium;
  viewerInstance = viewer;

  viewer.imageryLayers.removeAll();

  const apiKeys = [
    "1ae257dc274381bc5f14e3e8b8957312",
    "6519adb5c95e116ccef862284932b551",
    "08588d4ad5b078b22b6727eaab32e60a",
    "607b3eb7e11ce7a2676178b599bbeb16",
    "1c11ee425cb9824fa5011d052c72b6d5",
    "dfdaeaee8b34d13ffc3de3658a84f66a",
    "ee6077be753f24382d1c19c8484bf82c",
  ];
  const getRandomApiKey = () => apiKeys[Math.floor(Math.random() * apiKeys.length)];

  const imageryProvider = new Cesium.WebMapTileServiceImageryProvider({
    url: `http://t0.tianditu.gov.cn/img_w/wmts?tk=${getRandomApiKey()}`,
    layer: "img",
    style: "default",
    format: "image/jpeg",
    tileMatrixSetID: "w",
    maximumLevel: 18,
    minimumLevel: 3,
    preload: 5,
    credit: "天地图",
  });

  const imageryProviderCia = new Cesium.WebMapTileServiceImageryProvider({
    url: `https://t0.tianditu.gov.cn/cia_w/wmts?tk=${getRandomApiKey()}`,
    layer: "cia",
    style: "default",
    format: "image/jpeg",
    tileMatrixSetID: "w",
    maximumLevel: 18,
    credit: "天地图注记",
    preload: 5,
  });

  viewer.imageryLayers.addImageryProvider(imageryProvider);
  viewer.imageryLayers.addImageryProvider(imageryProviderCia);

  getCurrentPosition();

  // 强制刷新一次布局，解决Flex布局下可能出现的地图渲染不全/灰屏问题
  setTimeout(() => {
    viewer.resize();
  }, 200);
  setTimeout(() => {
    viewer.resize();
  }, 1000);

  // 异步加载地形
  loadTerrain(Cesium, viewer);
  
  // 启动 ResizeObserver 监听容器大小变化
  startResizeObserver();
};

const loadTerrain = async (Cesium, viewer) => {
  try {
    const terrainProvider = await Cesium.ArcGISTiledElevationTerrainProvider.fromUrl(
      "https://elevation3d.arcgis.com/arcgis/rest/services/WorldElevation3D/Terrain3D/ImageServer",
      {
        token: "",
        maximumLevel: 12,
        requestWaterMask: false,
        requestVertexNormals: false,
      }
    );
    viewer.terrainProvider = terrainProvider;
  } catch (error) {
    viewer.terrainProvider = new Cesium.EllipsoidTerrainProvider();
  }
};

// ResizeObserver 相关逻辑
let resizeObserver = null;
const startResizeObserver = () => {
  if (!viewerInstance || !viewerInstance.container) return;
  
  // 清理旧的 observer
  stopResizeObserver();
  
  resizeObserver = new ResizeObserver(() => {
    if (viewerInstance && !viewerInstance.isDestroyed()) {
      viewerInstance.resize();
    }
  });
  
  resizeObserver.observe(viewerInstance.container.parentElement || viewerInstance.container);
};

const stopResizeObserver = () => {
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
};

// 组件销毁时清理资源
onUnmounted(() => {
  stopResizeObserver();
  // 确保 viewer 实例引用被清除
  cesiumInstance = null;
  viewerInstance = null;
});
</script>
