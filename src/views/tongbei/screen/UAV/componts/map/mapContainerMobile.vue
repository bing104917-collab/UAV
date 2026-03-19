<template>
  <div
    @mouseenter="isCustomCursor = true"
    @mouseleave="isCustomCursor = false"
    @mousemove="updateCursorPosition"
    class="cesiumContainer"
    :class="operateType && 'none-cursor'"
  >
    <el-icon
      class="custom-cursor"
      :class="{ active: isCustomCursor }"
      :style="cursorStyle"
      v-if="operateType"
    >
      <Plus />
    </el-icon>
    <!-- 底部状态栏 -->
    <!-- <StatusBar ref="statusBar" /> -->
    <!-- 右侧操作栏 -->
    <MapControlPanel 
      ref="mapControlPanel"
      :home-center="homeCenter"
      :uav-info="uavInfo"
      :scale-factor="2"
    />
    <div class="mapContainer" ref="mapContainer" id="mapContainer"></div>
    
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from "vue";
import { useMapStore } from "@/store/modules/map";
import { storeToRefs } from "pinia";
import cesiumManager from "@/utils/CesiumManager";
import { useMapCursorHooks } from "./hooks/useMapCursorHooks";
import { usePointHooks } from "./hooks/usePointHooks";
import StatusBar from './components/StatusBar.vue'; // 引入 StatusBar 底部状态栏组件
import MapControlPanel from './components/mobileMapControlPanel.vue'; // 引入右侧操作栏组件

import { Cartesian3, CallbackProperty, StripeMaterialProperty, VerticalOrigin, HeightReference, Color, Cartesian2, ArcType, Math as CesiumMath, PolylineArrowMaterialProperty, HorizontalOrigin } from "cesium";
import { Folder, Plus } from '@element-plus/icons-vue'
// 起飞点图标
import homeIcon from '@/assets/svgs/dock_type.svg';
// 无人机图标
import uavIcon from '@/assets/svgs/yaw-mode-drone.svg';
// 轨迹背景图
import mapBgArrow from '@/assets/imgs/images/map_bg_arrow.png';

import EventBus from '@/event-bus'

// 定义接收的 props 参数
const props = defineProps({
  homeCenter: {
    type: Array,
    default: () => ([])
  },
  uavInfo: {
    type: Object,
    default: () => ({
      longitude: 0,
      latitude: 0,
      attitudeHead: 0,
      elevation: 0
    })
  },
  kmzUrl: {
    type: String,
    default: ''
  },
  flightPathData: {
    type: Array,
    default: () => ([])
  },
  detailsData: {
    type: Object,
    default: () => ({
      id: '',
      taskName: '',
      taskDesc: '',
      taskResource: '',
      kmzName: '',
      taskExecMethod: '',
      deviceDO: {
        childSn: '',
      },
      createTime: '',
      waylineEndTime: '',
      taskPointLongitude: null,
      taskPointLatitude: null
    })
  }
});

// 修改图标
const mapStore = useMapStore();
const {
  isCustomCursor,
  updateCursorPosition,
  cursorStyle,
  operateType,
} = useMapCursorHooks();
const { pointOption, stripeMaterialPropertyOption, polylineOption, polylineWhiteOption, polylineBlubOption } = usePointHooks();
const { setEntitiesPointOption, setCurrPointInfo, setCesiumManagerInfo } = mapStore;
const { cesiumManagerInfo } = storeToRefs(mapStore);

// 起飞点实体引用
const homePointEntity = ref(null);
// 无人机实体引用
const uavEntity = ref(null);
// 目标点实体引用
const targetPointEntity = ref(null);
// 状态栏组件引用
const statusBar = ref(null);
// 右侧操作栏组件引用
const mapControlPanel = ref(null);

// 目标点显示状态
const targetPointShow = ref(false);
// 目标点图标
import targetIcon from '@/assets/imgs/images/point.png';

const mapContainer = ref(null);
// 新增点位
const addEntity = async (position) => {
  const { longitude, latitude, height } = position;
  await cesiumManager.addEntity(
    {
      position: Cartesian3.fromDegrees(longitude, latitude, height),
      ...pointOption(cesiumManager.entitiesPointOptions.length + 1),
      polyline: {
        positions: new CallbackProperty(() => {
          return [
            Cartesian3.fromDegrees(longitude, latitude, 0),
            Cartesian3.fromDegrees(longitude, latitude, height),
          ];
        }, false),
        material: new StripeMaterialProperty({ ...stripeMaterialPropertyOption }),
        width: 5,
      },
    },
    "point"
  );
};

// 新增点位连线
const addEntityLine = () => {
  if (
    cesiumManager.entitiesPointOptions &&
    cesiumManager.entitiesPointOptions.length > 1
  ) {
    const positions = cesiumManager.entitiesPointOptions.map((item) => {
      return item.position;
    });
    let polyline = cesiumManager.addEntity({
      polyline: {
        positions,
        ...polylineOption,
      },
    });
    cesiumManager.viewer.zoomTo(polyline);
  }
};
// 新增点位视锥体
const addFrustum = (position) => {
  cesiumManager.addFrustum(position);
};

