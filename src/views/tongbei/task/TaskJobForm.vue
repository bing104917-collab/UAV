<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="160px" v-loading="formLoading">
      <el-form-item label="任务来源" prop="taskResource">
        <el-select v-model="formData.taskResource" placeholder="请选择任务来源" >
          <el-option
v-for="dict in getIntDictOptions(DICT_TYPE.TASK_RESOURCE)" :key="dict.value" :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>


      <el-form-item label="任务名称" prop="taskName">
        <el-input v-model="formData.taskName" placeholder="请输入任务名称" />
      </el-form-item>

      <el-form-item label="任务描述" prop="taskDesc">
        <el-input type="textarea" :rows="2" v-model="formData.taskDesc" placeholder="请输入任务描述" />
      </el-form-item>

      <el-form-item label="任务类型" prop="taskType">
        <el-select v-model="formData.taskType" placeholder="请选择任务类型" disabled>
          <el-option
v-for="dict in getIntDictOptions(DICT_TYPE.TASK_TYPE)" :key="dict.value" :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>

      <!-- <el-form-item label="任务巡查方式" prop="taskInspectionMethod">
        <el-select v-model="formData.taskInspectionMethod" placeholder="请选择任务巡查方式">
          <el-option
v-for="dict in getIntDictOptions(DICT_TYPE.TASK_INSPECTION_METHOD)" :key="dict.value"
            :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item> -->

      <el-form-item label="任务区域" prop="taskRegion">
        <el-select v-model="formData.taskRegion" placeholder="请选任务区域" clearable disabled>
          <el-option
v-for="dict in getIntDictOptions(DICT_TYPE.DOCK_DEVICE_BELONGING_PROJECT)" :key="dict.value"
            :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>

      

      <template v-if="formData.taskInspectionMethod == 1">
        <el-form-item label="负责人" prop="taskDirector">
          <el-input v-model="formData.taskDirector" placeholder="请输入任务负责人" disabled/>
        </el-form-item>

        <el-form-item label="联系方式" prop="taskContact">
          <el-input v-model="formData.taskContact" placeholder="请输入任务负责人联系方式" disabled/>
        </el-form-item>
      </template>

      <template v-else>


        <el-form-item label="任务执行方式" prop="taskExecMethod">
          <!-- {{ formData.taskExecMethod }} -->
          <el-select v-model="formData.taskExecMethod" placeholder="请选择任务执行方式" disabled>
            <el-option
v-for="dict in getIntDictOptions(DICT_TYPE.TASK_EXEC_METHOD).filter(item=>{ return item.label != '指点飞行' })" :key="dict.value"
              :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>

        <!-- 添加地图选择按钮 -->
        <el-form-item  v-if="formData.taskExecMethod == 4">
          <el-button type="primary" @click="mapPicker.show()" disabled>选择坐标</el-button>
          <MapPicker  ref="mapPicker" v-model="selectedCoord" :deviceOptions="deviceOptions" />
        </el-form-item>

        <el-form-item v-if="formData.taskExecMethod == 2" label="执行日期" prop="taskExecTime">
          <el-date-picker v-model="formData.taskExecTime" disabled type="datetime"  value-format="YYYY-MM-DD HH:mm:ss" :disabled-date="disabledDate"  placeholder="选择任务执行日期" />
        </el-form-item>
         

        <el-form-item v-if="formData.taskExecMethod == 4 && formData.taskPointLongitude"  label="任务位置经度" prop="taskPointLongitude">
          <el-input v-model="formData.taskPointLongitude" disabled placeholder="请输入任务位置经度" />
        </el-form-item>
  
        <el-form-item v-if="formData.taskExecMethod == 4 && formData.taskPointLatitude"  label="任务位置纬度" prop="taskPointLatitude">
          <el-input v-model="formData.taskPointLatitude" disabled placeholder="请输入任务位置纬度" />
        </el-form-item>

        

        <el-form-item v-if="formData.taskExecMethod == 3" label="执行日期区间" prop="taskDay">
          <el-date-picker
              v-model="formData.taskDay"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              format="YYYY-MM-DD"
              date-format="YYYY/MM/DD"
              :disabled-date="disabledDate"
              disabled
              value-format="x"
            />
        </el-form-item>

        <el-form-item v-if="formData.taskExecMethod == 3" label="执行时间" prop="taskPeriods">
          <div v-for="(period, index) in formData.taskPeriods" :key="index" class="period-item">
            <el-time-picker
            disabled
              v-model="formData.taskPeriods[index]"
              value-format="x"
              placeholder="请选择执行时间"
              :rules="[{ required: true, message: '执行时间不能为空', trigger: 'change' }]"
            />

              <!-- <el-time-picker
                v-model="formData.taskPeriods[index]"
                is-range
                range-separator="至"
                format="hh:mm"
                start-placeholder="Start time"
                end-placeholder="End time"
                value-format="x"
                placeholder="请选择执行时间"
                :rules="[{ required: true, message: '执行时间不能为空', trigger: 'change' }]"
              /> -->
            

            <el-button  type="primary"   @click="addPeriod"  style="margin-left: 10px;"  >添加</el-button>
             <el-button 
              type="danger" 
              @click="removePeriod(index)"
              style="margin-left: 10px;"
              :disabled="formData.taskPeriods.length <= 1" 
            >
              删除
            </el-button>
          </div>
          
        </el-form-item>

        <el-form-item v-if="formData.taskExecMethod != 4" label="航线" prop="flightPlan">
          <el-select v-model="formData.flightPlan" placeholder="请选择航线" disabled>
            <el-option
