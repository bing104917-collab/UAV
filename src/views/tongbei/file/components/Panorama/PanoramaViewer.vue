<template>
  <el-dialog
    v-model="visible"
    width="90%"
    top="5vh"
    destroy-on-close
    append-to-body
    :show-close="false"
    class="panorama-full-dialog"
    :modal-class="'panorama-modal-mask'"
    @opened="initViewer"
    @close="handleClose"
  >
    <div class="panorama-container">
      <!-- 顶部栏 -->
      <div class="panorama-header">
        <div class="header-left">
          <h2 class="file-name">{{ currentMetadata?.name || '全景图片加载中' }}</h2>
          
          <!-- 标签展示区域 -->
          <div class="tags-section" v-if="showTags">
            <el-tag
              v-for="tag in tags"
              :key="tag"
              class="tag-item"
              closable
              :disable-transitions="false"
              @close="handleCloseTag(tag)"
              type="info"
              effect="dark"
              round
              size="small"
            >
              {{ tag }}
            </el-tag>
            <el-input
              v-if="inputVisible"
              ref="inputRef"
              v-model="inputValue"
              class="tag-input"
              size="small"
              placeholder="输入标签"
              @keyup.enter="handleInputConfirm"
              @blur="handleInputConfirm"
            />
            <el-button v-else class="add-tag-btn" size="small" @click="showInput" circle>
              <el-icon><PlusIcon /></el-icon>
            </el-button>
          </div>

          <div class="action-btn share-btn" @click="handleShare" title="分享">
            <el-icon><Share /></el-icon>
          </div>
        </div>
        <div class="header-right">
          <div class="action-btn" @click="visible = false">
            <el-icon><Close /></el-icon>
          </div>
        </div>
      </div>

      <!-- 信息浮层 (左上角) -->
      <div class="info-overlay" v-if="currentMetadata && !isVideo">
        <div class="info-row">
          <el-icon><Location /></el-icon>
          <span>{{ (currentMetadata.longitude || 0).toFixed(6) }}, {{ (currentMetadata.latitude || 0).toFixed(6) }}</span>
        </div>
        <div class="info-row">
          <el-icon><TrendCharts /></el-icon>
          <span>海拔: {{ (currentMetadata.AbsoluteAltitude || 0).toFixed(1) }}m</span>
        </div>
        <div class="info-row" v-if="currentMetadata.RelativeAltitude">
          <el-icon><Top /></el-icon>
          <span>相对高: {{ currentMetadata.RelativeAltitude.toFixed(1) }}m</span>
        </div>
      </div>

      <!-- 数字罗盘 (顶部中央) -->
      <div class="compass-text-overlay" v-if="isPanoramaMode && !loading">
        <div class="compass-arrow"></div>
        <div class="compass-text">
          <span class="direction" ref="directionRef">{{ compassDirection }}</span>
          <span class="degree" ref="degreeRef">{{ Math.round(compassDegree) }}°</span>
        </div>
      </div>

      <!-- 主视图 -->
      <div class="viewer-body">
        <!-- 全景图容器 -->
        <div ref="viewerContainer" class="viewer-element" v-show="isPanoramaMode"></div>
        
        <!-- 全景图自定义控制栏 (右下角) -->
        <div class="pano-controls" v-if="isPanoramaMode && !loading">
          <div class="control-group">
            <div class="control-btn" @click="toggleFullscreen" @mousedown.stop title="全屏">
              <el-icon><FullScreen /></el-icon>
            </div>
          </div>
          <div class="control-group vertical">
            <div class="control-btn" @click="zoomIn" @mousedown.stop title="放大">
              <el-icon><Plus /></el-icon>
            </div>
            <div class="divider"></div>
            <div class="control-btn" @click="zoomOut" @mousedown.stop title="缩小">
              <el-icon><Minus /></el-icon>
            </div>
          </div>
        </div>
        
        <!-- 普通图片容器 -->
        <div 
          class="normal-image-container" 
          v-if="!isPanoramaMode && !loading"
          @mousedown="!isVideo && startDrag($event)"
          @mousemove="!isVideo && onDrag($event)"
          @mouseup="!isVideo && stopDrag()"
          @mouseleave="!isVideo && stopDrag()"
          @wheel.prevent="!isVideo && onWheel($event)"
        >
          <video
            v-if="isVideo"
            ref="videoRef"
            :src="url"
            controls
            autoplay
            muted
            playsinline
            preload="auto"
            style="width: 100%; height: 100%; object-fit: contain; display: block;"
            class="video-preview-element"
            @error="(e) => console.error('Video load error:', e)"
          ></video>
          <img 
            v-else
            :src="url" 
            alt="普通照片" 
            class="normal-image" 
            :style="{ transform: `translate(${translateX}px, ${translateY}px) scale(${scale}) rotate(${rotate}deg)` }"
            draggable="false"
          />
          
          <!-- 旋转控制按钮 (仅图片显示) -->
          <div v-if="!isVideo" class="rotate-controls" @mousedown.stop>
            <div class="control-btn" @click.stop="handleRotate(-90)" title="向左旋转">
              <el-icon><RefreshLeft /></el-icon>
            </div>
            <div class="control-btn" @click.stop="handleRotate(90)" title="向右旋转">
              <el-icon><RefreshRight /></el-icon>
            </div>
          </div>
        </div>

        <!-- 加载中 -->
        <div class="loading-container" v-if="loading">
          <div class="loading-spinner"></div>
          <div class="loading-text">加载中...</div>
        </div>
        
        <!-- 左右切换按钮 -->
        <div class="nav-btn prev" @click="handlePrev" v-if="hasPrev">
          <el-icon><ArrowLeft /></el-icon>
        </div>
        <div class="nav-btn next" @click="handleNext" v-if="hasNext">
          <el-icon><ArrowRight /></el-icon>
        </div>
      </div>

      <!-- 底部略缩图栏 -->
      <div class="panorama-footer" v-if="thumbnails.length > 1">
        <div class="thumbnails-wrapper">
          <div 
            v-for="(item, index) in thumbnails" 
            :key="index"
            class="thumbnail-item"
            :class="{ active: isUrlEqual(currentUrl, item.url) }"
            @click="handleThumbnailClick(item)"
            @mousedown.stop 
          >
            <!-- 使用 getThumbnailUrl 获取缓存的小图，避免加载大图 -->
            <!-- 即使缓存未就绪，CSS background-size: cover 也能勉强应付，但建议配合 lazy load -->
            <div class="thumb-img" :style="{ backgroundImage: `url(${getThumbnailUrl(item.url)})` }"></div>
            <div class="thumb-name">{{ item.name }}</div>
          </div>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { Close, ArrowLeft, ArrowRight, Location, TrendCharts, Top, Compass, Share, RefreshLeft, RefreshRight, FullScreen, Plus, Minus, PriceTag, Plus as PlusIcon } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { MediaApi } from '@/api/tongbei/media'