// 创建起飞点
const createHomePoint = () => {
  // 检查Cesium地图是否已初始化
  if (!cesiumManager.viewer) {
    console.warn('Cesium地图未初始化，无法创建起飞点');
    return;
  }
  
  // 检查是否有起飞点坐标
  if (props.homeCenter && props.homeCenter.length === 2) {
    const [longitude, latitude] = props.homeCenter;
    
    // 如果已经有起飞点实体，直接更新位置
    if (homePointEntity.value) {
      homePointEntity.value.position = Cartesian3.fromDegrees(longitude, latitude, 50);
      // console.log('起飞点位置已更新（直接更新）:', { longitude, latitude });
    } else {
      // 如果没有起飞点实体，创建新的实体
      homePointEntity.value = cesiumManager.viewer.entities.add({
        position: Cartesian3.fromDegrees(longitude, latitude, 0),
        billboard: {
          image: homeIcon, // 起飞点图标
          // heightReference: HeightReference.CLAMP_TO_GROUND,
          horizontalOrigin: HorizontalOrigin.CENTER, // 添加水平原点
          verticalOrigin: VerticalOrigin.CENTER, // 确保垂直原点正确
          scale:3,
          width: 12,
          height: 12
        },
        
      });
      // console.log('起飞点位置已创建（新建实体）:', { longitude, latitude });
    }
  } else if (homePointEntity.value) {
    // 如果没有起飞点坐标信息但存在实体，移除实体
    cesiumManager.viewer.entities.remove(homePointEntity.value);
    homePointEntity.value = null;
    // console.log('起飞点坐标信息无效，已移除起飞点实体');
  }
};

// 大疆偏航角转Cesium航向角
const djiYawToCesiumHeading = (djiYaw) => {
    // 大疆通常是北为0度，顺时针为正
    // Cesium是东为0度，逆时针为正
    
    // 方法1：直接转换
    let cesiumHeading = -djiYaw * Math.PI / 180; // 转为弧度并取反
    
    // 方法2：如果需要坐标系对齐
    // let cesiumHeading = (90 - djiYaw) * Math.PI / 180;
    
    // 确保角度在0-2π范围内
    cesiumHeading = cesiumHeading % (2 * Math.PI);
    if (cesiumHeading < 0) {
        cesiumHeading += 2 * Math.PI;
    }
    
    return cesiumHeading;
}


// 更新无人机位置
const updateUavPosition = () => {
  // 检查Cesium地图是否已初始化
  if (!cesiumManager.viewer) {
    console.warn('Cesium地图未初始化，无法更新无人机位置');
    return;
  }
  
  // 检查是否有无人机信息
  if (props.uavInfo && props.uavInfo.longitude && props.uavInfo.latitude) {
    // console.warn('正在更新无人机位置+++++++:', props.uavInfo);

    const { longitude, latitude, elevation = 0, attitudeHead, attitudePitch, attitudeRoll } = props.uavInfo;
    
    // 计算无人机高度 - 使用实际高度，如果为0则使用默认高度200米
    const height = elevation > 0 ? elevation + 50 : 200;

    // 如果已经有无人机实体，直接更新位置和属性
    if (uavEntity.value) {
      // 更新位置（使用无人机实际的经纬度）
      uavEntity.value.position = Cartesian3.fromDegrees(longitude, latitude, height);
      
      // 更新朝向角度
      if (uavEntity.value.billboard) {
        // 将角度转换为弧度，并考虑图标初始方向的偏移
        uavEntity.value.billboard.rotation = elevation == 0 ? 0 : djiYawToCesiumHeading(attitudeHead);
      }
      
      // 强制刷新Cesium视图，确保位置更新立即显示
      cesiumManager.viewer.scene.requestRender();
      
      // console.log('无人机位置已更新（使用实际位置）:', { longitude, latitude, height, attitudeHead });
    } else {
      // 如果没有无人机实体，创建新的实体
      uavEntity.value = cesiumManager.viewer.entities.add({
        position: Cartesian3.fromDegrees(longitude, latitude, height),
        billboard: {
          image: uavIcon, // 无人机图标
          scale: 3, // 调整为1，使用width和height控制大小
          width: 12,
          height: 12,
          rotation: elevation == 0 ? 0 : djiYawToCesiumHeading(attitudeHead), // 设置无人机朝向角度
          // pixelOffset: new Cartesian2(0, 0), // 添加像素偏移
          horizontalOrigin: HorizontalOrigin.CENTER, // 添加水平原点
          verticalOrigin: VerticalOrigin.CENTER, // 确保垂直原点正确
        },
        polyline: {
          positions: new CallbackProperty(() => {
            // 动态获取当前无人机的位置和高度
            const currentLongitude = props.uavInfo?.longitude || longitude;
            const currentLatitude = props.uavInfo?.latitude || latitude;
            const currentHeight = props.uavInfo?.elevation > 0 ? props.uavInfo.elevation : height;
            
            return [
              Cartesian3.fromDegrees(currentLongitude, currentLatitude, 0),
              Cartesian3.fromDegrees(currentLongitude, currentLatitude, currentHeight),
            ];
          }, false),
          material: new StripeMaterialProperty({ ...polylineBlubOption }),
          width: 5,
        },
      });
      
      // 强制刷新Cesium视图，确保新创建的实体立即显示
      cesiumManager.viewer.scene.requestRender();
      
      // console.log('无人机位置已创建（使用实际位置）:', { longitude, latitude, height, attitudeHead });
    }
  } else if (uavEntity.value) {
    // 如果没有无人机信息但存在实体，移除实体
    cesiumManager.viewer.entities.remove(uavEntity.value);
    uavEntity.value = null;
    // 强制刷新Cesium视图，确保实体移除立即生效
    cesiumManager.viewer.scene.requestRender();
    // console.log('无人机信息无效，已移除无人机实体');
  }
};

// 机场部署范围
const airportRangeEntity = ref(null);

