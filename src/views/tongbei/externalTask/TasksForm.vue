<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="任务等级-- 0应急, 1普通, 2定时" prop="taskLevel">
        <el-input v-model="formData.taskLevel" placeholder="请输入任务等级-- 0应急, 1普通, 2定时" />
      </el-form-item>
      <el-form-item label="此任务对应的设备 id" prop="droneId">
        <el-input v-model="formData.droneId" placeholder="请输入此任务对应的设备 id" />
      </el-form-item>
      <el-form-item label="计划开始时间" prop="scheduledStart">
        <el-date-picker
          v-model="formData.scheduledStart"
          type="date"
          value-format="x"
          placeholder="选择计划开始时间"
        />
      </el-form-item>
      <el-form-item label="计划结束时间" prop="scheduledEnd">
        <el-date-picker
          v-model="formData.scheduledEnd"
          type="date"
          value-format="x"
          placeholder="选择计划结束时间"
        />
      </el-form-item>
      <el-form-item label="实际执行的开始时间" prop="actualStart">
        <el-date-picker
          v-model="formData.actualStart"
          type="date"
          value-format="x"
          placeholder="选择实际执行的开始时间"
        />
      </el-form-item>
      <el-form-item label="实际执行的结束时间" prop="actualEnd">
        <el-date-picker
          v-model="formData.actualEnd"
          type="date"
          value-format="x"
          placeholder="选择实际执行的结束时间"
        />
      </el-form-item>
      <el-form-item label="指点飞行经度" prop="pointLongitude">
        <el-input v-model="formData.pointLongitude" placeholder="请输入指点飞行经度" />
      </el-form-item>
      <el-form-item label="业务系统 ID" prop="systemCode">
        <el-input v-model="formData.systemCode" placeholder="请输入业务系统 ID" />
      </el-form-item>
      <el-form-item label="任务状态 0 等待调度 1 进行中(任务已调度)  2 已完成  3 失败  4 等待审核 5 审核成功 6审核驳回" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="续期次数" prop="renewalCount">
        <el-input v-model="formData.renewalCount" placeholder="请输入续期次数" />
      </el-form-item>
      <el-form-item label="token" prop="token">
        <el-input v-model="formData.token" placeholder="请输入token" />
      </el-form-item>
      <el-form-item label="token过期时间" prop="tokenExpiry">
        <el-input v-model="formData.tokenExpiry" placeholder="请输入token过期时间" />
      </el-form-item>
      <el-form-item label="对应 task_detail的主键 id" prop="taskId">
        <el-input v-model="formData.taskId" placeholder="请输入对应 task_detail的主键 id" />
      </el-form-item>
      <el-form-item label="指点飞行纬度" prop="pointLatitude">
        <el-input v-model="formData.pointLatitude" placeholder="请输入指点飞行纬度" />
      </el-form-item>
      <el-form-item label="雪花随机 id" prop="dtId">
        <el-input v-model="formData.dtId" placeholder="请输入雪花随机 id" />
      </el-form-item>
      <el-form-item label="任务来源 1防火 2病虫害 3野生 4耕地" prop="typeSource">
        <el-input v-model="formData.typeSource" placeholder="请输入任务来源 1防火 2病虫害 3野生 4耕地" />
      </el-form-item>
      <el-form-item label="是否过期 0 未过期 1 过期" prop="isExpired">
        <el-input v-model="formData.isExpired" placeholder="请输入是否过期 0 未过期 1 过期" />
      </el-form-item>
      <el-form-item label="航线 id" prop="planId">
        <el-input v-model="formData.planId" placeholder="请输入航线 id" />
      </el-form-item>
      <el-form-item label="执行方式 0航线执行 1指点飞行" prop="executionMode">
        <el-input v-model="formData.executionMode" placeholder="请输入执行方式 0航线执行 1指点飞行" />
      </el-form-item>
      <el-form-item label="审核信息" prop="msg">
        <el-input v-model="formData.msg" placeholder="请输入审核信息" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { TasksApi, TasksVO } from '@/api/tongbei/externalTask'

/** 无人机-调度任务审核 表单 */
defineOptions({ name: 'ExternalTaskForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  taskLevel: undefined,
  droneId: undefined,
  scheduledStart: undefined,
  scheduledEnd: undefined,
  actualStart: undefined,
  actualEnd: undefined,
  pointLongitude: undefined,
  systemCode: undefined,
  status: undefined,
  renewalCount: undefined,
  token: undefined,
  tokenExpiry: undefined,
  taskId: undefined,
  pointLatitude: undefined,
  dtId: undefined,
  typeSource: undefined,
  isExpired: undefined,
  planId: undefined,
  executionMode: undefined,
  msg: undefined
})
const formRules = reactive({
  taskLevel: [{ required: true, message: '任务等级-- 0应急, 1普通, 2定时不能为空', trigger: 'blur' }],
  droneId: [{ required: true, message: '此任务对应的设备 id不能为空', trigger: 'blur' }],
  scheduledStart: [{ required: true, message: '计划开始时间不能为空', trigger: 'blur' }],
  scheduledEnd: [{ required: true, message: '计划结束时间不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '任务状态 0 等待调度 1 进行中(任务已调度)  2 已完成  3 失败  4 等待审核 5 审核成功 6审核驳回不能为空', trigger: 'blur' }],
  taskId: [{ required: true, message: '对应 task_detail的主键 id不能为空', trigger: 'blur' }]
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
      formData.value = await TasksApi.getTasks(id)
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
    const data = formData.value as unknown as TasksVO
    if (formType.value === 'create') {
      await TasksApi.createTasks(data)
      message.success(t('common.createSuccess'))
    } else {
      await TasksApi.updateTasks(data)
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
    taskLevel: undefined,
    droneId: undefined,
    scheduledStart: undefined,
    scheduledEnd: undefined,
    actualStart: undefined,
    actualEnd: undefined,
    pointLongitude: undefined,
    systemCode: undefined,
    status: undefined,
    renewalCount: undefined,
    token: undefined,
    tokenExpiry: undefined,
    taskId: undefined,
    pointLatitude: undefined,
    dtId: undefined,
    typeSource: undefined,
    isExpired: undefined,
    planId: undefined,
    executionMode: undefined,
    msg: undefined
  }
  formRef.value?.resetFields()
}
</script>