import { toRad, parseImageData, calculateSphericalPosition } from '@/utils/panorama'
import { usePanoramaMarkers } from './hooks/usePanoramaMarkers'
import { usePhotoSphereViewer } from './hooks/usePhotoSphereViewer'
import type { PanoramaMarker } from './types'

/**
 * 组件属性定义
 */
const props = defineProps({
  /** 控制弹窗的显示与隐藏 (v-model) */
  modelValue: {
    type: Boolean,
    default: false
  },
  /** 当前展示图片的完整 URL 地址 */
  url: {
    type: String,
    required: true
  },
  /** 
   * 可选：当前全景图的预解析元数据 
   * 如果父组件已经解析过 EXIF 信息，可以直接传入，避免重复解析
   */
  currentImageMetadata: {
    type: Object as () => PanoramaMarker | null,
    default: null
  },
  /** 
   * 同一任务/目录下的其他图片列表
   * 用于在全景图中显示跳转热点 (Markers) 或底部略缩图导航
   * 支持纯 URL 字符串数组或包含元数据的对象数组
   */
  markersData: {
    type: Array as () => (string | PanoramaMarker)[],
    default: () => []
  },
  /** 当前完整的文件对象，包含标签、ID等信息 */
  fileItem: {
    type: Object,
    default: () => ({})
  },
  /** 是否显示标签管理功能 */
  showTags: {
    type: Boolean,
    default: false
  }
})

/**
 * 组件事件定义
 */
const emit = defineEmits([
  /** 更新 modelValue (弹窗显隐) */
  'update:modelValue', 
  /** 预览图片事件 (通常用于点击全景图中的热点时触发) */
  'preview-image', 
  /** 更新当前 URL (用于底部略缩图切换) */
  'update:url',
  /** 标签更新事件 */
  'tags-updated',
  /** 分享事件 */
  'share'
])

// ==========================================
// 标签管理逻辑
// ==========================================
const tags = ref<string[]>([])
const inputVisible = ref(false)
const inputValue = ref('')
const saveLoading = ref(false)
const inputRef = ref<any>(null)

// 监听文件对象变化，同步标签
watch(() => props.fileItem, (newVal) => {
  if (newVal && newVal.tags) {
    tags.value = Array.isArray(newVal.tags) ? [...newVal.tags] : []
  } else {
    tags.value = []
  }
}, { immediate: true, deep: true })

/** 删除标签 */
const handleCloseTag = (tag: string) => {
  tags.value.splice(tags.value.indexOf(tag), 1)
  handleSaveTags()
}

/** 显示标签输入框 */
const showInput = () => {
  inputVisible.value = true
  nextTick(() => {
    inputRef.value?.input?.focus()
  })
}

/** 确认添加标签 */
const handleInputConfirm = () => {
  if (inputValue.value) {
    const newTag = inputValue.value.trim()
    if (newTag && !tags.value.includes(newTag)) {
      tags.value.push(newTag)
      handleSaveTags()
    }
  }
  inputVisible.value = false
  inputValue.value = ''
}

/** 调用接口保存标签 */
const handleSaveTags = async () => {
  const fileId = props.fileItem?.id
  if (!fileId) return
  
  saveLoading.value = true
  try {
    // 优先从 fileItem 中获取 workspaceId，如果没有则尝试从 URL 或其他地方获取
    const workspaceId = props.fileItem.workspaceId || props.fileItem.groupId
    
    await MediaApi.updateMediaFileAttr(workspaceId, {
      ids: [fileId],
      tags: tags.value,
      showOnMap: props.fileItem.showOnMap || false,
      fileName: props.fileItem.fileName || props.fileItem.name
    })
    
    ElMessage.success('标签已保存')
    emit('tags-updated', { id: fileId, tags: [...tags.value] })
  } catch (error) {
    console.error('Save tags failed:', error)
    ElMessage.error('保存标签失败')
  } finally {
    saveLoading.value = false
  }
}

/**
 * 弹窗显示状态的计算属性 (双向绑定)
 */
const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

/** 当前图片的 URL */
const currentUrl = computed(() => props.url)

/** 当前图片的元数据 (包含经纬度、海拔、拍摄角度等) */
const currentMetadata = ref<PanoramaMarker | null>(null)

/** 全景图容器的 DOM 引用 */
const viewerContainer = ref<HTMLElement | null>(null)

/** 视频元素的 DOM 引用 */
const videoRef = ref<HTMLVideoElement | null>(null)

