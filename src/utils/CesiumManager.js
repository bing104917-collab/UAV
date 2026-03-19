import * as Cesium from 'cesium'
import {
  Viewer,
  Cartesian3,
  PerspectiveFrustum,
  Ion,
  WebMapTileServiceImageryProvider,
  DebugCameraPrimitive,
  Color,
  Cartographic,
  ScreenSpaceEventType,
  Camera,
  SceneMode,
  Math as CesiumMath,
  EllipsoidTerrainProvider,
  ArcGISTiledElevationTerrainProvider
} from 'cesium'
import {
  BASE_PITCH,
  BASE_HEADING,
  BASE_ROLL,
  IDEAL_BASE_PITCH,
  BASE_FAR,
  BASE_NEAR,
  BASE_FOV
} from './contants'

import { calculateFov } from './tool'

export const initConfig = {
  skyBox: false, // 关闭天空盒
  skyAtmosphere: false, // 关闭大气层效果
  antialias: false, //抗锯齿
  // 禁用动画控件
  animation: false,
  // 禁用图层选择器
  baseLayerPicker: false, //为false的时候要设置默认底图
  // 启用全屏按钮
  fullscreenButton: false,
  // 禁用地理编码器
  geocoder: false,
  // 启用主页按钮
  homeButton: false,
  // 禁用点击弹窗信息框
  infoBox: false,
  // 禁用场景模式选择器
  sceneModePicker: false,
  locale: 'zh-CN', // 设置应用语言为中文
  // 禁用选中指示器
  selectionIndicator: false,
  navigationInstructionsInitiallyVisible: false,
  // 禁用时间轴
  timeline: false,
  // 启用导航帮助按钮
  navigationHelpButton: false,
  // 启用放大缩小控件
  zoom: false,
  // 启用指南针
  compass: false,
  // 启用距离图例
  distanceLegend: false,

  requestRenderMode: true,  // 开启按需渲染
  maximumRenderTimeChange: Infinity, // 防止因时钟变化导致强制渲染
  maximumScreenSpaceError: 32, // 最大屏幕空间误差
  maximumNumberOfLoadedTiles: 512, // 最大加载瓦片数量
  skipLevelOfDetail: true, // 跳过细节层级
  baseScreenSpaceError: 1024, // 基础屏幕空间误差
  scene3DOnly: true, // 仅使用3D场景
  dynamicScreenSpaceError: true, // 动态屏幕空间误差
  shadows: false, // 开启阴影
  
  // 优化资源加载配置
  // 禁用默认的在线资源，避免加载tilemapresource.xml等文件
  imageryProvider: false, // 禁用默认影像提供者
  terrainProvider: false, // 禁用默认地形提供者
  
  // 配置资源路径，避免使用Cesium Ion的在线资源
  baseUrl: '/cesium/',
  
  // 优化瓦片加载性能
  tileCacheSize: 100, // 设置瓦片缓存大小
  
  contextOptions: {
        webgl: {
            alpha: true,
            antialias: true,
            depth: true,
            stencil: false,
            powerPreference: 'high-performance'
        }
  }
}

class CesiumManager {
  constructor() {
    this.viewer = null
    // 实体集合
    this.entities = []
    // 实体参数集合
    this.entitiesPointOptions = []
    // 航线连接线实体
    this.routePolylineEntity = null
    // 箭头实体集合
    this.arrowEntities = []
    this._initPromise = null
    this._eventHandlers = {
      click: [],
      mousemove: []
    }
    this._pickedObject = null
    // 当前地图点击点位数据
    this._clickPosition = null
    // 视锥体相机
    this.currentPrimitivesCamera = null
    // 视锥体
    this.currentPrimitive = null
  }