// 创建机场部署范围
const createAirportRange = () => {
  // 检查Cesium地图是否已初始化
  if (!cesiumManager.viewer) {
    console.warn('Cesium地图未初始化，无法创建机场部署范围');
    return;
  }
  
  // 检查是否有起飞点坐标
  if (props.homeCenter && props.homeCenter.length === 2) {
    const [longitude, latitude] = props.homeCenter;
    
    // 如果已经有机场范围实体，直接更新位置
    if (airportRangeEntity.value) {
      airportRangeEntity.value.position = Cartesian3.fromDegrees(longitude, latitude, 0);
      // console.log('机场部署范围位置已更新（直接更新）:', { longitude, latitude });
    } else {
      // 如果没有机场范围实体，创建新的实体
      airportRangeEntity.value = cesiumManager.viewer.entities.add({
        position: Cartesian3.fromDegrees(longitude, latitude, 10), // 高度设置为海拔+10米
        ellipse: {
          semiMinorAxis: 7000, // 半径7000米
          semiMajorAxis: 7000,
          height: 10, // 高度设置为海拔+10米
          material: Color.fromCssColorString('#00B2D5').withAlpha(0.15), // 填充颜色，透明度0.1
          outline: true,
          outlineColor: Color.fromCssColorString('#00B2D5'),
          outlineWidth: 2,
          heightReference: HeightReference.NONE // 修改为NONE，使用绝对高度
        },
        label: {
          text: '机场部署范围',
          font: '14pt sans-serif',
          fillColor: Color.WHITE,
          outlineColor: Color.BLACK,
          outlineWidth: 2,
          pixelOffset: new Cartesian2(0, -7000),
          verticalOrigin: VerticalOrigin.BOTTOM,
          heightReference: HeightReference.NONE
        }
      });
      // console.log('机场部署范围已创建（新建实体）:', { longitude, latitude });
    }
  } else if (airportRangeEntity.value) {
    // 如果没有起飞点坐标信息但存在实体，移除实体
    cesiumManager.viewer.entities.remove(airportRangeEntity.value);
    airportRangeEntity.value = null;
    // console.log('起飞点坐标信息无效，已移除机场部署范围实体');
  }
};

// 创建目标点
const createTargetPoint = (longitude, latitude) => {
  // 检查Cesium地图是否已初始化
  if (!cesiumManager.viewer) {
    console.warn('Cesium地图未初始化，无法创建目标点');
    return;
  }
  
  // 如果已经有目标点实体，直接更新位置
  if (targetPointEntity.value) {
    targetPointEntity.value.position = Cartesian3.fromDegrees(longitude, latitude, 50);
    // console.log('目标点位置已更新（直接更新）:', { longitude, latitude });
  } else {
    // 如果没有目标点实体，创建新的实体
    targetPointEntity.value = cesiumManager.viewer.entities.add({
      position: Cartesian3.fromDegrees(longitude, latitude, 50),
      billboard: {
        image: targetIcon, // 目标点图标
        verticalOrigin: VerticalOrigin.CENTER,
        heightReference: HeightReference.CENTER,
        scale: 5,
        width: 32,
        height: 32
      },
      label: {
        text: '目标点',
        font: '14pt sans-serif',
        fillColor: Color.WHITE,
        outlineColor: Color.BLACK,
        outlineWidth: 2,
        pixelOffset: new Cartesian2(0, -40),
        horizontalOrigin: HorizontalOrigin.CENTER, // 添加水平原点
        verticalOrigin: VerticalOrigin.CENTER, // 确保垂直原点正确
      }
    });
    // console.log('目标点位置已创建（新建实体）:', { longitude, latitude });
  }
  
  targetPointShow.value = true;
};

// 隐藏目标点
const hideTargetPoint = () => {
  if (targetPointEntity.value) {
    cesiumManager.viewer.entities.remove(targetPointEntity.value);
    targetPointEntity.value = null;
    // console.log('目标点已隐藏');
  }
  targetPointShow.value = false;
};

// 辅助函数：解析并处理单个坐标值
const parseAndProcessCoord = (coordValue, fallbackValueStr) => {
  let numericValue;

  if (typeof coordValue === 'string') {
    const dotCount = (coordValue.match(/\./g) || []).length;
    if (dotCount > 1) { // 处理包含多个小数点的情况，例如 "126.6235690.005926"
      const firstDotIndex = coordValue.indexOf('.');
      if (firstDotIndex !== -1) {
        const secondDotIndex = coordValue.indexOf('.', firstDotIndex + 1);
        if (secondDotIndex !== -1) {
          // 截取到第二个小数点之前的部分
          numericValue = parseFloat(coordValue.substring(0, secondDotIndex));
        } else {
          // 如果没有找到第二个小数点（理论上dotCount > 1时不应发生），则尝试直接转换
          numericValue = parseFloat(coordValue);
        }
      } else {
        // 如果连第一个小数点都找不到（例如 "..123"），尝试直接转换
        numericValue = parseFloat(coordValue);
      }
    } else { // 处理包含一个或零个小数点的情况
      numericValue = parseFloat(coordValue);
    }
  } else if (typeof coordValue === 'number') {
    numericValue = coordValue;
  } else {
    // 如果 coordValue 是 undefined, null 或其他非预期的类型，尝试使用 fallbackValueStr
    console.warn(`坐标值类型非预期: ${typeof coordValue}, 值为: ${coordValue}, 将尝试使用回退值.`);
    numericValue = parseFloat(String(fallbackValueStr));
  }

  // 如果经过上述处理后仍然是 NaN，再次尝试使用 fallbackValueStr
  if (isNaN(numericValue)) {
    numericValue = parseFloat(String(fallbackValueStr));
  }
  
  return numericValue; // 注意：如果 fallbackValueStr 也无法解析，这里可能返回 NaN
};

// 航线覆盖模块
const flightPathEntity = ref(null);

// 航线样式配置
const flightPathStyle = {
  width: 20, // 扩大2倍整体宽度
  color: '#27c68c', // 高德导航风格的绿色
  borderColor: '#159767', // 深绿色边框
  borderWidth: 12, // 扩大2倍边框宽度
  lineWidth: 24, // 扩大2倍航线宽度
  opacity: 0.9,
  // 高德导航风格配置
  arrowColor: '#ffffff', // 白色箭头
  arrowWidth: 72, // 扩大2倍箭头宽度
  arrowRepeat: 100, // 箭头重复间隔
  arrowHeadLength: 45, // 扩大2倍箭头头部长度
  arrowTailLength: 30 // 扩大2倍箭头尾部长度
};

