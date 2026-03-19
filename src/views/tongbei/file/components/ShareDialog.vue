<template>
  <el-dialog
    v-model="visible"
    title="分享"
    width="700px"
    destroy-on-close
    append-to-body
    class="share-dialog"
  >
    <div class="p-4" v-loading="loading">
      <div class="mb-6 text-14px text-gray-500 leading-relaxed">
        开启分享后，不论您是否是组织或项目成员都可以通过手机、平板或web页面扫码直接查看此媒体文件。
      </div>

      <div class="flex gap-8">
        <!-- 左侧表单 -->
        <div class="flex-1 flex flex-col gap-6">
          <div class="flex items-center justify-between">
            <span class="text-14px font-medium">媒体分享</span>
            <el-switch 
              v-model="isSharing" 
              @change="handleSharingToggle"
              :loading="creating"
            />
          </div>

          <template v-if="isSharing && shareInfo">
            <div class="flex items-center justify-between">
              <span class="text-14px font-medium">有效期</span>
              <el-select v-model="form.validDays" @change="handleUpdateShare" class="w-180px">
                <el-option label="1天" :value="1" />
                <el-option label="7天" :value="7" />
                <el-option label="30天" :value="30" />
                <el-option label="永久有效" :value="-1" />
              </el-select>
            </div>

            <div class="flex items-center justify-between">
              <span class="text-14px font-medium">分享密码</span>
              <div v-if="shareInfo?.password" class="bg-gray-100 px-3 py-1 rounded text-14px text-gray-600 font-mono flex items-center gap-2">
                {{ shareInfo.password }}
                <el-tooltip content="重置密码" placement="top">
                  <el-icon class="cursor-pointer hover:text-primary" @click="handleResetPwd"><Refresh /></el-icon>
                </el-tooltip>
              </div>
            </div>

            <div class="flex flex-col gap-2">
              <span class="text-14px font-medium">分享链接</span>
              <div class="text-13px text-blue-500 break-all bg-blue-50 p-2 rounded border border-blue-100">
                {{ shareInfo.share_link }}
              </div>
            </div>
          </template>
          
          <template v-else-if="isSharing && !shareInfo">
             <div class="flex flex-col items-center justify-center py-8 text-gray-400">
               <el-icon class="text-32px mb-2"><Loading /></el-icon>
               <span>正在创建分享...</span>
             </div>
          </template>

          <template v-else>
            <div class="flex flex-col items-center justify-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-300">
              <el-icon class="text-40px text-gray-300 mb-2"><Share /></el-icon>
              <span class="text-gray-400">分享已关闭</span>
            </div>
          </template>
        </div>

        <!-- 右侧二维码 -->
        <div class="w-200px flex flex-col items-center border-l border-gray-100 pl-8">
          <div class="qrcode-wrapper p-2 border border-gray-200 rounded-lg bg-white mb-4">
            <img v-if="qrCodeUrl" :src="qrCodeUrl" class="w-160px h-160px" />
            <div v-else class="w-160px h-160px bg-gray-50 flex items-center justify-center text-gray-300">
              <el-icon class="text-40px"><Picture /></el-icon>
            </div>
          </div>
          
          <template v-if="isSharing && shareInfo">
            <div class="text-12px text-gray-400 text-center mb-1">
              本二维码有效期至{{ shareInfo.expiration || '永久有效' }}
            </div>
            <div class="text-12px text-gray-500 text-center font-medium">
              扫码即可查看媒体分享
            </div>
          </template>
          <template v-else>
            <div class="text-12px text-gray-300 text-center">
              开启分享后生成二维码
            </div>
          </template>
        </div>
      </div>

      <div class="mt-8 flex justify-center">
        <el-button 
          type="primary" 
          size="large" 
          class="w-full h-48px text-16px"
          :disabled="!isSharing || !shareInfo"
          @click="handleCopyAll"
        >
          复制分享链接及密码
        </el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { MediaApi } from '@/api/tongbei/media'
import { useMessage } from '@/hooks/web/useMessage'
import { useClipboard } from '@vueuse/core'
import { Share, Refresh, Picture, Loading } from '@element-plus/icons-vue'
import QRCode from 'qrcode'

const { copy } = useClipboard()
const message = useMessage()
const router = useRouter()

const visible = ref(false)
const loading = ref(false)
const creating = ref(false)
const isSharing = ref(false)
const currentItem = ref<any>(null)
const shareInfo = ref<any>(null)
const qrCodeUrl = ref('')

const form = reactive({
  validDays: 30,
  hasPwd: true
})

const currentGroupId = ref<number | string>('')

const open = async (row: any, groupId?: number | string) => {
  currentItem.value = row
  currentGroupId.value = groupId || row.groupId || ''
  visible.value = true
  shareInfo.value = null
  isSharing.value = false
  qrCodeUrl.value = ''
  await getShareInfo()
}

