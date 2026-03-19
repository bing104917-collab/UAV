<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="160px" v-loading="formLoading">
      <el-form-item label="任务来源" prop="taskResource">
        <!-- {{ formData.taskResource }} -->
        <el-select v-model="formData.taskResource" placeholder="请选择任务来源">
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
        <el-select v-model="formData.taskType" placeholder="请选择任务类型">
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
        <el-select v-model="formData.taskRegion" placeholder="请选任务区域" clearable>
          <el-option
v-for="dict in getIntDictOptions(DICT_TYPE.DOCK_DEVICE_BELONGING_PROJECT)" :key="dict.value"
            :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>

      <el-form-item label="飞行设备" prop="deviceId">
          <el-select v-model="formData.deviceId" placeholder="请选择飞行设备">
            <el-option
v-for="dict in deviceOptions" :key="dict.value" :label="dict.label"
              :value="dict.value" />
          </el-select>
      </el-form-item>
      

      <template v-if="formData.taskInspectionMethod == 1">
        <el-form-item label="负责人" prop="taskDirector">
          <el-input v-model="formData.taskDirector" placeholder="请输入任务负责人" />
        </el-form-item>

        <el-form-item label="联系方式" prop="taskContact">
          <el-input v-model="formData.taskContact" placeholder="请输入任务负责人联系方式" />
        </el-form-item>
      </template>

      <template v-else>

        <el-form-item v-if="formData.taskExecMethod !== 4" label="任务执行方式" prop="taskExecMethod" >
          <!-- {{ formData.taskExecMethod }} -->
          <el-select v-model="formData.taskExecMethod" placeholder="请选择任务执行方式">
            <el-option
v-for="dict in getIntDictOptions(DICT_TYPE.TASK_EXEC_METHOD).filter(item=>{ return item.label != '指点飞行' })" :key="dict.value"
              :label="dict.label" :value="dict.value" />
          </el-select>
        </el-form-item>

        <el-form-item v-if="formData.taskExecMethod == 4" label="任务执行方式" prop="taskExecMethod" >
          <!-- {{ formData.taskExecMethod }} -->
          <el-select v-model="formData.taskExecMethod" placeholder="请选择任务执行方式">
            <el-option
v-for="dict in getIntDictOptions(DICT_TYPE.TASK_EXEC_METHOD).filter(item=>{ return item.label == '指点飞行' })" :key="dict.value"
              :label="dict.label" :value="dict.value" :disabled="true" />
          </el-select>
        </el-form-item>

        <el-form-item v-if="formData.taskResource == 5 " label="图斑文件" prop="soptFile" >
          <el-tooltip  placement="right-start" >
          <template #content>上传图斑核查文件，系统会自动生成航线</template>
            <QuestionFilled style="width: 1.2em; height: 1.2em; margin-right: 16px" />
          </el-tooltip>
          <!-- json 中心点 -->
            <el-upload
              v-model:file-list="soptFile"
              class="upload-demo"
              :action="uploadShpUrl"
              multiple
              :on-preview="handlePreview"
              :on-remove="handleRemove"
              :before-remove="beforeRemove"
              :limit="1"
              :on-exceed="handleExceed"
              :on-success="handleSuccess"
              :headers="{ 'Authorization': 'Bearer ' + getAccessToken() }"
            >
              <el-button type="primary">点击上传</el-button>
              <template #tip>
                <div class="el-upload__tip">
                  请选择84坐标系的shp文件上传,仅支持单一图斑文件解析。
                </div>
              </template>
            </el-upload>
        </el-form-item>



        <!-- 添加地图选择按钮 -->
        <el-form-item  v-if="formData.taskExecMethod == 4">
          <!-- <el-button type="primary" @click="mapPicker.show()">选择坐标</el-button> -->
           <!-- {{selectedCoord}} -->
          <MapPicker  ref="mapPicker" v-model="selectedCoord" :deviceOptions="deviceOptions" />
        </el-form-item>

        <el-form-item v-if="formData.taskExecMethod == 2" label="执行日期" prop="taskExecTime">
          <el-date-picker v-model="formData.taskExecTime" type="datetime"  value-format="YYYY-MM-DD HH:mm:ss" :disabled-date="disabledDate"  placeholder="选择任务执行日期" />
        </el-form-item>
         

        <el-form-item v-if="formData.taskExecMethod == 4"  label="任务位置经度" prop="taskPointLongitude">
          <el-input v-model="formData.taskPointLongitude"  placeholder="请输入任务位置经度" />
        </el-form-item>
  
        <el-form-item v-if="formData.taskExecMethod == 4"  label="任务位置纬度" prop="taskPointLatitude">
          <el-input v-model="formData.taskPointLatitude"  placeholder="请输入任务位置纬度" />
        </el-form-item>
        
        <!-- 手动更新按钮 -->
        <el-form-item v-if="formData.taskExecMethod == 4" label-width="160px">
          <el-button type="primary" @click="updateMapPosition">更新地图位置</el-button>
          <div style="margin-top: 8px; margin-left: 10px; font-size: 12px; color: #909399;">
            输入经纬度后点击更新按钮，同步到地图选择器
          </div>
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
              value-format="x"
            />
        </el-form-item>

        <el-form-item v-if="formData.taskExecMethod == 3" label="执行时间" prop="taskPeriods">
          <div v-for="(period, index) in formData.taskPeriods" :key="index" class="period-item">
            <el-time-picker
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

        <!-- 不等于 指点飞行 或者 图斑核查的时候才会显示航线 -->
        <el-form-item v-if="formData.taskExecMethod != 4 && formData.taskResource != 5" label="航线" prop="flightPlan">
          <el-select v-model="formData.flightPlan" placeholder="请选择航线">
            <el-option
