<template>
    <div ref="mapContainer" id="mapContainer"  :style="{height: props.height + 'px', width: '100%', margin:props.source == 'screen' ? '40px 0' : '0 auto'}">
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { isNaN } from 'lodash'
import Map from 'ol/Map'
import View from 'ol/View'
import TileLayer from 'ol/layer/Tile'
import VectorLayer from 'ol/layer/Vector'
import { fromLonLat, toLonLat } from 'ol/proj'
import { Point } from 'ol/geom'
import { Vector as VectorSource } from 'ol/source'
import { defaults as defaultControls } from 'ol/control'
import GeoJSON from 'ol/format/GeoJSON'
import XYZ from 'ol/source/XYZ'
import Overlay from 'ol/Overlay'
import { Fill, Icon, Stroke, Style } from 'ol/style'
import CircleStyle from 'ol/style/Circle'
import Feature from 'ol/Feature'
// import tongbeiData from "@/views/tongbei/screen/UAV/map/tongbei.json";
import tongbeiData from "@/views/tongbei/screen/UAV/map/alltongbei.json";
import { Circle } from 'ol/geom'  // 添加Circle几何对象导入
import { Image as ImageLayer } from 'ol/layer'
import ImageWMS from 'ol/source/ImageWMS';

// 天地图相关配置
const apiKeys = [
  '1ae257dc274381bc5f14e3e8b8957312',
  '6519adb5c95e116ccef862284932b551',
  '08588d4ad5b078b22b6727eaab32e60a'
]
const getRandomApiKey = () => {
  return apiKeys[Math.floor(Math.random() * apiKeys.length)]
}
// 实际请求的wms地址
const GEOGRA_WMS_URL = 'http://202.118.219.83:81/geoserver/geogra/wms';
const GEOGRA_LAYER_NAMES = ref(['geogra:tongbei_xb_20250917175439']);
const TIAN_DI_TU_URL = 'http://t0.tianditu.gov.cn/DataServer'
const LAYER_TYPES = {
  IMG_W: 'img_w',
  CTA_W: 'cta_w',
  VEC_W: 'vec_w'
}



const props = defineProps({
  modelValue: Array,
  source: {
    type: String,
    default: ''
  },
  height: {
    type: Number,
    default: 800
  },
  deviceOptions: {
    type: Array,
    required: true,
    default: () => []
  }
})
const emit = defineEmits(['update:modelValue'])

const visible = ref(false)
const mapContainer = ref<HTMLElement>()
const map = ref<Map>()


const position = ref([127.520163,48.05042])
const tbCenter = [127.520163,48.05042]


import point from '@/assets/imgs/images/point.png'
// 标记图层
const markerSource = new VectorSource()
const iconStyle = new Style({
  image: new Icon({
    src: point,
    scale: props.source == 'screen'? 0.5 : 0.2
  })
})
import drone from '@/assets/svgs/icon_map_dock.png'

const iconDrone = new Style({
  image: new Icon({
    src: drone,
    scale: props.source == 'screen'? 1.5 : 0.5 
  })
})





const markerLayer = new VectorLayer({
  source: markerSource,
  updateWhileInteracting: true
})

// 创建天地图图层
const createTianDiTuLayer = (layerType: string, visible: boolean) => {
  return new TileLayer({
    visible,
    source: new XYZ({
      url: `${TIAN_DI_TU_URL}?T=${layerType}&x={x}&y={y}&l={z}&tk=${getRandomApiKey()}`
    })
  })
}

// 更新标记
const updateMarker = ( update = true ) => {
  markerSource.clear()
  const point = new Point(fromLonLat(position.value))
  const feature = new Feature({ geometry: point })
  feature.setStyle(iconStyle)
  markerSource.addFeature(feature)

  props.deviceOptions.forEach((item: any) => {
    if (item.latitude && item.longitude) {
      const point1 = new Point(fromLonLat([item.longitude, item.latitude]))
      const feature1 = new Feature({ geometry: point1 })
      feature1.setStyle(iconDrone)
      markerSource.addFeature(feature1)
    }
  })
  if(update){
    emit('update:modelValue', position.value)
  }
  map.value?.updateSize()
}