// 动态轨迹样式
const dynamicPathStyle = {
  width: 20,
  color: '#27c68c', // 动态轨迹颜色
  borderColor: '#159767',
  borderWidth: 5,
  lineWidth: 10,
  opacity: 0.9,
  dashArray: [0, 0], // 实线，不设置虚线
  lineCap: 'round',
  lineJoin: 'round'
};

// 动态轨迹数据存储
const dynamicPathCoordinates = ref([]);
// 动态轨迹实体引用
const dynamicPathEntity = ref(null);
// 动态轨迹更新防抖计时器
const dynamicPathUpdateTimer = ref(null);
// 地图视角更新防抖计时器
const mapFlyToTimer = ref(null);
// 上一次地图视角更新的位置
const lastMapCenterPosition = ref({ longitude: null, latitude: null });
// 上一次动态轨迹的坐标数量
const lastDynamicPathLength = ref(0);

// 创建航线覆盖
const createFlightPath = (coordinates) => {
  // 检查Cesium地图是否已初始化
  if (!cesiumManager.viewer) {
    console.warn('Cesium地图未初始化，无法创建航线覆盖');
    return;
  }
  
  // 如果没有有效坐标，移除现有航线
  if (!coordinates || coordinates.length === 0) {
    if (flightPathEntity.value) {
      cesiumManager.viewer.entities.remove(flightPathEntity.value);
      flightPathEntity.value = null;
      // console.log('航线坐标无效，已移除航线覆盖');
    }
    return;
  }
  
  // 转换坐标格式为Cesium格式
  const cesiumCoordinates = coordinates.map(coord => 
    Cartesian3.fromDegrees(coord[0], coord[1], coord[2] || 0)
  );
  
  // 如果已经有航线实体，直接更新位置
  if (flightPathEntity.value) {
    flightPathEntity.value.polyline.positions = cesiumCoordinates;
    // console.log('航线覆盖已更新（直接更新）:', { coordinates: cesiumCoordinates.length });
  } else {
    // 创建高德导航风格的箭头材质
    const arrowMaterial = new PolylineArrowMaterialProperty(Color.fromCssColorString(flightPathStyle.arrowColor));
    
    // 如果没有航线实体，创建新的实体
    flightPathEntity.value = cesiumManager.viewer.entities.add({
      polyline: {
        positions: cesiumCoordinates,
        width: flightPathStyle.lineWidth,
        material: arrowMaterial, // 直接使用箭头材质
        arcType: ArcType.GEODESIC
      }
    });
    
    // console.log('航线覆盖已创建（新建实体）:', { coordinates: cesiumCoordinates.length });
  }
};

// 创建动态轨迹
const createDynamicPath = () => {
  // console.log('=== 开始创建动态轨迹 ===');
  // console.log('动态轨迹坐标数组:', dynamicPathCoordinates.value);
  // console.log('动态轨迹坐标数量:', dynamicPathCoordinates.value?.length || 0);
  // console.log('历史日志数据:', newHistoryLog.value);
  // console.log('历史日志数量:', newHistoryLog.value?.length || 0);
  
  // 检查Cesium地图是否已初始化
  if (!cesiumManager.viewer) {
    console.warn('❌ Cesium地图未初始化，无法创建动态轨迹');
    return;
  }
  
  // 检查是否有历史日志数据需要添加到动态轨迹（只处理一次）
  if (!newHistoryLogSwitch.value && newHistoryLog.value && newHistoryLog.value.length > 0 ) {
    console.log('📥 检测到历史日志数据，开始添加到动态轨迹');
    console.log('📥 历史日志数据内容:', newHistoryLog.value);
    
    // 向dynamicPathCoordinates.value的最开始位置插入newHistoryLog.value的所有内容
    dynamicPathCoordinates.value = [...newHistoryLog.value, ...dynamicPathCoordinates.value];

    newHistoryLogSwitch.value = true
    
    // console.log('✅ 历史日志数据已插入到动态轨迹开头，当前轨迹点数量:', dynamicPathCoordinates.value.length);
    // console.log('✅ 插入后的动态轨迹坐标:', dynamicPathCoordinates.value);
    
    // 历史日志数据插入后，直接返回，避免重复渲染
    return;
  }
  
  // 如果没有动态轨迹坐标，移除现有动态轨迹
  if (!dynamicPathCoordinates.value || dynamicPathCoordinates.value.length === 0) {
    // console.log('⚠️ 动态轨迹坐标为空，检查是否需要移除现有轨迹');
    if (dynamicPathEntity.value) {
      cesiumManager.viewer.entities.remove(dynamicPathEntity.value);
      dynamicPathEntity.value = null;
      lastDynamicPathLength.value = 0;
      // console.log('✅ 动态轨迹坐标无效，已移除动态轨迹');
    } else {
      // console.log('ℹ️ 动态轨迹坐标为空，且无现有轨迹实体');
    }
    return;
  }
  
  // 检查坐标数量是否发生变化，如果没有变化则不更新
  if (dynamicPathCoordinates.value.length === lastDynamicPathLength.value && dynamicPathEntity.value) {
    // console.log('⏭️ 坐标数量未变化，跳过更新');
    return;
  }
  
  // 转换坐标格式为Cesium格式
  const cesiumCoordinates = dynamicPathCoordinates.value.map(coord => 
    Cartesian3.fromDegrees(coord[0], coord[1], coord[2] || 0)
  );
  
  // console.log('📊 转换后的Cesium坐标数量:', cesiumCoordinates.length);
  // console.log('📊 前3个坐标示例:', cesiumCoordinates.slice(0, 3));
  
  // 如果已经有动态轨迹实体，直接更新位置
  if (dynamicPathEntity.value) {
    // console.log('🔄 检测到现有动态轨迹实体，开始更新位置');
    dynamicPathEntity.value.polyline.positions = cesiumCoordinates;
    // console.log('✅ 动态轨迹已更新（直接更新）:', { 
    //   坐标数量: cesiumCoordinates.length,
    //   实体ID: dynamicPathEntity.value.id
    // });
  } else {
    // console.log('🆕 未检测到现有动态轨迹实体，开始创建新实体');
    // 如果没有动态轨迹实体，创建新的实体
    dynamicPathEntity.value = cesiumManager.viewer.entities.add({
      polyline: {
        positions: cesiumCoordinates,
        width: dynamicPathStyle.lineWidth,
        material: Color.fromCssColorString(dynamicPathStyle.color).withAlpha(dynamicPathStyle.opacity),
        arcType: ArcType.GEODESIC
      }
    });
    
    // console.log('✅ 动态轨迹已创建（新建实体）:', { 
    //   坐标数量: cesiumCoordinates.length,
    //   实体ID: dynamicPathEntity.value.id,
    //   线条宽度: dynamicPathStyle.lineWidth,
    //   线条颜色: dynamicPathStyle.color,
    //   透明度: dynamicPathStyle.opacity
    // });
  }
  
  // 更新最后记录的坐标数量
  lastDynamicPathLength.value = dynamicPathCoordinates.value.length;
  
  // console.log('=== 动态轨迹处理完成 ===');
};