v-for="dict in waylineFileOptions" :key="dict.value" :label="dict.label"
              :value="dict.value" />
          </el-select>
        </el-form-item>

        <!-- 不等于 图斑核查的时候才会显示智能识别告警 -->
        <div v-if="formData.taskResource != 5" class="target-detection component-uranus-dynamic-form-item-child">
          <el-form-item label="智能识别告警" prop="isAiWarning">
            <el-tooltip  placement="right-start" >
            <template #content>开启智能识别后，飞行过程中将自动识别</template>
              <QuestionFilled style="width: 1.2em; height: 1.2em; margin-right: 16px" />
            </el-tooltip>
          
              <el-switch
                v-model="formData.isAiWarning"
                style="

--el-switch-on-color: #13ce66"
                active-value="1"
                inactive-value="0"
              />
          </el-form-item>

          <!-- 识别算法 - 修改为标签式 -->
          <div v-if="formData.isAiWarning == '1'" style="margin-bottom: 15px;">
            <el-form-item label="识别算法" prop="intelligentRecognitionInfo.recognitionType">

              <el-radio-group v-model="formData.intelligentRecognitionInfo.recognitionType" @change=updateRecognitionType size="small">
                <el-radio-button label="可见光识别" value="1" />
                <el-radio-button label="红外温度识别" value="2" />
              </el-radio-group>

            </el-form-item>
          </div>

   

          <!-- 告警条件 - 优化显示样式 -->
          <el-form-item v-if="formData.isAiWarning == '1'" label="告警条件" prop="intelligentRecognitionInfo.alarmConditions">
            <!-- 可见光识别时的样式 - 默认全显所有条件 -->

            <!-- <div v-if="formData.intelligentRecognitionInfo?.recognitionType != '2'" style="margin-bottom: 15px;">
              <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 15px;">
                <div 
                  v-for="condition in visibleLightConditions" 
                  :key="condition.type"
                  class="condition-tag"
                  :class="isConditionSelected(condition.type) ? 'is-selected' : ''"
                  @click="toggleConditionSelection(condition.type)"
                >
                  <span class="condition-icon">{{ condition.icon }}</span>
                  <span class="condition-label">{{ condition.label }}</span>
                </div>
              </div>
            </div> -->
            
            <!-- 红外识别时提示信息 -->
              
            <!-- <div style="margin-bottom: 15px; font-size: 12px; color: #909399;">
              红外模式下只能添加一条温度条件
            </div> -->
            <div class="condition-list">
            <!-- 显示已选中的条件及其配置 -->
            <div v-for="(condition, index) in formData.intelligentRecognitionInfo?.alarmConditions || []" :key="index" class="condition-item" style="display: flex; margin-bottom: 10px; align-items: center;">
              <!-- 红外温度识别时的样式 -->
              <div v-if="formData.intelligentRecognitionInfo?.recognitionType == '2'" style="display: flex; align-items: center; flex: 1;">
                <el-button 
                  :type="condition.active ? 'primary' : 'info'" 
                  style="min-width: 100px; margin-right: 10px;"
                  size="small"
                  @click="toggleConditionSelection(condition.type)"
                >
                  {{ infraredConditions.find(c => c.type === condition.type)?.label || '温度' }}
                </el-button>
                <el-select v-model="condition.operator" placeholder="请选择运算符" style="width: 80px; margin-right: 10px;" size="small">
                  <el-option label="≥" value="≥" />
                  <el-option label="≤" value="≤" />
                </el-select>
                <el-input 
                size="small"
                  v-model.number="condition.threshold" 
                  placeholder="60" 
                  style="width: 100px;"
                  :min="0"
                  type="number"
                />
                {{condition.active? '(已激活)' : '(未激活)' }}
                <!-- <el-button 
                  type="danger" 
                  size="small" 
                  @click="removeAlarmCondition(index)"
                  style="margin-left: 10px;"
                >
                  删除
                </el-button> -->
              </div>
              <!-- 可见光识别时的样式 -->
              <div v-else style="display: flex; align-items: center; flex: 1;">
                <el-button 
                  :type="condition.active ? 'primary' : 'info'" 
                  style="min-width: 80px; margin-right: 10px;"
                  size="small"
                  @click="toggleConditionSelection(condition.type)"
                >
                  {{ visibleLightConditions.find(c => c.type === condition.type)?.label || '未知' }}
                </el-button>
                <el-select v-model="condition.operator" placeholder="请选择运算符" style="width: 80px; margin-right: 10px;" size="small">
                  <el-option label="≥" value="≥" />
                  <el-option label="≤" value="≤" />
                </el-select>
                <el-input 
                  v-model.number="condition.threshold" 
                  placeholder="请输入阈值" 
                  style="width: 100px;"
                  size="small"
                  :min="0"
                  type="number"
                />
                 {{condition.active? '(已激活)' : '(未激活)' }}
                <!-- <el-button 
                  type="danger" 
                  size="small" 
                  @click="removeAlarmCondition(index)"
                  style="margin-left: 10px;"
                >
                  删除
                </el-button> -->
              </div>
              </div>
            </div>
          </el-form-item>

          <!-- 调色盘 - 修改为图片显示 -->
          <el-form-item v-if="formData.isAiWarning == '1' && formData.intelligentRecognitionInfo?.recognitionType == '2'" label="调色盘" prop="intelligentRecognitionInfo.paletteType">
            <div style="display: flex; flex-wrap: wrap; gap: 10px;">
              <div 
                v-for="palette in paletteOptions"
                :key="palette.value"
                class="palette-item"
                :class="{ 'is-selected': formData.intelligentRecognitionInfo?.paletteType === palette.value }"
                @click="updatePaletteType(palette.value)"
              >
                <div class="palette-preview" :style="{ background: getPaletteBackground(palette.value) }"></div>
                <div class="palette-name">{{ palette.label }}</div>
              </div>
            </div>
          </el-form-item>

                 <!-- 置信度 - 仅可见光识别显示 -->
          <el-form-item v-if="formData.isAiWarning == '1' && formData.intelligentRecognitionInfo && formData.intelligentRecognitionInfo.recognitionType == '1'" label="置信度" prop="intelligentRecognitionInfo.confidenceLevel">
            <el-slider v-model="formData.intelligentRecognitionInfo.confidenceLevel" :min="0" :max="100" show-input />
          </el-form-item>

          <!-- 触发动作 - 修改为选择按钮和对话框 -->
          <el-form-item v-if="formData.isAiWarning == '1'" label="触发动作" prop="intelligentRecognitionInfo.triggerActions">
            <div style="margin-right: 10px;">
              <el-button 
                type="primary" 
                @click="showTriggerActionDialog = true"
                style="margin-bottom: 10px;"
              >
                选择动作
              </el-button>
            </div>
            <div v-for="(action, index) in formData.intelligentRecognitionInfo?.triggerActions || []" :key="index" class="action-item" style=" display: flex;margin-bottom: 10px; align-items: center;">
              <el-button 
                type="primary" 
                :disabled="true"
                style=" min-width: 100px;margin-right: 10px; flex: 0 0 auto;"
              >
                <span v-if="action.type == '2'">拍照</span>
                <span v-else-if="action.type == '3'">录像</span>
                <span v-else>等待接管</span>
              </el-button>
              <el-input 
                v-model.number="action.threshold" 
                placeholder="请输入持续时间(秒)" 
                style="width: 120px; margin-right: 10px;"
                :min="1"
                type="number"
              />
              <span style="margin-right: 10px;">秒</span>
              <el-button 
                v-if="formData.intelligentRecognitionInfo && formData.intelligentRecognitionInfo.triggerActions && formData.intelligentRecognitionInfo.triggerActions.length > 0"
                type="danger" 
                @click="removeTriggerAction(index)"
                :disabled="!formData.intelligentRecognitionInfo || !formData.intelligentRecognitionInfo.triggerActions || formData.intelligentRecognitionInfo.triggerActions.length <= 0"
              >
                删除
              </el-button>
            </div>
            <!-- <div style="margin-top: 5px; font-size: 12px; color: #909399;">最多添加2个触发动作</div> -->
          </el-form-item>

          <!-- 告警标题 -->
          <el-form-item v-if="formData.isAiWarning == '1' && formData.intelligentRecognitionInfo" label="告警标题" prop="intelligentRecognitionInfo.alarmTitle">
            <el-input v-model="formData.intelligentRecognitionInfo.alarmTitle" placeholder="请输入告警标题" />
          </el-form-item>

          <!-- 告警内容 -->
          <el-form-item v-if="formData.isAiWarning == '1' && formData.intelligentRecognitionInfo" label="告警内容" prop="intelligentRecognitionInfo.alarmDetail">
            <el-input type="textarea" :rows="2" v-model="formData.intelligentRecognitionInfo.alarmDetail" placeholder="请输入告警内容" />
          </el-form-item>

        </div>

        <!-- 触发动作选择对话框 -->
        <el-dialog 
          v-model="showTriggerActionDialog" 
          title="触发动作" 
          width="400px"
          :close-on-click-modal="false"
          destroy-on-close
        >
          <div style="margin-bottom: 20px;">
            <div style=" margin-bottom: 10px;font-size: 14px;font-weight: bold;">告警快照：触发告警时将默认拍摄一张告警快照。</div>
            <div style=" margin-bottom: 15px;font-size: 14px;">更多动作：也可额外添加下列动作，所选动作并列执行，无先后顺序。</div>
            
            <div v-for="actionType in triggerActionTypes" :key="actionType.type" class="trigger-action-option">
              <el-button 
                type="primary" 
                size="default" 
                style="width: 100%; margin-bottom: 10px; text-align: left;"
                @click="selectTriggerAction(actionType.type)"
                :disabled="isActionSelected(actionType.type)"
              >
                <span v-if="actionType.type == '3'">📹 录像</span>
                <span v-else-if="actionType.type == '1'">👤 等待接管</span>
                <span v-else>📷 拍照</span>
              </el-button>
              <div v-if="actionType.type == '3'" style=" padding-left: 10px; margin-bottom: 15px;font-size: 12px; color: #909399;">
                发现异常后将开始录像，持续设定时长后继续执行航线
              </div>
              <div v-else-if="actionType.type == '1'" style=" padding-left: 10px; margin-bottom: 15px;font-size: 12px; color: #909399;">
                发现异常后将悬停等待用户接管，持续设定时长后继续执行航线
              </div>
            </div>
          </div>
        </el-dialog>


        <el-form-item label="自动断点续飞" v-if="formData.taskResource != 5 " prop="isContinueFlying">
          <el-tooltip  placement="right-start" >
          <template #content>开启后如果因飞行器电量限制无法完成航线飞行，则自动生成待执行任务，<br/>待充至足够电量后将继续执行直到完成航线飞行</template>
            <QuestionFilled style="width: 1.2em; height: 1.2em; margin-right: 16px" />
          </el-tooltip>
         
            <el-switch
              v-model="formData.isContinueFlying"
              style="

