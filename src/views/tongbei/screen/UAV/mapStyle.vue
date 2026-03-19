<!-- 代码已包含 CSS：使用 TailwindCSS , 安装 TailwindCSS 后方可看到布局样式效果 -->
<template>
  <div class="map-page-container" style="width: 4800px; height: 1350px">
    <!-- <img  class="  " width="400" height="400" :src="ring" alt=""/> -->
    <el-amap
      :center="center"
      :zoom="zoom"
      :zooms="zooms"
      view-mode="3D"
      :features="['bg']"
      :terrain="true"
      :pitch="41"
      :showLabel="false"
      mapStyle="amap://styles/blue"
      :show-building-block="false"
      @init="initMap"
    >
      <!-- @init="init" -->

      <!-- 卫星 -->
      <!-- <el-amap-layer-satellite :visible="visible" /> -->

      <!-- 建筑 -->
      <!-- <el-amap-layer-buildings :visible="visible" /> -->

      <!-- <el-amap-marker
        :position="componentMarker2.position"
        :visible="componentMarker2.visible"
        :draggable="componentMarker2.draggable"
        @init="markerInit"
        @click="clickMarker"
      >
        <div style="padding: 5px 10px;white-space: nowrap;background: blue;color: #fff;">
          测试content
        </div>
      </el-amap-marker> -->

      <!-- 任务点 -->
      <el-amap-elastic-marker
        v-for="(item, index) in riskPoints"
        :position="item.position"
        :title="item.title"
        :key="index"
        :visible="item.visible"
        :draggable="false"
        :zoom-style-mapping="item.zoomStyleMapping"
        :styles="item.styles"
        @click="riskPointsClick(item)"
      />

      <el-amap-layer-canvas v-if="canvas" :canvas="canvas" :bounds="bounds" :visible="visible" />

      
      <!-- 保持粒子层在最后 -->
      <el-amap-loca @init="initLoca" :zIndex="10">
        <el-amap-loca-polygon
          :zIndex="10"
          @mousemove="mousemoveTb"
          :visible="visible"
          :zoom="zoom"
          :zooms="zooms"
          :sourceData="tongbeiData"
          :layer-style="layerStyleTb"
          :visible-duration="500"
          :opacity="0.8"
        />

        <el-amap-loca-laser
          :visible="visible"
          :sourceData="liziData"
          :layer-style="layerStyle"
          :visible-duration="500"
        />
      </el-amap-loca>


      <!-- 机场部署位置 图标 -->
      <el-amap-elastic-marker
        v-for="(item, index) in componentMarkerList"
        :position="item.position"
        :title="item.title"
        :key="index"
        :visible="item.visible"
        :draggable="false"
        :zoom-style-mapping="item.zoomStyleMapping"
        :styles="item.styles"
        @dblclick="handleClick(item)"
        :zIndex="9001"
      />
      
      <!-- 机场部署范围（调整到粒子层上方） -->
      <el-amap-circle
        v-for="(item, index2) in componentMarkerList"
        :key="index2"
        :center="item.position"
        :fillColor="item.fillColor"
        :strokeColor="item.strokeColor"
        :strokeOpacity="item.strokeOpacity"
        :strokeWeight="item.strokeWeight"
        :radius="item.radius"
        :visible="item.visible"
        :editable="false"
        :draggable="false"
        :zIndex="9001"
      />

      <!-- 默认 -->
      <el-amap-layer-default :zIndex="1" :opacity="0.9" />

      
    </el-amap>
  </div>
</template>
<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from "vue";
import ring from "./map/ring.png";
// import tongbeiData from "./map/tongbei.json";
import tongbeiData from "./map/alltongbei.json";

import liziData from "./map/lizi.json";
import {
  ElAmap,
  ElAmapLayerDefault,
  ElAmapLayerSatellite,
  ElAmapLayerBuildings,
  ElAmapLayerDistrict,
  ElAmapLayerImage,
  ElAmapLayerCanvas,
  ElAmapElasticMarker,
  ElAmapMarker,
  ElAmapCircle,
  ElAmapGeojson,
  gps84_To_gcj02,
  ElAmapCircleMarker
} from "@vuemap/vue-amap";
import {
  ElAmapLoca,
  ElAmapLocaLaser,
  ElAmapLocaZMarker,
  ElAmapLocaPolygon,
} from "@vuemap/vue-amap-loca";

import uav_icon90 from "@/assets/imgs/images/map_uav90.png";
import uav_icon90_offline from "@/assets/imgs/images/map_uav90_offline.png";
import fire3_icon from "@/assets/imgs/images/fire3.gif";
import fire5_icon from "@/assets/imgs/images/fire5.svg";

