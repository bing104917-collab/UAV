<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { Loading, ArrowRight, Folder, VideoPlay, Refresh, Key, Document, View, ArrowLeft, Download, Close, ZoomIn, ZoomOut, RefreshLeft, RefreshRight } from '@element-plus/icons-vue'
import { Icon } from '@/components/Icon'
import { MediaApi } from '@/api/tongbei/media'
import * as ConfigApi from '@/api/infra/config'
import { useMessage } from '@/hooks/web/useMessage'
import { fileSizeFormatter } from '@/utils'
import { formatDate } from '@/utils/formatTime'

import { useGlobalWebSocket } from '@/hooks/useGlobalWebSocket'

defineOptions({ name: 'Share' })

const route = useRoute()
const message = useMessage()

// 状态控制
const loading = ref(true)
const shareId = ref(route.query.shareId as string || '')
const fileId = ref(route.query.id as string || route.params.id as string || '')
const workspaceId = ref(route.query.workspaceId as string || '')
const password = ref('')
const shareToken = ref('')
const isAuthorized = ref(false)
const needPassword = ref(false)
const errorMsg = ref('')
const iotUrl = ref(localStorage.getItem('iotUrl') || '')
const debugEnabled = computed(() => String(route.query.debug ?? '') === '1')
const debugInfo = ref<any>(null)

const getIotUrl = async () => { 
  try {
    // 尝试获取配置，使用 silent: true 避免未登录时的弹窗
    const res = await ConfigApi.getConfigKey('minioIot', true).catch(() => null)
    
    const data = typeof res === 'string' ? res : (res?.value || res?.data || '')
    if (data && data.length > 0) {
      iotUrl.value = data
      localStorage.setItem('iotUrl', iotUrl.value)
    } else {
      // 如果获取不到，尝试从 localStorage 恢复
      const saved = localStorage.getItem('iotUrl')
      if (saved) {
        iotUrl.value = saved
      } else {
        // 如果都没有，尝试从当前访问的 origin 推断
        try {
          const url = new URL(window.location.origin)
          // 🔍 针对用户特定环境的特殊处理：如果是在 192.168.31.100 环境且接口不通，强制指向外网 MinIO
          if (url.hostname === '192.168.31.100') {
            iotUrl.value = 'http://202.118.219.82:9000'
          } else {
            iotUrl.value = `${url.protocol}//${url.hostname}:9000`
          }
        } catch (e) {
          iotUrl.value = ''
        }
      }
    }
  } catch (e) {
  }
}

// 数据
const rootItems = ref<any[]>([])
const currentFolderItems = ref<any[]>([])
const breadcrumbs = ref<any[]>([{ name: '全部文件', id: 0 }])
const currentParentId = ref<number | string>(0)

