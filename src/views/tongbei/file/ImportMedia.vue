<template>
  <div class="p-20px bg-gray-50 min-h-screen">
    <div class="max-w-1200px mx-auto">
      <!-- 头部卡片 -->
      <el-card shadow="never" class="!border-none mb-20px">
        <template #header>
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-10px">
              <el-button circle @click="handleBack">
                <Icon icon="ep:arrow-left" />
              </el-button>
              <span class="text-18px font-bold">导入媒体</span>
            </div>
          </div>
        </template>

        <div class="py-10px">
          <div class="flex items-center gap-10px mb-20px">
            <span class="text-gray-600">上传目标路径:</span>
            <el-tag type="info" effect="plain" class="!rounded-4px">
              {{ targetPathName }}
            </el-tag>
          </div>

          <div class="bg-orange-50 border border-orange-100 rounded-4px p-15px mb-30px flex items-start gap-10px">
            <Icon icon="ep:warning" class="text-orange-500 mt-2px" />
            <div class="text-14px text-orange-700">
              针对照片和视频类文件，仅支持上传大疆设备采集的数据
            </div>
          </div>

          <!-- 格式说明表格 -->
          <div class="mb-40px overflow-hidden border border-gray-200 rounded-8px">
            <table class="w-full text-left border-collapse">
              <thead>
                <tr class="bg-gray-50">
                  <th class="p-15px border-b border-gray-200 text-gray-700 font-bold w-120px">类型</th>
                  <th class="p-15px border-b border-gray-200 text-gray-700 font-bold">格式</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="p-15px border-b border-gray-200 text-gray-600 bg-gray-50/30">照片 (广角/变焦/红外)</td>
                  <td class="p-15px border-b border-gray-200">
                    <div class="flex gap-10px">
                      <el-tag size="small" effect="light">.jpg</el-tag>
                      <el-tag size="small" effect="light">.jpeg</el-tag>
                      <el-tag size="small" effect="light">.png</el-tag>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="p-15px border-b border-gray-200 text-gray-600 bg-gray-50/30">全景图</td>
                  <td class="p-15px border-b border-gray-200">
                    <div class="flex gap-10px">
                      <el-tag size="small" effect="light">.jpg</el-tag>
                      <el-tag size="small" effect="light">.jpeg</el-tag>
                      <el-tag size="small" effect="light">.png</el-tag>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="p-15px border-b border-gray-200 text-gray-600 bg-gray-50/30">码流截图</td>
                  <td class="p-15px border-b border-gray-200">
                    <div class="flex gap-10px">
                      <el-tag size="small" effect="light">.jpg</el-tag>
                      <el-tag size="small" effect="light">.jpeg</el-tag>
                      <el-tag size="small" effect="light">.png</el-tag>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td class="p-15px border-b border-gray-200 text-gray-600 bg-gray-50/30">视频</td>
                  <td class="p-15px border-b border-gray-200">
                    <el-tag size="small" effect="light">.mp4</el-tag>
                  </td>
                </tr>
                <tr>
                  <td class="p-15px text-gray-600 bg-gray-50/30">PPK 文件</td>
                  <td class="p-15px">
                    <div class="flex flex-wrap gap-10px">
                      <el-tag size="small" effect="light">.mrk</el-tag>
                      <el-tag size="small" effect="light">.nav</el-tag>
                      <el-tag size="small" effect="light">.obs</el-tag>
                      <el-tag size="small" effect="light">.rtk</el-tag>
                      <el-tag size="small" effect="light">.bin</el-tag>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- 导入按钮区域 -->
          <div class="flex gap-20px">
            <el-upload
              ref="fileUploadRef"
              :multiple="true"
              :show-file-list="false"
              :http-request="httpRequest"
              :on-success="handleUploadSuccess"
              :on-error="handleUploadError"
              :before-upload="beforeUpload"
              class="inline-block"
            >
              <el-button type="primary" size="large" class="!px-30px">
                <Icon icon="ep:document" class="mr-8px" /> 导入单个文件
              </el-button>
            </el-upload>

            <el-upload
              ref="folderUploadRef"
              :multiple="true"
              :show-file-list="false"
              webkitdirectory
              :http-request="httpRequest"
              :on-success="handleUploadSuccess"
              :on-error="handleUploadError"
              :before-upload="beforeUpload"
              class="inline-block"
            >
              <el-button type="primary" size="large" class="!px-30px">
                <Icon icon="ep:folder" class="mr-8px" /> 导入文件夹
              </el-button>
            </el-upload>
          </div>
        </div>
      </el-card>

      <!-- 上传进度卡片 (可选) -->
      <el-card v-if="uploadingFiles.length > 0" shadow="never" class="!border-none">
        <template #header>
          <div class="text-16px font-bold">上传进度</div>
        </template>
        <div class="space-y-15px">
          <div v-for="file in uploadingFiles" :key="file.uid" class="flex flex-col gap-5px">
            <div class="flex justify-between text-14px">
              <span class="text-gray-700 truncate max-w-400px">{{ file.name }}</span>
              <span class="text-gray-500">{{ file.percentage }}%</span>
            </div>
            <el-progress :percentage="file.percentage" :status="file.status" :stroke-width="8" />
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { MediaApi } from '@/api/tongbei/media'

