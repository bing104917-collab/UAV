<template>
  <!-- 样地核查，正射 -->
  <div ref="mapContainer" class="map" id="mapContainerId">
    <!-- <el-button type="primary" @click="addZsPG">正射</el-button> -->
    
    <!-- 正射图层控制面板 -->
    <div class="layer-control-panel" v-show="controlVisible" >
      <div class="control-header">
        <el-button 
          type="primary" 
          size="small" 
          @click="toggleImageLayer"
          :class="{ 'active': imageLayerVisible }">
          {{ imageLayerVisible ? '隐藏正射' : '显示正射' }}
        </el-button>
      </div>
      
      <div class="opacity-control" >
        <span class="opacity-label">透明度:</span>
        <el-slider
          v-model="imageLayerOpacity"
          :min="1"
          :max="100"
          :step="10"
          show-stops
          @change="updateImageLayerOpacity"
          class="opacity-slider"/>
        <span class="opacity-value">{{ imageLayerOpacity }}%</span>
      </div>
    </div>
    
    <!-- 图例显示 -->
    <div class="legend-panel">
      <div class="legend-header">图例</div>
      <div class="legend-content">
        <img :src="Legend" alt="图例" class="legend-image" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, reactive, nextTick, defineExpose } from "vue";
import { Map, View } from "ol";
import { Image as ImageLayer, Tile as TileLayer, Vector as VectorLayer } from "ol/layer";
import Overlay from "ol/Overlay";
import { register } from "ol/proj/proj4";
import {
  get as getProjection,
  Projection,
  addProjection,
  fromLonLat,
  transform,
  transformExtent,
} from "ol/proj";
import { getWidth, getTopLeft, getCenter } from "ol/extent";
import { defaults as defaultControls } from "ol/control";
import XYZ from "ol/source/XYZ";
import { Fill, Icon, Stroke, Style, Text } from "ol/style";
import CircleStyle from "ol/style/Circle";
import { ImageStatic, WMTS } from "ol/source";
import VectorSource from "ol/source/Vector";
import GeoJSON from "ol/format/GeoJSON";
import { Polygon } from "ol/geom";
import Feature from "ol/Feature";
import { Point } from "ol/geom"; // 导入 Point
import ImageWMS from "ol/source/ImageWMS";
import TileWMS from "ol/source/TileWMS";
import TileArcGISRest from "ol/source/TileArcGISRest";
import ClusterSource from "ol/source/Cluster";
import { handleTree } from "@/utils/tree";
import xinca from "@/views/nbhbhq/images/xincha1.png";
import MapDetailModal from "./insects/components/MapDetailModal.vue";
import tongbei from "@/views/nbhbhq/json/tongbei.json";

import Legend from "@/assets/imgs/images/Legend.png";


const bianjieLayer = ref("_bianjieLayer"); // 边界
const zhengsheLayer = ref("_zhengsheLayer"); //正射固定
const zhengsheFeature = ref("_zhengshe"); //正射固定
// 默认隐藏弹框
const detailsShow = ref(false);

// 正射图层控制相关变量
const imageLayerVisible = ref(true); // 图层是否可见
const imageLayerOpacity = ref(100); // 图层透明度（1-100）
const currentImageLayer = ref(null); // 当前正射图层引用

const xiaobanShowList = ref([]);
// 实际请求的wms地址
const GEOGRA_WMS_URL = "http://202.118.219.83:81/geoserver/geogra/wms";
// 天地图图层名称
const GEOGRA_LAYER_NAMES = ref(['geogra:nanbeihebianjie_20250828180029']);

const GEOGRA_LAYER_NAMES_GENDI = ref(['geogra:tongbeigengdi4326_20251011091947']);

// 定义小班弹框数据
const openLayerData = ref(null);
// 天地图api  key值  多个值避免被调用次数过多失效
const apiKeys = [
  "607b3eb7e11ce7a2676178b599bbeb16",
  "1c11ee425cb9824fa5011d052c72b6d5",
  "dfdaeaee8b34d13ffc3de3658a84f66a",
  "ee6077be753f24382d1c19c8484bf82c",
];