  // 初始化 Cesium Viewer
  async init(container, options = {}) {
    if (this._initPromise) return this._initPromise
    const { VITE_CESIUM_TOKEN, VITE_CESIUM_WEB_KEY } = import.meta.env

    // 天地图相关配置
    const apiKeys = [
      '1ae257dc274381bc5f14e3e8b8957312',
      '6519adb5c95e116ccef862284932b551',
      '08588d4ad5b078b22b6727eaab32e60a',
      '607b3eb7e11ce7a2676178b599bbeb16',
      '1c11ee425cb9824fa5011d052c72b6d5',
      'dfdaeaee8b34d13ffc3de3658a84f66a',
      'ee6077be753f24382d1c19c8484bf82c'
    ]
    const getRandomApiKey = () => {
      return apiKeys[Math.floor(Math.random() * apiKeys.length)]
    }

    this._initPromise = new Promise(async (resolve) => {
      try {
        // 设置 Cesium Ion 令牌（从环境变量获取）
        Ion.defaultAccessToken = VITE_CESIUM_TOKEN || ''

        const imageryProvider = new WebMapTileServiceImageryProvider({
          url: `http://t0.tianditu.gov.cn/img_w/wmts?tk=${getRandomApiKey()}`, // 替换为你的天地图密钥
          layer: 'img',
          style: 'default',
          format: 'image/jpeg',
          tileMatrixSetID: 'w',
          // 层级设置
          maximumLevel: 18,
          minimumLevel: 1,
          credit: '天地图'
        })

        // 加载中文注记图层
        const imageryProviderCia = new WebMapTileServiceImageryProvider({
          url: `https://t0.tianditu.gov.cn/cia_w/wmts?tk=${getRandomApiKey()}`,
          layer: 'cia',
          style: 'default',
          format: 'image/jpeg',
          tileMatrixSetID: 'w',
          maximumLevel: 18,
          credit: '天地图注记',
          // 层级设置
          maximumLevel: 18,
          minimumLevel: 1
        })

        // 默认配置
        const defaultOptions = {
          imageryProvider,
          ...initConfig,
          ...options
        }

        this.viewer = new Viewer(container, defaultOptions)
        this.viewer._cesiumWidget._creditContainer.style.display = 'none' // 隐藏版权

        // 配置瓦片缓存优化
        this.viewer.scene.globe.tileCacheSize = 100; // 设置瓦片缓存大小
        
        // 启用纹理压缩缓存
        this.viewer.scene.context.cache = {
          numberOfFrames: 3, // 缓存帧数
          maximumSize: 256 * 1024 * 1024 // 最大缓存大小256MB
        };
        
        // 设置默认场景为3D模式
        this.viewer.scene.mode = SceneMode.SCENE3D

        // 确保比例尺控件可见
        if (this.viewer.sceneModePicker) {
          this.viewer.sceneModePicker.viewModel.duration = 0
        }

        // 确保导航控件可见
        if (this.viewer.navigationHelpButton) {
          this.viewer.navigationHelpButton.container.style.visibility = 'visible'
        }

        // 确保指南针控件可见
        if (this.viewer.compass) {
          this.viewer.compass.container.style.visibility = 'visible'
        }

        // 确保放大缩小控件可见
        if (this.viewer.zoomIndicator) {
          this.viewer.zoomIndicator.container.style.visibility = 'visible'
        }

        // 尝试使用ArcGIS地形服务作为备选
        try {
          this.viewer.terrainProvider = await ArcGISTiledElevationTerrainProvider.fromUrl(
            'https://elevation3d.arcgis.com/arcgis/rest/services/WorldElevation3D/Terrain3D/ImageServer',
            {
              token: '' // ArcGIS地形服务通常不需要token
            }
          )
          console.log('ArcGIS地形服务加载成功')
        } catch (arcgisError) {
          console.warn('ArcGIS地形服务加载失败，使用默认地形:', arcgisError.message)
          // 使用默认地形提供者（无地形数据）
          this.viewer.terrainProvider = new EllipsoidTerrainProvider()
        }

        this.viewer.imageryLayers.addImageryProvider(imageryProvider)
        this.viewer.imageryLayers.addImageryProvider(imageryProviderCia)

        // 初始化事件监听
        this._initEventListeners()

        this.viewer.scene.backgroundColor = Color.SKYBLUE
        

        // 解决初始化完成
        this.viewer.scene.postRender.addEventListener(() => {
          if (this.viewer.scene.globe.tilesLoaded) {
            resolve(this.viewer)
          }
        })
      } catch (error) {
        console.error('Cesium初始化失败:', error)
        resolve(null)
      }
    })

    return this._initPromise
  }
  // 转化为真实点位经纬度
  conversion(cartesian) {
    const cartographic = Cartographic.fromCartesian(cartesian)
    const pointInfo = {}
    pointInfo.longitude = CesiumMath.toDegrees(cartographic.longitude) // 经度
    pointInfo.latitude = CesiumMath.toDegrees(cartographic.latitude) // 纬度
    pointInfo.height = cartographic.height // 高度
    return pointInfo
  }

  // 初始化事件监听
  _initEventListeners() {
    if (!this.viewer) return

    // 屏幕空间点击事件
    this.viewer.screenSpaceEventHandler.setInputAction((movement) => {
      const pickedObject = this.viewer.scene.pick(movement.position)

      // 点击时获取经纬度
      let ray = this.viewer.camera.getPickRay(movement.position)
      let cartesian = this.viewer.scene.globe.pick(ray, this.viewer.scene)

      this._pickedObject = pickedObject
      //
      this._clickPosition = this.conversion(cartesian)

      console.log('点击', movement)

      // if (defined(pickedObject)) {
      // 触发所有点击回调
      this._eventHandlers.click.forEach((handler) => {
        handler(this._clickPosition, pickedObject)
      })
      // }
    }, ScreenSpaceEventType.LEFT_CLICK)

    // 屏幕空间鼠标移动事件
    this.viewer.screenSpaceEventHandler.setInputAction((movement) => {
      // 触发所有鼠标移动回调
      this._eventHandlers.mousemove?.forEach((handler) => {
        handler(movement)
      })
    }, ScreenSpaceEventType.MOUSE_MOVE)
  }