// 将 GeoJSON 数据添加到图层
const addGeoJSONToLayer = (layer, geojsonData, featureClassName, color) => {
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
}

// 根据地图类型获取图层
const getLayer = (mapTypeId) => {
  return map.value.getLayers().getArray().find(layer => layer.className_ === mapTypeId)
}

const satelliteLayer = '_satellite' 
const satelliteLayerWx = '_satellwx' 

// 添加通北边界图层
const addJonsLayer = () => {
  const layer = getLayer(satelliteLayer)
  addGeoJSONToLayer(layer, tongbeiData, "tongbei", '#ADFFFF')
}

// 创建空矢量图层
const createEmptyVectorLayer = (id: string, zIndex: number): VectorLayer => {
  return new VectorLayer({
    source: new VectorSource(),
    style: new Style({
      fill: new Fill({ color: 'rgba(255,255,255,0)' }),
      stroke: new Stroke({ color: '#d90d0d', width: 2 }),
      image: new CircleStyle({
        radius: 7,
        fill: new Fill({ color: '#d90d0d' })
      })
    }),
    className: id,
    zIndex: zIndex
  })
}

// 创建圆形覆盖层
const circleSource = new VectorSource()
const circleLayer = new VectorLayer({
  source: circleSource,
  style: new Style({
    fill: new Fill({
      color: 'rgba(173,216,230,0)' // 淡蓝色透明度0.9
    }),
    stroke: new Stroke({
      color: '#FF4500', // 改为更醒目的橙红色
      width: 2
    }),
    image: new CircleStyle({
        radius: 7,
        fill: new Fill({ color: '#d90d0d' })
      })
  })
})


// 封装添加地图方法
const wmsLayer = (id, layers, styleName) => {
  // 构造 WMS 参数对象
  const params = {
    'LAYERS': layers,
    'TILED': true,
  };

  // 如果 styleName 存在且不为空，则添加 STYLE 参数
  if (styleName && styleName !== '') {
    params['STYLES'] = styleName;
  }

  return new ImageLayer({
    source: new ImageWMS({
      url: GEOGRA_WMS_URL,
      params: params,
      ratio: 1,
      serverType: 'geoserver'
    }),
    className: id,
    zIndex: 1,
    visible: true // 确保图层默认可见，以便多图层同时显示
  });
};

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