--el-switch-on-color: #13ce66"
              active-value="1"
              inactive-value="0"
            />
        </el-form-item>

        

      </template>

      <el-form-item v-if="formData.taskResource != 5" label="多媒体" prop="file" >
        <UploadImgs v-model="formData.file as string | string[]" />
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
import { TaskApi, TaskVO } from '@/api/tongbei/task'
import { DeviceApi, DeviceListVO  } from '@/api/tongbei/device'
import { WaylineFileApi,WaylineFileVO } from '@/api/tongbei/wayline'
import {QuestionFilled} from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { ElForm } from 'element-plus'
import MapPicker from '@/views/tongbei/screen/UAV/components/MapPicker.vue' // 引入地图选择组件
import { getAccessToken } from '@/utils/auth'
// import MapPicker from '@/views/tongbei/screen/UAV/bchMap.vue' // 引入地图选择组件

import type { UploadProps, UploadUserFile } from 'element-plus'


// 定义表单数据类型接口
interface TaskFormData {
  id?: number;
  taskName?: string;
  taskNumber?: string;
  taskType?: number;
  taskResource?: number;
  taskPointLongitude?: string | number;
  taskPointLatitude?: string | number;
  taskRegion?: number;
  taskDesc?: string;
  taskStatus?: number;
  taskDirector?: string;
  taskContact?: string;
  taskExecMethod?: number;
  taskExecDate?: string;
  taskExecTime?: string;
  taskExecFrequency?: number;
  taskDay?: [string, string];
  taskDays?: number[];
  taskPeriods: string[];
  flightPlan?: number;
  deviceId?: number;
  taskInspectionMethod?: number;
  file?: string | string[];
  isContinueFlying?: string;
  isSpotCheck?: string;
  central?:  [string, string];
  shpJson?: string;
  isAiWarning?: string;
  intelligentRecognitionInfo?: {
    recognitionType?: string; // 智能识别类型字典类型 autoType
    confidenceLevel?: number; // 置信度 可见光识别才有这个属性
    alarmConditions?: {
      type: string; //告警条件对象字典类型 object
      operator: string; //比较运算符字典类型 comparison_operator
      threshold: number; // 阀值
      active: boolean; //是否激活 
    }[]; //告警条件数组
    paletteType?: string; // 调色盘字典类型 thermal_current_palette_style
    triggerActions?: {
      type: string; // 触发动作 字典类型 action
      threshold: number; // 秒数
    }[]; //触发动作数组
    alarmTitle?: string; // 告警标题
    alarmDetail?: string; // 告警内容
  };
}