// 天地图服务地址
const TIAN_DI_TU_URL = "http://t0.tianditu.gov.cn/DataServer";
const tbCenter = [126.624489, 45.7204529];

// 定义组件 props
const props = defineProps({
  mapData: {
    type: Object,
    imageUrl: {
      type: String,
      default: ''
    }, // 核查图片
    eventVo: {
      type: Array,
      default: () => []
    },// 图片边界
    central: {
      type: Array,
      default: () => []
    }, // 中心点
    shpJson: {
      type: Object,
      default: () => ({})
    }, // shpJson数据
    yawDeg: {
      type: Number,
      default: 0
    }, // 图片旋转角度
    centralPoint:{
      type: Object,
      default: () => ({})
    }
  },
  controlVisible: {
    type: Boolean,
    default: true
  }

})

// 修复watch方法，监听整个mapData对象并打印数据
watch(() => props.mapData, (newValue, oldValue) => {
  console.log('props.mapData完整数据:', props.mapData)
  // 检查mapData是否存在且有imageUrl属性
  if (newValue && newValue.imageUrl) {
    console.log('props.mapData.imageUrl变化:', newValue.imageUrl, '旧值:', oldValue?.imageUrl)
    // 只有当imageUrl变化时才调用addZsPG
    if (!oldValue || newValue.imageUrl !== oldValue.imageUrl) {
      addZsPG(newValue)
    }
  }
}, { deep: true })

// 在组件挂载时，如果已有mapData数据，立即处理
onMounted(async () => {
  await initMap();
  // 如果props.mapData已有数据，立即调用addZsPG
  if (props.mapData && props.mapData.imageUrl) {
    console.log('组件挂载时检测到mapData数据:', props.mapData)
    await nextTick()
    addZsPG(props.mapData)
  }
})


const LAYER_TYPES = {
  IMG_W: "img_w", //卫星影像底图
  CIA_W: "cia_w", //影像注记图层
};

const overlayElement = document.createElement("div");
overlayElement.className = "overlay";
overlayElement.style.display = "none";
// 地图实例
const overlay = new Overlay({
  element: overlayElement,
  positioning: "bottom-center",
  offset: [0, -10],
});

// 获取随机密钥
const getRandomApiKey = () => {
  const randomIndex = Math.floor(Math.random() * apiKeys.length);
  return apiKeys[randomIndex];
};

// 创建天地图图层
const createTianDiTuLayer = (layerType: string, visible: boolean) => {
  return new TileLayer({
    visible,
    source: new XYZ({
      url: `${TIAN_DI_TU_URL}?T=${layerType}&x={x}&y={y}&l={z}&tk=${getRandomApiKey()}`,
    }),
  });
};
// 添加矢量图层
const addLayerChildMessage = (wmsData) => {
  const layerToRemove = map.value
    .getLayers()
    .getArray()
    .find((layer) => layer.getClassName() === wmsData.id);
  if (layerToRemove) {
    // 隐藏图层而非移除
    layerToRemove.setVisible(true);
  } else {
    map.value.addLayer(wmsLayer(wmsData.id, wmsData.labelUrl, wmsData.layerLevel));
  }
};

// 查询点位图层是否存在
const getLayer = (mapTypeId) => {
  return map.value
    .getLayers()
    .getArray()
    .find((layer) => layer.getClassName() === mapTypeId);
};

