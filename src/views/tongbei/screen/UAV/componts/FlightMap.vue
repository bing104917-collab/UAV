<template>
  <div class="flight-map-container">
    <div id="top-bar">
      地图态势
    </div>
    <el-amap
:center="props.homeCenter" :zoom="zoom" :zooms="zooms" :terrain="true" :showLabel="false"
      mapStyle="amap://styles/blue" :show-building-block="false" @init="initMap">

      <el-amap-control-tool-bar :visible="visible" />

      <el-amap-layer-satellite :visible="visible" />

      <el-amap-control-scale :visible="visible" />

      <!-- :anchor="'bottom-center'" -->

      <!-- 起飞点 -->
      <el-amap-marker
        :position="props.homeCenter" :icon="home" :angle="0" anchor="top-center" 
        :style="{ width: '22px', height: '22px', transform: 'translate(-50%, -50% )', transformOrigin: 'center center' }" />

      <!-- 目标点 -->
      <el-amap-marker
:position="pointCenter" :visible="pointShow" :icon="point" :angle="0" anchor="bottom-center"
        :style="{ width: '32px', height: '32px', transform: 'translate(-50%, -50% )', transformOrigin: 'center center' }" />

      <!-- 无人机 -->
      <el-amap-marker
       :position="center"
        :icon="arrow" :angle="props.uavInfo.elevation == 0 ? 0 : props.uavInfo.attitudeHead" anchor="top-center"
        :style="{ width: '32px', height: '32px', transform: 'translate(-50%, -50% )', transformOrigin: 'center center' }" />
      
       <!-- 机场部署范围（调整到粒子层上方） -->
      <el-amap-circle
        :center="center"
        :fillColor="basePoint.fillColor"
        :strokeColor="basePoint.strokeColor"
        :strokeOpacity="basePoint.strokeOpacity"
        :strokeWeight="basePoint.strokeWeight"
        :radius="basePoint.radius"
        :visible="basePoint.visible"
        :fillOpacity="basePoint.fillOpacity"
        :editable="false"
        :draggable="false"
        :zIndex="9001"
      />

      <!-- 无人机轨迹图层 -->
      <el-amap-loca>
        <!-- 航线 -->
        <el-amap-loca-line :visible="visible" :zooms="zooms" :sourceData="flightPathData" :layer-style="layerStyle" />
        <!-- 动态轨迹 -->
        <el-amap-loca-line :visible="visible" :zooms="zooms" :sourceData="flightPathData2" :layer-style="layerStyle2" />
        <!-- <el-amap-loca-z-marker :visible="visible" :sourceData="flightPointData" :layer-style="markerStyle" /> -->
      </el-amap-loca>
      
    </el-amap>
  </div>
</template>

<script lang="ts" setup>
import { ref, watch, onMounted } from 'vue';
import { ElAmap, ElAmapLayerSatellite, ElAmapControlToolBar, ElAmapMarker, ElAmapControlScale, gps84_To_gcj02, ElAmapCircle } from "@vuemap/vue-amap";
import { ElAmapLoca, ElAmapLocaLine } from "@vuemap/vue-amap-loca";
import JSZip from 'jszip'
import dock_uav from "@/assets/imgs/images/map_uav.png"
import uav_icon90 from "@/assets/imgs/images/map_uav90.png";
// import arrow from "@/assets/imgs/images/arrow.png"
import arrow from '@/assets/svgs/yaw-mode-drone.svg';

import home from '@/assets/svgs/dock_type.svg';
import point from '@/assets/imgs/images/point.png';

import { object } from 'vue-types';
import EventBus from '@/event-bus';

// 定义接收的 props 参数
const props = defineProps({
  kmzUrl: {
    type: String,
    default: '' // 
  },
  uavInfo: {
    type: Object,
    default: () => ({
      longitude: 0,
      latitude: 0,
      attitudeHead: 0,
      elevation:0
    })
  },
  homeCenter: {
    type: Array,
    default: () => ([])
  },
  detailsData: {
    type: Object,
    default: () => {
      return {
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
        waylineEndTime: ''
      }
    }
  },
  
});