// 清空动态轨迹
const clearDynamicPath = () => {
  dynamicPathCoordinates.value = [];
  if (dynamicPathEntity.value) {
    cesiumManager.viewer.entities.remove(dynamicPathEntity.value);
    dynamicPathEntity.value = null;
    // console.log('动态轨迹已清空');
  }
};

const finalHeight = ref(100); // 航线高度
// KML解析方法
const parseKML = async (buffer) => {
  try {
    // 处理KMZ压缩包
    const JSZip = await import('jszip');
    const zip = new JSZip.default();
    const content = await zip.loadAsync(buffer);
    
    // 验证zip完整性
    if (content.files.length === 0) throw new Error('空文件或损坏的KMZ');

    // 获取waylines.wpml文件内容
    const wpmlFile = content.file(/waylines\.wpml$/i)[0];
    if (!wpmlFile) throw new Error('未找到waylines.wpml文件');
    const wpmlContent = await wpmlFile.async('string');

    const parser = new DOMParser();
    const doc = parser.parseFromString(wpmlContent, 'text/xml');

    // 带命名空间的查询方式
    const placemarks = doc.querySelectorAll('Placemark');

    const lineCoordinates = Array.from(placemarks).map((placemark, index) => {
      // 深度遍历查找coordinates节点
      const coordinatesNode = placemark.getElementsByTagName('coordinates')[0];
      const coordinates = coordinatesNode?.textContent?.trim().replace(/\n/g, '');

      if (!coordinates) {
        console.error(`未找到Placemark ${index + 1}的coordinates节点`);
        return [];
      }

      // 查找高度信息
      const heightNode = placemark.querySelector('wpml\\:height');
      const height = heightNode ? parseFloat(heightNode.textContent) : null;
      
      // 如果找不到wpml:height，尝试查找wpml:ellipsoidHeight
      const ellipsoidHeightNode = placemark.querySelector('wpml\\:ellipsoidHeight');
      const ellipsoidHeight = ellipsoidHeightNode ? parseFloat(ellipsoidHeightNode.textContent) : null;
      
      // 优先使用height，其次使用ellipsoidHeight，最后使用默认高度100米
      finalHeight.value = height || ellipsoidHeight || 100;
      // console.log(`Placemark ${index + 1}高度信息:`, { height, ellipsoidHeight, finalHeight });

      // 三维坐标处理，包含高度信息
      return coordinates?.split(/\s+/).map(coord => {
        const [lng, lat] = coord.split(',').slice(0, 2).map(Number);
        // 验证坐标顺序并保留两位小数，包含高度信息
        return [
          parseFloat(lng.toFixed(6)),
          parseFloat(lat.toFixed(6)),
          finalHeight.value
        ];
      }) || [];
    });

    // 过滤空坐标数据
    const validCoordinates = lineCoordinates.filter(coords => coords.length > 0);
    if (validCoordinates.length === 0) {
      console.error('未找到有效航线坐标');
      return;
    }
    // console.log('解析后的有效坐标:', validCoordinates[0]);

    // 转换为Cesium格式的航线坐标
    const flightPathCoordinates = [];
    validCoordinates.forEach(coords => {
      coords.forEach(coord => {
        // 使用从KML中解析的高度信息，coord[2]包含高度值
        flightPathCoordinates.push([coord[0], coord[1], coord[2]]);
      });
    });

    // 创建航线覆盖
    createFlightPath(flightPathCoordinates);
    // console.log('KML解析成功，航线已创建');

  } catch (error) {
    console.error('KML解析失败:', error);
    throw new Error(`KML解析错误: ${error.message}`);
  }
};

// 新增远程加载方法
const loadRemoteKML = async (url) => {
  try {
    const response = await fetch(url);
    // 验证Content-Type
    // console.log('KMZ Content-Type:', response.headers.get('Content-Type'));
    const buffer = await response.arrayBuffer();
    await parseKML(buffer);
  } catch (error) {
    console.error('KML加载失败:', error);
  }
};