const shpJson = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      geometry: {
        type: "MultiPolygon",
        coordinates: [
          [
            [
              [127.5159, 48.0621],
              [127.5161, 48.0621],
              [127.5163, 48.0621],
              [127.5166, 48.0621],
              [127.5168, 48.0621],
              [127.5169, 48.0621],
              [127.517, 48.0621],
              [127.517, 48.0621],
              [127.5171, 48.062],
              [127.5172, 48.0619],
              [127.5172, 48.0619],
              [127.517, 48.0618],
              [127.5168, 48.0616],
              [127.5165, 48.0617],
              [127.5164, 48.0615],
              [127.5165, 48.0614],
              [127.5171, 48.0614],
              [127.5172, 48.0613],
              [127.5168, 48.0613],
              [127.5165, 48.0612],
              [127.5164, 48.0607],
              [127.5161, 48.0608],
              [127.5162, 48.0606],
              [127.5141, 48.0613],
              [127.5141, 48.0614],
              [127.5141, 48.0616],
              [127.5141, 48.0616],
              [127.5141, 48.0616],
              [127.5141, 48.0618],
              [127.5141, 48.0619],
              [127.5141, 48.062],
              [127.5141, 48.0622],
              [127.5141, 48.0622],
              [127.5144, 48.0622],
              [127.5145, 48.0622],
              [127.5146, 48.0622],
              [127.5147, 48.0622],
              [127.515, 48.0621],
              [127.5154, 48.0621],
              [127.5154, 48.0621],
              [127.5156, 48.0621],
              [127.5159, 48.0621],
            ],
          ],
        ],
      },
      properties: {},
      id: "multipart-6984955073534883270-002.1",
    },
  ],
};
// 正射上图
const addZsPG = async (val:any) => {
  console.log('val.central, =========> ',val);
  if (!map.value) {
    return;
  }
  //获取正射图层
  const layer = getLayer(bianjieLayer.value);
  // const classNameLayerPoint="zhengshePoint";
  //const center=[126.6246228, 45.7175685];
  const eventList = val.eventVo
  //打中心点
  // addCenterPoint(layer, center, classNameLayerPoint, '#ff0000');

  //打边界
  // addGeoJSONToLayer(layer, eventList, 'bianjie', '#d20b0b');
  console.log('val.yawDeg, ',val.yawDeg);
  //图片上图
  if(val.imageUrl){
    addImageLayer(
      layer,
      val.imageUrl,
      zhengsheFeature.value,
      val.yawDeg - 1.3, // yawDeg
      eventList
    );
  }else{
    console.error("没有正射图片",val.imageUrl);
  }
  

  // 图斑上图
  const bjLayer = getLayer(bianjieLayer.value);
  if (val.shpJson) {
    addGeoJSONToLayer1(bjLayer, val.shpJson, 'bianjie', "#d20b0b");
  }else{
    console.error("没有正射范围",val.imageUrl);
  }
  

  // 添加shp图片
  // if (shpJson) {
  //   addGeoJSONToLayer(layer, shpJson, zhengsheLayer.value, "#d20b0b");
  // }
  // [127.51555455306428, 48.061534662081314] [126.6246228, 45.7175685]

  //设置中心点，层级
  setCenterZoom(val.central, 17);
};
////////////////////////////////
//设置中心点，层级
const setCenterZoom = (center, zoom) => {
  map.value.getView().animate({
    duration: 2000, // 动画持续时间
    center: fromLonLat(center),
    zoom: zoom,
    projection: "EPSG:3857",
  });
};
// 添加中心点的方法
const addCenterPoint = (layer, centerCoords, featureClassName, color) => {
  // 创建点几何 (注意坐标顺序: [lng, lat])
  const point = new Point(centerCoords).transform("EPSG:4326", "EPSG:3857");
  const feature = new Feature({
    geometry: point,
  });
  feature.set("className", featureClassName);
  feature.setStyle(
    new Style({
      image: new CircleStyle({
        radius: 1,
        fill: new Fill({
          color: color,
        }),
        stroke: new Stroke({
          color: "#d20b0b",
          width: 2,
        }),
      }),
    })
  );
  // 将点要素添加到图层源中
  layer.getSource().addFeature(feature);
  layer.changed();
};
const addGeoJSONToLayer = (layer, geojsonData, featureClassName, cloor) => {
  const topLeft = geojsonData.topLeft;
  const topRight = geojsonData.topRight;
  const bottomRight = geojsonData.bottomRight;
  const bottomLeft = geojsonData.bottomLeft;
  // 构造面的坐标（闭合环：起点和终点需要是同一个点）
  const coordinates = [
    [
      [topLeft.lng, topLeft.lat],
      [topRight.lng, topRight.lat],
      [bottomRight.lng, bottomRight.lat],
      [bottomLeft.lng, bottomLeft.lat],
      [topLeft.lng, topLeft.lat], // 闭合多边形
    ],
  ];
  // 创建多边形几何
  const polygon = new Polygon(coordinates).transform("EPSG:4326", "EPSG:3857");
  const feature = new Feature({
    geometry: polygon,
  });
  feature.set("className", featureClassName);
  feature.setStyle(
    new Style({
      stroke: new Stroke({
        color: cloor,
        width: 2,
      }),
      fill: new Fill({
        color: "rgba(255,255,255,0.01)", // 填充颜色
      }),
    })
  );
  layer.getSource().addFeature(feature);
};