v-for="dict in waylineFileOptions" :key="dict.value" :label="dict.label"
              :value="dict.value" />
          </el-select>
        </el-form-item>

        <el-form-item label="自动断点续飞" prop="isContinueFlying">
          <el-tooltip  placement="right" >
          <template #content>开启后如果因飞行器电量限制无法完成航线飞行，则自动生成待执行任务，<br/>待充至足够电量后将继续执行直到完成航线飞行</template>
            <el-switch
            disabled
              v-model="formData.isContinueFlying"
              style="

--el-switch-on-color: #13ce66"
              active-value="1"
              inactive-value="0"
            />
          </el-tooltip>
        </el-form-item>

        <el-form-item label="飞行设备" prop="deviceId">
          <el-select v-model="formData.deviceId" placeholder="请选择飞行设备" disabled>
            <el-option
v-for="dict in deviceOptions" :key="dict.value" :label="dict.label"
              :value="dict.value" />
          </el-select>
        </el-form-item>

      </template>

      <el-form-item label="多媒体" prop="file" >
        <UploadImgs v-model="formData.file" disabled/>
      </el-form-item>

    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { TaskDetailApi, TaskDetailVO } from '@/api/tongbei/taskdetail'
import { DeviceApi, DeviceListVO  } from '@/api/tongbei/device'
import { WaylineFileApi,WaylineFileVO } from '@/api/tongbei/wayline'

import MapPicker from '@/views/tongbei/screen/UAV/components/MapPicker.vue' // 引入地图选择组件
// import MapPicker from '@/views/tongbei/screen/UAV/bchMap.vue' // 引入地图选择组件

/** 巡逻任务 表单 */
defineOptions({ name: 'TaskJobForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗
const deviceOptions = ref<DeviceListVO[]>([])
const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改

const disabledDate = (time: Date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // 获取当天零点时间对象
  return time.getTime() < today.getTime(); // 只允许今天及之后的日期
};



const waylineFileOptions = ref<WaylineFileVO[]>([])
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const openJob = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '创建任务' : '修改任务'
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await TaskDetailApi.getTaskDetail(id)

      // if(formData.value.file ){
      //   formData.value.file = formData.value.file.split(',')
      // }

    } finally {
      formLoading.value = false
    }
  }
  getDeviceList()
  getWaylineFileOptions()
}
const getDeviceList = async () => {
  try {
    const data = await DeviceApi.getDeviceList()
    deviceOptions.value = data.map((item: any) => ({
      ...item,
      value: item.id,
      label: item.deviceName // + ':' + item.deviceSn,
    }))

    // console.log('deviceOptions',deviceOptions.value ) 
  } finally {
  }
}

const getWaylineFileOptions = async () => {
  try {
    const data = await WaylineFileApi.getWaylineFileList()
    waylineFileOptions.value = data.map((item: any) => ({
      value: item.id,
      label: item.name // + ':' + item.deviceSn,
    }))
    console.log('waylineFileOptions',waylineFileOptions.value ) 
  } finally {
  }
}



defineExpose({ openJob }) // 提供 openJob 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  // 提交请求
  formLoading.value = true
  try {
    const data = JSON.parse(JSON.stringify(formData.value as unknown as TaskDetailVO)) 

    console.log('data  原始:', data)

    if(data.file && data.file.length > 0){
      data.file = data.file.join(',')
    }else{
      data.file = ''
    }
    console.log('提交内容:', data)

      await TaskDetailApi.updateTaskDetail(data)
      message.success('修改成功')

    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  }
  catch(e){
    console.error(e)
  } 
  finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    taskName: undefined,
    taskNumber: undefined,
    taskType: undefined,
    taskResource: undefined,
    taskPointLongitude: undefined,
    taskPointLatitude: undefined,
    taskRegion: undefined,
    taskDesc: undefined,
    taskStatus: undefined,
    taskDirector: undefined,
    taskContact: undefined,
    taskExecMethod: undefined,
    taskExecDate: undefined,
    taskExecTime: undefined,
    taskExecFrequency: undefined,
    taskDay: undefined, // 表单使用
    taskDays: undefined, // 后台使用
    taskPeriods: [],
    flightPlan: undefined,
    deviceId: undefined,
    taskInspectionMethod: undefined,
    file: undefined,
    isContinueFlying: undefined,
  }
  formRef.value?.resetFields()
}