import { propsTypes } from "@vuemap/vue-amap/es/packages/marker/Marker/props";
import { DeviceApi, DeviceVO } from "@/api/tongbei/device";
// 添加时钟更新
const currentTime = ref(new Date().toLocaleTimeString());
let timer: number;

const zoom = ref(10.65);
const zooms = ref([2, 20]);

const center = ref([127.545462, 47.9384296]);
const bounds = ref([126.705462, 47.604296, 128.405462, 48.504296]);
const visible = ref(true);
const switchVisible = () => {
  visible.value = !visible.value;
};

const sourceUrl2 = ref(`https://vue-amap.guyixi.cn/json/zmarker.json`);
// 图标
const layerStyle2 = ref({
  unit: "meter",
  content: (index, feat) => {
    const props = feat.properties;
    const leftColor = props.price < 60000 ? "rgba(0, 28, 52, 0.6)" : "rgba(33,33,33,0.6)";
    const rightColor = props.price < 60000 ? "#038684" : "rgba(172, 137, 51, 0.3)";
    const borderColor = props.price < 60000 ? "#038684" : "rgba(172, 137, 51, 1)";
    return `${
      '<div style="width: 490px; height: 228px; padding: 0 0;">' +
      '<p style="display: block; height:80px; line-height:80px;font-size:40px;background-image: linear-gradient(to right, '
    }${leftColor},${leftColor},${rightColor},rgba(0,0,0,0.4)); border:4px solid ${borderColor}; color:#fff; border-radius: 15px; text-align:center; margin:0; padding:5px;">${
      props["name"]
    }: ${
      props["price"] / 10000
    }</p><span style="width: 130px; height: 130px; margin: 0 auto; display: block; background: url(https://a.amap.com/Loca/static/loca-v2/demos/images/prism_${
      props["price"] < 60000 ? "blue" : "yellow"
    }.png);"></span></div>`;
  },
  alwaysFront: true,
  size: [490 / 2, 222 / 2],
  rotation: 0,
});

// 颜色辅助方法
const colors: Record<string, string> = {};
const getColorByAdcode = (adcode: string) => {
  if (!colors[adcode]) {
    const gb = Math.random() * 155 + 50;
    colors[adcode] = `rgb(${gb},${gb},255)`;
  }

  return "#5ACA70";
};

const styles = ref({
  fill: function (properties) {
    // properties为可用于做样式映射的字段，包含
    // NAME_CHN:中文名称
    // adcode_pro
    // adcode_cit
    // adcode
    const adcode = properties.adcode;
    return getColorByAdcode(adcode);
  },
  "province-stroke": "cornflowerblue",
  "city-stroke": "white", // 中国地级市边界
  "county-stroke": "rgba(255,255,255,0.5)", // 中国区县边界
});

let map = null;
const init = (e) => {
  console.log("init", e);

  // 使用预定义样式
  // e.mapStyle('amap://styles/dark'); // 深色风格

  // 或者使用自定义样式
  const customStyle = {
    features: ["bg", "road", "building", "point", "green", "water"],
    style: "dark",
    rules: [
      {
        featureType: "road",
        elementType: "geometry",
        stylers: {
          color: "#1f2d3d",
          visibility: "on",
        },
      },
      {
        featureType: "building",
        elementType: "geometry",
        stylers: {
          color: "#2c3e50",
          visibility: "on",
        },
      },
      {
        featureType: "water",
        elementType: "geometry",
        stylers: {
          color: "#3498db",
          visibility: "on",
        },
      },
    ],
  };
  e.setMapStyle(customStyle);

  map = e;
  console.log("map init: ", map);
};

const deviceStatusFormat = (status) => {
  switch (status) {
    case 1:
      return "在线";
    case 2:
      return "离线";
    case 3:
      return "故障";
    case 4:
      return "维护中";
    default:
      return "其他";
  }
};

const canvas = ref<HTMLCanvasElement>();
let context: CanvasRenderingContext2D | any = null;

const initMap = (map: any) => {
  canvas.value = document.createElement("canvas");
  canvas.value.width = canvas.value.height = 1200;
  context = canvas.value.getContext("2d");
  if (!context) return; // 确保 context 存在

  const img = new Image(); // 创建图片对象
  img.src = ring; // 使用 ring 图片路径

  img.onload = () => {
    let angle = 0; // 初始化旋转角度

    const draw = () => {
      context.clearRect(0, 0, 1200, 1200);
      // 设置旋转中心点
      context.save();
      context.translate(600, 600);
      context.rotate((angle * Math.PI) / 2880);
      context.drawImage(img, -600, -600, 1200, 1200);
      context.restore();

      angle = (angle + 2) % 2880;

      AMap.Util.requestAnimFrame(draw);
    };

    draw();
  };
};
// 粒子