const handleImageError = (e: Event, item: any) => {
  const target = e.target as HTMLImageElement
  if (!target || target.getAttribute('data-tried-fallback')) return
  
  const originalUrl = target.src
  target.setAttribute('data-tried-fallback', 'true')
  console.warn('Image load failed, trying fallbacks for:', originalUrl)

  if (!item) return
  const origin = window.location.origin
  const rawKey = (item.objectKey || '').replace(/^\//, '')
  const id = pickId(item)
  
  if (!rawKey && !id) {
    target.style.display = 'none'
    return
  }

  // 统一提取 pureKey (不含 tongbei/)
  const bucketPrefix = 'tongbei/'
  const pureKey = rawKey.startsWith(bucketPrefix) ? rawKey.substring(bucketPrefix.length) : rawKey

  // 定义一系列可能的备选路径
  const fallbacks = [
    // 0. 优先尝试 minioIot 配置拼接 objectKey (用户反馈的正确路径: prefix + /tongbei/ + pureKey)
    iotUrl.value ? `${iotUrl.value.replace(/\/$/, '')}/tongbei/${pureKey}` : '',
    // 0.1 尝试使用 localStorage 中的备份
    localStorage.getItem('iotUrl') ? `${localStorage.getItem('iotUrl')!.replace(/\/$/, '')}/tongbei/${pureKey}` : '',
    // 1. 优先尝试后端文件接口转发 (根据用户反馈：使用 id 而不是 key，且带上 shareId 和 Share-Token)
    id ? `${origin}${import.meta.env.VITE_API_URL || '/admin-api'}/infra/file/get/${id}?shareId=${shareId.value}&share_id=${shareId.value}&Share-Token=${shareToken.value}` : '',
    // 2. 尝试使用当前域名的代理路径 (Nginx /tongbei/ 转发，使用 key)
    `${origin}/tongbei/${pureKey}`,
    // 3. 尝试使用当前域名的 9000 端口 (MinIO 直接访问，使用 key)
    `${origin.replace(/:\d+$/, '')}:9000/tongbei/${pureKey}`,
    // 4. 尝试后端文件接口转发 (使用全局 shareId 作为标识符)
    `${origin}${import.meta.env.VITE_API_URL || '/admin-api'}/infra/file/get/${shareId.value}?Share-Token=${shareToken.value}`,
    // 5. 尝试带上 Share-Token 的后端转发 (使用 pureKey)
    `${origin}${import.meta.env.VITE_API_URL || '/admin-api'}/infra/file/get/${pureKey}?Share-Token=${shareToken.value}&shareId=${shareId.value}&share_id=${shareId.value}`,
    // 6. 尝试 HTTPS 强制 (如果当前是 HTTPS)
    origin.startsWith('https') ? `${origin.replace('https', 'http')}:9000/${bucketPrefix}${pureKey}` : '',
    // 7. 最后的兜底：不带 token 的后端转发 (使用 pureKey)
    `${origin}${import.meta.env.VITE_API_URL || '/admin-api'}/infra/file/get/${pureKey}`
  ].filter(v => v && v !== originalUrl)

  let retryIndex = 0
  const tryNext = () => {
    if (retryIndex < fallbacks.length) {
      const nextUrl = fallbacks[retryIndex++]
      // 跳过已经尝试过的 URL
      if (nextUrl === originalUrl) {
        tryNext()
        return
      }
      
      const img = new Image()
      img.onload = () => {
        target.src = nextUrl
        target.style.display = ''
      }
      img.onerror = () => {
        tryNext()
      }
      img.src = nextUrl
    } else {
      console.error('All image fallbacks failed for:', rawKey)
      target.style.display = 'none'
      const parent = target.parentElement
      if (parent && !parent.querySelector('.error-placeholder')) {
        const div = document.createElement('div')
        div.className = 'error-placeholder flex flex-col items-center justify-center text-red-400 absolute inset-0 bg-gray-50'
        div.innerHTML = '<i class="el-icon" style="font-size: 32px;"><svg viewBox="0 0 1024 1024"><path fill="currentColor" d="M160 160v640h704V160H160zm-32-64h768a32 32 0 0 1 32 32v704a32 32 0 0 1-32 32H128a32 32 0 0 1-32-32V128a32 32 0 0 1 32-32z"></path><path fill="currentColor" d="M608 448a64 64 0 1 0 0-128 64 64 0 0 0 0 128zm0 64a128 128 0 1 1 0-256 128 128 0 0 1 0 256z"></path><path fill="currentColor" d="m192 832 192-352 160 192 192-288 160 448H192z"></path></svg></i><span style="font-size: 10px;">加载失败</span>'
        parent.appendChild(div)
      }
    }
  }

  tryNext()
}

// 预览控制
const previewVisible = ref(false)
const previewFile = ref<any>(null)
const scale = ref(1)
const rotate = ref(0)
const isFullScreen = ref(false)
const isPseudoFullScreen = ref(false) // 用于移动端 iOS 等不支持原生全屏的情况
const position = ref({ x: 0, y: 0 })
const isDragging = ref(false)
const startPos = ref({ x: 0, y: 0 })
const imageViewerRef = ref<HTMLElement | null>(null)

// 获取分享信息
const pickId = (item: any): number | string | undefined => {
  const id =
    item?.id ??
    item?.fileId ??
    item?.file_id ??
    item?.mediaId ??
    item?.media_id ??
    item?.shareId ??
    item?.share_id ??
    item?.bizId ??
    item?.biz_id
  if (id === undefined || id === null || id === '') {
    return undefined
  }
  return id
}

const normalizeItem = (item: any) => {
  const fileType = item?.fileType ?? item?.filetype
  const fileName = String(item?.fileName ?? item?.name ?? '')
  const id = pickId(item)
  let isFolder =
    item?.isFolder === true ||
    item?.isFolder === 1 ||
    item?.isFolder == 1 ||
    item?.type === 'folder' ||
    item?.fileType === 'folder' ||
    item?.file_type === 'folder' ||
    fileType === 1 ||
    fileType === '1' ||
    item?.file_type === 1 ||
    item?.file_type === '1' ||
    (fileName !== '' && !fileName.includes('.'))

  if (isFolder && fileName.includes('.')) {
    const ext = fileName.substring(fileName.lastIndexOf('.') + 1).toLowerCase()
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'mp4', 'mov', 'avi', 'mkv', 'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'zip', 'rar', '7z', 'txt'].includes(ext)) {
      isFolder = false
    }
  }

  // 优化 URL 构造逻辑
  let url = ''

  // 统一提取 rawKey (带 tongbei/ 前缀) 和 pureKey (不带 tongbei/ 前缀)
  const rawKey = (item.objectKey || '').replace(/^\//, '')
  const bucketPrefix = 'tongbei/'
  const pureKey = rawKey.startsWith(bucketPrefix) ? rawKey.substring(bucketPrefix.length) : rawKey

  // 1. 优先使用 minioIot 配置拼接 objectKey (用户反馈：prefix + /tongbei/ + pureKey)
  const configBaseUrl = (iotUrl.value || localStorage.getItem('iotUrl') || '').replace(/\/$/, '')
  if (configBaseUrl && pureKey) {
    url = `${configBaseUrl}/tongbei/${pureKey}`
  }

  // 2. 如果配置不可用，才使用原有的 url
  if (!url) {
    url = item?.url || ''
  }
  
  // 3. 修正协议和内网 IP 问题
  const currentOrigin = window.location.origin
  const currentProtocol = window.location.protocol
  const isInternalIp = (ip: string) => /^(10\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.|127\.0\.0\.1|localhost)/.test(ip)
  
  if (url && url.startsWith('http')) {
    try {
      const u = new URL(url)
      
      // 如果当前是 HTTPS，强制将图片也转为 HTTPS（或者保持原样，但通常后端配置应统一）
      // 这里我们优先修复内网 IP 访问问题
      if (isInternalIp(u.hostname) && !currentOrigin.includes(u.hostname)) {
        const baseHost = currentOrigin.replace(/:\d+$/, '').replace(/^https?:\/\//, '')
        url = `${currentProtocol}//${baseHost}:9000${u.pathname}${u.search}`
      } else if (currentProtocol === 'https:' && u.protocol === 'http:') {
        // 修复 Mixed Content 风险：如果页面是 HTTPS，尝试将资源也转为 HTTPS
        // 注意：这取决于后端 MinIO 是否支持 HTTPS，但通常这是必要的
        // url = url.replace('http:', 'https:') 
      }
    } catch (e) {
      console.warn('Failed to parse item url:', url)
    }
  }

  // 4. 如果还是没有 url，尝试最后的兜底（当前域名代理）
  if (!url && rawKey) {
    url = `/${rawKey.startsWith('/') ? rawKey.substring(1) : rawKey}`
  }
  

  // 5. 如果 url 是相对路径，补全它
  if (url && url.startsWith('/') && !url.startsWith('//')) {
    const base = currentOrigin.replace(/\/$/, '')
    url = base + url
  }

  return {
    ...item,
    id,
    fileType,
    isFolder,
    formattedSize: item?.size ? fileSizeFormatter(null, null, item.size) : '--',
    formattedTime: item?.createTime ? formatDate(item.createTime) : '--',
    url
  }
}

const extractItems = (raw: any): { folder?: any; items: any[]; nestedKey?: string } => {
  if (Array.isArray(raw)) return { items: raw }
  if (!raw || typeof raw !== 'object') return { items: [] }

  // 针对最新的 HttpResultResponse 结构进行优化：
  // 如果 code 为 0 且存在 data，且 data 是对象，我们需要在 data 中寻找列表
  let dataObj = raw
  if (raw.code === 0 && raw.data && typeof raw.data === 'object') {
    dataObj = raw.data
    // 如果 data 本身就是数组，直接返回
    if (Array.isArray(dataObj)) return { items: dataObj }
  }

  const candidates: Array<[string, any]> = [
    ['list', dataObj.list],
    ['rows', dataObj.rows],
    ['children', dataObj.children],
    ['childList', dataObj.childList],
    ['files', dataObj.files],
    ['fileList', dataObj.fileList],
    ['records', dataObj.records],
    ['pageRecords', dataObj.page?.records], // 适配 page.records 结构
    ['result', dataObj.result],
    ['data', dataObj.data]
  ]
  const nested = candidates.find(([, v]) => Array.isArray(v))
  if (nested) return { folder: dataObj, items: nested[1], nestedKey: nested[0] }
  
  // 如果没找到数组，但 dataObj 本身不是原始响应对象，尝试将 dataObj 作为单条数据返回
  if (dataObj !== raw) return { items: [dataObj] }
  return { items: [raw] }
}

const fetchRootItems = async () => {
  if (shareToken.value) {
    try {
        const res = await MediaApi.getShareFileList({
          id: fileId.value || undefined,
          parentId: 0,
          page: 1,
          pageSize: 1000,
          shareToken: shareToken.value,
          shareId: shareId.value || undefined,
          workspaceId: workspaceId.value || undefined,
          silent: true
        })
      const extracted = extractItems(res)
      
      // 处理面包屑 (兼容 res.data.breadcrumbs 或 res.breadcrumbs)
      const dataObj = res.code === 0 ? res.data : res
      const rawBreadcrumbs = dataObj?.breadcrumbs || []
      if (rawBreadcrumbs.length > 0) {
        breadcrumbs.value = [
          { id: 0, name: '全部文件' },
          ...rawBreadcrumbs.map((b: any) => ({
            id: b.id || b.fileId,
            name: b.fileName || b.name
          }))
        ]
      } else {
        // 如果是文件夹分享，尝试从响应中获取文件夹名称作为根面包屑
        const folderInfo = dataObj?.folder || dataObj
        if (folderInfo && (folderInfo.id || folderInfo.fileId)) {
          breadcrumbs.value = [{ 
            id: folderInfo.id || folderInfo.fileId, 
            name: folderInfo.fileName || folderInfo.name || '全部文件' 
          }]
        }
      }

      const items = extracted.items.map(normalizeItem).filter((it) => it && it.id !== undefined)
      rootItems.value = items
      if (debugEnabled.value) debugInfo.value = { tried: 'fetchRootItems(shareToken)', itemsCount: rootItems.value.length }
      return
    } catch (e: any) {
      console.warn('ShareToken fetchRoot failed', e)
      // 如果是鉴权错误且有提取码，可能 token 失效
      if (e.response?.status === 401 || e.code === 401) {
        shareToken.value = ''
        localStorage.removeItem(`shareToken_${shareId.value}`)
        needPassword.value = true
        throw e // 抛出异常让外层处理
      }
    }
  }

  const res = await MediaApi.getShareMedia({
    id: fileId.value,
    password: password.value,
    parentId: 0,
    workspaceId: workspaceId.value,
    shareToken: shareToken.value, // 传入 shareToken
    silent: true
  })

  const extracted = extractItems(res)
  const normalizedFromFolder = extracted.folder ? normalizeItem(extracted.folder) : null
  
  // 如果提取到了 folder 且它是个文件夹，且有子项，说明这是一个文件夹分享，直接显示内容
  if (normalizedFromFolder?.isFolder && extracted.items.length > 0) {
    const items = extracted.items.map(normalizeItem).filter((it) => it && it.id !== undefined)
    rootItems.value = items
    
    // 如果有文件夹名字，更新面包屑
    if (normalizedFromFolder.name) {
      breadcrumbs.value = [{ name: normalizedFromFolder.name, id: normalizedFromFolder.id }]
    }
    
    if (debugEnabled.value) debugInfo.value = { tried: 'fetchRootItems(folderContents)', nestedKey: extracted.nestedKey, itemsCount: rootItems.value.length }
    return
  }

  if (normalizedFromFolder?.id !== undefined) {
    rootItems.value = [normalizedFromFolder]
    if (debugEnabled.value) debugInfo.value = { tried: 'fetchRootItems(folder)', nestedKey: extracted.nestedKey, itemsCount: rootItems.value.length }
    return
  }

  const items = extracted.items.map(normalizeItem).filter((it) => it && it.id !== undefined)
  rootItems.value = items
  if (debugEnabled.value) debugInfo.value = { tried: 'fetchRootItems(items)', nestedKey: extracted.nestedKey, itemsCount: rootItems.value.length }
}

const fetchFolderItemsByNormalApi = async (parentId: number | string) => {
  if (!workspaceId.value) throw new Error('missing workspaceId')
  const resp = await MediaApi.getMediaFilePage({
    groupId: workspaceId.value,
    parentId,
    page: 1,
    pageSize: 2000,
    silent: true // 分享页静默获取，失败则走分享 API
  })
  const list = Array.isArray(resp?.list) ? resp.list : []
  return list.map(normalizeItem).filter((it) => it && it.id !== undefined)
}

const fetchFolderItemsByShareApi = async (parentId: number | string) => {
  const rootId = fileId.value || shareId.value
  const tryFetch = async (id: string | number, pid: number | string) => {
    const res = await MediaApi.getShareMedia({
      id,
      password: password.value,
      parentId: pid,
      workspaceId: workspaceId.value || undefined,
      shareId: shareId.value || undefined,
      shareToken: shareToken.value, // 传入 shareToken
      silent: true
    })
    const extracted = extractItems(res)
    const normalizedItems = extracted.items.map(normalizeItem).filter((it) => it && it.id !== undefined)
    return { res, extracted, normalizedItems }
  }

  const first = await tryFetch(rootId, parentId)
  let best = first

  const looksLikeOnlyFolderSelf =
    parentId !== 0 &&
    best.normalizedItems.length === 1 &&
    best.normalizedItems[0]?.isFolder &&
    best.normalizedItems[0]?.id === parentId

  if (looksLikeOnlyFolderSelf) {
    const second = await tryFetch(parentId, 0)
    const secondHasChildren = second.normalizedItems.length > 0 && !(second.normalizedItems.length === 1 && second.normalizedItems[0]?.id === parentId)
    if (secondHasChildren) best = second
  }

  return best
}

const openRootView = async () => {
  // 这里的 fetchRootItems 会根据分享类型设置初始的 rootItems 和 breadcrumbs (parentId=0)
  await fetchRootItems()
  
  // 判断是否是单个文件夹。根据用户要求：
  // 如果分享的是文件夹，先返回一个文件夹数据，判断 fileType 为文件夹后，
  // 再根据该文件夹 id 请求列表 (parentId = folderId)
  if (rootItems.value.length === 1 && rootItems.value[0].isFolder) {
    const folder = rootItems.value[0]
    const folderId = folder.id ?? pickId(folder)
    
    if (folderId !== undefined && folderId !== null && folderId !== '') {
      // 更新面包屑：将该文件夹作为当前根目录
      breadcrumbs.value = [{ 
        name: folder.fileName || folder.name || '全部文件', 
        id: folderId 
      }]
      
      // 设置授权状态，以便后续请求能带上 token (如果已经获取到了的话)
      isAuthorized.value = true
      needPassword.value = false
      
      // 递归调用 fetchShareData 以获取该文件夹下的内容
      await fetchShareData(folderId)
      return
    }
  }
  
  // 如果是单文件或者已经返回了列表，则直接显示
  currentFolderItems.value = rootItems.value
  currentParentId.value = 0
  isAuthorized.value = true
  needPassword.value = false
  
  // 补全基础面包屑
  if (breadcrumbs.value.length === 0) {
    breadcrumbs.value = [{ name: '全部文件', id: 0 }]
  }
}

const fetchShareData = async (parentIdParam: any = 0) => {
  if (!fileId.value && !shareId.value) {
    errorMsg.value = '无效的分享链接'
    loading.value = false
    return
  }

  const parentId: number | string = parentIdParam ?? 0
  // 保持 parentId 的原始类型，仅对 0 进行归一化，支持非数字 ID (如 UUID 或分享码)
  // 同时处理 NaN 情况，防止请求出错
  let normalizedParentId: number | string = (parentId === 0 || parentId === '0') ? 0 : parentId
  if (typeof normalizedParentId === 'number' && isNaN(normalizedParentId)) {
    normalizedParentId = 0
  }
  
  loading.value = true
  errorMsg.value = ''
  
  // 尝试从 localStorage 恢复 shareToken
  if (!shareToken.value && shareId.value) {
    const savedToken = localStorage.getItem(`shareToken_${shareId.value}`)
    if (savedToken) {
      shareToken.value = savedToken
    }
  }

  try {
    if (parentId === 0 || parentId === '0') {
      await openRootView()
      if (debugEnabled.value) debugInfo.value = { ...(debugInfo.value || {}), tried: 'openRootView', parentId }
      return
    }

    // 优先使用 ShareToken 方式获取数据
    if (shareToken.value) {
      isAuthorized.value = true
      needPassword.value = false
      try {
        const res = await MediaApi.getShareFileList({
          shareToken: shareToken.value,
          parentId: normalizedParentId,
          shareId: shareId.value,
          workspaceId: workspaceId.value,
          id: fileId.value
        })
        const extracted = extractItems(res)
        
        // 处理面包屑
        const dataObj = res.code === 0 ? res.data : res
        const rawBreadcrumbs = dataObj?.breadcrumbs || []
        if (rawBreadcrumbs.length > 0) {
          breadcrumbs.value = [
            { id: 0, name: '全部文件' },
            ...rawBreadcrumbs.map((b: any) => ({
              id: b.id || b.fileId,
              name: b.fileName || b.name
            }))
          ]
        }

        const items = extracted.items.map(normalizeItem).filter((it) => it && it.id !== undefined)
        currentFolderItems.value = items
        currentParentId.value = parentId
        if (debugEnabled.value) {
          debugInfo.value = {
            parentId,
            rootId: currentParentId.value,
            tried: 'fetchShareData(shareToken)',
            nestedKey: extracted.nestedKey,
            itemsCount: items.length,
            sample: items.slice(0, 1).map((it) => ({ id: it.id, name: it.name, url: it.url, key: it.objectKey })),
            iotUrl: iotUrl.value,
            origin: window.location.origin
          }
        }
        return
      } catch (e: any) {
        console.error('ShareToken API failed:', e)
        if (debugEnabled.value) debugInfo.value = { parentId, tried: 'shareTokenApiFailed', error: e?.message || String(e) }
        
        // 如果 token 失效，清除它
        if (e.response?.status === 401 || e.code === 401) {
          shareToken.value = ''
          localStorage.removeItem(`shareToken_${shareId.value}`)
          needPassword.value = true
          return
        }
        // 其他错误，继续尝试后续的 fallback 逻辑
      }
    }

    // 如果没有 shareToken 或者 shareToken 方式失败，且用户已登录，才尝试普通 API
    const hasLogin = !!localStorage.getItem('accessToken')
    if (hasLogin) {
      try {
        const items = await fetchFolderItemsByNormalApi(parentId)
        currentFolderItems.value = items
        currentParentId.value = parentId
        isAuthorized.value = true
        needPassword.value = false
        if (debugEnabled.value) debugInfo.value = { parentId, tried: 'normalApi', itemsCount: items.length }
        return
      } catch (e: any) {
        if (debugEnabled.value) debugInfo.value = { parentId, tried: 'normalApiFailed', error: e?.message || String(e) }
      }
    }

    const best = await fetchFolderItemsByShareApi(parentId)
    currentFolderItems.value = best.normalizedItems
    currentParentId.value = parentId
    isAuthorized.value = true
    needPassword.value = false
    if (debugEnabled.value) {
      debugInfo.value = {
        parentId,
        tried: 'shareApiFallback',
        nestedKey: best.extracted.nestedKey,
        resType: Array.isArray(best.res) ? 'array' : typeof best.res,
        resKeys: best.res && typeof best.res === 'object' ? Object.keys(best.res).slice(0, 30) : [],
        itemsCount: best.normalizedItems.length,
        sample: best.normalizedItems.slice(0, 3).map((it: any) => ({ id: it.id, name: it.fileName || it.name, isFolder: it.isFolder, url: it.url }))
      }
    }
  } catch (error: any) {
    console.error('获取分享内容失败:', error)
    if (debugEnabled.value) {
      debugInfo.value = { ...(debugInfo.value || {}), error: error?.message || String(error) }
    }
    if (error.response?.status === 401 || error.code === 401) {
      needPassword.value = true
    } else if (error.response?.status === 404 || error.code === 404) {
      errorMsg.value = '分享的内容不存在'
    } else {
      errorMsg.value = error.message || '获取分享内容失败，请稍后重试'
    }
  } finally {
    loading.value = false
  }
}

const handleVerifyPassword = async () => {
  if (!password.value) {
    message.warning('请输入提取码')
    return
  }
  
  // 如果有 shareId，先通过鉴权接口验证
  if (shareId.value) {
    loading.value = true
    try {
      const res = await MediaApi.authShareToken({
        shareId: shareId.value,
        password: password.value
      })
      // 兼容多种可能的 token 字段名
      const token = res?.key || res?.token || res?.shareToken || res?.share_token || res?.data?.key || res?.data?.token
      if (token) {
        shareToken.value = token
        if (shareId.value) {
          localStorage.setItem(`shareToken_${shareId.value}`, token)
        }
      }
      // 鉴权成功后，加载数据
      fetchShareData()
    } catch (error: any) {
      console.error('鉴权失败:', error)
      message.error(error.message || '提取码错误')
      loading.value = false
    }
  } else {
    // 旧版兼容逻辑
    fetchShareData()
  }
}

// 目录跳转
const handleItemClick = (item: any) => {
  if (item.isFolder || item.type === 'folder' || item.fileType === 1 || item.fileType === '1') {
    const id = item.id ?? pickId(item)
    if (id === undefined || id === null || id === '') {
      message.warning('无法进入该文件夹')
      return
    }
    const last = breadcrumbs.value[breadcrumbs.value.length - 1]
    if (last?.id !== id) breadcrumbs.value.push({ name: item.fileName || item.name, id })
    fetchShareData(id)
  } else {
    handlePreview(item)
  }
}

const handleBreadcrumbClick = (item: any, index: number) => {
  if (index === breadcrumbs.value.length - 1) return
  breadcrumbs.value = breadcrumbs.value.slice(0, index + 1)
  fetchShareData(item.id)
}

// 预览逻辑
const handlePreview = (file: any) => {
  previewFile.value = file
  previewVisible.value = true
  resetZoom()
}

const closePreview = () => {
  if (isFullScreen.value) {
    toggleFullScreen()
  }
  previewVisible.value = false
  previewFile.value = null
}

const imageStyle = computed(() => ({
  transform: `translate(${position.value.x}px, ${position.value.y}px) scale(${scale.value}) rotate(${rotate.value}deg)`,
  transition: isDragging.value ? 'none' : 'transform 0.3s ease',
  cursor: isDragging.value ? 'grabbing' : (scale.value > 1 ? 'grab' : 'default')
}))

const zoomIn = () => scale.value = Math.min(scale.value + 0.2, 5)
const zoomOut = () => {
  scale.value = Math.max(scale.value - 0.2, 0.2)
  if (scale.value <= 1) position.value = { x: 0, y: 0 }
}
const resetZoom = () => {
  scale.value = 1
  position.value = { x: 0, y: 0 }
  rotate.value = 0
}
const rotateLeft = () => rotate.value -= 90
const rotateRight = () => rotate.value += 90

const toggleFullScreen = () => {
  if (!imageViewerRef.value) return
  
  const doc = document as any
  const el = imageViewerRef.value as any
  
  const fullscreenElement = doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement

  // 如果当前已经是全屏（原生或伪全屏），则执行退出
  if (fullscreenElement || isPseudoFullScreen.value) {
    if (fullscreenElement) {
      const exitFullscreen = doc.exitFullscreen || doc.webkitExitFullscreen || doc.mozCancelFullScreen || doc.msExitFullscreen
      if (exitFullscreen) exitFullscreen.call(doc)
    }
    // 无论是否原生全屏，都尝试关闭伪全屏状态并重置
    isPseudoFullScreen.value = false
    handleFullscreenChange()
    return
  }

  // 尝试进入原生全屏
  const requestFullscreen = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen
  if (requestFullscreen) {
    requestFullscreen.call(el).catch(() => {
      // 原生请求失败，回退到伪全屏
      isPseudoFullScreen.value = true
      handleFullscreenChange()
    })
  } else {
    // 不支持原生全屏，直接使用伪全屏
    isPseudoFullScreen.value = true
    handleFullscreenChange()
  }
}

const handleFullscreenChange = () => {
  const doc = document as any
  const fullscreenElement = doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement
  isFullScreen.value = !!fullscreenElement || isPseudoFullScreen.value
  
  if (isFullScreen.value) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
    isPseudoFullScreen.value = false
    resetZoom()
  }
}

const checkShareStatus = async () => {
  // 如果链接中有 fileId 但没有 shareId，尝试兼容旧版逻辑
  if (!shareId.value) {
    if (fileId.value) {
      // 兼容旧版链接（只有 fileId），直接尝试获取
      fetchShareData(0)
      return
    }
    errorMsg.value = '无效的分享链接'
    loading.value = false
    return
  }
  
  loading.value = true
  try {
    const info = await MediaApi.getShareInfoByShareId(shareId.value, workspaceId.value)
    
    if (info && info.has_pwd) {
      needPassword.value = true
      isAuthorized.value = false
      loading.value = false
    } else {
      // 无密码，尝试自动获取 Token (使用空密码)
      try {
        const res = await MediaApi.authShareToken({
          shareId: shareId.value,
          password: ''
        })
        const token = res?.key || res?.token || res?.shareToken || res?.share_token || res?.data?.key || res?.data?.token
        if (token) {
          shareToken.value = token
        }
      } catch (e) {
        console.warn('自动获取ShareToken失败，尝试直接访问', e)
      }
      fetchShareData(0)
    }
  } catch (error: any) {
    console.error('获取分享信息失败:', error)
    // 如果是 404 或其他错误，显示错误信息
    errorMsg.value = error.message || '获取分享信息失败'
    loading.value = false
  }
}

// 阻止在分享页自动连接 WebSocket，避免报错
 onMounted(async () => {
   try {
     // 只有在已登录且不在分享页时才连接 websocket
     const token = localStorage.getItem('accessToken')
     if (token && !route.path.includes('/share')) {
       const { initWebSocket } = useGlobalWebSocket('iot')
       initWebSocket()
     }
   } catch (e) {
     console.warn('WebSocket init skipped')
   }
 
   document.addEventListener('fullscreenchange', handleFullscreenChange)
  document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
  document.addEventListener('mozfullscreenchange', handleFullscreenChange)
  document.addEventListener('MSFullscreenChange', handleFullscreenChange)
  loading.value = true
  await getIotUrl()
  
  // 检查 URL 参数中是否有 password
  const queryPwd = route.query.password as string
  if (queryPwd) {
    password.value = queryPwd
  }

  if (shareId.value) {
    // 尝试恢复 token
    const savedToken = localStorage.getItem(`shareToken_${shareId.value}`)
    if (savedToken) {
      shareToken.value = savedToken
      await fetchShareData()
    } else if (password.value) {
      // 如果有密码但没 token，尝试自动鉴权
      await handleVerifyPassword()
    } else {
      // 既没 token 也没密码，先尝试无密码访问 (有些分享可能不需要密码)
      // 但为了避免直接请求报错 401，我们先尝试获取分享信息判断是否需要密码
      try {
        const info = await MediaApi.getShareInfoByShareId(shareId.value, workspaceId.value)
        if (info) {
          // 如果 URL 中没传 workspaceId，使用分享信息中的
          if (!workspaceId.value && info.workspaceId) {
            workspaceId.value = String(info.workspaceId)
          }
          if (info.hasPwd === false) {
             // 不需要密码，尝试直接获取 token (空密码)
             password.value = ''
             await handleVerifyPassword()
          } else {
             needPassword.value = true
             loading.value = false
          }
        } else {
           needPassword.value = true
           loading.value = false
        }
      } catch (e) {
        // 如果获取信息失败，保守起见显示密码输入框
        needPassword.value = true
        loading.value = false
      }
    }
  } else if (fileId.value) {
    // 旧版分享链接逻辑
    await fetchShareData()
  } else {
    errorMsg.value = '无效的分享链接'
    loading.value = false
  }
})

onUnmounted(() => {
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
  document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
  document.removeEventListener('mozfullscreenchange', handleFullscreenChange)
  document.removeEventListener('MSFullscreenChange', handleFullscreenChange)
})

const downloadFile = (file: any) => {
  if (!file.url) return
  const link = document.createElement('a')
  link.href = file.url
  link.download = file.fileName || file.name
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// 拖拽
const startDrag = (e: MouseEvent) => {
  if (scale.value <= 1) return
  isDragging.value = true
  startPos.value = { x: e.clientX - position.value.x, y: e.clientY - position.value.y }
  window.addEventListener('mousemove', onDrag)
  window.addEventListener('mouseup', stopDrag)
}
const onDrag = (e: MouseEvent) => {
  if (!isDragging.value) return
  position.value = { x: e.clientX - startPos.value.x, y: e.clientY - startPos.value.y }
}
const stopDrag = () => {
  isDragging.value = false
  window.removeEventListener('mousemove', onDrag)
  window.removeEventListener('mouseup', stopDrag)
}
</script>

<template>
  <div class="share-page h-screen w-screen bg-[#f5f7fa] flex flex-col text-[#333] overflow-hidden select-none">
    <!-- Header -->
    <header class="h-16 flex items-center justify-between px-6 bg-white border-b border-gray-200 shadow-sm z-30">
      <div class="flex items-center gap-3">
        <img src="@/assets/imgs/logo.png" alt="Logo" class="h-9 w-9 object-contain" />
        <div class="flex flex-col">
          <span class="text-base font-bold text-gray-800 leading-tight">通北林业局</span>
          <span class="text-xs text-gray-500">通北无人机生态调度指挥系统</span>
        </div>
      </div>
      <div v-if="isAuthorized" class="flex items-center gap-4">
        <el-button link type="primary" @click="fetchShareData(currentParentId)">
          <el-icon class="mr-1"><Refresh /></el-icon>刷新
        </el-button>
      </div>
    </header>

    <!-- Main Content -->
    <main class="flex-1 flex flex-col overflow-hidden relative">
      <!-- Loading State -->
      <div v-if="loading" class="flex-1 flex flex-col items-center justify-center gap-4 bg-white/80 z-50">
        <el-icon class="is-loading" :size="40" color="#409eff"><Loading /></el-icon>
        <span class="text-gray-500 font-medium">正在获取内容...</span>
      </div>

      <!-- Error State -->
      <div v-else-if="errorMsg" class="flex-1 flex flex-col items-center justify-center gap-6 p-4 bg-white">
        <el-empty :description="errorMsg" />
        <el-button type="primary" round @click="fetchShareData(currentParentId)">重新加载</el-button>
      </div>

      <!-- Password State -->
      <div v-else-if="needPassword && !isAuthorized" class="flex-1 flex items-center justify-center p-4 bg-gray-50">
        <div class="w-full max-w-md p-10 rounded-2xl bg-white shadow-xl border border-gray-100">
          <div class="flex flex-col items-center mb-8">
            <div class="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
              <Icon icon="ep:lock" :size="32" class="text-blue-500" />
            </div>
            <h2 class="text-2xl font-bold text-gray-800">请输入提取码</h2>
            <p class="text-gray-400 mt-2">该分享已加密，请输入提取码以查看内容</p>
          </div>
          
          <div class="space-y-6">
            <el-input
              v-model="password"
              placeholder="请输入提取码"
              size="large"
              maxlength="10"
              class="share-pwd-input"
              @keyup.enter="handleVerifyPassword"
            >
              <template #prefix>
                <el-icon><Key /></el-icon>
              </template>
            </el-input>
            <el-button
              type="primary"
              size="large"
              class="w-full !rounded-xl !h-12 text-lg font-bold"
              @click="handleVerifyPassword"
            >
              提取文件
            </el-button>
          </div>
        </div>
      </div>

      <!-- Content List -->
      <template v-else-if="isAuthorized">
        <!-- Breadcrumbs -->
        <div class="px-6 py-3 bg-white border-b border-gray-100 flex items-center overflow-x-auto no-scrollbar">
          <el-breadcrumb :separator-icon="ArrowRight">
            <el-breadcrumb-item 
              v-for="(item, index) in breadcrumbs" 
              :key="item.id"
              @click="handleBreadcrumbClick(item, index)"
              class="cursor-pointer hover:text-blue-500 transition-colors"
            >
              <span :class="{'font-bold text-gray-800': index === breadcrumbs.length - 1}">
                {{ item.name }}
              </span>
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <!-- Grid/List View -->
        <div class="flex-1 overflow-y-auto p-6 bg-white">
          <div v-if="currentFolderItems.length === 0" class="h-full flex items-center justify-center">
            <el-empty description="文件夹是空的" />
          </div>
          <div v-else class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-6">
            <div 
              v-for="item in currentFolderItems" 
              :key="item.id ?? item.fileId ?? item.file_id ?? item.mediaId ?? item.media_id ?? item.bizId ?? item.biz_id"
              class="group flex flex-col items-center gap-2 cursor-pointer transition-all duration-300 hover:-translate-y-1"
              @click="handleItemClick(item)"
            >
              <div class="w-full aspect-square rounded-xl bg-gray-50 flex items-center justify-center relative overflow-hidden group-hover:bg-blue-50 group-hover:shadow-md transition-all border border-gray-100">
                <!-- Folder Icon -->
                <template v-if="item.isFolder || item.type === 'folder'">
                  <el-icon :size="64" color="#ffc107"><Folder /></el-icon>
                </template>
                <!-- File Preview -->
                <template v-else>
                  <img
                    v-if="item.url && (item.type?.includes('image') || ['jpg','png','jpeg','gif','webp','bmp'].some(ext => (item.fileName || item.name || '').toLowerCase().endsWith(ext)))" 
                    :src="item.url" 
                    class="w-full h-full object-cover"
                    @error="(e) => handleImageError(e, item)"
                  />
                  <el-icon
                    v-else-if="item.type?.includes('video') || ['mp4','mov','avi','mkv','webm'].some(ext => (item.fileName || item.name || '').toLowerCase().endsWith(ext))" 
                    :size="48" color="#409eff"><VideoPlay /></el-icon>
                  <el-icon v-else :size="48" color="#909399"><Document /></el-icon>
                  
                  <div class="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors flex items-center justify-center">
                    <el-icon v-if="!item.isFolder" class="opacity-0 group-hover:opacity-100 transition-opacity" color="white" :size="24"><View /></el-icon>
                  </div>
                </template>
              </div>
              <div class="w-full text-center">
                <p class="text-sm font-medium text-gray-700 truncate px-1" :title="item.fileName || item.name">
                  {{ item.fileName || item.name }}
                </p>
                <div class="flex flex-col items-center gap-0.5 mt-0.5">
                  <p v-if="item.parentDirName" class="text-[10px] text-blue-400 bg-blue-50 px-1.5 py-0.5 rounded-full truncate max-w-full" :title="'所属文件夹: ' + item.parentDirName">
                    {{ item.parentDirName }}
                  </p>
                  <p class="text-xs text-gray-400">{{ item.isFolder ? '文件夹' : item.formattedSize }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div v-if="debugEnabled && debugInfo" class="fixed bottom-2 left-2 right-2 z-[60] text-xs">
          <div class="bg-black/75 text-white rounded-lg p-2 break-all">
            <div>parentId: {{ debugInfo.parentId }} rootId: {{ debugInfo.rootId }} tried: {{ debugInfo.tried }}</div>
            <div>nestedKey: {{ debugInfo.nestedKey }} items: {{ debugInfo.itemsCount }}</div>
            <div v-if="debugInfo.error">error: {{ debugInfo.error }}</div>
            <div>keys: {{ (debugInfo.resKeys || []).join(',') }}</div>
            <div>sample: {{ JSON.stringify(debugInfo.sample || []) }}</div>
          </div>
        </div>
      </template>
    </main>

    <!-- Preview Overlay -->
    <transition name="el-fade-in">
      <div v-if="previewVisible && previewFile" class="fixed inset-0 z-[100] bg-black/95 flex flex-col text-white">
        <!-- Preview Header -->
        <header class="h-14 flex items-center justify-between px-4 bg-black/40 backdrop-blur-md border-b border-white/10">
          <div class="flex items-center gap-3">
            <el-button link @click="closePreview" class="!text-white hover:!text-blue-400">
              <el-icon :size="20"><ArrowLeft /></el-icon>返回
            </el-button>
            <span class="text-sm font-medium truncate max-w-[200px] sm:max-w-md">{{ previewFile.fileName || previewFile.name }}</span>
          </div>
          <div class="flex items-center gap-2">
            <el-button link @click="downloadFile(previewFile)" class="!text-white hover:!text-blue-400">
              <el-icon :size="20"><Download /></el-icon>
            </el-button>
            <el-button link @click="closePreview" class="!text-white hover:!text-red-400">
              <el-icon :size="20"><Close /></el-icon>
            </el-button>
          </div>
        </header>

        <!-- Preview Body -->
        <div 
          ref="imageViewerRef" 
          class="flex-1 relative flex items-center justify-center overflow-hidden p-4"
          :class="{ 'pseudo-fullscreen': isPseudoFullScreen }"
        >
          <div
            class="preview-content-wrapper relative flex items-center justify-center transition-all duration-300"
            :style="imageStyle"
            @mousedown="startDrag"
          >
            <!-- Image Preview -->
            <img 
              v-if="previewFile.url && (previewFile.type?.includes('image') || ['jpg','png','jpeg','gif','webp','bmp'].some(ext => (previewFile.fileName || previewFile.name || '').toLowerCase().endsWith(ext)))"
              :src="previewFile.url"
              class="max-w-full max-h-full object-contain shadow-2xl pointer-events-none"
              @error="(e) => handleImageError(e, previewFile)"
            />
            <!-- Video Preview -->
            <video
              v-else-if="previewFile.url && (previewFile.type?.includes('video') || ['mp4','mov','avi','mkv','webm'].some(ext => (previewFile.fileName || previewFile.name || '').toLowerCase().endsWith(ext)))"
              :src="previewFile.url"
              controls
              autoplay
              playsinline
              webkit-playsinline
              class="max-w-full max-h-full shadow-2xl"
            ></video>
            <!-- File Placeholder -->
            <div v-else class="flex flex-col items-center gap-4 text-gray-500">
              <el-icon :size="80"><Document /></el-icon>
              <span>该文件类型暂不支持在线预览</span>
              <el-button type="primary" @click="downloadFile(previewFile)">下载后查看</el-button>
            </div>
          </div>

          <!-- Fullscreen Toggle (Hidden on Mobile) -->
          <div class="hidden sm:block absolute bottom-6 right-6 z-50">
            <el-button circle class="!bg-black/40 !border-white/10 !text-white hover:!bg-black/60 shadow-lg" @click.stop="toggleFullScreen">
              <el-icon :size="20"><Icon :icon="isFullScreen ? 'zmdi:fullscreen-exit' : 'zmdi:fullscreen'" /></el-icon>
            </el-button>
          </div>
        </div>

        <!-- Preview Footer (Tools) -->
        <footer
          v-if="previewFile.type?.includes('image') || ['jpg','png','jpeg','gif','webp','bmp'].some(ext => (previewFile.fileName || previewFile.name || '').toLowerCase().endsWith(ext))" 
          class="h-20 flex items-center justify-center bg-black/40 backdrop-blur-md border-t border-white/10">
          <div class="flex items-center gap-6 px-6 py-2 rounded-2xl bg-white/5 border border-white/10">
            <el-icon :size="22" class="cursor-pointer hover:text-blue-400" @click="zoomIn"><ZoomIn /></el-icon>
            <el-icon :size="22" class="cursor-pointer hover:text-blue-400" @click="zoomOut"><ZoomOut /></el-icon>
            <div class="px-2 py-0.5 border border-white/20 rounded text-xs font-bold cursor-pointer hover:border-blue-400" @click="resetZoom">1:1</div>
            <el-icon :size="22" class="cursor-pointer hover:text-blue-400" @click="rotateLeft"><RefreshLeft /></el-icon>
            <el-icon :size="22" class="cursor-pointer hover:text-blue-400" @click="rotateRight"><RefreshRight /></el-icon>
          </div>
        </footer>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.pseudo-fullscreen {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  z-index: 9999 !important;
  background: black !important;
  padding: 0 !important;
}

.share-page {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

:deep(.share-pwd-input .el-input__wrapper) {
  @apply !bg-gray-50 !border-gray-200 !shadow-none !h-14 !text-center !text-xl !rounded-xl;
}

:deep(.share-pwd-input .el-input__inner) {
  @apply !text-center font-mono tracking-wider;
}

.preview-content-wrapper {
  will-change: transform;
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

:deep(.el-breadcrumb__item) {
  @apply !flex !items-center;
}
</style>