/** 是否为全景模式 (true: 全景图, false: 普通平面图) */
const isPanoramaMode = ref(true)

/** 是否为视频文件 */
const isVideo = computed(() => {
  if (!props.url) return false
  const url = props.url.toLowerCase()
  return url.endsWith('.mp4') || url.endsWith('.mov') || url.endsWith('.avi') || url.endsWith('.wmv') || url.endsWith('.mkv') || (props.fileItem && props.fileItem.fileType === 6)
})

/** 加载状态 (加载图片或解析数据时显示 loading) */
const loading = ref(false)

/** 指南针角度 (0-360度) - 仅用于初始渲染 */
const compassDegree = ref(0) 

/** 指南针 DOM 引用 - 用于直接 DOM 操作以提升性能 */
const directionRef = ref<HTMLElement | null>(null)
const degreeRef = ref<HTMLElement | null>(null)

/** 
 * 计算指南针的文字方向 (N, NE, E, SE, S, SW, W, NW)
 * 根据 compassDegree 计算得出
 */
const compassDirection = computed(() => {
  const deg = compassDegree.value
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  // 每个方位占 45 度，偏移 22.5 度使得 N 涵盖 337.5-22.5
  const index = Math.round(deg / 45) % 8
  return directions[index]
})

// ==========================================
// 普通图片交互状态 (缩放、旋转、拖拽)
// ==========================================

/** 图片缩放比例 (1 为原始大小) */
const scale = ref(1)
/** 图片旋转角度 (度) */
const rotate = ref(0)
/** 图片 X 轴偏移量 (px) */
const translateX = ref(0)
/** 图片 Y 轴偏移量 (px) */
const translateY = ref(0)
/** 是否正在拖拽图片 */
const isDragging = ref(false)
/** 拖拽起始 X 坐标 */
const startX = ref(0)
/** 拖拽起始 Y 坐标 */
const startY = ref(0)
/** 上一次拖拽结束时的 X 偏移量 */
const lastX = ref(0)
/** 上一次拖拽结束时的 Y 偏移量 */
const lastY = ref(0)

/**
 * 处理鼠标滚轮事件，实现图片缩放
 * @param e 滚轮事件
 */
const onWheel = (e: WheelEvent) => {
  // 向上滚动放大 (deltaY < 0)，向下滚动缩小
  const delta = e.deltaY > 0 ? 0.9 : 1.1
  let newScale = scale.value * delta
  
  // 限制缩放范围 [0.5, 5]
  if (newScale < 0.5) newScale = 0.5
  if (newScale > 5) newScale = 5
  
  scale.value = newScale
}

/**
 * 处理图片旋转
 * @param deg 旋转角度增量 (如 90 或 -90)
 */
const handleRotate = (deg: number) => {
  rotate.value = (rotate.value + deg) % 360
}

/**
 * 开始拖拽 (鼠标按下)
 */
const startDrag = (e: MouseEvent) => {
  if (e.button !== 0) return // 只响应左键
  isDragging.value = true
  startX.value = e.clientX
  startY.value = e.clientY
  lastX.value = translateX.value
  lastY.value = translateY.value
}

/**
 * 拖拽中 (鼠标移动)
 */
const onDrag = (e: MouseEvent) => {
  if (!isDragging.value) return
  const dx = e.clientX - startX.value
  const dy = e.clientY - startY.value
  translateX.value = lastX.value + dx
  translateY.value = lastY.value + dy
}

/**
 * 结束拖拽 (鼠标松开或离开区域)
 */
const stopDrag = () => {
  isDragging.value = false
}

/**
 * 重置视图状态 (恢复默认缩放、位置和旋转)
 */
const resetView = () => {
  scale.value = 1
  rotate.value = 0
  translateX.value = 0
  translateY.value = 0
  isDragging.value = false
}

// ==========================================
// 底部略缩图导航逻辑
// ==========================================

/**
 * 统一处理略缩图数据
 * 将 markersData 转换为统一的 { url, name } 格式
 */
const thumbnails = computed(() => {
  return props.markersData.map(item => {
    if (typeof item === 'string') {
      return { url: item, name: item.split('/').pop() }
    }
    return item
  })
})

/** 当前展示图片在略缩图列表中的索引 */
const currentIndex = computed(() => {
  return thumbnails.value.findIndex(t => t.url === props.url)
})

/** 是否有上一张 */
const hasPrev = computed(() => currentIndex.value > 0)
/** 是否有下一张 */
const hasNext = computed(() => currentIndex.value < thumbnails.value.length - 1)

/** 切换到上一张 */
const handlePrev = () => {
  if (hasPrev.value) {
    handleThumbnailClick(thumbnails.value[currentIndex.value - 1])
  }
}

/** 切换到下一张 */
const handleNext = () => {
  if (hasNext.value) {
    handleThumbnailClick(thumbnails.value[currentIndex.value + 1])
  }
}

/**
 * 处理略缩图点击事件
 * @param item 被点击的略缩图对象
 */
const handleThumbnailClick = (item: any) => {
  // 如果点击的是当前图片，不做处理
  if (item.url === props.url) return
  
  // 通知父组件更新当前 URL
  emit('update:url', item.url)
}

/**
 * 辅助函数：比较两个 URL 是否相同
 * 忽略协议、域名差异，主要比对路径和文件名，防止因转义或相对路径导致匹配失败
 */
const isUrlEqual = (url1: string, url2: string) => {
  if (!url1 || !url2) return false
  if (url1 === url2) return true
  try {
    // 尝试只比较文件名
    const name1 = url1.split('?')[0].split('/').pop()
    const name2 = url2.split('?')[0].split('/').pop()
    return name1 === name2
  } catch (e) {
    return false
  }
}

