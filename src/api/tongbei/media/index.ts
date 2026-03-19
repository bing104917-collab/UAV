import request from '@/config/axios'

export const MediaApi = {
  // 获取媒体文件列表
  getMediaFilePage: async (params: {
    workspace_id?: string | number,
    groupId?: string | number, // 兼容旧版
    parentId: number | string,
    page?: number,
    pageSize?: number,
    createTime?: string[],
    fileName?: string,
    fileType?: string[],
    fileTags?: string[],
    [key: string]: any
  }) => {
    // 优先使用 workspace_id，兼容旧版 groupId
    const workspaceId = params.workspace_id || params.groupId
    const { workspace_id, groupId, silent, ...queryParams } = params
    
    return await request.get({ 
      url: `/iot/file/${workspaceId}/files`, 
      params: queryParams,
      silent: !!silent
    })
  },

  // 删除媒体文件
  deleteMediaFiles: async (workspaceId: string | number, ids: number[]) => {
    const normalizedIds = (Array.isArray(ids) ? ids : [])
      .map((v) => Number(v))
      .filter((v) => Number.isFinite(v))

    if (normalizedIds.length === 0) {
      return { code: 200, data: true, msg: 'success' } as any
    }

    return await request.post({
      url: `/iot/file/share/media/delete`,
      params: { workspaceId },
      data: normalizedIds
    })
  },

  // 删除媒体文件 (新接口)
  deleteMediaFile: async (id: number | string, workspaceId?: string | number) => {
    const numericId = Number(id)
    if (!Number.isFinite(numericId)) {
      return { code: 200, data: true, msg: 'success' } as any
    }

    if (workspaceId !== undefined) {
      return await MediaApi.deleteMediaFiles(workspaceId, [numericId])
    }

    return await request.delete({
      url: `/dock/wayline-file/media/delete`,
      params: { ids: String(numericId) }
    })
  },

  // 项目空间使用情况统计 (新版)
  getStorageStats: async (workspaceId: string | number) => {
    return await request.get({ url: `/iot/file/getStorageStats/${workspaceId}` })
  },

  // 创建文件夹 (新版)
  createFolder: async (workspaceId: string | number, data: any) => {
    return await request.post({ 
      url: `/iot/file/${workspaceId}/files`, 
      data 
    })
  },

  // 媒体文件夹打包下载 (新版)
  downloadFolderZip: async (workspaceId: string | number, data: any) => {
    return await request.postOriginal({ 
      url: `/iot/file/${workspaceId}/files/zip`, 
      data, 
      responseType: 'blob' 
    })
  },

  // 修改文件属性 (新版 - 重命名等)
  updateMediaFileAttr: async (workspaceId: string | number, data: any) => {
    return await request.put({ url: `/iot/file/${workspaceId}/files`, data })
  },

  // 文件夹移动 (新版)
  moveFiles: async (workspaceId: string | number, data: any) => {
    return await request.post({ 
      url: `/iot/file/${workspaceId}/files/move`, 
      data 
    })
  },

  // 修改文件属性 (重命名、标签等)
  updateFileAttributes: async (workspaceId: string | number, data: any) => {
    return await request.put({ 
      url: `/iot/file/${workspaceId}/files`, 
      data 
    })
  },

  // 文件夹树
  getMediaFolderTree: async (workspaceId: string | number, parentId: string | number, silent: boolean = false) => {
    return await request.get({ 
      url: `/iot/file/${workspaceId}/folder-tree`, 
      params: { parentId },
      silent
    })
  },

  // 获取文件信息 (旧版)
  getMediaFileInfo: async (params: any) => {
    return await request.get({ url: `/dock/wayline-file/media/info`, params })
  },

  // 获取文件信息 (新版)
  getMediaFileInfoById: async (workspaceId: string | number, id: string | number) => {
    return await request.get({ 
      url: `/iot/file/${workspaceId}/files/${id}`
    })
  },

  // 批量压缩媒体文件 (返回二进制流)
  batchZipMediaFiles: async (workspaceId: string | number, ids: number[], parentId: number, zipName: string) => {
    return await request.postOriginal({ 
      url: `/iot/file/${workspaceId}/files/zip`, 
      data: {
        ids,
        parentId,
        zipFileName: zipName
      },
      responseType: 'blob'
    })
  },

  // 获取媒体的分享信息
  getMediaShareInfo: async (id: number | string, workspaceId: string | number) => {
    return await request.get({ 
      url: `/iot/file/share/media/get/${id}`, 
      params: { workspaceId } 
    })
  },

  // 根据分享id获取媒体的分享信息(分享页)
  getShareInfoByShareId: async (shareId: string | number, workspaceId?: string | number) => {
    return await request.get({ 
      url: `/iot/file/share/api/v1/infos/${shareId}`,
      params: { workspaceId },
      silent: true // 防止404弹窗
    })
  },

  // 分享页鉴权
  authShareToken: async (data: { shareId: string, password: string }) => {
    return await request.post({ url: `/iot/file/share/auth/token`, data, silent: true })
  },

  // 分享文件列表 (增强版：支持 Share-Token 且兼容可选的 shareId/workspaceId)
  getShareFileList: async (params: { id?: number | string, parentId?: number | string, page?: number, pageSize?: number, shareToken: string, shareId?: string, workspaceId?: string | number, silent?: boolean }) => {
    const { shareToken, silent, parentId, page, pageSize, shareId, workspaceId, id } = params
    return await request.get({ 
      url: `/iot/file/share/media/api/v1/files`,
      params: {
        id, // 传入分享根对象 ID
        parentId,
        page,
        pageSize: pageSize || 1000,
        shareId,
        share_id: shareId, // 兼容蛇形命名
        workspaceId,
        'Share-Token': shareToken // 统一使用严格的大小写格式
      },
      headers: {
        'Share-Token': shareToken // 仅使用用户提示的大写格式
      },
      silent: !!silent
    })
  },

  // 创建分享链接
  createMediaShare: async (data: { fileId: number, workspaceId: string | number, validDays: number, hasPwd: boolean }) => {
    return await request.post({ url: `/iot/file/share/media/create`, data })
  },

  // 取消分享
  deleteMediaShare: async (shareId: string) => {
    return await request.delete({ 
      url: `/iot/file/share/media/down`, 
      data: { shareId } 
    })
  },

  // 重置分享密码
  resetMediaSharePwd: async (data: { shareId?: string, share_id?: string, key?: string, workspaceId?: string | number }) => {
    return await request.post({ 
      url: `/iot/file/reset-pwd`, 
      data 
    })
  },


  // 分享文件详情/目录内容 (兼容模式，增加 shareToken 支持)
  getShareMedia: async (params: { id?: string | number, password?: string, parentId?: number | string, workspaceId?: string | number, shareId?: string, shareToken?: string, silent?: boolean }) => {
    const { silent, shareToken, ...queryParams } = params
    const headers: any = {}
    if (shareToken) {
      headers['Share-Token'] = shareToken
    }
    const qParams: any = { ...queryParams }
    return await request.get({ 
      url: `/iot/file/share/media/api/v1/files`, 
      params: {
        ...qParams,
        share_id: qParams.shareId || qParams.share_id || shareToken, // 尽量提供一个标识符
        'Share-Token': shareToken // 同时也作为 query 参数传递
      },
      headers,
      silent: !!silent 
    })
  },

  // 极速上传接口 (支持秒传)
  fastUpload: async (params: { parentId: number; workspaceId: string | number }, file: File, onUploadProgress?: any) => {
    const formData = new FormData()
    formData.append('file', file)
    // 手动拼接参数，防止 Axios 序列化异常，并确保参数一定在 URL 上
    const queryString = `parentId=${params.parentId}&workspaceId=${params.workspaceId}`
    return await request.post({
      url: `/iot/file/fast-upload?${queryString}`,
      // params, // 已手动拼接，不再通过 params 传递
      data: formData,
      headers: {
        'Content-Type': undefined // 让浏览器自动生成 boundary，关键配置
      },
      timeout: 600000, // 10分钟超时
      onUploadProgress
    })
  },
}