// 初始化地图
const initMap = async () => {
  console.log('initMap')
  console.log('mapContainer:', mapContainer.value)
  try {
    let retryCount = 0
    const maxRetries = 10

    while (!mapContainer.value && retryCount < maxRetries) {
      await new Promise(resolve => setTimeout(resolve, 50))
      retryCount++
    }

    if (!mapContainer.value) {
      console.error('Map container still not found after retries')
      return
    }

    let center = tbCenter

    if (tongbeiData.features && tongbeiData.features.length > 0) {
      const firstFeature = tongbeiData.features[0]
      if (firstFeature.geometry) {
        console.log(firstFeature.geometry.type)
        if (firstFeature.geometry.type === 'Point') {
          center = firstFeature.geometry.coordinates
        } else {
          const geom = new GeoJSON().readGeometry(firstFeature.geometry, {
            dataProjection: 'EPSG:4326',
            featureProjection: 'EPSG:4326'
          })
          // center = geom.getExtent().slice(0, 2)
          // center = [127.185462, 48.134296]
          center = [127.185462, 48.134296]
        }
      }
    }

    const imgLayer = createTianDiTuLayer(LAYER_TYPES.IMG_W, true)
    const ctaLayer = createTianDiTuLayer(LAYER_TYPES.CTA_W, true)


    // 清空旧标记
    // markerSource.clear();

    const geoGRAWMSLayer = createGeoGRAWMSLayer();  

    // 创建地图实例
    map.value = new Map({
      target: mapContainer.value as HTMLElement,
      layers: [imgLayer, ctaLayer, circleLayer, markerLayer, geoGRAWMSLayer],
      view: new View({
        center: fromLonLat(position.value),
        projection: 'EPSG:3857',
        zoom: props.source == 'screen'? 11 : 10 ,
        maxZoom: 18,
        minZoom: 1
      }),
      controls: defaultControls({
        zoom: false,
        rotate: false,
        attribution: false
      })
    })

    console.log('props.deviceOptions',props.deviceOptions)
    
    props.deviceOptions.forEach((device:any) => {
      console.log('设备信息:', device.deviceName, device.latitude, device.longitude)
      if (device.latitude && device.longitude) {
        // 转换坐标
        const coord = fromLonLat([device.longitude, device.latitude]);
        console.log('设备坐标:', device.deviceName, coord)
        // 添加图标
        const point = new Point(coord);
        const feature = new Feature({ geometry: point });
        feature.setStyle(iconDrone);
        markerSource.addFeature(feature);
    
        // 添加文字标注
        const overlayElement = document.createElement('div');
        overlayElement.className = 'device-label';
        overlayElement.textContent = device.deviceName;
        overlayElement.style.fontSize = props.source == 'screen'?'42px' : '14px';
        overlayElement.style.color = '#fff';
        overlayElement.style.background = 'rgba(0,0,0,0.3)';
        overlayElement.style.padding = props.source == 'screen'? '6px 15px' : '2px 5px';
        overlayElement.style.borderRadius =  props.source == 'screen'? '9px' : '3px';

        const overlay = new Overlay({
          element: overlayElement,
          positioning: 'bottom-center',
          offset: [0, -15]
        })

        // 获取要素的中心点作为 Overlay 的位置
        const geometry = feature.getGeometry()
        if (geometry) {
          overlay.setPosition(coord)
          map.value.addOverlay(overlay)
        }
    
        // 创建独立圆形图层
        const deviceCircleSource = new VectorSource();
        const deviceCircle = new Circle(coord, 7000);
        deviceCircleSource.addFeature(new Feature(deviceCircle));
    
        const deviceCircleLayer = new VectorLayer({
          source: deviceCircleSource,
          style: new Style({
            fill: new Fill({ color: 'rgba(173,216,230,0)' }),
            stroke: new Stroke({ color: '#FF4500', width: 2 }),
            image: new CircleStyle({
              radius: 7,
              fill: new Fill({ color: '#d90d0d' })
            })
          })
        });
    
        map.value.addLayer(deviceCircleLayer);
      }
    });
    console.log('circleSource',circleSource);
    // 自动适配视图范围
    // map.value.getView().fit(circleSource.getExtent(), {
    //   padding: [50, 50, 50, 50],
    //   duration: 1000
    // })



    map.value.addLayer(createEmptyVectorLayer(satelliteLayer, 99))

   

    addJonsLayer()

    // 点击事件
    map.value.on('click', (e) => {
      const coord = toLonLat(e.coordinate)
      console.log('点击事件 =======>', coord)
      if (coord) {
        position.value = [
          parseFloat(coord[0].toFixed(6)),
          parseFloat(coord[1].toFixed(6))
        ]
        updateMarker()
      }
    })

    updateMarker()
  } catch (error) {
    console.error('Failed to initialize the map:', error)
  }
}

// 销毁地图
onBeforeUnmount(() => {
  if (map.value) {
    map.value.setTarget(undefined)
    map.value = undefined
  }
})

const handleConfirm = () => {
  emit('update:modelValue', position.value)
  visible.value = false
  map.value?.updateSize()
}

watch(visible, async (newVal) => {
  if (newVal && !map.value) {
    await nextTick()
    initMap()
  }
})

// 提供给父组件手动调用的方法，用于更新地图位置
const updatePositionFromParent = (newVal: number[]) => {
  // 验证坐标值
  if (newVal && Array.isArray(newVal) && newVal.length === 2 && !isNaN(Number(newVal[0])) && !isNaN(Number(newVal[1]))) {
    
    // 更新内部position值
    position.value = [
      parseFloat(Number(newVal[0]).toFixed(6)),
      parseFloat(Number(newVal[1]).toFixed(6))
    ]
    
    // 更新地图标记位置，但不触发事件更新（避免循环更新）
    updateMarker(false)
    
    // 如果地图已经初始化，更新地图视图中心
    if (map.value) {
      map.value.getView().setCenter(fromLonLat(position.value))
    }
  }
}



onMounted(async () => {
  await nextTick()
  initMap()
})

defineExpose({
  show: () => visible.value = true,
  updatePositionFromParent
})



</script>