const soptFile = ref<UploadUserFile[]>([])
const uploadShpUrl = import.meta.env.VITE_BASE_URL + '/admin-api/dock/wayline-image/getPolygonCenter'

// 定义下拉选项类型
interface SelectOption {
  value: number;
  label: string;
}

/** 巡逻任务 表单 */
defineOptions({ name: 'TaskForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗
const deviceOptions = ref<SelectOption[]>([])
const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改

const disabledDate = (time: Date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0); // 获取当天零点时间对象
  return time.getTime() < today.getTime(); // 只允许今天及之后的日期
};



const waylineFileOptions = ref<SelectOption[]>([])
const formRef = ref<InstanceType<typeof ElForm>>() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '创建任务' : '修改任务'
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await TaskApi.getTask(id)

      if(formData.value.file && typeof formData.value.file === 'string'){
        formData.value.file = formData.value.file.split(',')
      }

      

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
    waylineFileOptions.value = data.map((item) => ({
      value: item.id,
      label: item.name // + ':' + item.deviceSn,
    }))
    console.log('waylineFileOptions',waylineFileOptions.value ) 
  } finally {
  }
}



defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  if (formRef.value) {
    await formRef.value.validate()
  }
  // 提交请求
  formLoading.value = true
  try {
    const data = JSON.parse(JSON.stringify(formData.value as unknown as TaskVO)) 

    console.log('data  原始:', data)

    if(data.file && Array.isArray(data.file) && data.file.length > 0){
      data.file = data.file.join(',')
    }else if(!data.file){
      data.file = ''
    }
    console.log('提交内容:', data)

    // 判断是否是图斑核查任务
    if(formData.value.taskResource == 5){
      if (formType.value === 'create') {
        await TaskApi.createSpotCheckTask(data)
        message.success('创建成功')
      } else {
        await TaskApi.updateSpotCheckTask(data)
        message.success('修改成功')
      }
    }else{
      if (formType.value === 'create') {
        await TaskApi.createTask(data)
        message.success('创建成功')
      } else {
        await TaskApi.updateTask(data)
        message.success('修改成功')
      }
    }

    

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
    taskPeriods: [] as string[],
    flightPlan: undefined,
    deviceId: undefined,
    taskInspectionMethod: undefined,
    file: undefined,
    isContinueFlying: '0',
    isSpotCheck: '1',
    central:  ['', ''],
    shpJson: '',
    isAiWarning:'0',
    intelligentRecognitionInfo: {
        recognitionType: '2',
        confidenceLevel: 80, // 默认置信度80
        alarmConditions: [
          // { type: '1', operator: '≥', threshold: 1 },
          // { type: '2', operator: '≥', threshold: 1 },
          // { type: '3', operator: '≥', threshold: 1 },
          { type: '4', operator: '≥', threshold: 1 , active: true },
          { type: '5', operator: '≥', threshold: 1 , active: false },
          { type: '6', operator: '≥', threshold: 1 , active: false }
        ],
        paletteType: 'RAINBOW1', // 默认彩虹色调色盘
        triggerActions: [] as Array<{type: string; selected: boolean; threshold: number}>, // 初始为空，可以动态添加
        alarmTitle: undefined,
        alarmDetail: undefined
      }

  }
  formRef.value?.resetFields()
  soptFile.value = []
}