// 将 GeoJSON 数据添加到图层
const addGeoJSONToLayer1 = (layer, geojsonData, featureClassName, color) => {
  try{
    // 检查layer是否存在
    if (!layer) {
      console.error('图层不存在，无法添加GeoJSON数据');
      return;
    }
    
    let geojsonObject = geojsonData
    if (typeof geojsonData === 'string') {
      geojsonObject = JSON.parse(geojsonData)
    }
    const features = new GeoJSON().readFeatures(geojsonObject, {
      dataProjection: 'EPSG:4326',
      featureProjection: 'EPSG:3857'
    })
    
    features.forEach((feature) => {
      const properties = feature.getProperties();
      const areaName = properties.name; // 假设属性中有 name 字段代表区域名称
      feature.set('className', featureClassName);
      feature.set('areaName', areaName); // 存储区域名称到 feature 中
      feature.setStyle(new Style({
        stroke: new Stroke({ color, width: 2 }),
        // fill: new Fill({ color: 'rgba(170,243,216,0.15)' })
      }))

      // 为每个要素创建一个 Overlay
      if (areaName) {
        const overlayElement = document.createElement('div')
        overlayElement.className = 'overlay'
        overlayElement.innerHTML = areaName
        // 设置字体大小和颜色
        overlayElement.style.fontSize = '20px' 
        overlayElement.style.color = '#ADFFFF' 

        const overlay = new Overlay({
          element: overlayElement,
          positioning: 'bottom-center',
          offset: [0, -10]
        })

        // 获取要素的中心点作为 Overlay 的位置
        const geometry = feature.getGeometry()
        if (geometry) {
          const center = geometry.getInteriorPoint().getCoordinates()
          overlay.setPosition(center)
          map.value.addOverlay(overlay)
        }
      }
    })
    layer.getSource().addFeatures(features)
  } catch (error) {
    console.error('添加GeoJSON到图层失败:', error)
  }
}


// 对默认小班图层赋值
const createGeoGRAWMSLayer = () => { 
  return new ImageLayer({
    source: new ImageWMS({
      url: GEOGRA_WMS_URL, 
      params: {
        'LAYERS': GEOGRA_LAYER_NAMES.value.join(','),
        'TILED': true,
        'STYLES': 'geogra:通北无人机小班',
      },
      ratio: 1,
      serverType: 'geoserver'
    }),
    visible: true // 确保图层默认可见，以便多图层同时显示
  }); 
};

// 对耕地图层赋值
const createGeoGRAWMSLayerGengDi = () => { 
  return new ImageLayer({
    source: new ImageWMS({
      url: GEOGRA_WMS_URL, 
      params: {
        'LAYERS': GEOGRA_LAYER_NAMES_GENDI.value.join(','),
        'TILED': true,
        'STYLES': 'geogra:通北耕地',
      },
      ratio: 1,
      serverType: 'geoserver'
    }),
    visible: true // 确保图层默认可见，以便多图层同时显示
  }); 
};


