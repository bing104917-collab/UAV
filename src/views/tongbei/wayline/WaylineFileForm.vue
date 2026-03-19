<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="160px" v-loading="formLoading">
      <el-form-item label="航线名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入航线名称" />
      </el-form-item>

      <el-form-item label="航线类型" prop="templateTypes">
        <el-select v-model="formData.templateTypes" placeholder="请选择航线类型">
          <el-option
v-for="dict in templateTypesOptions" :key="dict.value"
            :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>

      <el-form-item label="绑定无人机" prop="deviceSn">
        <el-select v-model="formData.deviceSn" placeholder="请选择要绑定的无人机">
          <el-option
v-for="dict in deviceOptions" :key="dict.value"
            :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>

      <!-- <el-form-item label="无人机设备类型" prop="droneModelKey">
        <el-select v-model="formData.droneModelKey" placeholder="请选择无人机设备类型">
          <el-option
v-for="dict in getIntDictOptions(DICT_TYPE.DOCK_DEVICE_SUB_TYPE)" :key="dict.value"
            :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item> -->

      <el-form-item label="航线文件" prop="url">
        <UploadFile v-model="formData.url" :fileType="['kmz','json']" :limit=1 />
      </el-form-item>


    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { WaylineFileApi, WaylineFileVO } from '@/api/tongbei/wayline'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { DeviceApi, DeviceListVO } from "@/api/tongbei/device";
/** Wayline file information 表单 */
defineOptions({ name: 'WaylineFileForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  name: undefined,
  deviceSn: undefined,
  waylineId: undefined,
  droneModelKey: undefined,
  payloadModelKeys: undefined,
  workspaceId: undefined,
  sign: undefined,
  favorited: undefined,
  templateTypes: undefined,
  objectKey: undefined,
  userName: undefined,
  url: undefined,
})

const templateTypesOptions = ref([
  {
    value: "0",
    label: '航点航线',
    disabled: false,
  },
  {
    value: "1",
    label: '面状航线',
    disabled: false,
  },
  {
    value: "2",
    label: '带状航线',
    disabled: false,
  },
])

const deviceOptions = ref<DeviceListVO[]>([]);

const baseUrl = ref(localStorage.getItem("baseUrl"));
    
const getDeviceList = async () => {
  try {
    const data = await DeviceApi.getDeviceList();
    deviceOptions.value = data.map((item: any) => ({
      ...item,
      value: item.deviceSn,
      label: item.deviceName + '：' + item.deviceSn,
      picUrl: item.picUrl ? `${baseUrl.value}${item.picUrl}` : null,
    }));
    console.log("deviceOptions", deviceOptions.value);
  } finally {
  }
};

const formRules = reactive({
  name: [{ required: true, message: '航线名称不能为空', trigger: 'blur' }],
  droneModelKey: [{ required: true, message: '无人机设备类型不能为空', trigger: 'blur' }],
  templateTypes: [{ required: true, message: '航线类型不能为空', trigger: 'blur' }],
  deviceSn: [{ required: true, message: '无人机不能为空', trigger: 'blur' }],
  url: [{ required: true, message: '航线文件不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type == 'create' ? '导入航线' : '修改航线'
  formType.value = type
  resetForm()
  await getDeviceList();
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await WaylineFileApi.getWaylineFile(id)
      // formData.value.url = [{url: formData.value.url}]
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
    const data = formData.value as unknown as WaylineFileVO
    console.log('formData.value ',formData.value ,data ) // 打印表单数据，用于调试
    // console.log('data',data) // 打印表单数据，用于调试
    // if(data.url){
    //   data.url = data.url[0].url
    // }
    // console.log('data',data) // 打印表单数据，用于调试
    if (formType.value === 'create') {
      await WaylineFileApi.createWaylineFileBase(data)
      message.success(t('common.createSuccess'))
    } else {
      await WaylineFileApi.updateWaylineFileBase(data)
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
    name: undefined,
    deviceSn: undefined,
    waylineId: undefined,
    droneModelKey: undefined,
    payloadModelKeys: undefined,
    workspaceId: undefined,
    sign: undefined,
    favorited: undefined,
    templateTypes: undefined,
    objectKey: undefined,
    userName: undefined,
    url: undefined,
  }
  formRef.value?.resetFields()
}
</script>