const formData = ref<TaskFormData>({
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
  isContinueFlying: '0',
  isSpotCheck: '1',
  central:  ['', ''],
  shpJson: '',
  isAiWarning:'1',
  intelligentRecognitionInfo: {
    recognitionType: '2', // 智能识别类型字典类型 autoType: 1-可见光识别 2-红外温度识别 3-三方机载算法
    confidenceLevel: 80, // 默认置信度80
    alarmConditions: [
     // { type: '1', operator: '≥', threshold: 1 },
     // { type: '2', operator: '≥', threshold: 1 },
     // { type: '3', operator: '≥', threshold: 1 },
      { type: '4', operator: '≥', threshold: 1 , active: true },
      { type: '5', operator: '≥', threshold: 1 , active: false },
      { type: '6', operator: '≥', threshold: 1 , active: false }
    ],
    paletteType: 'RAINBOW1', // 默认彩虹色调色盘
    triggerActions: [] as Array<{type: string; selected: boolean; threshold: number}>, // 初始为空，可以动态添加
    alarmTitle: undefined,
    alarmDetail: undefined
  }

})

// 触发动作对话框显示状态
const showTriggerActionDialog = ref(false);

// 更新识别类型的方法
const updateRecognitionType = (type: string) => {
  console.log('更新识别类型： updateRecognitionType', type);
  if (!formData.value.intelligentRecognitionInfo) {
    formData.value.intelligentRecognitionInfo = {
      recognitionType: type,
      confidenceLevel: 80,
      alarmConditions: [],
      paletteType: 'RAINBOW1',
      triggerActions: [],
      alarmTitle: undefined,
      alarmDetail: undefined
    };
  } else {
    formData.value.intelligentRecognitionInfo.recognitionType = type;
  }
  
  // 根据识别类型设置不同的默认告警条件
  if (type === '2') { // 红外温度识别
    formData.value.intelligentRecognitionInfo.alarmConditions = [
      { type: '1', operator: '≥', threshold: 60 , active: true }
    ];
  } else if (type === '1') { // 可见光识别
    formData.value.intelligentRecognitionInfo.alarmConditions = [
     // { type: '1', operator: '≥', threshold: 1 },
    // { type: '2', operator: '≥', threshold: 1 },
    //  { type: '3', operator: '≥', threshold: 1 },
      { type: '4', operator: '≥', threshold: 1 , active: true },
      { type: '5', operator: '≥', threshold: 1 , active: false },
      { type: '6', operator: '≥', threshold: 1 , active: false }
    ];
  }

  console.log("formData.value.intelligentRecognitionInfo.alarmConditions 999 ==========>",formData.value.intelligentRecognitionInfo.alarmConditions );

};

  // 可见光条件选项
const visibleLightConditions = [
  // { type: '1', label: '人', icon: '👤' },
  // { type: '2', label: '车', icon: '🚗' },
  // { type: '3', label: '船', icon: '🚤' },
  { type: '4', label: '枯立木', icon: '🌳' },
  { type: '5', label: '变色木', icon: '🍂' },
  { type: '6', label: '形状', icon: '🔍' }
];