const addImageLayer = async (layer, imageUrl, className, yawDeg, geojsonData) => {
  const topLeft = geojsonData.topLeft;
  const topRight = geojsonData.topRight;
  const bottomRight = geojsonData.bottomRight;
  const bottomLeft = geojsonData.bottomLeft;
  const coordinates = [
    [topLeft.lng, topLeft.lat],
    [topRight.lng, topRight.lat],
    [bottomRight.lng, bottomRight.lat],
    [bottomLeft.lng, bottomLeft.lat],
  ];
  // 手动计算边界框
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;
  for (let i = 0; i < coordinates.length; i++) {
    const x = coordinates[i][0];
    const y = coordinates[i][1];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const extent = [minX, minY, maxX, maxY];
  //获取旋转后的图片地址
  let rotatedImageUrl = await rotateImage(imageUrl, yawDeg);
  // 创建图层并在图像加载后添加
  const imageSource = new ImageStatic({
    url: rotatedImageUrl,
    projection: "EPSG:3857",
    imageExtent: transformExtent(extent, "EPSG:4326", "EPSG:3857"),
  });
  const imageLayer = new ImageLayer({
    source: imageSource,
    className: className + "_thumbnail",
    zIndex: 99,
  });
  map.value.addLayer(imageLayer);
  
  // 保存图层引用用于控制
  currentImageLayer.value = imageLayer;
  
  // 设置初始可见性和透明度
  imageLayer.setVisible(imageLayerVisible.value);
  imageLayer.setOpacity(imageLayerOpacity.value / 100);
};
const rotateImage = (imageUrl, angle) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      // 创建 Canvas 元素
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      // 计算旋转后的最大边界
      const radians = (angle * Math.PI) / 180;
      const absSin = Math.abs(Math.sin(radians));
      const absCos = Math.abs(Math.cos(radians));

      // 新的宽度和高度
      const newWidth = img.width * absCos + img.height * absSin;
      const newHeight = img.width * absSin + img.height * absCos;

      // 设置 Canvas 尺寸为新的宽度和高度
      canvas.width = newWidth;
      canvas.height = newHeight;

      // 计算旋转中心点
      const centerX = newWidth / 2;
      const centerY = newHeight / 2;

      // 保存当前状态
      ctx.save();

      // 平移、旋转和再平移回来
      ctx.translate(centerX, centerY);
      ctx.rotate(radians); // 角度转弧度
      ctx.drawImage(img, -img.width / 2, -img.height / 2);

      // 恢复状态
      ctx.restore();

      // 将旋转后的图像转换为数据 URL
      canvas.toBlob((blob) => {
        const rotatedImageUrl = URL.createObjectURL(blob);
        resolve(rotatedImageUrl);
      }, "image/png");
    };
    img.onerror = reject;
    img.src = imageUrl;
  });
};
///////////////////////////////
// 封装添加地图方法
const wmsLayer = (id, layers, layerLevel) => {
  return new ImageLayer({
    source: new ImageWMS({
      url: GEOGRA_WMS_URL,
      params: {
        LAYERS: layers,
        TILED: true,
      },
      ratio: 0.9,
      serverType: "geoserver",
    }),
    className: id,
    zIndex: layerLevel,
    maxResolution: 100,
    visible: true, // 确保图层默认可见，以便多图层同时显示
  });
};