defineOptions({ name: 'ImportMedia' })

const route = useRoute()
const router = useRouter()
const message = useMessage()

const targetPathName = ref(route.query.pathName as string || '全部文件')
const parentId = ref(Number(route.query.parentId) || 0)
const groupId = ref(route.query.groupId as string || '')

// 自定义上传行为
const httpRequest = async (options: any) => {
  const { file, onProgress, onSuccess, onError } = options
  
  try {
    const res = await MediaApi.fastUpload(
      {
        parentId: parentId.value,
        workspaceId: groupId.value
      }, 
      file,
      (progressEvent: any) => {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total)
        onProgress({ percent })
        const f = uploadingFiles.value.find(f => f.uid === file.uid)
        if (f) f.percentage = percent
      }
    )
    
    if (res.code === 0 || res.code === 200) {
      onProgress({ percent: 100 })
      onSuccess(res.data)
    } else {
      onError(new Error(res.msg || '上传失败'))
    }
  } catch (err: any) {
    console.error('Upload error detail:', err)
    // 提取更详细的错误信息
    const errorMsg = err.response?.data?.msg || err.message || '上传失败'
    onError(new Error(errorMsg))
  }
}

const uploadingFiles = ref<any[]>([])

const handleBack = () => {
  router.back()
}

const beforeUpload = (file: any) => {
  // 可以添加文件类型校验
  const isLt2G = file.size / 1024 / 1024 / 1024 < 2
  if (!isLt2G) {
    message.error('上传文件大小不能超过 2GB!')
    return false
  }
  
  uploadingFiles.value.push({
    uid: file.uid,
    name: file.name,
    percentage: 0,
    status: ''
  })
  return true
}

const handleUploadSuccess = (response: any, file: any) => {
  const index = uploadingFiles.value.findIndex(f => f.uid === file.uid)
  if (index > -1) {
    uploadingFiles.value[index].percentage = 100
    uploadingFiles.value[index].status = 'success'
    
    // 延迟移除已完成的任务
    setTimeout(() => {
      uploadingFiles.value.splice(index, 1)
      if (uploadingFiles.value.length === 0) {
        message.success('文件上传成功')
      }
    }, 2000)
  }
}

const handleUploadError = (err: any, file: any) => {
  const index = uploadingFiles.value.findIndex(f => f.uid === file.uid)
  if (index > -1) {
    uploadingFiles.value[index].status = 'exception'
    message.error(`${file.name} 上传失败`)
  }
}

onMounted(() => {
  if (!route.query.groupId) {
    console.warn('Missing groupId in query parameters')
  }
})
</script>

<style scoped>
:deep(.el-card__header) {
  padding: 15px 20px;
  border-bottom: 1px solid #f0f2f5;
}

table tr:last-child td {
  border-bottom: none;
}

:deep(.el-upload-list) {
  display: none;
}
</style>