const center = ref([126.62808976388409, 45.72432615636681]);
const pointCenter = ref([126.621731160, 45.7223633320]);

const zoom = ref(16);
const zooms = ref([10, 20]);
const visible = ref(true);
const pointShow = ref(false);

// 历史轨迹相关变量
const newHistoryLog = ref([]);
const newHistoryLogSwitch = ref(false);

// 航线数据
const flightPathData = ref({
  "type": "FeatureCollection",
  "name": "Polygon",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "icon": "/src/assets/imgs/images/map_uav.png",
        "rotation": 90
      },
      "geometry": {
        "type": "MultiLineString",
        "coordinates": [
          [
            [
              127.203372,
              48.128208
            ]
          ]
        ]
      }
    }
  ]
});


const flightPathData2 = ref({
  "type": "FeatureCollection",
  "name": "Polygon",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "icon": "/src/assets/imgs/images/map_uav.png",
        "rotation": 90
      },
      "geometry": {
        "type": "MultiLineString",
        "coordinates": [[

        ]]
      }
    }
  ]
});



const basePoint = {
  position: [],
  title: "",
  radius: 7000,
  fillColor:'#00B2D5',
  strokeColor:'#00B2D5',
  visible: true,
  draggable: false,
  fillOpacity: 0.1,
  zoomStyleMapping: {
    1: 1,
    2: 1,
    3: 1,
    4: 1,
    5: 1,
    6: 1,
    7: 1,
    8: 1,
    9: 1,
    10: 1,
    11: 1,
    12: 1,
    13: 1,
    14: 1,
    15: 1,
    16: 1,
    17: 1,
    18: 1,
    19: 1,
    20: 1,
  },
  styles: [
    {
      icon: {
        img: dock_uav,
        size: [128, 128], //可见区域的大小
        anchor: "bottom-center", //锚点
        fitZoom: 14, //最合适的级别
        scaleFactor: 2, //地图放大一级的缩放比例系数
        maxScale: 2, //最大放大比例
        minScale: 1, //最小放大比例
      },
      label: {
        content: "",
        position: "BM",
        minZoom: 1,
      },
    },
    {
      icon: {
        img: dock_uav,
        size: [53, 53],
        anchor: "bottom-center",
        fitZoom: 10.5,
        scaleFactor: 2,
        maxScale: 2,
        minScale: 0.125,
      },
      label: {
        content: "",
        position: "BM",
      },
    },
  ],
};

// 航线样式
const layerStyle = ref({
  width: 20,
  color: '#958ca1', //#1890FF
  borderColor: '#fff',
  borderWidth: 4,
  lineWidth: 10,
  opacity: 1,
  dashArray: [10, 0, 10, 0],
  lineCap: 'round',
  lineJoin: 'round',
  animateOption: {
    duration: 5000,
    interval: 0.2,
    trailLength: 0.2
  }
});
// 动态轨迹样式
const layerStyle2 = ref({
  width: 20,
  color: '#27c68c', //#1890FF
  borderColor: '#159767',
  borderWidth: 4,
  lineWidth: 10,
  opacity: 1,
  dashArray: [10, 0, 10, 0],
  lineCap: 'round',
  lineJoin: 'round',
  animateOption: {
    duration: 5000,
    interval: 0.2,
    trailLength: 0.2
  }
});

const markerStyle = ref({
  unit: 'meter',
  size: [20, 20],
  borderWidth: 2,
  borderColor: '#fff',
  backgroundColor: '#006d75',
  textColor: '#fff',
  textSize: 14,
  content: (index, feat) => {
    console.log('feat', feat);
    return index + 1;
  }
});

const map = ref<any>(null);
const initMap = (mapObj: any) => {
  map.value = mapObj;
  console.log('Map initialized', map.value);
};