const formData = ref({
  id: undefined,
  taskName: undefined,
  taskNumber: undefined,
  taskType: undefined,
  taskResource: undefined,
  taskPointLongitude: undefined,
  taskPointLatitude: undefined,
  taskRegion: undefined,
  taskDesc: undefined,
  taskStatus: undefined,
  taskDirector: undefined,
  taskContact: undefined,
  taskExecMethod: undefined,
  taskExecDate: undefined,
  taskExecTime: undefined,
  taskExecFrequency: undefined,
  taskDay: undefined, // 表单使用
  taskDays: undefined, // 后台使用
  taskPeriods: [],
  flightPlan: undefined,
  deviceId: undefined,
  taskInspectionMethod: undefined,
  file: undefined,
  isContinueFlying: undefined,
})

// 添加方法
const addPeriod = () => {
  formData.value.taskPeriods.push('');
};

const removePeriod = (index) => {
  if (formData.value.taskPeriods.length > 1) {  // 添加长度判断
    formData.value.taskPeriods.splice(index, 1);
  } else {
    message.warning('至少需要保留一个执行时间段');
  }
};

// 修改验证规则
const formRules = reactive({
//   taskResource: [{ required: true, message: '任务来源不能为空', trigger: 'change' }],
  taskName: [{ required: true, message: '任务名称不能为空', trigger: 'blur' }],
//   taskType: [{ required: true, message: '任务类型不能为空', trigger: 'change' }],
//   taskInspectionMethod: [{ required: false, message: '任务巡查方式不能为空', trigger: 'change' }],
//   taskRegion: [{ required: true, message: '任务区域不能为空', trigger: 'change' }],

//   flightPlan: [{ required: true, message: '航线不能为空', trigger: 'change' }],
//   deviceId: [{ required: true, message: '飞行设备不能为空', trigger: 'change' }],

//   taskExecMethod: [{ required: true, message: '任务执行方式不能为空', trigger: 'change' }],
//   taskPointLongitude: [{ required: true, message: '任务位置纬度不能为空', trigger: 'blur' }],
//   taskPointLatitude: [{ required: true, message: '任务位置纬度不能为空', trigger: 'blur' }],
//   taskExecTime: [{ required: true, message: '任务执行时间不能为空', trigger: 'change' }],
//   taskExecFrequency: [{ required: true, message: '任务执行频率不能为空', trigger: 'change' }],
//   taskDay: [{ required: true, message: '执行日期不能为空', trigger: 'change' }],
//   taskPeriods: [
//     { 
//       validator: (rule, value, callback) => {
//         if (value.length === 0) {
//           callback(new Error('至少需要添加一个执行时间段'));
//         } else if (value.some(time => !time)) {
//           callback(new Error('所有时间段都必须选择时间'));
//         } else {
//           callback();
//         }
//       },
//       required: true, 
//       trigger: 'change' 
//     }
//   ],
})
const generateDateRange = () => {
  if (!formData.value.taskDay || formData.value.taskDay.length !== 2) return;
  
  const start = new Date(Number(formData.value.taskDay[0]));
  const end = new Date(Number(formData.value.taskDay[1]));
  const dates = [];
  
  // 标准化时间为00:00:00避免时间部分影响
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  
  let current = new Date(start);
  
  while (current <= end) {
    dates.push(current.getTime());
    current = new Date(current);
    current.setDate(current.getDate() + 1);
  }
  
  formData.value.taskDays = dates;
  
};

// 添加watch监听
watch(() => formData.value.taskDay, () => {
  generateDateRange();

  if (formData.value.taskExecMethod == 3&&(!formData.value.taskPeriods || formData.value.taskPeriods.length == 0) ){
    formData.value.taskPeriods = ['']
  }

}, { deep: true });


// 添加响应式坐标
const selectedCoord = ref<number[]>([])
const mapPicker = ref()


watch(() => selectedCoord, (val) => {
  if (val && Array.isArray(val.value)) {
    if (val.value.length === 2 && !isNaN(val.value[0]) && !isNaN(val.value[1])) {
      formData.value.taskPointLongitude = Number(val.value[0].toFixed(6))
      formData.value.taskPointLatitude = Number(val.value[1].toFixed(6))
    } else {
      formData.value.taskPointLongitude = undefined
      formData.value.taskPointLatitude = undefined
    }
  }

}, { deep: true });



</script>
<style scoped>
.period-item {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}
</style>