// ==========================================
// 分享功能
// ==========================================

/**
 * 处理分享按钮点击
 * 触发外部分享事件
 */
const handleShare = () => {
  emit('share', props.fileItem)
}

// ==========================================
// 全景图核心逻辑 (Hooks 集成)
// ==========================================

// Hooks
// 引入全景图标记点处理 Hook
const { generatedMarkers, processMarkers, getThumbnailUrl } = usePanoramaMarkers()
// 引入 PhotoSphereViewer 实例管理 Hook
const { initViewer: initPSV, destroyViewer, zoomIn, zoomOut, toggleFullscreen, updateMarkers, viewer } = usePhotoSphereViewer()

/**
 * 简单的节流函数
 * 用于减少高频事件（如位置更新）的触发频率
 */
const throttle = (fn: Function, limit: number) => {
  let inThrottle = false
  return function(this: any, ...args: any[]) {
    if (!inThrottle) {
      fn.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

/**
 * 更新指南针角度 (直接 DOM 操作优化性能)
 * @param yaw 偏航角 (弧度, -PI 到 PI)
 */
const updateCompass = throttle((yaw: number) => {
  // 转换为 0-360 度
  let deg = yaw * 180 / Math.PI
  if (deg < 0) deg += 360
  
  // 优化：不再更新响应式变量 compassDegree.value，而是直接操作 DOM
  // 避免高频触发 Vue 的响应式更新、Diff 和 Patch 流程
  // compassDegree.value = deg 
  
  if (degreeRef.value) {
    degreeRef.value.innerText = Math.round(deg) + '°'
  }
  
  if (directionRef.value) {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
    const index = Math.round(deg / 45) % 8
    directionRef.value.innerText = directions[index]
  }
}, 100) // 100ms 更新一次，约 10fps，足够满足视觉需求且大幅降低主线程压力

/** 
 * 存储当前生成的 Blob URL (压缩后的图片)
 * 需要在组件销毁或切换图片时手动释放内存
 */
const currentBlobUrl = ref<string | null>(null)
const psvReady = ref(false)
const pendingCustomMarkers = ref<any[]>([])
const customMarkers = ref<any[]>([])
const pendingRawPoints = ref<any[]>([]) // 存储在元数据就绪前收到的原始打点请求

// 统一的标记点同步逻辑
const syncMarkersToViewer = () => {
  if (!psvReady.value || !viewer.value) return
  
  // 暂时停用自动生成的图片打点 (generatedMarkers)，仅保留自定义打点 (customMarkers)
  const merged = [...customMarkers.value]
  updateMarkers(merged)
  
  // 强制检查可见性
  try {
    const markersPlugin = viewer.value.getPlugin('markers') as any
    if (markersPlugin && typeof markersPlugin.show === 'function') {
      markersPlugin.show()
    }
  } catch (e) {
    console.warn('[Panorama] 无法获取 Markers 插件状态', e)
  }
}

// 监听标记点变化，自动同步
watch([generatedMarkers, customMarkers, psvReady], () => {
  if (psvReady.value) {
    // 使用简单的防抖，防止短时间内多次调用 setMarkers
    clearTimeout((window as any).__psv_marker_timer)
    ;(window as any).__psv_marker_timer = setTimeout(syncMarkersToViewer, 100)
  }
}, { deep: true })

/**
 * 释放 Blob URL 资源
 */
const revokeBlobUrl = () => {
  if (currentBlobUrl.value) {
    URL.revokeObjectURL(currentBlobUrl.value)
    currentBlobUrl.value = null
  }
}

/**
 * 压缩全景图
 * 如果图片宽度超过限制 (默认 8192px)，则通过 Canvas 压缩
 * @param img 已加载的 Image 对象
 * @param maxWidth 最大宽度限制
 */
const compressPanorama = async (img: HTMLImageElement, maxWidth = 8192): Promise<string> => {
  if (img.width <= maxWidth) {
    return img.src
  }

  return new Promise((resolve) => {
    try {
      const canvas = document.createElement('canvas')
      const ratio = img.height / img.width
      const newWidth = maxWidth
      const newHeight = Math.floor(newWidth * ratio)

      canvas.width = newWidth
      canvas.height = newHeight
      
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        console.warn('Canvas context creation failed, using original image.')
        resolve(img.src)
        return
      }

      // 绘制并重采样
      ctx.drawImage(img, 0, 0, newWidth, newHeight)

      // 导出为 JPEG, 质量 0.85
      canvas.toBlob((blob) => {
        if (blob) {
          const blobUrl = URL.createObjectURL(blob)
          resolve(blobUrl)
        } else {
          resolve(img.src)
        }
      }, 'image/jpeg', 0.85)
    } catch (e) {
      console.error('Compression failed:', e)
      resolve(img.src)
    }
  })
}

/**
 * 加载并初始化视图
 * 核心流程：
 * 1. 判断图片是否为全景图 (长宽比 2:1)
 * 2. 如果是普通图片 -> 进入普通图片模式，解析 EXIF
 * 3. 如果是全景图 -> 
 *    a. 检查分辨率并进行必要压缩 (防止显存溢出)
 *    b. 获取/解析元数据
 *    c. 计算球体校正参数 (SphereCorrection)
 *    d. 处理相邻点位 (Markers)
 *    e. 初始化 PhotoSphereViewer
 */
const loadAndInit = async () => {
  if (!viewerContainer.value) return
  
  loading.value = true
  destroyViewer() // 先销毁旧的 Viewer 实例
  // revokeBlobUrl() // 释放之前的压缩图内存
  psvReady.value = false
  currentMetadata.value = null // 关键：清除旧元数据，防止偏移计算污染
  
  // 注意：不再在这里清空 customMarkers 和 pendingRawPoints，
  // 因为父组件的打点指令可能在 loadAndInit 开始前就已经到达
  pendingCustomMarkers.value = [] 
  
  try {
    // 如果是视频，直接进入非全景模式
    if (isVideo.value) {
      isPanoramaMode.value = false
      currentMetadata.value = { url: props.url, name: props.url.split('/').pop() || '视频文件' }
      loading.value = false
      nextTick(() => {
        if (videoRef.value) {
          videoRef.value.load()
          videoRef.value.play().catch(err => {
            console.warn('[Panorama] 视频自动播放失败:', err)
          })
        }
      })
      return
    }

    // 0. 预加载图片对象 (用于判断比例 + 压缩)
    // 使用 Promise 包装 image.onload
    const { isPano, imgElement } = await new Promise<{ isPano: boolean, imgElement: HTMLImageElement }>((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = 'Anonymous' // 必须开启跨域，否则无法在 Canvas 导出
      img.onload = () => {
        const ratio = img.width / img.height
        // 容差 0.1，标准等距柱状全景图是 2:1
        const isPano = Math.abs(ratio - 2) < 0.1
        resolve({ isPano, imgElement: img })
      }
      img.onerror = () => {
        console.error(`[Panorama] 图片加载失败: ${props.url}`);
        // 加载失败，默认非全景，后续流程会处理
        resolve({ isPano: false, imgElement: img })
      }
      img.src = props.url
    })

    isPanoramaMode.value = isPano

    if (!isPano) {
      // --- 普通图片逻辑 ---
      resetView()
      
      // 尝试解析 EXIF 信息以显示在左上角
      const parsed = await parseImageData(props.url)
      if (parsed) {
         currentMetadata.value = parsed as PanoramaMarker
      } else {
         currentMetadata.value = { url: props.url, name: props.url.split('/').pop() }
      }
      loading.value = false
      return
    }

    // --- 全景图逻辑 ---

    // 1. 智能压缩：如果图片过大，生成压缩后的 Blob URL
    // 限制最大宽度 8192 (8K)，这是大多数设备显存性能的平衡点
    let finalPanoramaUrl = props.url
    if (imgElement.width > 8192) {
      finalPanoramaUrl = await compressPanorama(imgElement, 8192)
      // 如果生成的是 blob url (以 blob: 开头)，记录下来以便销毁
      if (finalPanoramaUrl.startsWith('blob:')) {
        currentBlobUrl.value = finalPanoramaUrl
      }
    }

    // 2. 获取当前全景图的元数据
    let meta: PanoramaMarker | null = null
    
    // 优先顺序：
    // 1. props.currentImageMetadata (显式传入)
    // 2. props.fileItem (当前文件对象，如果后端已返回 GPS)
    // 3. props.markersData (从关联列表中匹配)
    // 4. parseImageData (在线解析 EXIF/XMP)
    
    if (props.currentImageMetadata && props.currentImageMetadata.url === props.url) {
      meta = { ...props.currentImageMetadata }
    } else if (props.fileItem && (props.fileItem.url === props.url || props.fileItem.objectKey)) {
      // 如果后端已经带了 GPS 信息，直接使用
      const f = props.fileItem
      if (f.latitude || f.longitude || f.AbsoluteAltitude || f.RelativeAltitude) {
        meta = {
          url: props.url,
          latitude: f.latitude,
          longitude: f.longitude,
          AbsoluteAltitude: f.AbsoluteAltitude || f.absoluteAltitude || 0,
          RelativeAltitude: f.RelativeAltitude || f.relativeAltitude || 0,
          GimbalYawDegree: f.GimbalYawDegree || f.gimbalYawDegree || 0,
          FlightYawDegree: f.FlightYawDegree || f.flightYawDegree || f.yaw || 0,
          name: f.fileName || f.name || props.url.split('/').pop()?.split('?')[0]
        }
      }
    }

    if (!meta) {
      // 其次尝试从 markersData 列表中查找
      const found = props.markersData.find(m => typeof m !== 'string' && m.url === props.url) as PanoramaMarker
      if (found) {
        meta = { ...found }
      } else {
        // 最后尝试在线解析 EXIF
        try {
          const parsed = await parseImageData(props.url)
          if (parsed) {
            meta = parsed as PanoramaMarker
          }
        } catch (e: any) {
          console.warn('解析错误:', e.message)
        }
      }
    }

    // 兜底默认值
    if (!meta) {
      meta = { 
        url: props.url, 
        name: props.fileItem?.fileName || props.fileItem?.name || props.url.split('/').pop()?.split('?')[0] || '未知图片'
      }
      console.warn('[Panorama] 未能解析出元数据，将使用默认值');
    } else {
      // 确保 name 存在
      if (!meta.name) {
        meta.name = props.fileItem?.fileName || props.fileItem?.name || props.url.split('/').pop()?.split('?')[0] || '未知图片'
      }
    }
    
    // 确保 FlightYawDegree 存在 (用于校正正北)
    if (meta.FlightYawDegree === undefined) meta.FlightYawDegree = 0
    
    currentMetadata.value = meta

    // 核心改进：元数据就绪后，立即处理排队的打点请求
    if (pendingRawPoints.value.length > 0) {
      const pointsToProcess = [...pendingRawPoints.value];
      pendingRawPoints.value = []; // 清空队列
      // 给予 Vue 响应式系统一点微小的同步时间，确保 markPoint 内部能拿到最新的 currentMetadata
      await new Promise(resolve => setTimeout(resolve, 50));
      pointsToProcess.forEach(p => markPoint(p));
    }
    
    // 确保 FlightYawDegree 存在 (用于校正正北)
    if (meta.FlightYawDegree === undefined) meta.FlightYawDegree = 0
    
    currentMetadata.value = meta
    
    // 3. 核心改进：显式等待人工打点数据进入队列
    // 我们知道父组件一定会发 2 个点（林科楼、体育馆）
    
    let waitAttempts = 0;
    // 如果两边都没数据，才进行轮询等待
    while (pendingRawPoints.value.length === 0 && customMarkers.value.length === 0 && waitAttempts < 15) {
      await new Promise(resolve => setTimeout(resolve, 200)); 
      waitAttempts++;
    }

    if (pendingRawPoints.value.length > 0) {
      const pointsToProcess = [...pendingRawPoints.value]
      pendingRawPoints.value = [] // 处理前清空，防止重复
      pointsToProcess.forEach(p => markPoint(p))
    }

    // 4. 处理标记点 (Markers) - 计算相邻点位
    if (meta) {
      await processMarkers(meta, props.markersData, props.url)
    }

    // 5. 准备初始标记点列表 (合并生成的点和自定义的点)
    const initialMarkers = [...generatedMarkers.value, ...customMarkers.value]

    // 6. 计算球体校正参数 (Sphere Correction)
    const heading = meta?.FlightYawDegree ?? meta?.GimbalYawDegree ?? 0
    const sphereCorrection = { 
      pan: heading ? toRad(-heading) : 0 
    }

    // 7. 初始化 PhotoSphereViewer
    initPSV(viewerContainer.value, {
      panorama: finalPanoramaUrl,
      sphereCorrection,
      markers: initialMarkers,
      // 点击全景图中的标记点 (跳转热点)
      onMarkerClick: (data) => {
        if (data && data.fullUrl) {
          emit('preview-image', data.fullUrl)
        }
      },
      // 视角更新时同步指南针
      onPositionUpdated: (yaw) => {
        updateCompass(yaw)
      }
    })
    // 标记已就绪，并应用待加入的自定义标记
    psvReady.value = true
    if (pendingCustomMarkers.value.length > 0) {
      customMarkers.value = [...customMarkers.value, ...pendingCustomMarkers.value]
      pendingCustomMarkers.value = []
    }
    
    // 基础初始化完成
    psvReady.value = true
    
    // 触发视角移动（如果包含林科楼）
    const linKeLou = customMarkers.value.find(m => m.id.includes('林科楼'))
    if (linKeLou) {
      setTimeout(() => {
        viewer.value?.animate({
          yaw: linKeLou.position.yaw,
          pitch: linKeLou.position.pitch,
          zoom: 50,
          speed: 1500
        })
      }, 500)
    }
  } catch (e) {
    console.error('Failed to load panorama:', e)
  } finally {
    loading.value = false
  }
}

/**
 * 弹窗打开时的回调
 */
const initViewer = () => {
  loadAndInit()
}

/**
 * 销毁组件时的清理工作
 */
const handleClose = () => {
  destroyViewer()
  revokeBlobUrl()
  psvReady.value = false
}

// Watch URL change to reload
watch(() => props.url, () => {
  if (visible.value) {
    loadAndInit()
  }
})

const markPoint = (p: { name: string; longitude?: number; latitude?: number; AbsoluteAltitude?: number; RelativeAltitude?: number; yaw?: number; pitch?: number }) => {
  // 如果直接提供了球面坐标，则跳过地理计算
  if (p.yaw !== undefined && p.pitch !== undefined) {
    const m = {
      id: 'marker-' + p.name,
      position: { yaw: p.yaw, pitch: p.pitch },
      html: `
        <div class="custom-marker-wrapper" style="display:flex;flex-direction:column;align-items:center;cursor:pointer;animation: marker-bounce 2s infinite ease-in-out;">
          <div style="background:${p.name.includes('林科楼') ? 'linear-gradient(135deg, #1890ff 0%, #003a8c 100%)' : 'linear-gradient(135deg, #00b4d8 0%, #0077b6 100%)'};color:white;padding:8px 18px;border-radius:4px;font-weight:600;font-size:18px;white-space:nowrap;box-shadow:0 4px 12px ${p.name.includes('林科楼') ? 'rgba(24, 144, 255, 0.5)' : 'rgba(0, 180, 216, 0.5)'};border:1px solid rgba(255,255,255,0.3);backdrop-filter:blur(4px);">
            ${p.name}
          </div>
          <div style="width:2px;height:15px;background:linear-gradient(to bottom, #fff, transparent);box-shadow:0 0 8px ${p.name.includes('林科楼') ? 'rgba(24, 144, 255, 0.5)' : 'rgba(0, 180, 216, 0.5)'};"></div>
          <style>
            @keyframes marker-bounce {
              0%, 100% { transform: translateY(0); }
              50% { transform: translateY(-5px); }
            }
          </style>
        </div>
      `,
      anchor: 'bottom center',
      size: { width: 200, height: 100 },
      tooltip: {
        content: p.name,
        position: 'top center'
      },
      data: { 
        name: p.name,
        type: 'custom-spherical'
      }
    };

    if (!customMarkers.value.find(item => item.id === m.id)) {
      customMarkers.value.push(m);
    }
    return;
  }

  // 1. 如果元数据尚未就绪，先存入队列
  if (!currentMetadata.value || !currentMetadata.value.longitude) {
    if (!pendingRawPoints.value.find(item => item.name === p.name)) {
      pendingRawPoints.value.push(p);
    }
    return
  }

  const dronePos = {
    longitude: currentMetadata.value.longitude || 0,
    latitude: currentMetadata.value.latitude || 0,
    altitude: currentMetadata.value.RelativeAltitude || 0,
    heading: currentMetadata.value.FlightYawDegree || 0
  };

  // 计算球面坐标
  const pos = calculateSphericalPosition(p, dronePos)
  if (!pos) {
    console.warn(`[Panorama] 无法为 ${p.name} 计算球面坐标, 请检查 GPS 信息`, { target: p, camera: currentMetadata.value });
    return
  }
  
  // 核心修正：PSV 的 yaw 是逆时针，地理方位角 bearing 是顺时针
  // 所以我们需要取反
  const correctedYaw = -pos.yaw

  // 颜色区分：林科楼和体育馆采用科技蓝主题
    const bgColor = p.name.includes('林科楼') ? 'linear-gradient(135deg, #1890ff 0%, #003a8c 100%)' : 'linear-gradient(135deg, #00b4d8 0%, #0077b6 100%)';
    const shadowColor = p.name.includes('林科楼') ? 'rgba(24, 144, 255, 0.5)' : 'rgba(0, 180, 216, 0.5)';
    
    const m = {
      id: 'marker-' + p.name,
      position: { yaw: correctedYaw, pitch: pos.pitch }, 
      html: `
        <div class="custom-marker-wrapper" style="display:flex;flex-direction:column;align-items:center;cursor:pointer;animation: marker-bounce 2s infinite ease-in-out;">
          <div style="background:${bgColor};color:white;padding:8px 18px;border-radius:4px;font-weight:600;font-size:18px;white-space:nowrap;box-shadow:0 4px 12px ${shadowColor};border:1px solid rgba(255,255,255,0.3);backdrop-filter:blur(4px);">
            ${p.name}
          </div>
          <div style="width:2px;height:15px;background:linear-gradient(to bottom, #fff, transparent);box-shadow:0 0 8px ${shadowColor};"></div>
          <style>
            @keyframes marker-bounce {
              0%, 100% { transform: translateY(0); }
              50% { transform: translateY(-5px); }
            }
          </style>
        </div>
      `,
    anchor: 'bottom center',
    size: { width: 200, height: 100 }, // 显式提供 size 对象，解决插件报错
    zIndex: 9999,
    tooltip: {
      content: `<b style="font-size:16px">${p.name}</b><br/>高度: ${(p.RelativeAltitude ?? 90).toFixed(1)}m<br/>距离: ${pos.distance.toFixed(1)}m`,
      position: 'top center',
      className: 'custom-tooltip'
    }
  }

  // 检查是否已经存在同名标记并更新
    const index = customMarkers.value.findIndex(item => item.id === m.id)
    if (index > -1) {
      customMarkers.value[index] = m
    } else {
      customMarkers.value.push(m)
    }

    // 如果林科楼刚加入，且 Viewer 已经就绪，触发一次动画
    if (p.name.includes('林科楼') && psvReady.value && viewer.value) {
      setTimeout(() => {
        viewer.value?.animate({
          yaw: correctedYaw,
          pitch: pos.pitch,
          zoom: 50,
          speed: 1500
        })
      }, 500)
    }
  }

// 移除不再需要的 addHardcodedMarker 辅助函数

defineExpose({ markPoint })
</script>

<style lang="scss">
.panorama-full-dialog {
  background: transparent !important;
  box-shadow: none !important;
  margin: 0 auto !important;
  
  .el-dialog__header {
    display: none !important;
  }
  
  .el-dialog__body {
    padding: 0 !important;
    height: 85vh; /* 稍微留出一点空隙 */
    width: 100%;
    overflow: hidden;
    border-radius: 8px;
    background: #000;
  }
}

.panorama-modal-mask {
  background-color: rgba(0, 0, 0, 0.7) !important; /* 浅黑透明遮罩 */
}
</style>

<style scoped lang="scss">
.panorama-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  background-color: #000;
  position: relative;
  color: #fff;
}

.panorama-header {
  height: 60px;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  z-index: 10;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);

  .header-left {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .file-name {
    font-size: 18px;
    font-weight: 500;
    margin: 0;
    max-width: 300px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .tags-section {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: 12px;
    padding-left: 12px;
    border-left: 1px solid rgba(255, 255, 255, 0.2);

    .tag-item {
      background: rgba(255, 255, 255, 0.1);
      border-color: rgba(255, 255, 255, 0.2);
      color: rgba(255, 255, 255, 0.9);
      
      :deep(.el-tag__close) {
        color: rgba(255, 255, 255, 0.6);
        &:hover {
          background: rgba(255, 255, 255, 0.2);
          color: #fff;
        }
      }
    }

    .tag-input {
      width: 100px;
      :deep(.el-input__wrapper) {
        background: rgba(255, 255, 255, 0.1);
        box-shadow: none;
        border: 1px solid rgba(255, 255, 255, 0.3);
      }
      :deep(.el-input__inner) {
        color: #fff;
        &::placeholder {
          color: rgba(255, 255, 255, 0.4);
        }
      }
    }

    .add-tag-btn {
      background: rgba(255, 255, 255, 0.1);
      border: 1px dashed rgba(255, 255, 255, 0.4);
      color: rgba(255, 255, 255, 0.8);
      
      &:hover {
        background: rgba(255, 255, 255, 0.2);
        border-color: rgba(255, 255, 255, 0.8);
        color: #fff;
      }
    }
  }

  .action-btn {
    width: 32px; /* 稍微调小一点 */
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    cursor: pointer;
    transition: background 0.3s;
    font-size: 20px;

    &:hover {
      background: rgba(255, 255, 255, 0.2);
    }
  }
}

.info-overlay {
  position: absolute;
  top: 80px;
  left: 20px;
  z-index: 5;
  background: rgba(0, 0, 0, 0.5);
  padding: 10px 15px;
  border-radius: 4px;
  pointer-events: none;

  .info-row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 4px;
    font-size: 13px;
    color: rgba(255, 255, 255, 0.9);

    &:last-child {
      margin-bottom: 0;
    }
  }
}

.compass-text-overlay {
  position: absolute;
  top: 80px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 5;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  align-items: center;

  .compass-arrow {
    width: 0; 
    height: 0; 
    border-left: 6px solid transparent;
    border-right: 6px solid transparent;
    border-bottom: 8px solid white;
    margin-bottom: 2px;
    filter: drop-shadow(0 1px 2px rgba(0,0,0,0.5));
  }

  .compass-text {
    display: flex;
    align-items: center;
    gap: 6px;
    font-family: 'Arial', sans-serif;
    text-shadow: 
      -1px -1px 0 #000,  
       1px -1px 0 #000,
      -1px  1px 0 #000,
       1px  1px 0 #000;
    
    .direction {
      font-size: 20px;
      font-weight: 800;
      color: white;
      letter-spacing: 1px;
    }

    .degree {
      font-size: 20px;
      font-weight: 800;
      color: white;
    }
  }
}

.viewer-body {
  flex: 1;
  position: relative;
  overflow: hidden;

  .viewer-element {
    width: 100%;
    height: 100%;
  }

  .nav-btn {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    width: 50px;
    height: 50px;
    background: rgba(0, 0, 0, 0.4);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    z-index: 5;
    transition: all 0.3s;
    font-size: 24px;
    color: #fff;

    &:hover {
      background: rgba(0, 0, 0, 0.8);
      transform: translateY(-50%) scale(1.1);
    }

    &.prev {
      left: 20px;
    }

    &.next {
      right: 20px;
    }
  }
}

.normal-image-container {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  
  .normal-image {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    cursor: grab;
    user-select: none;
    transition: transform 0.1s ease-out; /* 平滑过渡 */
    
    &:active {
      cursor: grabbing;
    }
  }

  .video-preview-element {
    max-width: 100%;
    max-height: 100%;
    outline: none;
    box-shadow: 0 0 20px rgba(0, 0, 0, 0.3);
  }
}

.loading-container {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #fff;
  
  .loading-spinner {
    width: 40px;
    height: 40px;
    border: 3px solid rgba(255, 255, 255, 0.3);
    border-radius: 50%;
    border-top-color: #fff;
    animation: spin 1s ease-in-out infinite;
    margin-bottom: 10px;
  }
  
  .loading-text {
    font-size: 14px;
    opacity: 0.8;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.rotate-controls {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 20px;
  z-index: 10;
  
  .control-btn {
    width: 40px;
    height: 40px;
    background: rgba(0, 0, 0, 0.6);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
    border: 1px solid rgba(255, 255, 255, 0.3);
    
    &:hover {
      background: rgba(0, 0, 0, 0.8);
      transform: scale(1.1);
      border-color: rgba(255, 255, 255, 0.8);
    }
    
    :deep(.el-icon) {
      color: white;
      font-size: 20px;
    }
  }
}

.pano-controls {
  position: absolute;
  bottom: 20px;
  right: 20px;
  z-index: 10;
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;

  .control-group {
    background: white;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    overflow: hidden;
    
    &.vertical {
      display: flex;
      flex-direction: column;
    }

    .control-btn {
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #333;
      transition: background 0.2s;

      &:hover {
        background: #f0f0f0;
      }
      
      &:active {
        background: #e0e0e0;
      }

      :deep(.el-icon) {
        font-size: 18px;
        font-weight: bold;
      }
    }

    .divider {
      height: 1px;
      background: #eee;
      margin: 0 4px;
    }
  }
}

.panorama-footer {
  height: 100px;
  background: rgba(0, 0, 0, 0.8);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  z-index: 10;
  overflow-x: auto;
  overflow-y: hidden;
  
  /* 性能优化关键：强制提升为合成层，避免与 WebGL Canvas 发生混合重绘 */
  transform: translateZ(0); 
  will-change: transform; 

  /* Hide scrollbar */
  &::-webkit-scrollbar {
    height: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.2);
    border-radius: 3px;
  }

  .thumbnails-wrapper {
    display: flex;
    padding: 0 20px;
    gap: 12px;
  }

  .thumbnail-item {
    width: 120px;
    height: 80px;
    flex-shrink: 0;
    cursor: pointer;
    border-radius: 4px;
    overflow: hidden;
    position: relative;
    
    /* 移除之前的 border 和 transition，改用伪元素实现高性能高亮 */
    /* border: 2px solid transparent; */
    /* transition: all 0.2s; */
    
    /* 容器本身不需要过渡，内容稳定 */
    background: #000;

    .thumb-img {
      width: 100%;
      height: 100%;
      background-size: cover;
      background-position: center;
      /* 图片本身不响应鼠标事件，减少重绘 */
      pointer-events: none;
    }

    .thumb-name {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      background: rgba(0, 0, 0, 0.6);
      font-size: 10px;
      padding: 2px 4px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      text-align: center;
      color: #fff;
      pointer-events: none;
    }

    /* 使用伪元素做高亮边框，性能极高 */
    &::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      border: 2px solid #409eff;
      border-radius: 4px;
      opacity: 0; /* 默认不可见 */
      transition: opacity 0.2s ease;
      pointer-events: none;
    }

    &:hover::after {
      border-color: rgba(255, 255, 255, 0.8);
      opacity: 1;
    }

    &.active::after {
      border-color: #409eff;
      opacity: 1;
      box-shadow: inset 0 0 8px rgba(64, 158, 255, 0.5);
    }
  }
}
</style>