// KML解析方法
// 新增远程加载方法
const loadRemoteKML = async (url: string) => {
  try {
    const response = await fetch(url);
    // 验证Content-Type
    console.log('KMZ Content-Type:', response.headers.get('Content-Type'));
    const buffer = await response.arrayBuffer();
    parseKML(buffer);
  } catch (error) {
    console.error('KML加载失败:', error);
  }
};

const parseKML = async (buffer: ArrayBuffer) => {
  try {
    // 处理KMZ压缩包
    const zip = new JSZip();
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

      // console.log('Placemark结构:', placemark.outerHTML);
      // console.log(`Placemark ${index + 1} 原始坐标:`, coordinates);

      // 三维坐标容错处理（忽略高度）
      // 修复坐标处理逻辑
      return coordinates?.split(/\s+/).map(coord => {
        const [lng, lat] = coord.split(',').slice(0, 2).map(Number);
        // 验证坐标顺序并保留两位小数
        return [
          parseFloat(lng.toFixed(6)),
          parseFloat(lat.toFixed(6))
        ];
      }) || [];

      if (!coordinates) {
        console.error(`未找到Placemark ${index + 1}的coordinates节点`);
        return [];
      }
    });

    // 过滤空坐标数据
    const validCoordinates = lineCoordinates.filter(coords => coords.length > 0);
    if (validCoordinates.length === 0) {
      console.error('未找到有效航线坐标');
      return;
    }
    console.log('解析后的有效坐标 center:', validCoordinates[0]);

    // center.value = [validCoordinates[0][0][0], validCoordinates[0][0][1]]

    // 转换为geojson格式
    const features = validCoordinates.map((coords, index) => {
      // console.log(`航线${index + 1}转换结果:`, coords);
      return {
        type: 'Feature',
        properties: { name: `航线${index + 1}` },
        geometry: {
          type: 'LineString',
          coordinates: coords
        }
      };
    });

    // 生成航线数据
    const coordinates = []
    validCoordinates.forEach((coords, index) => {
      let res = gps84_To_gcj02(coords[0][0], coords[0][1])
      coordinates.push([res.lng, res.lat])
    })
    const features2 = [
      {
        "type": "Feature",
        "properties": {
          "icon": dock_uav,
          "rotation": 90
        },
        "geometry": {
          "type": "MultiLineString",
          "coordinates": [
            coordinates
          ]
        }
      }
    ]

    // console.log('解析后的KML数据:', features); // 可以根据需要进行进一步处理，如更新flightPathData.value等

    flightPathData.value = {
      type: 'FeatureCollection',
      features: features2
    };
    console.log('解析后的KML数据:=========', flightPathData.value);
    // 强制更新地图渲染
    nextTick(() => {
      map.value?.locaLayer?.forceRender();
    });

    // console.log('转换后的GeoJSON数据:', JSON.stringify(flightPathData.value, null, 2));
  } catch (error) {
    console.error('KML解析失败:', error);
    throw new Error(`KML解析错误: ${error.message}`);
  }
};

// 航线 添加监听逻辑 
watch(() => props.kmzUrl, (newUrl, oldUrl) => {
  if (newUrl && newUrl !== oldUrl) {
    console.log('检测到航线URL变更:', newUrl);
    loadRemoteKML(newUrl).catch(e => {
      console.error('航线加载失败:', e);
      ElMessage.error('航线加载失败，请检查KMZ地址');
    });
    // 清空动态轨迹
    flightPathData2.value.features[0].geometry.coordinates[0] = []
  }
});

const coordinatesUav = ref([])

watch(() => props.uavInfo, (newVal, oldVal) => {
  if (newVal && JSON.stringify(newVal) !== JSON.stringify(oldVal)) {
    if(newVal.longitude&&newVal.latitude){
      console.log('检测到无人机位置变更:', newVal);
      const res = gps84_To_gcj02(newVal.longitude, newVal.latitude)
      center.value = [res.lng, res.lat];
      coordinatesUav.value.push([res.lng, res.lat])
      // 绘制动态轨迹
      flightPathData2.value.features[0].geometry.coordinates[0] = coordinatesUav.value

      // 如果需要同时更新地图中心点，可取消下面这行注释
      updateMapCenter(center.value);
    }
   
  }
}, { deep: true });