const sourceUrl = ref("https://a.amap.com/Loca/static/loca-v2/demos/mock_data/gdp.json");
const colors2 = [
  "rgba(254,255,198,0.95)",
  "rgba(255,238,149,0.95)",
  "rgba(255,217,99,0.95)",
  "rgba(255,175,43,0.95)",
  "rgba(255,135,24,0.95)",
  "rgba(234,10,0,0.95)",
  "rgba(195,0,0,0.95)",
  "rgba(139,0,0,0.95)",
];
const layerStyle = ref({
  unit: "px",
  lineWidth: 5, // 修改粒子大小，将 lineWidth 从 2 改为 5
  trailLength: 5,
  color: (index, feat) => {
    return ["#4FDDC7", "#4FDDC7", "#4FDDC7"][index % 3];
  },
  angle: 0,
  duration: 1500,
  // 增大 interval 参数值以降低粒子出现频率
  interval: 2000, // 从 1000 增大到 2000
  repeat: Infinity,
  delay: () => {
    return Math.random() * 5000;
  },
  // 添加圆形形状的参数
  shape: "circle",
});

const initLoca = (loca: any) => {
  try {
    loca.animate.start();
  } catch (e) {
    console.error("Loca animation error:", e);
  }
};

// const tongbeiJson =ref(tongbeiData)

const colorsTb = Array.from(
  { length: 10 },
  (_, i) => `rgba(57,104,98,${((i + 1) * 0.1).toFixed(1)})`
).reverse();
const height = [1000, 2000, 4000, 6000, 8000, 10000, 12000, 14000, 16000];
const layerStyleTb = ref({
  topColor(index, feature) {
    const v = feature.properties.area / 100;
    const randomIndex = Math.floor(Math.random() * colorsTb.length);
    return colorsTb[randomIndex];
  },
  sideTopColor(index, feature) {
    // var v = feature.properties.value;
    const v = feature.properties.area / 100;
    return "#233d3d";
  },
  sideBottomColor(index, feature) {
    // var v = feature.properties.value;
    const v = feature.properties.area / 100;
    return "#396862";
  },
  height(index, feature) {
    const v = feature.properties.area / 100;
    return 2500;
  },
  label(index, feature) {
    return {
      visible: true,
      text: {
        content: feature.properties.name,
        style: {
          fillColor: "#fff",
          fontSize: 24,
        },
      },
    };
  },
  altitude: 0,
});
const mousemoveTb = (feature) => {
  // console.log("mousemoveTb:", feature);
};

const componentMarker2 = ref({
  position: [127.203372302, 48.128150323],
  visible: true,
  draggable: false,
});

const componentMarker = ref([
  {
    position: [127.203372302, 48.128150323],
    title: "八二林场部署点",
    radius: 7000,
    visible: true,
    draggable: false,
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
          img: uav_icon90,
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
          img: uav_icon90,
          size: [53, 102],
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
  },
  {
    position: [127.516322376, 48.061187457],
    title: "南北河林场部署点",
    radius: 7000,
    visible: true,
    draggable: false,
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
          img: uav_icon90,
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
          img: uav_icon90,
          size: [53, 102],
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
  },
  {
    position: [127.618334635, 47.978996809],
    title: "朝阳林场部署点",
    radius: 7000,
    visible: true,
    draggable: false,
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
          img: uav_icon90,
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
          img: uav_icon90,
          size: [53, 102],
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
  },
  {
    position: [127.381923131, 48.006007806],
    title: "前进苗圃部署点",
    radius: 7000,
    visible: true,
    draggable: false,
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
          img: uav_icon90,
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
          img: uav_icon90,
          size: [53, 102],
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
  },
]);

const props = defineProps({
  // 修改为获取一个对象
  config: {
    type: Array,
    default: () => [
      {
        title: "风险点",
        visible: true,
        position: [127.576322376, 48.061187457],
      },
    ],
  },
});

