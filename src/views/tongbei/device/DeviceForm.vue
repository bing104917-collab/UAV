<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px" v-loading="formLoading">
      <el-form-item label="设备SN" prop="deviceSn">
        <el-input v-model="formData.deviceSn" placeholder="请输入设备SN" />
      </el-form-item>
      <el-form-item label="设备名称" prop="deviceName">
        <el-input v-model="formData.deviceName" placeholder="请输入设备名称" />
      </el-form-item>

      <el-form-item label="设备类型" prop="typeDict">
        <el-select v-model="formData.typeDict" placeholder="设备类型" disabled >
          <el-option
v-for="dict in getStrDictOptions(DICT_TYPE.DOCK_DEVICE_SUB_TYPE)" :key="dict.value"
            :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>

      <el-form-item label="固件版本" prop="firmwareVersion">
        <el-input v-model="formData.firmwareVersion" placeholder="请输入固件版本"  disabled/>
      </el-form-item>
      <el-form-item label="设备状态" prop="deviceStatus">
        <el-select v-model="formData.deviceStatus" placeholder="请选择设备状态" clearable>
          <el-option
v-for="dict in getIntDictOptions(DICT_TYPE.DEVICE_STATUS)" :key="dict.value" :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="所属组织" prop="belongingProject">
        <!-- {{formData.belongingProject}}
        {{getIntDictOptions(DICT_TYPE.DOCK_DEVICE_BELONGING_PROJECT)}} -->
        <el-select v-model="formData.belongingProject" placeholder="请选择所属组织" clearable>
          <el-option
v-for="dict in getIntDictOptions(DICT_TYPE.DOCK_DEVICE_BELONGING_PROJECT)" :key="dict.value"
            :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="部署图片" prop="picUrl">
        <UploadImg v-model="formData.picUrl" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input type="textarea" :rows="2" v-model="formData.remark" placeholder="请输入备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { DeviceApi, DeviceVO } from '@/api/tongbei/device'
import { DICT_TYPE, getIntDictOptions, getStrDictOptions } from '@/utils/dict'
/** 巡逻设备 表单 */
defineOptions({ name: 'DeviceForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  deviceName: undefined,
  deviceType: undefined,
  deviceSn: undefined,
  firmwareVersion: undefined,
  deviceStatus: 2, // 默认离线
  belongingProject: undefined,
  startTime: undefined,
  picUrl: undefined,
  longitude: undefined,
  latitude: undefined,
  subType: undefined,
  remark: undefined,
  domain: undefined,
  typeDict: undefined,
})
const formRules = reactive({
  deviceSn: [{ required: true, message: '设备SN不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await DeviceApi.getDevice(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as DeviceVO
    if (formType.value === 'create') {
      await DeviceApi.createDevice(data)
      message.success(t('common.createSuccess'))
    } else {
      await DeviceApi.updateDevice(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    deviceName: undefined,
    deviceType: undefined,
    deviceSn: undefined,
    firmwareVersion: undefined,
    deviceStatus: 2,
    belongingProject: undefined,
    startTime: undefined,
    picUrl: undefined,
    longitude: undefined,
    latitude: undefined,
    subType: undefined,
    remark: undefined,
    domain: undefined,
    typeDict: undefined,
  }
  formRef.value?.resetFields()
}
</script>