watch(() => props.homeCenter, (newVal, oldVal) => {
  console.log('FlightMap homeCenter:', newVal);
  if (newVal && JSON.stringify(newVal) !== JSON.stringify(oldVal)) {

    updateMapCenter(props.homeCenter);
  }
}, { deep: true });


watch(() => props.uavInfo, (newVal, oldVal) => {
  if (newVal && JSON.stringify(newVal) !== JSON.stringify(oldVal)) {
    if(newVal.longitude&&newVal.latitude){
      console.log('检测到无人机位置变更:', newVal);
      const res = gps84_To_gcj02(newVal.longitude, newVal.latitude)
      center.value = [res.lng, res.lat];
      coordinatesUav.value.push([res.lng, res.lat])
      // 绘制动态轨迹
      flightPathData2.value.features[0].geometry.coordinates[0] = coordinatesUav.value

      // 如果需要同时更新地图中心点，可取消下面这行注释
      updateMapCenter(center.value);
    }
   
  }
}, { deep: true });


// 辅助函数：解析并处理单个坐标值
const parseAndProcessCoord = (coordValue: any, fallbackValueStr: string | number | undefined): number => {
  let numericValue: number;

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

// 历史轨迹
const setHistoryLog = (payload) => {
  console.log('EventBus historyLog', payload);
  if (payload && payload.length > 0 && newHistoryLog.value.length == 0) {
    newHistoryLog.value = payload.map((item) => {
      return [
        item.longitude * 1,
        item.latitude * 1,
      ];
    });
    
    // 如果有历史轨迹数据，将其添加到动态轨迹的开头
    if (newHistoryLog.value.length > 0 && !newHistoryLogSwitch.value) {
      console.log('检测到历史轨迹数据，开始添加到动态轨迹开头');
      console.log('历史轨迹数据内容:', newHistoryLog.value,  newHistoryLog.value[0][0]);
      
      // 向coordinatesUav.value的最开始位置插入newHistoryLog.value的所有内容
      coordinatesUav.value = [...newHistoryLog.value, ...coordinatesUav.value];

      console.log('coordinatesUav:',  coordinatesUav.value[0], coordinatesUav.value[coordinatesUav.value.length-1],coordinatesUav.value);
      
      // 更新动态轨迹显示
      flightPathData2.value.features[0].geometry.coordinates[0] = coordinatesUav.value;
      
      newHistoryLogSwitch.value = true;
      
      console.log('历史轨迹数据已插入到动态轨迹开头，当前轨迹点数量:', coordinatesUav.value.length);
      console.log('插入后的动态轨迹坐标:', coordinatesUav.value);
    }
  }
};

watch(() => props.detailsData, (newData, oldData) => {
  const details = newData; // 使用 watcher 的参数以获取最新的 props 值
  console.log('检测到任务详情变更:', details.taskExecMethod, details.taskPointLongitude, details.taskPointLatitude);

  // 确保 taskExecMethod 为 4 (指点飞行)，并且经纬度存在
  if (String(details.taskExecMethod) === '4' && details.taskPointLongitude != null && details.taskPointLatitude != null) {
    // 确保传递给 gps84_To_gcj02 的是数字
    const lon = parseFloat(String(details.taskPointLongitude));
    const lat = parseFloat(String(details.taskPointLatitude));

    if (isNaN(lon) || isNaN(lat)) {
      console.error('原始指点经纬度无效:', details.taskPointLongitude, details.taskPointLatitude);
      pointShow.value = false; // 如果原始坐标无效，则不显示目标点
      return;
    }

    const res = gps84_To_gcj02(lon, lat);
    console.log('转换后的目标点坐标 (res):', res);

    if (res && typeof res.lng !== 'undefined' && typeof res.lat !== 'undefined') {
      const finalLng = parseAndProcessCoord(res.lng, details.taskPointLongitude);
      const finalLat = parseAndProcessCoord(res.lat, details.taskPointLatitude);

      if (!isNaN(finalLng) && !isNaN(finalLat)) {
        pointCenter.value = [finalLng, finalLat];
        pointShow.value = true;
        console.log('指点 pointCenter 已更新:', pointCenter.value);
      } else {
        console.error('处理后的指点坐标无效:', { lng: finalLng, lat: finalLat });
        pointShow.value = false; // 如果处理后坐标无效，则不显示目标点
      }
    } else {
      console.error('指点坐标转换失败或返回格式不正确。尝试使用原始WGS84坐标（可能未转换）。', res);
      // 如果转换失败，但原始WGS84坐标是有效的数字，则回退使用原始坐标
      // 注意：这可能导致在GCJ02地图上位置不准
      if (!isNaN(lon) && !isNaN(lat)) {
        pointCenter.value = [lon, lat]; 
        pointShow.value = true;
        console.warn('指点显示为WGS84坐标，可能存在偏移:', pointCenter.value);
      } else {
        // 此情况理论上应被前一个 isNaN(lon) || isNaN(lat) 检查捕获
        pointShow.value = false; 
      }
    }
  } else {
    // 如果不是指点飞行模式，或者缺少经纬度信息，则不显示目标点
    pointShow.value = false;
  }
}, { deep: true });





// 添加中心点更新方法
const updateMapCenter = (newCenter: number[], animate: boolean = true) => {
  if (!map.value || !Array.isArray(newCenter) || newCenter.length !== 2) {
    console.warn('无效的中心点坐标:', newCenter);
    return;
  }

  try {
    const options = animate ? {
      duration: 1000,
      easing: 'ease-in-out',
      // 添加动画完成回调
      complete: () => console.debug('中心点动画完成')
    } : {};

    map.value.setCenter(newCenter, options);
    // console.log('地图中心点已更新至:', newCenter);
  } catch (e) {
    console.error('中心点更新异常:', e);
    ElMessage.error('地图中心点更新失败');
  }
};

// 优化后的监听逻辑
watch(center, (newVal, oldVal) => {
  if (JSON.stringify(newVal) !== JSON.stringify(oldVal)) {
    updateMapCenter(newVal);
  }
}, { deep: true, immediate: true });

onMounted(() => {
  // 保持原有逻辑，但不再需要手动调用
  if (props.kmzUrl) {
    console.log('初始加载演示航线');
  } else {
    console.log('未配置航线URL');
  }
  
  // 监听历史轨迹数据
  EventBus.on('historyLog', setHistoryLog);
  console.log('FlightMap历史轨迹监听器已注册');
})

onUnmounted(() => {
  // 组件卸载时移除监听器
  EventBus.off('historyLog', setHistoryLog);
  console.log('FlightMap历史轨迹监听器已移除');
})




// 暴露解析方法
defineExpose({ parseKML });
</script>

<style scoped>
.flight-map-container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 18px;
}

/* 调整比例尺文字大小  原始字体大小的3倍 */
:deep(.amap-scalecontrol) {
  font-size: 48px !important;
  line-height: 1.5;

  /* transform-origin: left bottom;
  right: 20px;
  bottom: 20px; */
  color: #fff;
  text-shadow: 1px 1px 2px rgb(0 0 0 / 80%);
  transform: scale(3);
}

/* 放大缩放工具 */
:deep(.amap-toolbar) {
  right: 20px;
  bottom: 20px;
  transform: scale(3);
  transform-origin: right bottom;
}

/* 隐藏高德logo */
:deep(.amap-logo) {
  display: none;
  opacity: 0 !important;
}

:deep(.amap-copyright) {
  opacity: 0;
}

#top-bar {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 100;
  width: 100%;
  height: 144px;
  font-size: 48px;
  line-height: 144px;
  color: #fff;
  text-indent: 30px;
  background-color: rgb(154 155 155 / 54%);
}
</style>