// 计算比例尺函数
const calculateScale = (cameraHeight) => {
  // 根据相机高度计算比例尺
  // 假设屏幕宽度为1920px，每个像素代表的地面距离
  const screenWidth = 1920; // 假设屏幕宽度
  const fieldOfView = cesiumManager.viewer.camera.frustum.fov; // 视野角度
  
  // 计算地面覆盖距离
  const groundDistance = 2 * cameraHeight * Math.tan(fieldOfView / 2);
  
  // 计算每个像素代表的地面距离（米）
  const metersPerPixel = groundDistance / screenWidth;
  
  // 计算屏幕中心到边缘的距离（半屏距离）
  const halfScreenDistance = groundDistance / 2;
  
  // console.log('比例尺计算调试:', {
  //   cameraHeight,
  //   groundDistance,
  //   halfScreenDistance,
  //   metersPerPixel
  // });
  
  // 定义比例尺序列：200公里、100公里、50公里、30公里、20公里、10公里、5公里、2公里、1公里、500米、200米、100米...1米
  const scaleLevels = [
    200000, // 200公里
    100000, // 100公里
    50000,  // 50公里
    30000,  // 30公里
    20000,  // 20公里
    10000,  // 10公里
    5000,   // 5公里
    2000,   // 2公里
    1000,   // 1公里
    500,    // 500米
    200,    // 200米
    100,    // 100米
    50,     // 50米
    20,     // 20米
    10,     // 10米
    5,      // 5米
    2,      // 2米
    1       // 1米
  ];
  
  // 找到最接近当前半屏距离的比例尺级别
  let closestScale = scaleLevels[0];
  let minDifference = Math.abs(halfScreenDistance - closestScale);
  
  // 如果半屏距离小于最小比例尺，使用最小比例尺
  if (halfScreenDistance < scaleLevels[scaleLevels.length - 1]) {
    closestScale = scaleLevels[scaleLevels.length - 1];
  } else {
    // 否则正常查找最接近的比例尺
    for (let i = 1; i < scaleLevels.length; i++) {
      const difference = Math.abs(halfScreenDistance - scaleLevels[i]);
      if (difference < minDifference) {
        minDifference = difference;
        closestScale = scaleLevels[i];
      }
    }
  }
  
  // console.log('比例尺匹配结果:', {
  //   halfScreenDistance,
  //   closestScale,
  //   minDifference
  // });
  
  // 格式化显示文本
  let scaleValue;
  if (closestScale >= 1000) {
    scaleValue = `${closestScale / 1000}公里`;
  } else {
    scaleValue = `${closestScale}米`;
  }
  
  return scaleValue;
};

// 加载远程航线数据
const loadFlightPath = async (url) => {
  try {
    // console.log('开始加载航线数据:', url);
    
    if (!url) {
      console.warn('航线URL为空，跳过加载');
      return;
    }
    
    await loadRemoteKML(url);
    // console.log('航线数据加载成功');
    
  } catch (error) {
    console.error('航线数据加载失败:', error);
  }
};

// 监听任务详情变化，处理目标点显示
watch(() => props.detailsData, (newData, oldData) => {
  const details = newData; // 使用 watcher 的参数以获取最新的 props 值
  // console.log('检测到任务详情变更:', details.taskExecMethod, details.taskPointLongitude, details.taskPointLatitude);

  // 确保 taskExecMethod 为 4 (指点飞行)，并且经纬度存在
  if (String(details.taskExecMethod) === '4' && details.taskPointLongitude != null && details.taskPointLatitude != null) {
    // 确保传递给 createTargetPoint 的是数字
    const lon = parseFloat(String(details.taskPointLongitude));
    const lat = parseFloat(String(details.taskPointLatitude));

    if (isNaN(lon) || isNaN(lat)) {
      console.error('原始指点经纬度无效:', details.taskPointLongitude, details.taskPointLatitude);
      hideTargetPoint(); // 如果原始坐标无效，则隐藏目标点
      return;
    }

    // 处理坐标值
    const finalLng = parseAndProcessCoord(lon, details.taskPointLongitude);
    const finalLat = parseAndProcessCoord(lat, details.taskPointLatitude);

    if (!isNaN(finalLng) && !isNaN(finalLat)) {
      createTargetPoint(finalLng, finalLat);
      // console.log('目标点位置已更新:', { longitude: finalLng, latitude: finalLat });
    } else {
      console.error('处理后的指点坐标无效:', { lng: finalLng, lat: finalLat });
      hideTargetPoint(); // 如果处理后坐标无效，则隐藏目标点
    }
  } else {
    // 如果不是指点飞行模式，或者缺少经纬度信息，则隐藏目标点
    hideTargetPoint();
  }
}, { deep: true });