const basePoint = {
  position: [],
  title: "",
  radius: 7000,
  visible: false,
  draggable: false,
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
        img: fire5_icon,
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
        img: fire5_icon,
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

const riskPoints = ref([]);

// 监听配置变化
const handleConfigChange = (newConfig: any[]) => {
  riskPoints.value = [];
  newConfig?.forEach((config) => {
    if (config?.position?.length === 2) {
      riskPoints.value.push({
        ...basePoint,
        ...config,
        visible: true,
        position: [Number(config.position[0]), Number(config.position[1])],
      });
    }
  });
};

watch(
  () => props.config,
  (val) => {
    console.log("props.config changed:", val);
    handleConfigChange(val);
  },
  { deep: true, immediate: true }
);

const emit = defineEmits(["risk-point-click"]);
const riskPointsClick = (item) => {
  console.log("riskPointsClick clicked:", item);
  emit("risk-point-click", item);
  // 在这里添加你的逻辑，比如打开一个新的页面或显示一个弹窗
};
// 点击设备飞行
const handleClick = (item) => {
  if (item.deviceStatus !== 1) {
    ElMessage.warning("当前无人机场不是在线状态，无法执行该操作");
    return;
  }

  if (item.modeCode !== "IDLE") {
    ElMessage.warning("当前无人机状态不是空闲状态，无法执行该操作");
    return;
  }

  console.log("device clicked:", item);
  emit("device-point-click", item);
  // 在这里添加你的逻辑，比如打开一个新的页面或显示一个弹窗
};

const loading = ref(true); // 列表的加载中
const list = ref<DeviceVO[]>([]); // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 100,
  deviceName: undefined,
  deviceType: undefined,
  deviceSn: undefined,
  firmwareVersion: undefined,
  deviceStatus: undefined,
  belongingProject: undefined,
  startTime: [],
  createTime: [],
  picUrl: undefined,
  longitude: undefined,
  latitude: undefined,
  subType: undefined,
  remark: undefined,
  domain: undefined,
  typeDict: undefined,
});

const componentMarkerList = ref([]);

const oriData = ref([]);
/** 查询列表 */
const getList = async () => {
  try {
    const data = await DeviceApi.getDevicePage(queryParams);
    if (JSON.stringify(data) != JSON.stringify(data.list)) {
      oriData.value = data.list;
      componentMarkerList.value = [];
      data.list.forEach((device) => {
        // console.log("device ===========>", device);
        // latitude: "45.72432593298137"
        // longitude: "126.62808861985903"

        if (device?.latitude && device?.longitude) {
          let res = gps84_To_gcj02(Number(device?.longitude), Number(device?.latitude));
          componentMarkerList.value.push({
            ...basePoint,
            ...device,
            visible: true,
            // position: [Number(device?.longitude), Number(device?.latitude)],
            position: [res.lng, res.lat],
            title: `${device?.deviceName} (${deviceStatusFormat(device?.deviceStatus)})`,
            fillColor: device?.deviceStatus == 1 ? "#00B2D5" : "#777777",
            strokeColor: device?.deviceStatus == 1 ? "#00D3FC" : "#777777",
            // fillOpacity:device?.deviceStatus  == 1 ?0.9:0.6,
            styles: [
              {
                icon: {
                  img: device?.deviceStatus == 1 ? uav_icon90 : uav_icon90_offline,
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
                  img: device?.deviceStatus == 1 ? uav_icon90 : uav_icon90_offline,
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
          });
        }
      });
      console.log(
        "componentMarkerList.value ===========>",
        componentMarkerList.value.length,
        componentMarkerList.value
      );
    }
  } finally {
  }
};

const timer1 = ref<NodeJS.Timeout | null>(null);

onMounted(() => {
  getList();
  timer1.value = setInterval(getList, 15000);
});

onUnmounted(() => {
  if (map) {
    map.destroy();
    map = null;
  }
  if (timer1.value) clearInterval(timer1.value);
});
</script>
<style scoped>
.dashboard :deep(.el-input__wrapper) {
  background-color: rgb(15 47 61 / 40%) !important;
  border-color: #1e4e59 !important;
  box-shadow: none !important;
}

.dashboard :deep(.el-input__inner) {
  color: #4ade80 !important;
}

/* 自定义滚动条样式 */
.dashboard :deep(::-webkit-scrollbar) {
  width: 6px;
}

.dashboard :deep(::-webkit-scrollbar-track) {
  background: rgb(15 47 61 / 40%);
  border-radius: 3px;
}

.dashboard :deep(::-webkit-scrollbar-thumb) {
  background: rgb(74 222 128 / 30%);
  border-radius: 3px;
}

.dashboard :deep(::-webkit-scrollbar-thumb:hover) {
  background: rgb(74 222 128 / 50%);
}

/* 隐藏掉高德logo */
:deep(.amap-logo) {
  display: none;
  opacity: 0 !important;
}

:deep(.amap-copyright) {
  opacity: 0;
}
</style>