// 红外条件选项
const infraredConditions = [
  { type: '1', label: '温度识别', icon: '🔥' }
];

// 更新调色盘类型的方法
const updatePaletteType = (value: string) => {
  if (formData.value.intelligentRecognitionInfo) {
    formData.value.intelligentRecognitionInfo.paletteType = value;
  }
};

  // 调色盘选项
const paletteOptions = ref([
  { value: 'WHITEHOT', label: '白热' },
  { value: 'BLACKHOT', label: '黑热' },
  { value: 'IRONRED', label: '描红' },
  { value: 'HOTIRON', label: '铁红' },
  { value: 'IRONRED', label: '热铁' },
  { value: 'IRONRED', label: '北极' },
  { value: 'MEDICAL', label: '医疗' },
  { value: 'LAVA', label: '熔岩' },
  { value: 'RAINBOW1', label: '彩虹1' },
  { value: 'RAINBOW2', label: '彩虹2' },
  { value: 'ARCTIC', label: '北极' },
]);









// 触发动作类型
const triggerActionTypes = ref([
  { type: '3', name: '录像' },
  { type: '1', name: '等待接管' },
 // { type: '2', name: '拍照' }
]);

// 获取调色盘背景样式
const getPaletteBackground = (paletteType: string) => {
  const gradients: Record<string, string> = {
    WHITEHOT: 'linear-gradient(to right, #000000, #FFFFFF)',
    BLACKHOT: 'linear-gradient(to right, #FFFFFF, #000000)',
    IRONRED: 'linear-gradient(to right, #000000, #FF0000)',
    RAINBOW1: 'linear-gradient(to right, #FF0000, #FF7F00, #FFFF00, #00FF00, #0000FF, #4B0082, #9400D3)',
    RAINBOW2: 'linear-gradient(to right, #0000FF, #00FFFF, #00FF00, #FFFF00, #FF0000)',
    ARCTIC: 'linear-gradient(to right, #0000FF, #FFFFFF)',
    MEDICAL: 'linear-gradient(to right, #0000FF, #00FFFF, #FF00FF)',
    LAVA: 'linear-gradient(to right, #000000, #FF0000, #FFFF00)',
    HOTIRON: 'linear-gradient(to right, #000000, #FFA500, #FF0000)'
  };
  return gradients[paletteType] || gradients.WHITEHOT;
};

// 检查动作是否已被选择
const isActionSelected = (type: string) => {
  const triggerActions = formData.value?.intelligentRecognitionInfo?.triggerActions || [];
  return triggerActions.some(action => action.type === type) || 
         triggerActions.length >= 2;
};

// 选择触发动作
const selectTriggerAction = (type: string) => {
  if (!formData.value.intelligentRecognitionInfo) {
    formData.value.intelligentRecognitionInfo = {
      recognitionType: undefined,
      confidenceLevel: 80,
      alarmConditions: [
        { type: '1', operator: '≥', threshold: 1 },
        { type: '2', operator: '≥', threshold: 1 },
        { type: '3', operator: '≥', threshold: 1 },
        { type: '4', operator: '≥', threshold: 1 },
        { type: '5', operator: '≥', threshold: 1 },
        { type: '6', operator: '≥', threshold: 1 }
      ],
      paletteType: 'RAINBOW1',
      triggerActions: [],
      alarmTitle: undefined,
      alarmDetail: undefined
    };
  }
  
  if (!formData.value.intelligentRecognitionInfo.triggerActions) {
    formData.value.intelligentRecognitionInfo.triggerActions = [];
  }
  
  if (formData.value.intelligentRecognitionInfo.triggerActions.length >= 2) {
    message.warning('最多添加2个触发动作');
    return;
  }
  
  if (isActionSelected(type)) {
    message.warning('该动作已被选择');
    return;
  }
  
  formData.value.intelligentRecognitionInfo.triggerActions.push({
    type,
    threshold: 60
  });
  
  showTriggerActionDialog.value = false;
};

// 添加方法
const addPeriod = () => {
  if (!formData.value.taskPeriods) {
    formData.value.taskPeriods = [];
  }
  formData.value.taskPeriods.push('' as string);
};

const removePeriod = (index) => {
  if (!formData.value.taskPeriods || formData.value.taskPeriods.length <= 1) {  // 添加长度判断
    message.warning('至少需要保留一个执行时间段');
    return;
  }
  formData.value.taskPeriods.splice(index, 1);
};