const mapContainer = ref<HTMLElement | null>(null);
const map = ref<Map | null>(null);
const satelliteLayer = "_satellite";
// 初始化地图
const initMap = async () => {
  try {
    const imgLayer = createTianDiTuLayer(LAYER_TYPES.IMG_W, true);
    const ctaLayer = createTianDiTuLayer(LAYER_TYPES.CIA_W, true);

    const geoGRAWMSLayerGengDi = createGeoGRAWMSLayerGengDi();  
    map.value = new Map({
      target: "mapContainerId",
      layers: [imgLayer, ctaLayer, geoGRAWMSLayerGengDi],
      view: new View({
        center: fromLonLat(tbCenter),
        projection: "EPSG:3857",
        zoom: 18,
        maxZoom: 20,
        minZoom: 1,
      }),
      controls: defaultControls({
        zoom: false,
        rotate: false,
        attribution: false,
      }),
    });
    map.value.addLayer(createEmptyVectorLayer(satelliteLayer, 99));
    map.value.addLayer(createEmptyVectorLayer(bianjieLayer.value, 100));
    map.value.on("click", handleMapClick);
  } catch (error) {
    console.error("初始化地图失败:", error);
  }
};
const createEmptyVectorLayer = (id, zIndex) => {
  const vectorLayer = new VectorLayer({
    source: new VectorSource(),
    style: new Style({
      fill: new Fill({
        color: "rgba(255,255,255,0)", // 填充颜色
      }),
      stroke: new Stroke({
        color: "#d90d0d", // 边框颜色
        width: 2, // 边框宽度
      }),
      image: new CircleStyle({
        radius: 7,
        fill: new Fill({
          color: "#d90d0d", // 点的颜色
        }),
      }),
    }),
    className: id,
    zIndex: zIndex, // 设置 z-index 确保图层顺序
  });
  return vectorLayer;
};
// 地图点击事件处理函数
const handleMapClick = (evt) => {
  const pixel = evt.pixel;
  const feature = map.value.forEachFeatureAtPixel(pixel, (feature) => feature);
  if (feature) {
    // 处理聚合点点击
    const clusteredFeatures = feature.get("features");
    if (clusteredFeatures && clusteredFeatures.length > 1) {
      // 可以在这里添加聚合点点击后的逻辑，如显示详情或展开聚合
      showClusterDetails(clusteredFeatures);
    }
    // 处理单个点点击
    else {
      const customData = feature.get("customData");
      const newlayerId = feature.getProperties().features[0].values_.layerId;
      // 显示详情弹窗
      showPointDetails(customData, newlayerId);
    }
  } else {
    //wms图层点击
    getGeoserverDate(evt);
  }
};

// 点击获取所有WMS图层信息
const getGeoserverDate = (evt) => {
  const wmsLayerList = getLayerWmsList(); // 注意：需要实现getLayerList方法
  // console.log(wmsLayerList)
  getGeoserverDD(evt, wmsLayerList, (wmsFeatures, layerId, coordinate, type) => {
    // console.log(wmsFeatures)
    // console.log(coordinate)
    addMapOpenXq(coordinate, wmsFeatures);
  });
};

// 绘制弹出层
const addMapOpenXq = (coordinate, data) => {
  var content = document.createElement("div"); // 修改为'div'而不是'rex5'
  var rexx = document.getElementById("rexxdeiv5");
  // 检查元素是否存在，避免错误
  if (rexx) {
    content.appendChild(rexx);
  }
  var overlay = new Overlay({
    autoPan: true,
    autoPanAnimation: 5,
    stopEvent: true,
    id: "rexxdeiv5",
    element: content,
    offset: [210, -240],
  });
  overlay.setPosition(coordinate);
  map.value.addOverlay(overlay); // 使用 map.value 而不是 this.map
  overlay.setPositioning("center-center");

  // 使用更安全的方式获取关闭按钮
  setTimeout(() => {
    var closer = document.getElementById("CLOSE");
    if (closer) {
      closer.onclick = function () {
        overlay.setPosition(undefined);
        closer.blur();
        return false;
      };
    }
  }, 0);
  // console.log(data);
  openLayerData.value = data;
};

// 获取所有WMS图层信息，并查询点击位置的要素数据
const getLayerWmsList = () => {
  // 获取当前地图中所有图层
  const allLayers = map.value.getLayers().getArray();
  // 过滤出在 xiaobanShowList 中的图层
  const filteredLayers = allLayers.filter((layer) => {
    const layerId = layer.getClassName();
    // 检查图层ID是否在 xiaobanShowList.value 数组中
    return xiaobanShowList.value.includes(layerId);
  });
  return filteredLayers;
};

// 聚合点详情展示
const showClusterDetails = (features) => {
  // 实现聚合点详情展示逻辑
  // ElMessage.warning({
  //   message: '温馨提示：请先放大地图，待图标分散后再点击操作！',
  // })
};

// 单个点详情展示
const showPointDetails = async (data, layerId) => {
  detailsShow.value = true;
};