onMounted(async () => {
  EventBus.on("historyLog", setHistoryLog);

  await cesiumManager.init(mapContainer.value);

  // // console.log('props.homeCenter:', props.homeCenter);
  // console.log('props.uavInfo:', props.uavInfo);
  
  // 初始创建无人机位置
  setTimeout(async() => {
    updateUavPosition();
    createAirportRange(); // 初始创建机场部署范围
    
    // 初始相机位置 - 优先获取无人机的经纬度，其次使用homeCenter的值，最后使用默认值
    let initialLongitude, initialLatitude;
    
    if (props.uavInfo && props.uavInfo.longitude && props.uavInfo.latitude) {
      // 优先使用无人机当前位置
      initialLongitude = props.uavInfo.longitude;
      initialLatitude = props.uavInfo.latitude;
      // console.log('使用无人机位置作为初始相机位置:', { longitude: initialLongitude, latitude: initialLatitude });
    } else if (props.homeCenter && props.homeCenter.length === 2) {
      // 其次使用homeCenter的值
      initialLongitude = props.homeCenter[0];
      initialLatitude = props.homeCenter[1];
      // console.log('使用homeCenter作为初始相机位置:', { longitude: initialLongitude, latitude: initialLatitude });
    } else {
      // 最后使用默认值
      initialLongitude = 127.629986;
      initialLatitude = 45.720127;
      // console.log('使用默认位置作为初始相机位置:', { longitude: initialLongitude, latitude: initialLatitude });
    }
    
    await cesiumManager.flyTo({
      longitude: initialLongitude,
      latitude: initialLatitude,
      height: 550,
    });
  }, 100);

  // 添加鼠标移动监听，获取当前点位信息
  cesiumManager.on("mousemove", async (e) => {
    // 使用endPosition作为当前鼠标位置（Cesium鼠标移动事件提供startPosition和endPosition）
    const mousePosition = e.endPosition;
    
    if (mousePosition) {
      try {
        // 获取鼠标位置的笛卡尔坐标（使用pickPosition获取地形表面坐标）
        const cartesian = cesiumManager.viewer.scene.pickPosition(mousePosition);
        
        if (cartesian) {
          // 转换为经纬度（包含地形高度）
          const cartographic = cesiumManager.viewer.scene.globe.ellipsoid.cartesianToCartographic(cartesian);
          const longitude = CesiumMath.toDegrees(cartographic.longitude);
          const latitude = CesiumMath.toDegrees(cartographic.latitude);
          
          // HAE（Height Above Ellipsoid） - 相对于椭球体的高度
          const haeHeight = cartographic.height;
          
          // 获取地形高程信息（相对于椭球体）
          const height = await cesiumManager.viewer.scene.globe.getHeight(cartographic);
          const terrainHeight = height || 0;
          
          // 计算ASL（Above Sea Level） - 相对于海平面的高度
          // 由于Cesium默认使用椭球体高度，我们需要估算ASL
          // 在实际应用中，ASL = HAE - 大地水准面差距
          // 这里我们使用一个估算值（大地水准面差距通常在-100m到+100m之间）
          const geoidSeparationEstimate = 50; // 估算的大地水准面差距
          const aslHeight = haeHeight - geoidSeparationEstimate;
          
          // 计算当前比例尺
          const cameraHeight = cesiumManager.viewer.camera.positionCartographic.height;
          const scale = calculateScale(cameraHeight);
          
          // 更新状态栏数据
          if (statusBar.value) {
            if (statusBar.value.updateStatus) {
              // 准确计算海拔高度和地面高度
              // HAE（Height Above Ellipsoid） - 相对于椭球体的高度
              const haeHeight = terrainHeight; 
              // ASL（Above Sea Level） - 相对于海平面的高度（估算值）
              const aslHeight = haeHeight - geoidSeparationEstimate; 
              
              // 计算高度差（大地水准面差距）
              const geoidSeparation = haeHeight - aslHeight;
              
              const statusData = {
                scale: scale,
                aslHeight: `${aslHeight.toFixed(2)}m`,
                haeHeight: `${haeHeight.toFixed(2)}m`,
                geoidSeparation: `${geoidSeparation.toFixed(2)}m`,
                coordinateSystem: `WGS84 (${longitude.toFixed(6)}, ${latitude.toFixed(6)})`
              };
              
              statusBar.value.updateStatus(statusData);
            } else {
              console.warn('updateStatus方法不存在');
            }
          } else {
            console.warn('状态栏组件引用不存在');
          }
        } else {
          console.warn('无法获取笛卡尔坐标，可能鼠标在地球外或未选中地球表面');
        }
      } catch (error) {
        console.error('获取鼠标位置信息失败:', error);
      }
    } else {
      console.warn('鼠标事件中未找到endPosition属性');
    }
  });

  // 添加点击监听
  cesiumManager.on("click", async (e) => {
    if (operateType.value) {
      switch (operateType.value) {
        case "point":
          let { longitude, latitude, height } = e;
          height <= 0 ? (height = 200) : (height = height);
          const position = { longitude, latitude, height };
          // Cartesian3.fromDegrees(longitude, latitude, height)
          // 新增点位
          await addEntity(position);
          // 新增多点位连线
          await addEntityLine();
          // 新增点位视锥体
          await addFrustum(position);
          cesiumManager.flyTo({ longitude, latitude, height: 550 });
          // 存储所有点位信息
          await setEntitiesPointOption(cesiumManager.entitiesPointOptions);
          // 存储当前真实点位信息
          await setCurrPointInfo(
            cesiumManager.entitiesPointOptions[
              cesiumManager.entitiesPointOptions.length - 1
            ]
          );
          break;
        default:
          break;
      }
    }
  });

  setCesiumManagerInfo(cesiumManager);
  
  // 添加相机变化监听，实时更新比例尺
  cesiumManager.viewer.camera.changed.addEventListener(() => {
    updateScaleDisplay();
  });

  
});
const newHistoryLogSwitch = ref(false);
const newHistoryLog = ref([]);
// 历史轨迹
const setHistoryLog = (payload) => {
  // console.log('EventBus historyLog',payload)
  if (payload && payload.length > 0 &&  newHistoryLog.value.length == 0) {
    newHistoryLog.value = payload.map((item) => {
      return [
         item.longitude * 1,
         item.latitude * 1,
         finalHeight.value || 100,
      ]
    })
    
  }
};

// 更新比例尺显示函数
const updateScaleDisplay = async () => {
  try {
    // 获取当前相机高度
    const cameraHeight = cesiumManager.viewer.camera.positionCartographic.height;
    
    // 计算比例尺
    const scale = calculateScale(cameraHeight);
    
    // 获取当前相机中心点的经纬度
    const cameraPosition = cesiumManager.viewer.camera.positionCartographic;
    const longitude = CesiumMath.toDegrees(cameraPosition.longitude);
    const latitude = CesiumMath.toDegrees(cameraPosition.latitude);
    
    // 更新状态栏数据
    if (statusBar.value && statusBar.value.updateStatus) {
      const statusData = {
        scale: scale,
        aslHeight: '0.00m', // 相机位置没有具体高程数据
        haeHeight: '0.00m',
        geoidSeparation: '0.00m',
        coordinateSystem: `WGS84 (${longitude.toFixed(6)}, ${latitude.toFixed(6)})`
      };
      statusBar.value.updateStatus(statusData);
    }
  } catch (error) {
    console.error('更新比例尺显示失败:', error);
  }
};