// 告警条件相关方法
const addAlarmCondition = () => {
  if (!formData.value.intelligentRecognitionInfo) {
    formData.value.intelligentRecognitionInfo = {
      recognitionType: undefined,
      confidenceLevel: 80,
      alarmConditions: [],
      paletteType: 'RAINBOW1',
      triggerActions: [],
      alarmTitle: undefined,
      alarmDetail: undefined
    };
  }
  
  if (!formData.value.intelligentRecognitionInfo.alarmConditions) {
    formData.value.intelligentRecognitionInfo.alarmConditions = [];
  }
  
  const isInfrared = formData.value.intelligentRecognitionInfo.recognitionType === '2';
  
  // 红外模式下确保只有一条条件
  if (isInfrared) {
    if (formData.value.intelligentRecognitionInfo.alarmConditions.length >= 1) {
      message.warning('红外模式下只能添加一条温度条件');
      return;
    }
    const newCondition = {
      type: '1',
      operator: '≥',
      threshold: 60,
      active: true
    };
    formData.value.intelligentRecognitionInfo.alarmConditions.push(newCondition);
  } else {
    // 可见光模式下找到未使用的类型
    let newType = '1';
    const usedTypes = formData.value.intelligentRecognitionInfo.alarmConditions.map(c => c.type);
    
    // 查找第一个未使用的类型 (1-6)
    for (let i = 1; i <= 6; i++) {
      if (!usedTypes.includes(i.toString())) {
        newType = i.toString();
        break;
      }
    }
    
    const newCondition = {
      type: newType,
      operator: '≥',
      threshold: 1,
      active: true
    };
    formData.value.intelligentRecognitionInfo.alarmConditions.push(newCondition);
  }
};

// 切换条件选中状态
const toggleConditionSelection = (conditionType: string) => {
  if (!formData.value.intelligentRecognitionInfo) {
    formData.value.intelligentRecognitionInfo = {
      recognitionType: undefined,
      confidenceLevel: 80,
      alarmConditions: [],
      paletteType: 'RAINBOW1',
      triggerActions: [],
      alarmTitle: undefined,
      alarmDetail: undefined
    };
  }
  
  if (!formData.value.intelligentRecognitionInfo.alarmConditions) {
    formData.value.intelligentRecognitionInfo.alarmConditions = [];
  }
  
  // 查找是否已存在该类型的条件
  const existingIndex = formData.value.intelligentRecognitionInfo.alarmConditions.findIndex(
    condition => condition.type === conditionType
  );
  
  if (existingIndex !== -1) {
    // 如果已存在，切换其active状态
    const condition = formData.value.intelligentRecognitionInfo.alarmConditions[existingIndex];
    formData.value.intelligentRecognitionInfo.alarmConditions[existingIndex] = {
      ...condition,
      active: !condition.active
    };
  }
};

// 检查条件是否已选中
const isConditionSelected = (conditionType: string) => {
  if (!formData.value.intelligentRecognitionInfo || !formData.value.intelligentRecognitionInfo.alarmConditions) {
    return false;
  }
  return formData.value.intelligentRecognitionInfo.alarmConditions.some(
    condition => condition.type === conditionType
  );
};

const removeAlarmCondition = (index) => {
  if (!formData.value.intelligentRecognitionInfo || !formData.value.intelligentRecognitionInfo.alarmConditions) {
    return;
  }
  if (formData.value.intelligentRecognitionInfo.alarmConditions.length > 1) {
    formData.value.intelligentRecognitionInfo.alarmConditions.splice(index, 1);
  } else {
    message.warning('至少需要保留一个告警条件');
  }
};

// 触发动作相关方法
const addTriggerAction = () => {
  // 此方法被selectTriggerAction替代，但保留以确保兼容性
  showTriggerActionDialog.value = true;
};

const removeTriggerAction = (index) => {
  if (!formData.value.intelligentRecognitionInfo || !formData.value.intelligentRecognitionInfo.triggerActions) {
    return;
  }
  formData.value.intelligentRecognitionInfo.triggerActions.splice(index, 1);
};

// 修改验证规则
const formRules = reactive({
  taskResource: [{ required: true, message: '任务来源不能为空', trigger: 'change' }],
  taskName: [{ required: true, message: '任务名称不能为空', trigger: 'blur' }],
  taskType: [{ required: true, message: '任务类型不能为空', trigger: 'change' }],
  taskInspectionMethod: [{ required: false, message: '任务巡查方式不能为空', trigger: 'change' }],
  taskRegion: [{ required: true, message: '任务区域不能为空', trigger: 'change' }],
  isContinueFlying:[{ required: true, message: '断点续飞不能为空', trigger: 'change' }],
  flightPlan: [{ required: true, message: '航线不能为空', trigger: 'change' }],
  deviceId: [{ required: true, message: '飞行设备不能为空', trigger: 'change' }],

  taskExecMethod: [{ required: true, message: '任务执行方式不能为空', trigger: 'change' }],
  taskPointLongitude: [{ required: true, message: '任务位置纬度不能为空', trigger: 'blur' }],
  taskPointLatitude: [{ required: true, message: '任务位置纬度不能为空', trigger: 'blur' }],
  taskExecTime: [{ required: true, message: '任务执行时间不能为空', trigger: 'change' }],
  taskExecFrequency: [{ required: true, message: '任务执行频率不能为空', trigger: 'change' }],
  taskDay: [{ required: true, message: '执行日期不能为空', trigger: 'change' }],
  taskPeriods: [
    { 
      validator: (rule, value, callback) => {
        if (value.length === 0) {
          callback(new Error('至少需要添加一个执行时间段'));
        } else if (value.some(time => !time)) {
          callback(new Error('所有时间段都必须选择时间'));
        } else {
          callback();
        }
      },
      required: true, 
      trigger: 'change' 
    }
  ],
})
const generateDateRange = () => {
  if (!formData.value.taskDay || !Array.isArray(formData.value.taskDay) || formData.value.taskDay.length !== 2) {
    return;
  }
  
  const start = new Date(Number(formData.value.taskDay[0]));
  const end = new Date(Number(formData.value.taskDay[1]));
  
  // 标准化时间为00:00:00避免时间部分影响
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  
  let current = new Date(start);
  const dates: number[] = [];
  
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

  if (formData.value.taskExecMethod == 3 && (!formData.value.taskPeriods || formData.value.taskPeriods.length == 0)){
    formData.value.taskPeriods = [''] as string[]
  }

}, { deep: true });


