import { ref } from 'vue'
import { parseImageData, calculateSphericalPosition } from '@/utils/panorama'
import type { PanoramaMarker } from '../types'

/**
 * Hook: 全景图标记点逻辑管理
 * 负责处理周围点位数据，计算它们在全景图中的球面坐标，并生成 Marker 配置
 */
export function usePanoramaMarkers() {
  // 最终生成的 Marker 配置数组，供 PhotoSphereViewer 使用
  const generatedMarkers = ref<any[]>([])

  // 存储待处理的缩略图队列
  const thumbnailQueue = ref<string[]>([])
  // 存储已生成的缩略图 Blob URL (url -> blobUrl)
  const cachedThumbnails = ref<Map<string, string>>(new Map())

  // 暴露给外部组件使用 (例如底部略缩图栏)
  const getThumbnailUrl = (originalUrl: string) => {
    return cachedThumbnails.value.get(originalUrl) || originalUrl
  }

  /**
   * 生成唯一的 DOM ID
   */
  const getMarkerId = (url: string) => {
    // 简单的 hash 替代方案，移除特殊字符
    return 'marker-thumb-' + url.replace(/[^a-zA-Z0-9]/g, '').slice(-10) + '-' + Math.random().toString(36).slice(2, 6)
  }

  /**
   * 辅助函数：生成 Marker 的 HTML 结构
   * 策略：
   * 1. 初始状态显示默认图标 (性能最优)
   * 2. 生成一个唯一的 ID
   * 3. 将 URL 加入队列，异步下载并压缩成小图
   * 4. 压缩完成后直接操作 DOM 替换背景，实现"画中画"且不卡顿
   */
  const createMarkerHtml = (point: PanoramaMarker) => {
    const elementId = getMarkerId(point.url)
    
    // 如果已经有缓存的缩略图，直接使用
    const cachedUrl = cachedThumbnails.value.get(point.url)
    const bgStyle = cachedUrl 
      ? `background-image: url('${cachedUrl}');` 
      : `background-color: rgba(0,0,0,0.6);` // 默认黑底

    // 将该 URL 加入待处理队列 (如果没有缓存)
    if (!cachedUrl && !thumbnailQueue.value.includes(point.url)) {
      thumbnailQueue.value.push(point.url)
      // 尝试启动处理队列
      setTimeout(() => processThumbnailQueue(), 0)
    }

    return `
      <div class="custom-marker" style="display: flex; flex-direction: column; align-items: center; cursor: pointer;">
        <!-- 缩略图容器 -->
        <div id="${elementId}" data-original-url="${point.url}" style="
          width: 60px;
          height: 45px;
          border: 2px solid white;
          border-radius: 4px;
          ${bgStyle}
          background-size: cover;
          background-position: center;
          box-shadow: 0 2px 6px rgba(0,0,0,0.5);
          transition: transform 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          ${!cachedUrl ? '<div style="width: 8px; height: 8px; background: white; border-radius: 50%; opacity: 0.5;"></div>' : ''}
        </div>
        <!-- 倒三角箭头 -->
        <div style="
          width: 0; 
          height: 0; 
          border-left: 6px solid transparent;
          border-right: 6px solid transparent;
          border-top: 6px solid white;
          margin-top: -1px;
        "></div>
      </div>
    `
  }

  /**
   * 异步处理缩略图队列
   * 每次处理一张，避免阻塞主线程
   */
  const processThumbnailQueue = async () => {
    // 检查是否有正在进行的请求，避免并发
    if (thumbnailQueue.value.length === 0) return

    // 暂停机制：如果全景图正在拖拽（这里无法直接感知，但可以通过降低频率来缓解）
    // 我们强制增加一个较长的间隔，比如 500ms 处理一张，给渲染线程留足时间
    
    const url = thumbnailQueue.value.shift() // 取出第一个
    if (!url) return

    try {
      // 1. 加载大图 - 这一步其实最耗网速和解码资源
      // 优化：我们可以尝试只加载图片头部信息？不行，Canvas 需要完整图片。
      // 优化：使用 ImageBitmap (如果浏览器支持)，它是异步解码的，不会阻塞主线程
      
      let imageSource: ImageBitmap | HTMLImageElement

      if (typeof window.createImageBitmap === 'function') {
        // 现代浏览器方案：后台线程解码，不卡顿
        const blob = await fetch(url).then(r => r.blob())
        imageSource = await createImageBitmap(blob)
      } else {
        // 降级方案
        const img = new Image()
        img.crossOrigin = 'Anonymous'
        await new Promise((resolve, reject) => {
          img.onload = resolve
          img.onerror = reject
          img.src = url
        })
        imageSource = img
      }

      // 2. Canvas 压缩 (生成 60x45 的微型图)
      const canvas = document.createElement('canvas')
      canvas.width = 120 
      canvas.height = 90
      const ctx = canvas.getContext('2d')
      
      if (ctx) {
        ctx.drawImage(imageSource as any, 0, 0, canvas.width, canvas.height)
        
        // 3. 导出 Blob
        canvas.toBlob((blob) => {
          if (blob) {
            const blobUrl = URL.createObjectURL(blob)
            cachedThumbnails.value.set(url, blobUrl)
            
            // 4. 更新 DOM
            // 使用 requestAnimationFrame 确保在下一帧空闲时更新，避免强制回流
            requestAnimationFrame(() => {
              const targets = document.querySelectorAll(`div[data-original-url="${url}"]`)
              targets.forEach((el: any) => {
                 el.style.backgroundImage = `url('${blobUrl}')`
                 el.innerHTML = ''
              })
            })
          }
          
          // 显式释放 ImageBitmap 内存
          if (imageSource instanceof ImageBitmap) {
            imageSource.close()
          }

          // 关键调整：大幅增加处理间隔！
          // 从 100ms 增加到 1000ms (1秒一张)，彻底让出主线程给全景图渲染
          setTimeout(processThumbnailQueue, 1000)
        }, 'image/jpeg', 0.8)
      } else {
        setTimeout(processThumbnailQueue, 1000)
      }
    } catch (e) {
      console.warn('Thumbnail generation failed for:', url)
      setTimeout(processThumbnailQueue, 1000)
    }
  }

  /**
   * 辅助函数：生成 Tooltip 内容
   * 创建一个包含经纬度、海拔等详细信息的悬浮提示框
   */
  const createTooltipContent = (point: PanoramaMarker) => {
    return `
      <div style="text-align: left; font-family: monospace;">
        <div style="font-weight: bold; font-size: 14px; margin-bottom: 4px; border-bottom: 1px solid rgba(255,255,255,0.2); padding-bottom: 4px;">${point.name}</div>
        <div>经度: ${(point.longitude || 0).toFixed(6)}</div>
        <div>纬度: ${(point.latitude || 0).toFixed(6)}</div>
        <div>海拔: ${(point.AbsoluteAltitude || 0).toFixed(1)}米</div>
        <div>相对高: ${(point.RelativeAltitude || 0).toFixed(1)}米</div>
      </div>
    `
  }

  /**
   * 核心函数：处理并生成 Markers 配置
   * 遍历所有点位，计算其相对于当前相机的偏航角(Yaw)和俯仰角(Pitch)
   * 
   * @param currentCameraData 当前全景图的相机数据（作为原点）
   * @param markersData 待展示的其他点位数据（支持 URL 字符串数组 或 预处理好的对象数组）
   * @param currentUrl 当前全景图的 URL（用于在列表中过滤掉自己）
   */
  const processMarkers = async (
    currentCameraData: PanoramaMarker, 
    markersData: (string | PanoramaMarker)[], 
    currentUrl: string
  ) => {
    const markerPoints: any[] = []

    if (!currentCameraData || !markersData || markersData.length === 0) {
      generatedMarkers.value = []
      return
    }

    // 重置队列（如果不希望重置，可以保留，但为了防止内存无限增长，建议每次 processMarkers 时清理不需要的）
    // 这里我们保留 cachedThumbnails 以便复用，但清空队列
    thumbnailQueue.value = []
    
    for (const item of markersData) {
      let pointData: PanoramaMarker | null = null
      let itemUrl = ''

      try {
        if (typeof item === 'string') {
          // 目前: 传入的是 URL 字符串
          // 需要前端主动去下载并解析 EXIF 信息
          itemUrl = item
          // 跳过当前正在显示的全景图
          if (itemUrl === currentUrl) continue
          
          const parsed = await parseImageData(itemUrl)
          if (parsed) pointData = parsed as PanoramaMarker
        } else {
          // 情况 2: 传入的是已包含元数据的对象 (后端直传)
          // 直接使用，无需解析，性能更高
          itemUrl = item.url
          if (itemUrl === currentUrl) continue
          
          pointData = { ...item }
          // 确保 name 存在，用于生成唯一 ID
          if (!pointData.name && itemUrl) {
            pointData.name = itemUrl.split('/').pop()
          }
        }

        // 只有当点位包含有效的经纬度时才进行计算
        if (pointData && pointData.latitude && pointData.longitude) {
          // 调用工具函数计算球面坐标
          const pos = calculateSphericalPosition(pointData, currentCameraData)
          if (pos) {
            markerPoints.push({
              ...pointData,
              ...pos // 包含 yaw, pitch, distance
            })
          }
        }
      } catch (err) {
        // ignore
      }
    }

    // 将计算好的点位映射为 PSV 插件需要的配置格式
    generatedMarkers.value = markerPoints.map(point => ({
      id: 'marker-' + point.name,
      position: { yaw: point.yaw, pitch: point.pitch },
      data: { fullUrl: point.url }, // 存储完整 URL 以便点击事件调用
      tooltip: {
        content: createTooltipContent(point)
      },
      html: createMarkerHtml(point),
      anchor: 'bottom center', // 图标锚点设为底部中心（即箭头尖端）
      size: { width: 70, height: 60 },
      style: {
        zIndex: 100 // 确保图标显示在最上层
      }
    }))
  }

  return {
    generatedMarkers,
    processMarkers,
    getThumbnailUrl // 导出
  }
}
