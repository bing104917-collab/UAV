import { shallowRef, onBeforeUnmount } from 'vue'
import { Viewer } from '@photo-sphere-viewer/core'
import { MarkersPlugin } from '@photo-sphere-viewer/markers-plugin'
import '@photo-sphere-viewer/core/index.css'
import '@photo-sphere-viewer/markers-plugin/index.css'
import type { SphereCorrection } from '../types'

/**
 * Hook: PhotoSphereViewer 实例管理
 * 负责全景图查看器的初始化、销毁、事件监听及插件配置
 */
export function usePhotoSphereViewer() {
  // 使用 shallowRef 存储 Viewer 实例，避免 Vue 对其进行深层响应式代理，提高性能
  const viewer = shallowRef<Viewer | null>(null)

  /**
   * 初始化 Viewer
   * @param container DOM 容器元素
   * @param options 配置选项
   */
  const initViewer = (
    container: HTMLElement, 
    options: {
      panorama: string, // 全景图 URL
      sphereCorrection?: SphereCorrection, // 球面校正参数（用于正北对齐）
      markers?: any[], // 初始标记点列表
      onMarkerClick?: (data: any) => void, // 标记点点击回调
      onPositionUpdated?: (yaw: number) => void // 视角变化回调（用于驱动指南针）
    }
  ) => {
    // 确保在初始化前清理旧实例，防止内存泄漏
    destroyViewer()

    const { panorama, sphereCorrection, markers, onMarkerClick, onPositionUpdated } = options

    // 创建新的 Viewer 实例
    viewer.value = new Viewer({
      container,
      panorama,
      caption: '', // 禁用默认标题栏，保持 UI 简洁
      loadingTxt: '加载中...',
      touchmoveTwoFingers: true, // 移动端需要双指拖动
      mousewheel: true, // 允许滚轮缩放
      sphereCorrection, // 应用正北校正
      plugins: [
        [MarkersPlugin, {
          markers: markers || [] // 注入标记点
        }]
      ],
      navbar: false, // 彻底禁用默认底部导航栏，使用自定义 UI
    })

    // 绑定标记点点击事件
    if (onMarkerClick) {
      const markersPlugin = viewer.value.getPlugin(MarkersPlugin) as any
      markersPlugin.addEventListener('select-marker', (e: any) => {
        onMarkerClick(e.marker.data)
      })
    }

    // 绑定视角更新事件（用于实时更新指南针角度）
    if (onPositionUpdated) {
      viewer.value.addEventListener('position-updated', (e: any) => {
        onPositionUpdated(e.position.yaw)
      })
    }

    // --- 性能优化：解决鼠标移出窗口卡顿问题 ---
    // [已注释] setPointerCapture 会导致 Marker 点击事件失效 (target 被重定向到容器)
    // 且可能影响其他 UI 交互。鉴于我们已经通过节流和缩略图优化解决了核心卡顿，
    // 这里先移除激进的事件捕获逻辑，优先保证交互功能正常。
    
    /*
    const psvContainer = container.querySelector('.psv-container') as HTMLElement
    if (psvContainer) {
      psvContainer.addEventListener('pointerdown', (e) => {
        // 只捕获左键 (button 0)
        if (e.isPrimary && e.button === 0) {
          try {
            psvContainer.setPointerCapture(e.pointerId)
          } catch (err) {
            // 某些旧浏览器可能不支持
          }
        }
      }, { passive: true })

      psvContainer.addEventListener('pointerup', (e) => {
        if (e.isPrimary) {
          try {
            if (psvContainer.hasPointerCapture(e.pointerId)) {
              psvContainer.releasePointerCapture(e.pointerId)
            }
          } catch (err) {}
        }
      }, { passive: true })
    }
    */
  }

  /**
   * 销毁 Viewer 并释放资源
   * 包含深度清理逻辑，防止 WebGL 上下文泄漏
   */
  const destroyViewer = () => {
    if (viewer.value) {
      // 尝试获取 Three.js 的 renderer 并强制清理上下文
      // 虽然 PSV 的 destroy 应该处理这个，但手动清理更保险，防止显存溢出
      try {
        const psv = viewer.value as any
        if (psv.renderer) {
          psv.renderer.dispose()
          // 强制丢失 WebGL 上下文，彻底释放显存
          const gl = psv.renderer.getContext()
          if (gl && gl.getExtension('WEBGL_lose_context')) {
            gl.getExtension('WEBGL_lose_context').loseContext()
          }
        }
      } catch (e) {
        // ignore
      }

      viewer.value.destroy()
      viewer.value = null
    }
  }

  /**
   * 放大视角
   */
  const zoomIn = () => {
    if (viewer.value) {
      const currentZoom = viewer.value.getZoomLevel()
      const newZoom = Math.min(currentZoom + 10, 100)
      
      viewer.value.animate({
        zoom: newZoom,
        speed: 200,
      })
    }
  }

  /**
   * 缩小视角
   */
  const zoomOut = () => {
    if (viewer.value) {
      const currentZoom = viewer.value.getZoomLevel()
      const newZoom = Math.max(currentZoom - 10, 0)
      console.log('Zoom Out:', currentZoom, '->', newZoom)

      viewer.value.animate({
        zoom: newZoom,
        speed: 200,
      })
    }
  }

  /**
   * 切换全屏模式
   */
  const toggleFullscreen = () => {
    if (viewer.value) {
      viewer.value.toggleFullscreen()
    }
  }

  /**
   * 动态更新标记点列表
   */
  const updateMarkers = (markers: any[]) => {
    if (viewer.value) {
      try {
        const markersPlugin = viewer.value.getPlugin(MarkersPlugin) as any
        if (!markersPlugin) {
          console.error('[PSV] 找不到 MarkersPlugin 插件，请检查初始化配置');
          return
        }

        console.log(`[PSV] 准备更新标记点, 目标数量: ${markers.length}`, markers.map(m => ({ id: m.id, pos: m.position })));

        // 优先使用 setMarkers 直接替换全量列表
        if (typeof markersPlugin.setMarkers === 'function') {
          markersPlugin.setMarkers(markers)
          console.log('[PSV] setMarkers 调用完成，当前插件内标记总数:', markersPlugin.getMarkers()?.length);
        } else {
          // 降级处理
          console.log('[PSV] setMarkers 不可用，正在逐个添加...');
          markers.forEach(m => {
            try {
              if (markersPlugin.getMarker(m.id)) {
                markersPlugin.removeMarker(m.id)
              }
              markersPlugin.addMarker(m)
            } catch (err) {
              console.warn(`[PSV] 标记点 ${m.id} 添加失败:`, err)
            }
          })
        }
      } catch (globalErr) {
        console.error('[PSV] 更新标记点列表失败:', globalErr)
      }
    } else {
      console.warn('[PSV] Viewer 尚未就绪，无法更新标记点');
    }
  }

  // 组件卸载时自动销毁
  onBeforeUnmount(() => {
    destroyViewer()
  })

  return {
    viewer,
    initViewer,
    destroyViewer,
    updateMarkers,
    zoomIn,
    zoomOut,
    toggleFullscreen
  }
}