// 监听homeCenter变化，更新起飞点
watch(() => props.homeCenter, (newHomeCenter) => {
  if (newHomeCenter && newHomeCenter.length === 2) {
    // 延迟执行，确保Cesium地图已初始化
    setTimeout(() => {
      createHomePoint();
      createAirportRange(); // 同时更新机场部署范围
    }, 100);
  }
}, { immediate: true });

// 监听uavInfo变化，更新无人机位置和动态轨迹
watch(() => props.uavInfo, (newUavInfo, oldUavInfo) => {
  // console.warn('uavInfo更新----->:', newUavInfo?.longitude , newUavInfo?.latitude);
  // console.warn('uavInfo更新=====>:', newUavInfo);
  
  // 立即更新无人机位置
  updateUavPosition();
  
  // 更新动态轨迹
  if (newUavInfo && newUavInfo.longitude && newUavInfo.latitude) {
    // 检查坐标是否有实际变化，避免重复添加相同坐标
    const lastCoord = dynamicPathCoordinates.value[dynamicPathCoordinates.value.length - 1];
    const isSamePosition = lastCoord && 
                          lastCoord[0] === newUavInfo.longitude && 
                          lastCoord[1] === newUavInfo.latitude;
    
    if (!isSamePosition) {
      dynamicPathCoordinates.value.push([
          newUavInfo.longitude, 
          newUavInfo.latitude, 
          newUavInfo.elevation || 100
        ]);
        
        // 使用防抖方式更新动态轨迹，避免频繁渲染
        clearTimeout(dynamicPathUpdateTimer.value);
        dynamicPathUpdateTimer.value = setTimeout(() => {
          createDynamicPath();
        }, 300); // 300ms防抖延迟
    }
      
      // 将无人机位置设置为地图中心点 - 使用防抖避免频繁视角变化
      if (cesiumManager.viewer) {
        // 检查位置是否有显著变化，避免微小移动导致的视角抖动
        const positionChanged = 
          lastMapCenterPosition.value.longitude !== newUavInfo.longitude ||
          lastMapCenterPosition.value.latitude !== newUavInfo.latitude;
        
        // 只有位置变化超过一定阈值才更新地图中心点
        if (positionChanged) {
          clearTimeout(mapFlyToTimer.value);
          mapFlyToTimer.value = setTimeout(() => {
            // 计算合适的高度，根据无人机高度动态调整
            const targetHeight = newUavInfo.elevation > 0 ? newUavInfo.elevation + 300 : 500;
            
            cesiumManager.flyTo({
              longitude: newUavInfo.longitude,
              latitude: newUavInfo.latitude,
              height: targetHeight,
              duration: 0.5 // 缩短过渡时间，减少闪烁感
            });
            
            // 更新最后记录的位置
            lastMapCenterPosition.value = {
              longitude: newUavInfo.longitude,
              latitude: newUavInfo.latitude
            };
            
            console.log('地图中心点已更新到无人机位置:', { 
              longitude: newUavInfo.longitude, 
              latitude: newUavInfo.latitude,
              height: targetHeight 
            });
          }, 300); // 300ms防抖延迟，减少视角更新频率
        }
      }
  }
}, { deep: true });

// 监听kmzUrl变化，加载航线数据
watch(() => props.kmzUrl, (newUrl, oldUrl) => {
  if (newUrl && newUrl !== oldUrl) {
    console.log('检测到航线URL变更:', newUrl);
    // 延迟执行，确保Cesium地图已初始化
    setTimeout(() => {
      loadFlightPath(newUrl);
      // 清空动态轨迹
      clearDynamicPath();
    }, 100);
  }
});

// 监听flightPathData变化，直接创建航线覆盖
watch(() => props.flightPathData, (newFlightPathData, oldFlightPathData) => {
  if (newFlightPathData && JSON.stringify(newFlightPathData) !== JSON.stringify(oldFlightPathData)) {
    // console.log('检测到航线数据变更:', newFlightPathData);
    // 延迟执行，确保Cesium地图已初始化
    setTimeout(() => {
      createFlightPath(newFlightPathData);
    }, 100);
  }
}, { immediate: true, deep: true });

onUnmounted(() => {
  cesiumManager.destroy();
  EventBus.off("historyLog");
});
</script>

<style scoped lang="scss">


/* 移动端适配 */
@media (width <= 768px) {
  .cesiumContainer {
    min-height: 250px; /* 进一步减小最小高度 */
  }
  
  .mapContainer {
    border-radius: 8px; /* 移动端圆角更小 */
  }
  
  .custom-cursor {
    font-size: 20px; /* 移动端光标更小 */
  }
}

@media (width <= 480px) {
  .cesiumContainer {
    min-height: 200px; /* 小屏幕设备最小高度 */
  }
  
  .mapContainer {
    border-radius: 6px; /* 小屏幕圆角最小 */
  }
  
  .custom-cursor {
    font-size: 18px; /* 小屏幕光标最小 */
  }
}

.cesiumContainer {
  position: relative;
  width: 100%;
  height: 100%; /* 继承父组件高度 */
  min-height: 300px; /* 设置最小高度，适配移动端 */
  overflow: hidden; /* 防止内容溢出 */

  .mapContainer {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%; /* 使用绝对定位撑满父容器 */
    overflow: hidden;
    border-radius: 12px; /* 调整圆角大小，适配移动端 */
  }

  .custom-cursor {
    position: fixed;
    z-index: 9999;
    font-size: 20px; /* 进一步减小光标大小，适配移动端 */
    font-weight: bold;
    color: rgb(0 0 0 / 50%);
    pointer-events: none;
    opacity: 0;
    transform: translate(-50%, -50%);
    transition: opacity 0.2s;
    // color: rgb(29, 168, 203);
  }

  .custom-cursor.active {
    opacity: 1;
  }
}

.none-cursor {
  cursor: none;
}
</style>
