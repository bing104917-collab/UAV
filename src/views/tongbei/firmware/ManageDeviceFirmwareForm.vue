<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
    <el-form-item label="可用状态" prop="status">
        <!-- <el-radio-group v-model="formData.status">
          <el-radio :value="1">可用</el-radio>
          <el-radio :value="0">不可用</el-radio>
        </el-radio-group> -->
        <el-switch v-model="formData.status" :active-value="1" :inactive-value="0" />
      </el-form-item>

      <el-form-item label="设备名称" prop="deviceName">
        <el-select v-model="formData.deviceName" placeholder="请选择设备名称">
          <el-option
            v-for="(key, value , index) in DeviceNameEnum"
            :key="index"
            :label="key"
            :value="value"
          />
        </el-select>
      </el-form-item>
    
      <el-form-item label="发布说明" prop="releaseNote">
        <el-input type="textarea" lines="2" v-model="formData.releaseNote" placeholder="请输入发布说明" />
      </el-form-item>
      
      <!-- 上传组件 -->
       

      <el-form-item label="固件文件" prop="fileList">
        <el-upload
          ref="fileUploadRef"
          v-model:file-list="fileList"
          :action="uploadUrl"
          :auto-upload="false"
          :before-upload="beforeUpload"
          :limit="1"
          :file-size="2000"
          :accept="'.zip'"
          name="file"
          @change="handleFileChange"
        >
          <el-button type="primary">
            <Icon icon="ep:upload-filled" />
            选取文件
          </el-button>
          <template #tip>
            <!-- fileList{{ fileList }} -->
            <div style="font-size: 12px">
              大小不超过 <b style="color: #f56c6c">2000MB</b>
            </div>
            <div style="font-size: 12px">
              格式为 <b style="color: #f56c6c">zip</b> 的文件
            </div>
          </template>
        </el-upload>
      </el-form-item>
      
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { ManageDeviceFirmwareApi, ManageDeviceFirmwareVO } from '@/api/tongbei/firmware'
import { DeviceNameEnum } from '@/types/device-firmware'
import * as FileApi from '@/api/infra/file'
import request from '@/config/axios'
import type { UploadInstance, UploadRawFile, UploadUserFile } from 'element-plus'
import { Message as ElMessage } from '@/layout/components/Message'