// WMS服务请求
const getGeoserverDD = (evt, wmsLayerList, callback) => {
  const viewProjection = map.value.getView().getProjection().getCode();
  const viewResolution = map.value.getView().getResolution();
  const transformedCoordinate = transform(evt.coordinate, viewProjection, "EPSG:3857"); // 注意：需要定义EPSG3857常量
  // 调用并发版本的函数
  fetchWMSFeaturesConcurrently(wmsLayerList, transformedCoordinate, viewResolution)
    .then((features) => {
      if (features.wmsFeatures.length > 0) {
        let wmsFeatures = features.wmsFeatures[0].properties;
        let layerId = features.layerId;
        callback(wmsFeatures, layerId, evt.coordinate, "0");
      }
    })
    .catch((error) => {
      console.error("Error in fetchWMSFeaturesConcurrently:", error);
    });
};

/* 并发获取wms服务数据 */
const fetchWMSFeaturesConcurrently = async (
  wmsLayerList,
  transformedCoordinate,
  viewResolution
) => {
  let wmsFeatures = [];
  let layerId = null;

  const promises = wmsLayerList.map(async (layer) => {
    //const layer = getLayer(layerItem.id); // 使用getLayer函数而不是this.getLayer
    try {
      const url = layer.getSource().getFeatureInfoUrl(
        transformedCoordinate,
        viewResolution,
        "EPSG:3857", // 使用字符串而不是this.EPSG3857
        { INFO_FORMAT: "application/json" }
      );

      if (url) {
        const response = await fetch(url); // 使用fetch而不是axios.get
        const resdata = await response.json();
        if (resdata.features && resdata.features.length > 0) {
          wmsFeatures = resdata.features;
          layerId = layer.getClassName();
          return true; // 找到符合条件的数据
        }
      }
    } catch (error) {
      console.error("Error fetching feature info for layer:", error);
    }
    return false;
  });

  // 并发执行所有请求，但只等待第一个成功的结果
  for (const promise of promises) {
    if (await promise) {
      break;
    }
  }

  return { wmsFeatures: wmsFeatures, layerId: layerId };
};


// 切换正射图层显示/隐藏
const toggleImageLayer = () => {
  imageLayerVisible.value = !imageLayerVisible.value;
  if (currentImageLayer.value) {
    currentImageLayer.value.setVisible(imageLayerVisible.value);
  }
};

// 更新正射图层透明度
const updateImageLayerOpacity = (opacity) => {
  if (currentImageLayer.value) {
    currentImageLayer.value.setOpacity(opacity / 100);
  }
};

onUnmounted(() => {
  if (map.value) {
    map.value.setTarget(null);
    map.value = null;
  }
});

// 暴露方法给父组件
defineExpose({
  // selectLayers
});
</script>

<style lang="less" scoped>
.map-container {
  position: relative;
  width: 100%;
  height: 100%;
}

#mapContainerId {
  width: 100%;
  height: 100%;
  position: relative;
}

.layer-control-panel {
  position: absolute;
  bottom: 20px;
  right: 20px;
  z-index: 1000;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 8px;
  padding: 15px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  min-width: 200px;
  border: 1px solid #ebeef5;
}

.control-header {
  margin-bottom: 10px;
  text-align: center;
}

.control-header .el-button.active {
  background-color: #409eff;
  border-color: #409eff;
}

.opacity-control {
  display: flex;
  align-items: center;
  gap: 10px;
}

.opacity-label {
  font-size: 12px;
  color: #606266;
  min-width: 60px;
}

.opacity-slider {
  flex: 1;
}

.opacity-value {
  font-size: 12px;
  color: #409eff;
  min-width: 40px;
  text-align: right;
}

/* 图例面板样式 */
.legend-panel {
  position: absolute;
  bottom: 20px;
  left: 20px;
  z-index: 1000;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 8px;
  padding: 15px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  border: 1px solid #ebeef5;
  max-width: 200px;
}

.legend-header {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 10px;
  text-align: center;
}

.legend-content {
  display: flex;
  justify-content: center;
  align-items: center;
}

.legend-image {
  max-width: 100%;
  height: auto;
  border-radius: 4px;
  transition: transform 0.3s ease;
}

.legend-image:hover {
  transform: scale(1.3);
}
</style>