const getShareInfo = async () => {
  if (!currentItem.value?.id) return
  loading.value = true
  try {
    const res = await MediaApi.getMediaShareInfo(currentItem.value.id, currentGroupId.value)
    handleShareInfoResponse(res)
  } catch (error) {
    console.error('获取分享信息失败:', error)
  } finally {
    loading.value = false
  }
}

// 统一处理分享信息的响应数据
const handleShareInfoResponse = async (res: any) => {
  // 兼容后端返回 share_id 或 shareId
  const shareId = res?.shareId || res?.share_id
  
  if (res && shareId) {
    // 统一处理字段映射，优先使用 OpenAPI 规范中的蛇形命名，同时保留驼峰以防组件内其他地方使用
    const hasPwd = res.has_pwd !== undefined ? res.has_pwd : res.hasPwd
    const password = res.password || res.pwd
    
    // 强制同步关键字段
    res.shareId = shareId
    res.share_id = shareId
    res.has_pwd = hasPwd
    res.hasPwd = hasPwd
    res.password = password
    
    // 生成前端跳转链接
    const routeData = router.resolve({
      path: '/share',
      query: {
        id: currentItem.value.id,
        shareId: shareId,
        workspaceId: currentGroupId.value
      }
    })
    res.share_link = window.location.origin + routeData.href
    
    shareInfo.value = res
    isSharing.value = true
    await generateQRCode(res.share_link)
  } else {
    shareInfo.value = null
    isSharing.value = false
    qrCodeUrl.value = ''
  }
}

const generateQRCode = async (text: string) => {
  try {
    qrCodeUrl.value = await QRCode.toDataURL(text, {
      margin: 1,
      width: 320,
      color: {
        dark: '#000000',
        light: '#ffffff'
      }
    })
  } catch (err) {
    console.error('生成二维码失败:', err)
  }
}

const handleSharingToggle = async (val: boolean) => {
  if (val) {
    await handleCreate()
  } else {
    // 尝试调用删除/关闭分享的接口
    if (shareInfo.value?.shareId) {
      try {
        await MediaApi.deleteMediaShare(shareInfo.value.shareId)
      } catch (error) {
        console.warn('关闭分享失败（可能后端不支持物理删除）:', error)
      }
    }
    shareInfo.value = null
    qrCodeUrl.value = ''
    message.success('分享已关闭')
  }
}

const handleCreate = async () => {
  if (!currentItem.value) return
  creating.value = true
  try {
    await MediaApi.createMediaShare({
      fileId: currentItem.value.id,
      workspaceId: currentGroupId.value,
      validDays: form.validDays,
      hasPwd: form.hasPwd
    })
    message.success('分享链接创建成功')
    await getShareInfo()
  } catch (error) {
    console.error('创建分享失败:', error)
    isSharing.value = false
  } finally {
    creating.value = false
  }
}

const handleUpdateShare = async () => {
  // 重新创建分享以更新有效期
  await handleCreate()
}

const handleResetPwd = async () => {
  if (!shareInfo.value?.shareId) return
  try {
    const res = await MediaApi.resetMediaSharePwd({ 
      shareId: shareInfo.value.shareId,
      share_id: shareInfo.value.shareId,
      key: shareInfo.value.shareId,
      workspaceId: currentGroupId.value
    })
    
    if (res) {
      // 如果后端返回了完整的 ShareInfoVO (对应 OpenAPI 中的 HttpResultResponseShareInfoVO 的 data 字段)
      // 直接使用 handleShareInfoResponse 更新整个分享信息状态
      await handleShareInfoResponse(res)
      message.success('提取码已重置')
    } else {
      // 备选方案：重新调用获取接口
      await getShareInfo()
      message.success('提取码已重置')
    }
  } catch (error) {
    console.error('重置提取码失败:', error)
  }
}

const handleCopyAll = async () => {
  if (!shareInfo.value) return
  let text = `分享链接: ${shareInfo.value.share_link}`
  if (shareInfo.value.has_pwd) {
    text += `\n提取码: ${shareInfo.value.password}`
  }
  text += `\n有效期至: ${shareInfo.value.expiration || '永久有效'}`
  
  await copy(text)
  message.success('分享信息已复制到剪贴板')
}

defineExpose({ open })
</script>

<style lang="scss" scoped>
.share-dialog {
  :deep(.el-dialog__header) {
    border-bottom: 1px solid #f0f0f0;
    margin-right: 0;
    padding-bottom: 16px;
  }
  
  :deep(.el-dialog__body) {
    padding: 0;
  }
}

.qrcode-wrapper {
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.w-180px {
  width: 180px;
}

.h-48px {
  height: 48px;
}
</style>