// 添加响应式坐标
const selectedCoord = ref<number[]>([])
const mapPicker = ref()


watch(() => selectedCoord, (val) => {
  if (val && Array.isArray(val.value)) {
    if (val.value.length === 2 && !isNaN(val.value[0]) && !isNaN(val.value[1])) {
      formData.value.taskPointLongitude = String(Number(val.value[0].toFixed(6)))
      formData.value.taskPointLatitude = String(Number(val.value[1].toFixed(6)))
    } else {
      formData.value.taskPointLongitude = undefined
      formData.value.taskPointLatitude = undefined
    }
  }

}, { deep: true });

// 手动更新地图位置的方法
const updateMapPosition = () => {
  const { taskPointLongitude, taskPointLatitude } = formData.value;
  if (taskPointLongitude !== undefined && taskPointLatitude !== undefined && 
      !isNaN(Number(taskPointLongitude)) && !isNaN(Number(taskPointLatitude))) {
    selectedCoord.value = [Number(taskPointLongitude), Number(taskPointLatitude)]
    nextTick(() => {
      if (mapPicker.value) {
        mapPicker.value.updatePositionFromParent([Number(taskPointLongitude), Number(taskPointLatitude)])
      }
    })
  } else {
    ElMessage.warning('请输入有效的经纬度值')
  }
}

const handleRemove: UploadProps['onRemove'] = (file, uploadFiles) => {
  console.log(file, uploadFiles)
}

const handlePreview: UploadProps['onPreview'] = (uploadFile) => {
  console.log(uploadFile)
}

const handleExceed: UploadProps['onExceed'] = (files, uploadFiles) => {
  ElMessage.warning(
    `The limit is 3, you selected ${files.length} files this time, add up to ${
      files.length + uploadFiles.length
    } totally`
  )
}

const beforeRemove: UploadProps['beforeRemove'] = (uploadFile, uploadFiles) => {
  return ElMessageBox.confirm(
    `Cancel the transfer of ${uploadFile.name} ?`
  ).then(
    () => true,
    () => false
  )
}

const handleSuccess: UploadProps['onSuccess'] = (response) => {
   console.log('handleSuccess ========>',response)
  if (response && typeof response === 'object') {
    if( response.code == 0 ){

      // 将返回的中心点坐标赋值给central
      if (response.data.central && Array.isArray(response.data.central)) {
        // 将响应中的中心点数据转换为字符串赋值
        formData.value.central = [String(response.data.central[0] || ''), String(response.data.central[1] || '')]
      }

      // 将返回的shpJson数据赋值给shpJson
      if (response.data.shpJson) {
        formData.value.shpJson = response.data.shpJson
      }

    }
    
  }
}



</script>
<style scoped>
.period-item {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.target-detection{
    padding: 20px;
    margin-bottom: 20px;
    background: linear-gradient(#fff, #fff) padding-box padding-box, linear-gradient(115deg, #e889f1 10%, #8064fe 83%) border-box;
    border: 2px solid transparent;
    border-radius: 8px;
}


/* 标签选择器样式 */
.el-tag.is-active {
  color: white;
  background-color: #409eff;
  border-color: #409eff;
}

/* 调色盘预览项样式 */
.palette-item {
  width: 80px;
  padding: 5px;
  text-align: center;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.3s;
}

/* 条件标签样式 */
.condition-tag {
  display: flex;
  padding: 8px 16px;
  font-size: 14px;
  cursor: pointer;
  background-color: #f0f2f5;
  border: 2px solid transparent;
  border-radius: 10px;
  transition: all 0.3s;
  align-items: center;
}

.condition-tag:hover {
  background-color: #e6f7ff;
  border-color: #409eff;
}

.condition-tag.is-selected {
  color: white;
  background-color: #409eff;
  border-color: #409eff;
}

.condition-icon {
  margin-right: 6px;
  font-size: 16px;
}

.palette-item:hover {
  background-color: #f5f7fa;
}

.palette-item.is-selected {
  background-color: #e6f7ff;
  border: 1px solid #409eff;
}

.palette-preview {
  width: 100%;
  height: 40px;
  margin-bottom: 5px;
  border-radius: 4px;
}

.palette-name {
  font-size: 12px;
  color: #606266;
}

/* 触发动作选项样式 */
.trigger-action-option {
  margin-bottom: 10px;
}

.trigger-action-option .el-button {
  border-radius: 4px;
}

</style>