/** Firmware file information 表单 */
defineOptions({ name: 'ManageDeviceFirmwareForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const fileUploadRef = ref<UploadInstance>() // 文件上传 Ref
const fileList = ref<UploadUserFile[]>([]) // 文件列表

// 上传相关配置
const uploadUrl = import.meta.env.VITE_BASE_URL + import.meta.env.VITE_API_URL + '/infra/file/upload'

const formData = ref({
  id: undefined,
  firmwareId: undefined,
  fileName: undefined,
  firmwareVersion: undefined,
  objectKey: '',
  fileSize: undefined,
  fileMd5: undefined,
  workspaceId: undefined,
  releaseNote: undefined,
  releaseDate: undefined,
  userName: undefined,
  status1: undefined,
  status: 1,
  deviceName: undefined
})
// 文件列表校验方法
const validateFileList = (rule: any, value: any, callback: any) => {
  console.log('validateFileList =====>', fileList.value)
  // 直接检查 fileList 的值
  const currentFileList = fileList.value
  
  if (!currentFileList || currentFileList.length === 0) {
    callback(new Error('请选择固件文件'))
    return
  }
  
  const file = currentFileList[0]
  
  // 检查文件是否存在
  if (!file) {
    callback(new Error('文件不存在，请重新选择'))
    return
  }
  
  // 检查文件格式
  if (!file.name || !file.name.toLowerCase().endsWith('.zip')) {
    callback(new Error('文件格式不正确，请上传zip格式文件'))
    return
  }
  
  // 检查文件大小（2000MB限制）
  const maxSize = 2000 * 1024 * 1024 // 2000MB
  if (file.size && file.size > maxSize) {
    callback(new Error('文件大小不能超过2000MB'))
    return
  }
  
  callback()
}

const formRules = reactive({
  firmwareId: [{ required: true, message: 'uuid不能为空', trigger: 'blur' }],
  deviceName: [{ required: true, message: '设备名称不能为空', trigger: 'blur' }],
  fileName: [{ required: true, message: 'The file name of the firmware package, including the file suffix不能为空', trigger: 'blur' }],
  firmwareVersion: [{ required: true, message: 'It needs to be formatted according to the official firmware version. 00.00.0000不能为空', trigger: 'blur' }],
  objectKey: [{ required: true, message: 'The object key of the firmware package in the bucket.不能为空', trigger: 'blur' }],
  fileSize: [{ required: true, message: 'The size of the firmware package.不能为空', trigger: 'blur' }],
  fileMd5: [{ required: true, message: 'The md5 of the firmware package.不能为空', trigger: 'blur' }],
  workspaceId: [{ required: true, message: 'workspace_id不能为空', trigger: 'blur' }],
  releaseNote: [{ required: true, message: '发布说明不能为空', trigger: 'blur' }],
  releaseDate: [{ required: true, message: 'The release date of the firmware package.不能为空', trigger: 'blur' }],
  userName: [{ required: true, message: 'The name of the creator.不能为空', trigger: 'blur' }],
  status1: [{ required: true, message: 'Availability of the firmware package. 1: available; 0: unavailable不能为空', trigger: 'blur' }],
  status: [{ required: true, message: 'Availability of the firmware package. 1: available; 0: unavailable不能为空', trigger: 'blur' }],
  fileList: [
    { required: false, message: '请选择固件文件', trigger: 'change' },
    { validator: validateFileList, trigger: ['change', 'blur'] }
  ]
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  console.log('open', type, id)
  dialogTitle.value = type === 'create' ? '上传固件文件' : '修改固件文件'
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await ManageDeviceFirmwareApi.getManageDeviceFirmware(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

// 文件上传之前判断
const beforeUpload = (file: UploadRawFile) => {
  const isZip = file.name.toLowerCase().endsWith('.zip')
  const isLimit = file.size < 2000 * 1024 * 1024
  
  if (!isZip) {
    message.error('文件格式不正确，请上传zip格式文件!')
    return false
  }
  if (!isLimit) {
    message.error('上传文件大小不能超过2000MB!')
    return false
  }
  fileList.value = [file]
  return true
}

// 文件变化时触发校验
const handleFileChange = () => {
  // 手动触发表单校验
  nextTick(() => {
    if (formRef.value) {
      formRef.value.validateField('fileList')
    }
  })
  // if (formRef.value) {
  //   formRef.value.validateField('fileList')
  // }
}

/** 上传文件到服务器 */
const uploadFile = async (): Promise<string> => {
  if (fileList.value.length === 0) {
    throw new Error('请选择要上传的文件')
  }
  
  const file = fileList.value[0].raw as File
  const formData = new FormData()
  formData.append('file', file)
  
  try {
    const response = await FileApi.updateFile({ file })
    if (response.code === 0) {
      return response.data
    } else {
      throw new Error(response.msg || '文件上传失败')
    }
  } catch (error) {
    console.error('文件上传失败:', error)
    throw new Error('文件上传失败，请重试')
  }
}

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单（包含文件校验）
  await formRef.value.validate()
  
  // 提交请求
  formLoading.value = true
  // ElMessage.loading('固件上传中...', 0) // 显示上传中提示
  try {
    // 获取文件信息
    const file = fileList.value[0].raw as File
    
    // 创建FormData对象，包含文件实体和表单数据
    const formDataObj = new FormData()
    
    // 添加文件实体
    formDataObj.append('file', file)
    
    // 添加其他表单数据
    Object.keys(formData.value).forEach(key => {
      if (formData.value[key] !== undefined && formData.value[key] !== null) {
        formDataObj.append(key, formData.value[key])
      }
    })
    
    // 设置文件相关信息
    formDataObj.set('fileName', file.name)
    formDataObj.set('fileSize', file.size.toString())
    
    // 使用upload方法提交包含文件实体的表单数据
    if (formType.value === 'create') {
      await request.upload({ 
        url: '/iot/manage-device-firmware/create', 
        data: formDataObj 
      })
      message.success(t('common.createSuccess'))
    } else {
      await request.upload({ 
        url: '/iot/manage-device-firmware/update', 
        data: formDataObj 
      })
      message.success(t('common.updateSuccess'))
    }
    
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } catch (error) {
    console.error('表单提交失败:', error)
    message.error(error instanceof Error ? error.message : '提交失败，请重试')
  } finally {
    formLoading.value = false
    message.destroy() // 关闭所有消息提示
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    firmwareId: undefined,
    fileName: undefined,
    firmwareVersion: undefined,
    objectKey: '',
    fileSize: undefined,
    fileMd5: undefined,
    workspaceId: undefined,
    releaseNote: undefined,
    releaseDate: undefined,
    userName: undefined,
    status1: undefined,
    status: 1,
    deviceName: undefined
  }
  fileList.value = [] // 清空文件列表
  formRef.value?.resetFields()
}
</script>