  // 添加事件监听器
  on(eventType, callback) {
    if (!this._eventHandlers[eventType]) {
      this._eventHandlers[eventType] = []
    }
    this._eventHandlers[eventType].push(callback)

    // 返回取消监听函数
    return () => {
      this.off(eventType, callback)
    }
  }

  // 移除事件监听器
  off(eventType, callback) {
    if (this._eventHandlers[eventType]) {
      const index = this._eventHandlers[eventType].indexOf(callback)
      if (index !== -1) {
        this._eventHandlers[eventType].splice(index, 1)
      }
    }
  }

  // 获取当前选中的对象
  getPickedObject() {
    return this._pickedObject
  }

  // 添加实体
  addEntity(options, type) {
    if (!this.viewer) {
      console.log('Cesium viewer 未初始化')
      return null
    }
    const entity = this.viewer.entities.add(options)
    this.entities.push(entity)
    if (type === 'point') {
      // 存一份真实点位经纬度高度信息
      const pointInfo = this.conversion(options.position)
      pointInfo.id = this.entitiesPointOptions.length + 1
      options.pointInfo = pointInfo
      this.entitiesPointOptions.push(options)
    }
    return entity
  }
  // 新增视锥体
  addFrustum(position, parmas = { heading: BASE_HEADING, pitch: BASE_PITCH, fov: BASE_FOV }) {
    const options = JSON.parse(JSON.stringify(parmas))
    const { height, longitude, latitude } = position

    options.fov = calculateFov(options.fov)
    // 远截面的距离  视野终点
    let far = height * 1.5 || BASE_FAR
    if (height) {
      if (height > BASE_NEAR) {
        far = (height * 1.5 || BASE_FAR) - BASE_NEAR
      } else {
        far = height * 1.5 || BASE_FAR
      }
    }

    // 平面的宽高比  截面的宽高比
    const aspectRatio = 1.5
    let frustum = new PerspectiveFrustum({
      // 查看的视场角，绕Z轴旋转，以弧度方式输入
      fov: CesiumMath.toRadians(options.fov),
      // 视锥体的宽度/高度
      aspectRatio: aspectRatio,
      // 近面距视点的距离
      near: BASE_NEAR,
      // 远面距视点的距离
      far: far
    })

    let scene = this.viewer.scene

    this.currentPrimitivesCamera = new Camera(scene)

    this.currentPrimitivesCamera.frustum = frustum
    console.log(options, position, '更新视锥体-------options')

    this.currentPrimitivesCamera.setView({
      destination: Cartesian3.fromDegrees(longitude, latitude, height),
      orientation: {
        heading: CesiumMath.toRadians(options.heading),
        pitch: CesiumMath.toRadians(options.pitch),
        roll: BASE_ROLL
      },
      up: Cartesian3.UNIT_Z
    })
    this.updateFrustum()
  }

  //更新视锥体.
  updateFrustum() {
    const scene = this.viewer.scene
    this.removeFrustum()
    this.currentPrimitive = new DebugCameraPrimitive({
      camera: this.currentPrimitivesCamera,
      color: Color.YELLOW,
      updateOnChange: false
    })
    console.log('更新视锥体-------')
    scene.primitives.add(this.currentPrimitive)
  }

  // 移除视锥体
  removeFrustum() {
    const scene = this.viewer.scene
    if (this.currentPrimitive) {
      scene.primitives.remove(this.currentPrimitive)
    }
  }
  // 移除实体
  removeEntity(entity) {
    if (!this.viewer) return false

    const index = this.entities.indexOf(entity)
    if (index !== -1) {
      this.viewer.entities.remove(entity)
      this.entities.splice(index, 1)
      return true
    }
    return false
  }

  // 清除所有实体
  clearEntities() {
    if (!this.viewer) return

    this.viewer.entities.removeAll()
    this.entities = []
  }

  // 设置相机位置
  flyTo(position, orientation, options = {}) {
    if (!this.viewer) return
    const defaultOptions = {
      destination: Cartesian3.fromDegrees(
        position.longitude,
        position.latitude,
        position.height || 1000
      ),
      orientation: {
        heading:
          orientation && orientation.heading
            ? CesiumMath.toRadians(orientation.heading)
            : CesiumMath.toRadians(0),
        pitch:
          orientation && orientation.pitch
            ? CesiumMath.toRadians(orientation.pitch)
            : CesiumMath.toRadians(IDEAL_BASE_PITCH),
        roll: 0
      },
      duration: 1,
      ...options
    }

    this.viewer.camera.flyTo(defaultOptions)
  }

  // 销毁实例
  destroy() {
    if (this.viewer && !this.viewer.isDestroyed()) {
      this.clearEntities()
      this.viewer.destroy()
      this.viewer = null
      this._initPromise = null
    }
  }
}

// 创建单例
const cesiumManager = new CesiumManager()

export default cesiumManager
