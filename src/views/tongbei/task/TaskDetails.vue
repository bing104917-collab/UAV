<template>
  <div class="min-h-screen bg-gray-50 task-details-container">
    <!-- 顶部状态栏 -->
    <div class="bg-white rounded-lg shadow-sm p-4 mb-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-4">
          <div class="text-xl font-bold">任务详情</div>
          <el-tag v-if="warningList.length > 0" type="danger">告警</el-tag>
          <dict-tag :type="DICT_TYPE.TASK_STATUS" :value="detailsData.taskStatus" />
        </div>
        <div>
          <!-- 暂时关闭 手动提交逻辑 -->
          <el-button
            type="primary"
            :loading="statusLoading"
            v-if="detailsData.taskStatus == 3 || detailsData.taskStatus == 5 || detailsData.taskStatus == 8"
            @click="handleStatusUpdate"
          >
            {{
              detailsData.taskStatus === 1
                ? "开始执行"
                : detailsData.taskStatus === 2
                ? "提交任务信息"
                : "提交审核信息"
            }}
          </el-button>

          <el-button type="success" plain class="!rounded-button whitespace-nowrap cursor-pointer" @click="downloadTaskReport">
              <el-icon class="mr-1">
                <Download />
              </el-icon>
              任务报告
          </el-button>
          
        </div>
      </div>
      <!-- 任务概要 -->
      <div class="grid grid-cols-5 gap-6 mt-4 pt-4 border-t border-gray-100">
        <div class="text-center">
          <div class="text-gray-500 text-sm mb-1">任务名称</div>
          <div class="text-md font-medium">{{ detailsData.taskName }}</div>
        </div>
        <div class="text-center">
          <div class="text-gray-500 text-sm mb-1">任务类型</div>
          <div class="text-md font-medium">
            <dict-tag :type="DICT_TYPE.TASK_TYPE" :value="detailsData.taskType" />
          </div>
        </div>

        <div class="text-center">
          <div class="text-gray-500 text-sm mb-1">任务来源</div>
          <div class="text-md font-medium">
            <dict-tag :type="DICT_TYPE.TASK_RESOURCE" :value="detailsData.taskResource" />
          </div>
        </div>

        <div class="text-center" v-if="detailsData.taskExecMethod == 4">
          <div class="text-gray-500 text-sm mb-1">任务目标经纬度</div>
          <div class="text-md font-medium">
            {{ detailsData.taskPointLongitude }} ,{{ detailsData.taskPointLatitude }}
          </div>
        </div>

        <!-- <div class="text-center">
          <div class="text-gray-500 text-sm mb-1">任务巡查方式</div>
          <div class="text-md font-medium">  <dict-tag :type="DICT_TYPE.TASK_INSPECTION_METHOD" :value="detailsData.taskInspectionMethod" /></div>
        </div> -->

        <div class="text-center">
          <div class="text-gray-500 text-sm mb-1">任务执行时长</div>
          <div class="text-md font-medium">{{ taskDuration() }}</div>
        </div>

        <div class="text-center">
          <div class="text-gray-500 text-sm mb-1">任务执行距离</div>
          <div class="text-md font-medium">{{ formatDistance(detailsData.distance) }}</div>
        </div>

        <div class="text-center" v-if="detailsData.taskInspectionMethod == 1">
          <div class="text-gray-500 text-sm mb-1">负责人</div>
          <div class="text-md font-medium">{{ detailsData.taskDirector }}</div>
        </div>
        <div class="text-center" v-if="detailsData.taskInspectionMethod == 1">
          <div class="text-gray-500 text-sm mb-1">联系方式</div>
          <div class="text-md font-medium">{{ detailsData.taskContact }}</div>
        </div>
        <div class="text-center">
          <div class="text-gray-500 text-sm mb-1">任务描述</div>
          <div class="text-md font-medium">{{ detailsData.taskDesc }}</div>
        </div>
        <div class="text-center" v-if="detailsData.taskStatus == 4">
          <div class="text-gray-500 text-sm mb-1">审核结果</div>
          <div class="text-md font-medium">
            {{ getDictLabel(DICT_TYPE.AUDIT_STATUS, detailsData.auditStatus) }}
          </div>
        </div>
        <div class="text-center" v-if="detailsData.taskStatus == 4">
          <div class="text-gray-500 text-sm mb-1">案件描述</div>
          <div class="text-md font-medium">{{ detailsData.auditRemarks }}</div>
        </div>
        <div class="text-center">
          <div class="text-gray-500 text-sm mb-1">任务附件</div>
          <div class="text-md font-medium flex gap-4 flex-justify-center">
            <el-image
              v-for="item in detailsData.file"
              :key="item"
              class="w-120px"
              lazy
              :src="item"
              :preview-src-list="[item]"
              preview-teleported
              fit="cover"
            />
          </div>
        </div>
        <div class="text-center" v-if="detailsData.taskStatus == 4">
          <div class="text-gray-500 text-sm mb-1">填报附件</div>
          <div class="text-md font-medium flex gap-4 flex-justify-center">
            <!-- {{ detailsData.file2 }} -->
            <el-image
              v-for="item in detailsData.file2"
              :key="item"
              class="w-120px"
              lazy
              :src="item"
              :preview-src-list="[item]"
              preview-teleported
              fit="cover"
            />
          </div>
        </div>
      </div>
    </div>
    <div class="grid grid-cols-5 gap-4 mb-4">
      <div class="col-span-2 space-y-4" v-if="warningList.length > 0">
        <div class="bg-white rounded-lg shadow-sm p-4">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-md font-medium">
              告警记录(
              <span class="text-red-500">{{ warningList.length }}</span>

              )
            </h3>
            <el-button type="danger" plain class="!rounded-button whitespace-nowrap" @click="handleWarningExport">
              <el-icon class="mr-1">
                <Printer />
              </el-icon>
              告警报告
            </el-button>
          </div>
          <div class=" ">
            <el-table
              :data="warningList"
              style="width: 100%"
              :height="244"
            >
              <el-table-column
                prop="createTime"
                :formatter="dateFormatter"
                label="时间"
                width="220"
              />
              <el-table-column prop="irTemp" label="条件" min-width="120">
                <template #default="{ row }">
                  <span v-if="row.irTemp">温度≥{{ row.irTemp }}°C‌</span>
                  <span v-else> - </span>
                </template>
              </el-table-column>
              <el-table-column prop="content" label="图片" min-width="120">
                <template #default="{ row }">
                  <img
                    class="h-80px w-120px cursor-pointer"
                    :src="row.photoUrl"
                    @click.stop="handleWarningClick(row)"
                  />
                </template>
              </el-table-column>
            </el-table>
          </div>
        </div>
      </div>
      <!-- v-if="detailsData.taskResource != 5"  -->
      <div :class="warningList.length > 0 ? 'col-span-3 space-y-4' : 'col-span-5 space-y-4'">
        <div class="bg-white rounded-lg shadow-sm p-4">
          <h3 class="text-md font-medium">多媒体记录({{ images.length }})</h3>
          <div class=" ">
            <!-- @preview="handlePreview" -->
            <!-- {{images[0]}} -->
            <FlightMaterial
            class="greenBorder"
            :images="images"
            :iot-length="images.length"
            :pre-num="preNum"
            @preview="handlePanoramaPreview"
          />
          </div>
        </div>
      </div>
    </div>
    <div class="grid grid-cols-5 gap-4">
      <!-- 左侧任务列表和无人机状态 -->
      <div class="col-span-2 space-y-4">
        <!-- 任务策略 -->
        <div class="bg-white rounded-lg shadow-sm p-4">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-md font-medium">任务策略</h3>
          </div>
          <div class="space-y-3">
            <div class="flex justify-between items-center text-sm">
              <span class="text-gray-600">执行方式</span>
              <span class="font-medium">
                {{ getDictLabel(DICT_TYPE.TASK_EXEC_METHOD, detailsData.taskExecMethod) }}
              </span>
            </div>
            <div class="flex justify-between items-center text-sm">
              <span class="text-gray-600">执行日期</span>
              <span class="font-medium">{{
                formatDate(detailsData.createTime, "YYYY-MM-DD")
              }}</span>
            </div>
            <div class="flex justify-between items-center text-sm">
              <span class="text-gray-600">执行时间</span>
              <span class="font-medium">{{
                formatDate(detailsData.createTime, "HH:mm:ss")
              }}</span>
            </div>
            <div
              v-if="detailsData.taskExecFrequency"
              class="flex justify-between items-center text-sm"
            >
              <span class="text-gray-600">执行频率</span>
              <span class="font-medium">{{ detailsData.taskExecFrequency }}次</span>
            </div>
          </div>
        </div>
        <!-- 任务日志 -->
        <div class="bg-white rounded-lg shadow-sm p-4 h-[446px]">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-md font-medium">任务日志</h3>
            <!-- <el-button type="primary" plain class="!rounded-button whitespace-nowrap">
              <el-icon class="mr-1">
                <Download />
              </el-icon>
              导出日志
            </el-button> -->
          </div>
          <el-table :data="activities" style="width: 100%" height="320">
            <el-table-column prop="content" label="内容" min-width="120" />
            <el-table-column prop="time" label="时间" width="220" />
            <!-- <el-table-column prop="type" label="类型" width="120">
              <template #default="{ row }">
                <el-tag :type="row.type === '警告' ? 'warning' : 'info'" class="!rounded-button">
                  {{ row.type }}
                </el-tag>
              </template>
</el-table-column> -->
          </el-table>
        </div>
      </div>
      <!-- 右侧内容区域  -->
      <div class="col-span-3 space-y-4" v-if="detailsData.taskResource == 5" >
        
        <div class="bg-white rounded-lg shadow-sm p-4">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-md font-medium">
              图斑核查
            </h3>
            <div class="flex items-center space-x-2">

              <el-button type="warning" plain  class="!rounded-button whitespace-nowrap" @click="handleZhengSheExport">
                <el-icon class="mr-1">
                  <Printer />
                </el-icon>
                图斑核查报告
              </el-button>

              <el-button
                @click="handleFullscreenZhengshe"
                type="primary"
                class="!rounded-button whitespace-nowrap"
              >
                <el-icon class="mr-1">
                  <FullScreen />
                </el-icon>
                全屏
              </el-button>

              <el-button class="!rounded-button whitespace-nowrap" @click="jumpToTask">
                <el-icon class="mr-1">
                  <VideoPlay />
                </el-icon>
                智能座舱
              </el-button>
            </div>
          </div>
          <div class="relative w-full overflow-hidden">
           
            <div  class="relative w-full h-[546px]">
              <div class="absolute inset-0" id="zhengsheBox" >
                <zhengshe :mapData="detailsData.imageInfoVo" class="relative w-full h-[546px]" />
              </div>
            </div>

           
           
          </div>
        </div>
      </div>

      <div class="col-span-3 space-y-4" v-else >

        
        <!-- 无人机飞行直播 -->
        <div class="bg-white rounded-lg shadow-sm p-4">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-md font-medium">
              {{ detailsData.taskStatus == 2 ? "视频直播" : "视频回放" }}
              
              <span >({{ mp4Arr.length }})</span>

              
              <!-- {{dockSn}} {{ uavSn }} uavShow{{uavShow}} -->
            </h3>
            <div class="flex items-center space-x-2">
              <el-button
                v-if="detailsData.taskStatus == 3 || detailsData.taskStatus == 4"
                @click="handleFullscreen"
                type="primary"
                class="!rounded-button whitespace-nowrap"
              >
                <el-icon class="mr-1">
                  <FullScreen />
                </el-icon>
                全屏
              </el-button>

              <el-button class="!rounded-button whitespace-nowrap" @click="jumpToTask">
                <el-icon class="mr-1">
                  <VideoPlay />
                </el-icon>
                大屏智能座舱
              </el-button>
               <el-button class="!rounded-button whitespace-nowrap" @click="jumpToTaskPC">
                <el-icon class="mr-1">
                  <VideoPlay />
                </el-icon>
                PC端智能座舱
              </el-button>
            </div>
          </div>
          <div class="relative w-full overflow-hidden">
            <div
              v-if="detailsData.taskStatus == 1"
              class="w-full h-[546px] flex items-center justify-center"
            >
              <el-empty
                description="任务尚未开始"
                :image-size="160"
                class="text-gray-300"
              />
            </div>
            <div v-if="detailsData.taskStatus == 2" class="relative w-full h-[546px]">
              <div class="absolute inset-0">
                <LiveBarOne
                  live-source="details"
                  v-if="uavShow == false && dockSn != ''"
                  :live-sn="dockSn"
                />

                <LiveBarOne
                  live-source="details"
                  v-if="uavShow == true && uavSn != ''"
                  :live-sn="uavSn"
                  :live-type="'99-0-0'"
                />
              </div>
            </div>

            <video
              v-if="
                detailsData.taskStatus == 3 ||
                detailsData.taskStatus == 4 ||
                detailsData.taskStatus == 5 ||
                detailsData.taskStatus == 8 
              "
              ref="videoRef"
              class="w-full h-[488px] bg-black object-cover"
              :src="mp4Arr[currentVideoIndex]"
              controls
              @click="handleFullscreen"
            >
              您的浏览器不支持视频播放
            </video>
            <!-- 视频切换控件 -->
            <div
              v-if="
                detailsData.taskStatus == 3 ||
                detailsData.taskStatus == 4 ||
                detailsData.taskStatus == 5 ||
                detailsData.taskStatus == 8 
              "
              class="mt-4 flex items-center justify-center space-x-4"
            >
              <el-button
                type="primary"
                class="!rounded-button"
                @click="handleVideoSwitch('prev')"
                :disabled="mp4Arr.length <= 1"
              >
                <el-icon>
                  <ArrowLeftBold />
                </el-icon>
              </el-button>
              <span class="text-gray-600 text-sm">
                {{ currentVideoIndex + 1 }}/{{ mp4Arr.length }}
              </span>
              <el-button
                type="primary"
                class="!rounded-button"
                @click="handleVideoSwitch('next')"
                :disabled="mp4Arr.length <= 1"
              >
                <el-icon>
                  <ArrowRightBold />
                </el-icon>
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <!-- 底部固定表单 -->
  <div class="footer-form" v-if="footBottomShow">
    <div class="footer-form-inner">
      <div class="flex items-start space-x-4">
        <el-form ref="formRef" :model="formData" :rules="formRules" label-width="100px">
          <el-form-item label="附件">
            <UploadImgs :limit="6" v-model="formData.file2" />
          </el-form-item>
          <el-form-item label="审核结果" prop="auditStatus">
            <el-radio-group v-model="formData.auditStatus" class="flex space-x-4">
              <el-radio
                v-for="dict in getIntDictOptions(DICT_TYPE.AUDIT_STATUS)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-radio-group>
          </el-form-item>
          <!--   正常 异常 异常描述 -->
          <!-- 当审核结果为异常时，去掉案件描述的必填 -->
          <el-form-item v-if="formData.auditStatus == 1" label="案件描述">
            <el-input
              v-model="formData.auditRemarks"
              type="textarea"
              :autosize="{ minRows: 2, maxRows: 4 }"
              placeholder="请输入案件描述"
            />
          </el-form-item>
          <el-form-item v-else label="案件描述" prop="auditRemarks">
            <el-input
              v-model="formData.auditRemarks"
              type="textarea"
              :autosize="{ minRows: 2, maxRows: 4 }"
              placeholder="请输入案件描述"
            />
          </el-form-item>
        </el-form>
        <div class="flex space-x-2">
          <el-button
            type="primary"
            class="!rounded-button whitespace-nowrap"
            @click="handleSubmit"
          >
            确认提交
          </el-button>
          <el-button class="!rounded-button whitespace-nowrap" @click="handleCancel">
            取消
          </el-button>
        </div>
      </div>
    </div>
  </div>

  <div v-if="fullScreen" class="fullscreen-preview" @click="fullScreen = false">
    <img :src="images[previewIndex]" class="preview-image" @click.stop />
    <button class="close-button" @click.stop="fullScreen = false" aria-label="关闭">
      ×
    </button>
  </div>

  <!-- 告警快照弹窗 -->
  <el-dialog
    v-model="dialogVisible"
    title="告警快照"
    width="25%"
    center
    :show-close="true"
    :close-on-click-modal="true"
  >
    <!-- 上部：媒体显示区 -->
    <div class="snapshot-image-container" v-if="currentWarning">
      <div class="image-wrapper">
        <img 
          ref="imgRef"
          v-if="showMediaType === 'image' && currentWarning.photoUrl"
          :src="currentWarning.photoUrl" 
          alt="告警快照" 
          class="snapshot-image" 
          @load="handleImageLoad"
        />
        <video
          v-else-if="showMediaType === 'video' && currentWarning.videoUrl"
          ref="videoRef"
          class="w-full h-[410px] bg-black object-cover"
          :src="currentWarning.videoUrl"
          autoplay
          controls
          @click="handleFullscreen"
        >
          您的浏览器不支持视频播放
        </video>
       
       
        <!-- 温度层 -->
        <div ref="irContainerRef" class="ir-container" v-if="showMediaType === 'image' && currentWarning.photoUrl">
          <div class="ir-content">
            <div ref="irItemTop" class="ir-item ir-item-top">
              <div class="ir-label temp-circle temp-circle-red"></div>
              <div class="ir-value">{{ irTempMax }} °C</div>
            </div>
            <div ref="irItemBottom" class="ir-item ir-item-bottom">
              <div class="ir-label temp-circle temp-circle-blue"></div>
              <div class="ir-value">{{ irTempMin }} °C</div>
            </div>
          </div>
        </div>
      </div>
      
    </div>

    <!-- 中部：操控区域 -->
    <div class="navigation-controls">
      <div class="navigation-left">
        <el-button
          @click="toggleMediaType"
          :disabled="!hasBothMediaTypes"
          type="primary"
          plain
          :icon="showMediaType === 'image' ? VideoCamera : Camera"
        >
          {{ showMediaType === 'image' ? '显示视频' : '显示图片' }}
        </el-button>
      </div>
      
      <div class="navigation-center">
        <el-button
          @click="prevWarning"
          :disabled="currentWarningIndex === 0"
          :icon="ArrowLeftBold"
          type="primary"
          circle
        />
        <span class="page-info"
          >{{ currentWarningIndex + 1 }} / {{ warningList.length }}</span
        >
        <el-button
          @click="nextWarning"
          :disabled="currentWarningIndex === warningList.length - 1"
          :icon="ArrowRightBold"
          type="primary"
          circle
        />
      </div>
    </div>

    <!-- 下部：告警详情 -->
    <div class="warning-details" v-if="currentWarning">
      <el-card>
        <template #header>
          <div class="card-header">
            <h4>告警详情</h4>
            <!-- {{ currentWarning }} -->
          </div>
        </template>
        <div class="detail-item">
          <span class="label">时间:</span>
          <span class="value">{{ formatDate(currentWarning.createTime) }}</span>
        </div>
        <div class="detail-item">
          <span class="label">类型:</span>
          <span class="value">{{
            getDictLabel(DICT_TYPE.WARNING_TYPE, currentWarning.warningType) || "温度异常"
          }}</span>
        </div>
        <div class="detail-item">
          <span class="label">条件:</span>
          <span class="value">温度≥{{ currentWarning.irTemp || 50 }}°C‌</span>
        </div>
        <div class="detail-item">
          <span class="label">触发动作:</span>
          <span class="value">拍照，录像（15秒）</span>
        </div>
        <div class="detail-item">
          <span class="label">所在位置:</span>
          <span class="value">
            {{ currentWarning?.longitude || "-" }}，{{ currentWarning?.latitude || "-" }}
            <el-button
              @click="copyWarningDetails"
              :icon="DocumentCopy"
              type="text"
              size="small"
            />
          </span>
        </div>
      </el-card>
    </div>
  </el-dialog>

  <!-- 全景预览组件 -->
  <PanoramaViewer 
    v-model="showPanoramaViewer" 
    :url="currentPanoramaUrl"
    :markers-data="allTaskImages"
    @preview-image="handlePanoramaMarkerClick"
    @update:url="(url) => currentPanoramaUrl = url"
  />
</template>

<script lang="ts" setup>
import { ref, onMounted, reactive, nextTick, computed, onUnmounted } from "vue";
import { useRoute } from "vue-router";
import {
  VideoPlay,
  VideoPause,
  Download,
  Printer,
  VideoCamera,
  Camera,
  FullScreen,
  SwitchButton,
  Edit,
  Upload,
  Check,
  ArrowLeftBold,
  ArrowRightBold,
  DocumentCopy,
} from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import * as echarts from "echarts";
import { TaskDetailApi, TaskDetailVO } from "@/api/tongbei/taskdetail";
import { DeviceApi, DeviceListVO } from "@/api/tongbei/device";
import { formatDate, dateFormatter } from "@/utils/formatTime";
import { DICT_TYPE, getDictLabel, getDictObj, getIntDictOptions } from "@/utils/dict";
import * as ConfigApi from "@/api/infra/config";
import { useIcon } from "@/hooks/web/useIcon";
import LiveBarOne from "@/views/tongbei/screen/UAV/componts/LiveBarOne.vue"; // 引入 LiveBar 直播组件
import FlightMaterial from "@/views/tongbei/task/components/FlightMaterial.vue"; // 引入 FlightMaterial 组件
import zhengshe from "@/views/tongbei/task/components/zhengshe.vue";
import PanoramaViewer from '@/views/tongbei/file/components/Panorama/PanoramaViewer.vue'; // 引入全景图预览组件
import download from '@/utils/download'

const router = useRouter(); // 路由
const formLoading = ref(false);
const statusLoading = ref(false); // 状态更新加载状态
const formType = ref(""); // 表单的类型：create - 新增；update - 修改

const detailsData = ref({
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
  flightPlan: undefined,
  deviceId: undefined,
  taskInspectionMethod: undefined,
  file2: undefined,
  createTime: undefined,
  waylineEndTime: undefined,
  deviceDO: {
    childSn: undefined,
  },
  file: undefined,
  auditStatus: undefined,
  auditRemarks: undefined,
  distance: undefined,
  central:[],
  shpJson:{},
  imageInfoVo:{
    centralPoint:{},
    eventVo:{},
    yawDeg:0,
    xbEvent:undefined,
    imageUrl:'',
    shpJson:{},
    central:[]
  }
});

// 全景图相关状态
const showPanoramaViewer = ref(false)
const currentPanoramaUrl = ref('')
const allTaskImages = ref<string[]>([]) // 存储当前任务的所有图片 URL

// 处理图片预览点击
const handlePanoramaPreview = (index: number) => {
  const url = images.value[index]
  if (url) {
    currentPanoramaUrl.value = url
    showPanoramaViewer.value = true
  }
}

// 处理全景图中的平面图点击预览
const handlePanoramaMarkerClick = (url: string) => {
  // 直接更新当前 URL，触发 PanoramaViewer 内部切换
  currentPanoramaUrl.value = url
}

// 监听 detailsData 变化，收集所有图片用于传递给全景组件
watch(() => detailsData.value.file, (newFiles) => {
  console.log('TaskDetails - detailsData.file changed:', newFiles)
  if (newFiles && Array.isArray(newFiles)) {
    // 确保是字符串数组
    allTaskImages.value = [...newFiles]
    console.log('TaskDetails - Updated allTaskImages:', allTaskImages.value)
  }
}, { immediate: true, deep: true })

const images = ref([]);
const mp4Arr = ref([]);

// 另外监听 images 计算属性，以防 detailsData.file 结构不同
watch(() => images.value, (newImages) => {
    console.log('TaskDetails - images computed property changed:', newImages)
    if (newImages && newImages.length > 0) {
        allTaskImages.value = [...newImages]
    }
}, { immediate: true })
const formRef = ref(); // 表单
const formData = ref({
  id: undefined,
  file2: undefined,
  taskStatus: undefined,
  auditStatus: 1,
  auditRemarks: undefined,
});

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    file2: undefined,
    taskStatus: undefined,
    auditStatus: 1,
    auditRemarks: undefined,
  };
  formRef.value?.resetFields();
};

const formRules = reactive({
  file2: [{ required: false, message: "多媒体不能为空", trigger: "blur" }],
  auditStatus: [{ required: true, message: "审核结果不能为空", trigger: "blur" }],
  auditRemarks: [{ required: false, message: "案件描述不能为空", trigger: "blur" }],
});

const route = useRoute();
const taskId = ref(route.query.id as any);
const jobId = ref(route.query.jobId as string);
const dockSn = ref(route.query.deviceSn as string);
const uavSn = ref(route.query.uavSn as string);
const minioUrl = ref(localStorage.getItem("minioUrl"));

const footBottomShow = ref(false);
/** 重置detials */
const resetDetailsData = () => {
  detailsData.value = {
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
    flightPlan: undefined,
    deviceId: undefined,
    taskInspectionMethod: undefined,
    file2: undefined,
    createTime: undefined,
    waylineEndTime: undefined,
    deviceDO: {
      childSn: undefined,
    },
    file: undefined,
    auditStatus: undefined,
    auditRemarks: undefined,
    distance: undefined,
  };
};
const message = useMessage() // 消息弹窗
/**  详情操作 */
defineOptions({ name: "TaskDetails" });

const handleSubmit = async () => {
  await formRef.value.validate();

  await TaskDetailApi.updateTaskDetail({
    id: taskId.value,
    file2: formData.value.file2 ? formData.value.file2.join(",") : formData.value.file2,
    auditStatus: formData.value.auditStatus,
    auditRemarks: formData.value.auditRemarks,
    taskStatus: 4,
  });
  console.log("提交内容:", formData.value);
  ElMessage.success("状态更新成功");
  await open(taskId.value); // 刷新详情数据
  footBottomShow.value = false;
};

const handleCancel = () => {
  resetForm();
  footBottomShow.value = false;
};

// 状态更新处理
const handleStatusUpdate = async () => {
  try {
    statusLoading.value = true;
    console.log("更新状态:", detailsData.value.taskStatus);
    if (detailsData.value.taskStatus == 1) {
      await TaskDetailApi.updateTaskDetail({
        id: taskId.value,
        taskStatus: 2,
      });
      ElMessage.success("状态更新成功");
      await open(taskId.value); // 刷新详情数据
    } else if (
      detailsData.value.taskStatus == 2 ||
      detailsData.value.taskStatus == 3 ||
      detailsData.value.taskStatus == 5 ||
      detailsData.value.taskStatus == 8
    ) {
      footBottomShow.value = true;
    } else {
    }
  } catch (error) {
    ElMessage.error("状态更新失败");
    console.error("状态更新错误:", error);
  } finally {
    statusLoading.value = false;
  }
};

const handleSpotCheck = async () => {
  try {
    window.open(`/zhengshe?id=${taskId.value}`);
    
  } catch (error) {
   
  }
}

const activities = ref([]);

// 飞行日志
const getLogs = async () => {
  try {
    let data = {
      id: detailsData.value.jobId,
      sn: detailsData.value.deviceDO.childSn,
      startTime: detailsData.value.createTime,
      endTime: detailsData.value.waylineEndTime || "",
      url:
        detailsData.value.taskExecMethod != 4
          ? "getFlightTaskProgreBySn"
          : "getGuideFlightTaskProgreBySn",
    };
    let res = [];
    res = await DeviceApi.getFlightTaskProgreBySn(data).catch((error) => {
      console.error("API调用失败:", error);
      // 统一错误处理逻辑
      throw new Error(`任务进度获取失败: ${error.message}`);
    });

    console.log("任务进度获取成功:", res);

    if (res.length > 0) {
      activities.value = res.map((item: any) => {
        return {
          content:
            item.currentStepMessage ===
            "触发开始命令，飞行器触发读航线等逻辑，还未开始任务，处于准备状态"
              ? "无人机起飞，进入预备航点"
              : item.currentStepMessage === "任务准备中"
              ? "系统准备中：正在加载航线数据"
              : item.currentStepMessage === "进入航线,到第一个航点"
              ? "进入航线"
              : item.currentStepMessage === "航线执行"
              ? `无人机到达第${item.percent == 0 ? 1 : item.percent}个航点`
              : item.currentStepMessage,
          percent: item.percent,
          time: formatDate(item.createTime),
          type: item.currentStepMessage === "任务准备中" ? "warning" : "info",
        };
      });
      // activities.value[activities.value.length - 1].type = 'primary'
      // activities.value[activities.value.length - 1].icon = Loading

      activities.value.reverse();

      // console.log("任务日志", activities.value);

      activities.value.forEach((item) => {
        if (item.content === "航线结束" || item.content === "自动降落") {
          if (timer.value) clearInterval(timer.value);
          console.log("任务结束 关闭任务更新");
        }
      });
    }
  } catch (error) {
    console.log(error);
  }
};

const iotUrl = ref("");

const getIotUrl = async () => {
  const data = await ConfigApi.getConfigKey("minioIot");
  console.log("data", data);
  if (data && data.length > 0) {
    iotUrl.value = data;
    localStorage.setItem("iotUrl", iotUrl.value);
  }
};

// 飞行素材
// const images = ref([]); // Removed redeclaration
// const mp4Arr = ref([]); // Removed redeclaration
const getPhotoList = async () => {
  try {
    const res = await DeviceApi.getFilesByJobId(jobId.value);
    console.log("res", res);
    if (res.length > 0) {
      images.value = [];
      mp4Arr.value = [];
      // 前台去重
      const uniqueKeys = new Set();
      res.forEach((item: any) => {
        if (item.objectKey.includes(".jpeg")) {
          const fullPath = iotUrl.value + "/tongbei/" + item.objectKey;
          if (!uniqueKeys.has(fullPath)) {
            uniqueKeys.add(fullPath);
            images.value.push(fullPath);
          }
        }
        if (item.objectKey.includes(".mp4")) {
          const fullPath = iotUrl.value + "/tongbei/" + item.objectKey;
          mp4Arr.value.push(fullPath);
        }
      });
      mp4Arr.value = mp4Arr.value.reverse();
      
      console.log("mp4Arr -----------", mp4Arr.value, mp4Arr.value.length);
    }
  } catch (e) {
    console.log("getPhotoList error", e);
  }
};

const taskDuration = () => {
  if (detailsData.value.waylineEndTime && detailsData.value.beginTime) {
    let start = Number(detailsData.value.beginTime);
    let end = Number(detailsData.value.waylineEndTime);
    console.log("时间戳", start, end);
    // 判断时间戳长度，如果是毫秒级（13位），转换为秒级
    if (detailsData.value.beginTime.toString().length === 13) {
      start = Math.floor(start / 1000);
    }
    if (detailsData.value.waylineEndTime.toString().length === 13) {
      end = Math.floor(end / 1000);
    }

    console.log("时间戳", start.toString().length, end.toString().length);
    
    const diff = end - start; // 时间差（秒）
    console.log("时间差", diff);
    // 将秒转换为时分秒
    const hours = Math.floor(diff / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    const seconds = diff % 60;

    // 格式化为 HH:mm:ss
    return [
      hours.toString().padStart(2, "0"),
      minutes.toString().padStart(2, "0"),
      seconds.toString().padStart(2, "0"),
    ].join(":");
  }
  return "-"; // 无结束时间时显示占位符
};

const open = async (id?: any) => {
  console.log("open", id);
  resetDetailsData();
  // 修改时，设置数据
  if (id) {
    try {
      detailsData.value = await TaskDetailApi.getTaskDetail(id);
      console.log("详情数据", detailsData.value);
      dockSn.value = detailsData.value?.deviceDO?.deviceSn || dockSn.value;
      uavSn.value = detailsData.value?.deviceDO?.childSn || uavSn.value;
      if (detailsData.value.file) {
        detailsData.value.file = detailsData.value.file.split(",").map((item: any) => {
          return minioUrl.value + item;
        });
      }
      if (detailsData.value.file2) {
        detailsData.value.file2 = detailsData.value.file2.split(",").map((item: any) => {
          return minioUrl.value + item;
        });
      }

      if(detailsData.value.taskResource == 5 &&  detailsData.value?.imageInfoVo?.imageUrl) {
        detailsData.value.imageInfoVo.shpJson = JSON.parse(detailsData.value.shpJson)
        detailsData.value.imageInfoVo.central = JSON.parse(detailsData.value.central)
        console.log('detailsData.value.imageInfoVo ====>',detailsData.value.imageInfoVo)
      }


      // console.log("detailsData.value.taskStatus  =====>>>", detailsData.value.taskStatus );
      // 如果 任务是进行中 或者 已完成 并且有 完成时间的 显示日志
      if ( detailsData.value.taskStatus !== 1  ) {
         getLogs();
      }
    } finally {
    }
  }
};

//
const warningList = ref([]);

// preNum计算属性：当warningList.length为0时返回7，否则返回4
const preNum = computed(() => {
  return warningList.value.length === 0 ? 7 : 4;
});

// 获取告警信息列表
const getWarningList = async () => {
  // console.log('getWarningList ===>',  res)
  const res = await TaskDetailApi.getWarningList({ taskId: taskId.value });

  res.list.forEach((item) => {
    let newItem: any = JSON.parse(item.warningInfo); // json 字符串转对象
    newItem.warningName = item.warningName;
    newItem.createTime = item.createTime;
    warningList.value.push(newItem);
  });
  console.log("warningList ===>", warningList.value);
};

const videoRef = ref<HTMLVideoElement>();

const handleFullscreen = () => {
  try {
    videoRef.value?.requestFullscreen?.();
  } catch (err) {
    ElMessage.error("浏览器不支持全屏功能");
  }
};

// zhengshe组件全屏功能
const handleFullscreenZhengshe = () => {
  try {
    // 找到zhengshe组件的容器元素
    const zhengsheContainer = document.getElementById('zhengsheBox');
    if (zhengsheContainer) {
      // 保存原始样式
      sessionStorage.setItem('zhengsheOriginalStyle', JSON.stringify({
        position: zhengsheContainer.style.position,
        width: zhengsheContainer.style.width,
        height: zhengsheContainer.style.height,
        zIndex: zhengsheContainer.style.zIndex
      }));
      
      // 设置全屏样式
      zhengsheContainer.style.position = 'fixed';
      zhengsheContainer.style.width = '100vw';
      zhengsheContainer.style.height = '100vh';
      zhengsheContainer.style.zIndex = '9999';
      zhengsheContainer.style.top = '0';
      zhengsheContainer.style.left = '0';
      zhengsheContainer.style.backgroundColor = 'rgba(0, 0, 0, 0.9)';
      zhengsheContainer.style.display = 'flex';
      zhengsheContainer.style.alignItems = 'center';
      zhengsheContainer.style.justifyContent = 'center';
      
      // 添加取消全屏按钮
      let exitFullscreenBtn = document.getElementById('exitFullscreenBtn');
      if (!exitFullscreenBtn) {
        exitFullscreenBtn = document.createElement('button');
        exitFullscreenBtn.id = 'exitFullscreenBtn';
        exitFullscreenBtn.className = 'fixed top-4 right-4 z-50 bg-red-500 text-white p-2 rounded-full cursor-pointer';
        exitFullscreenBtn.innerHTML = `<el-icon class="mr-1"> <FullScreen /></el-icon>退出全屏`;
        exitFullscreenBtn.style.zIndex = '10000';
        exitFullscreenBtn.onclick = handleExitFullscreenZhengshe;
        document.body.appendChild(exitFullscreenBtn);
      } else {
        exitFullscreenBtn.style.display = 'block';
      }
    }
  } catch (err) {
    ElMessage.error("全屏功能异常");
    console.error("全屏错误:", err);
  }
};

// 取消zhengshe组件全屏
const handleExitFullscreenZhengshe = () => {
  try {
    // 找到zhengshe组件的容器元素
    const zhengsheContainer = document.getElementById('zhengsheBox');
    if (zhengsheContainer) {
      // 恢复原始样式
      const originalStyle = JSON.parse(sessionStorage.getItem('zhengsheOriginalStyle') || '{}');
      zhengsheContainer.style.position = originalStyle.position || '';
      zhengsheContainer.style.width = originalStyle.width || '';
      zhengsheContainer.style.height = originalStyle.height || '';
      zhengsheContainer.style.zIndex = originalStyle.zIndex || '';
      zhengsheContainer.style.top = '';
      zhengsheContainer.style.left = '';
      zhengsheContainer.style.backgroundColor = '';
      zhengsheContainer.style.display = '';
      zhengsheContainer.style.alignItems = '';
      zhengsheContainer.style.justifyContent = '';
    }
    
    // 移除取消全屏按钮
    const exitFullscreenBtn = document.getElementById('exitFullscreenBtn');
    if (exitFullscreenBtn) {
      exitFullscreenBtn.style.display = 'none';
    }
  } catch (err) {
    ElMessage.error("退出全屏异常");
    console.error("退出全屏错误:", err);
  }
};

const timer = ref<NodeJS.Timeout | null>(null);
const uavShow = ref(false); // 无人机显示
// 定义zhengshe组件的ref
const zhengsheRef = ref();
const handleStart = async () => {
  try {
    if (uavSn.value == "") return;
    const live = await DeviceApi.startLive({
      url: `rtmp://${import.meta.env.VITE_HOST}:19935/live/`,
      video_id: `${uavSn.value || ""}/99-0-0/normal-0`,
      url_type: 4,
      video_quality: 0, // {"0":"自适应","1":"流畅","2":"标清","3":"高清","4":"超清"}
    });

    if (
      live.message == "success" ||
      live.message == "The camera has started live streaming."
    ) {
      uavShow.value = true;
      console.log("live =========================", uavShow.value, live.message);
      if (timer.value) clearInterval(timer.value);
    } else {
      console.log(
        "detail live else =========================",
        uavShow.value,
        live.message
      );
    }
  } catch {
  } finally {
  }
};

const handleStop = async () => {
  try {
    await DeviceApi.stopLive({
      url: `rtmp://${import.meta.env.VITE_HOST}:19935/live/`,
      video_id: `${uavSn.value || ""}/99-0-0/normal-0`,
      url_type: 4,
      video_quality: 0,
    });
    console.log("message 停止成功");
  } catch {
  } finally {
  }
};


onMounted(async () => {
  await getIotUrl();
  await open(taskId.value);
  await getWarningList();
  await getPhotoList();
  if (detailsData.value.taskStatus == 2) {
    timer.value = setInterval(handleStart, 3000);
  }
});

onUnmounted(async () => {
  if (detailsData.value.taskStatus == 2) {
    await handleStop();
  }
  
  if (timer.value) clearInterval(timer.value);

});

const currentVideoIndex = ref(0);

const handleVideoSwitch = (type: "prev" | "next") => {
  if (mp4Arr.value.length <= 1) return;

  if (type === "prev") {
    currentVideoIndex.value =
      (currentVideoIndex.value - 1 + mp4Arr.value.length) % mp4Arr.value.length;
  } else {
    currentVideoIndex.value = (currentVideoIndex.value + 1) % mp4Arr.value.length;
  }
};
// 当前选中的索引
const fullScreen = ref(false);
const previewIndex = ref(-1);
const handlePreview = (index: number) => {
  previewIndex.value = index;
  fullScreen.value = true;
};

const jumpToTask = () => {
  router.push({
    name: "showTaskDetails",
    query: {
      taskId: taskId.value,
      jobId: jobId.value,
      deviceSn: dockSn.value,
      uavSn: uavSn.value,
    },
  });
};
const jumpToTaskPC = () => {
  router.push({
    name: "showTaskDetailsPC",
    query: {
      taskId: taskId.value,
      jobId: jobId.value,
      deviceSn: dockSn.value,
      uavSn: uavSn.value,
    },
  });
};

// 告警详情弹窗相关状态
const dialogVisible = ref(false);
const currentWarningIndex = ref(0);
const currentWarning = ref(null);
const showMediaType = ref<'image'|'video'>('image'); // 控制显示图片还是视频

// 添加元素引用
const irItemTop = ref<HTMLElement | null>(null);
const irItemBottom = ref<HTMLElement | null>(null);
const imgRef = ref<HTMLImageElement | null>(null);
const irContainerRef = ref<HTMLElement | null>(null);

// 监听图片加载完成，设置irContainerRef宽度并水平居中
const handleImageLoad = () => {
  if (imgRef.value && irContainerRef.value) {
    // 获取图片的实际宽度
    const imgWidth = imgRef.value.offsetWidth;
    
    // 设置irContainerRef的宽度与图片相同
    irContainerRef.value.style.width = `${imgWidth}px`;
    
    // 水平居中
    irContainerRef.value.style.left = '50%';
    irContainerRef.value.style.transform = 'translateX(-50%)';
  }
}

const irTempMax = ref(0);
const irTempMin = ref(0);

const irReturnFun = (irMeteringData: any) => {
  if (!irMeteringData) return;
  if (irMeteringData.max_temperature_point) {
    const { temperature, x, y } = irMeteringData.max_temperature_point;
    irTempMax.value = Math.round(temperature * 100) / 100; // 保留两位小数

    // 更新ir-item-top的位置
    if (irItemTop.value) {
      irItemTop.value.style.top = `${y * 100-3}%`;
      irItemTop.value.style.left = `${x * 100-4}%`; // 临时修正坐标便宜
    }
  }

  // 更新最低温度和位置
  if (irMeteringData.min_temperature_point) {
    const { temperature, x, y } = irMeteringData.min_temperature_point;
    irTempMin.value = Math.round(temperature * 100) / 100; // 保留两位小数

    // 更新ir-item-bottom的位置
    if (irItemBottom.value) {
      irItemBottom.value.style.top = `${y * 100-3}%`;
      irItemBottom.value.style.left = `${x * 100-4}%`;
    }
  }
};

// 处理告警点击事件
const handleWarningClick = (row) => {
  if (row) {
    currentWarning.value = row;
    showMediaType.value = 'image'; // 默认显示图片
    const index = warningList.value.findIndex((item) => item === row);
    if (index !== -1) {
      currentWarningIndex.value = index;
    }
    dialogVisible.value = true;
    // 使用nextTick确保DOM渲染完成后再执行位置设置
    nextTick(() => {
      irReturnFun(currentWarning.value?.jsonData);
      // 检查图片是否已加载，如果已加载则直接调用handleImageLoad
      if (imgRef.value && imgRef.value.complete) {
        handleImageLoad();
      }
    });
  }
};

// 切换媒体类型
const toggleMediaType = () => {
  if (hasBothMediaTypes.value) {
    showMediaType.value = showMediaType.value === 'image' ? 'video' : 'image';
  }
};

// 检查是否同时存在照片和视频
const hasBothMediaTypes = computed(() => {
  return currentWarning.value && currentWarning.value.photoUrl && currentWarning.value.videoUrl;
});

// 切换到上一个告警
const prevWarning = () => {
  if (currentWarningIndex.value > 0) {
    currentWarningIndex.value--;
    currentWarning.value = warningList.value[currentWarningIndex.value];
    showMediaType.value = 'image'; // 切换告警后默认显示图片
    // 使用nextTick确保DOM渲染完成后再执行位置设置
    nextTick(() => {
      irReturnFun(currentWarning.value?.jsonData);
      // 检查图片是否已加载，如果已加载则直接调用handleImageLoad
      if (imgRef.value && imgRef.value.complete) {
        handleImageLoad();
      }
    });
  }
};

// 切换到下一个告警
const nextWarning = () => {
  if (currentWarningIndex.value < warningList.value.length - 1) {
    currentWarningIndex.value++;
    currentWarning.value = warningList.value[currentWarningIndex.value];
    showMediaType.value = 'image'; // 切换告警后默认显示图片
    // 使用nextTick确保DOM渲染完成后再执行位置设置
    nextTick(() => {
      irReturnFun(currentWarning.value?.jsonData);
      // 检查图片是否已加载，如果已加载则直接调用handleImageLoad
      if (imgRef.value && imgRef.value.complete) {
        handleImageLoad();
      }
    });
  }
};

// 复制告警详情
const copyWarningDetails = () => {
  if (!currentWarning.value) return;

  const details = `通北无人机生态调度指挥系统，欢迎您的使用！

告警名称：红外温度检测
告警标签：温度 ⩾ ${currentWarning.value.irTemp || 50}
告警时间：${formatDate(currentWarning.value.createTime)}

飞行器位置：
纬度：${currentWarning.value.longitude}
经度：${currentWarning.value.latitude}
点击链接直接打开位置
${currentWarning.value.locationUrl}`;

  navigator.clipboard
    .writeText(details)
    .then(() => {
      ElMessage.success("告警详情已复制");
    })
    .catch(() => {
      ElMessage.error("复制失败");
    });
};

const handleWarningExport = () => { 
  // 打开一个新页面 跳转 taskReport 并携带所有参数
  window.open(`/taskReport?id=${taskId.value}`);
};

const handleZhengSheExport = () => { 
  // 打开一个新页面 跳转 ZhengSheReport 并携带所有参数
  window.open(`/ZhengSheReport?id=${taskId.value}`);
};

// 下载任务报告
const downloadTaskReport = async () => { 
  await message.downConfirm()
  const data = await TaskDetailApi.downloadTaskReport({ jobId: jobId.value })
  download.excel(data, `${detailsData.value.taskName}-${formatDate(detailsData.value.createTime, "YYYY-MM-DD")}-巡逻任务报告.xls`)
};



// 距离单位转换函数：默认单位是米，如果超过1000米自动转换为公里，保留2位小数
const formatDistance = (distance) => {
  if (!distance && distance !== 0) return "-";

  const numDistance = Number(distance);
  if (isNaN(numDistance)) return distance;

  if (numDistance >= 1000) {
    return (numDistance / 1000).toFixed(2) + " 公里";
  } else {
    return numDistance.toFixed(2) + " 米";
  }
};

</script>

<style scoped lang="less">
.task-details-container {
  /* padding-bottom: 182px; */
}

.el-table {
  --el-table-border-color: #f0f0f0;
  --el-table-header-bg-color: #f8fafc;
}

.footer-form {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 50;
  padding: 16px;
  background: white;
  border-top: 1px solid #e5e7eb;
  box-shadow: 0 -4px 6px -1px rgb(0 0 0 / 10%);
}

.footer-form-inner {
  position: relative;
  padding: 16px 24px;
}

.el-form {
  width: calc(100% - 160px);
}

.el-form-item {
  width: 100% !important;
}

.el-form-item__content {
  width: 100%;
}

.footer-form-inner > div > .flex.items-start {
  position: static;
}

.footer-form-inner .el-form {
  margin-right: 160px;
}

.footer-form-inner .flex.items-start.space-x-2 {
  position: absolute;
  top: 24px;
  right: 24px;
  flex-direction: column;
  gap: 12px;
}

.footer-form {
  border-radius: 8px 8px 0 0;
  box-shadow: 0 -4px 12px rgb(0 0 0 / 8%);
}

.footer-form-inner {
  max-width: 1440px;
  padding: 0 16px;
  margin: 0 auto;
}

.fullscreen-preview {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  background: rgb(0 0 0 / 80%);
  align-items: center;
  justify-content: center;

  .preview-image {
    max-width: 90%;
    max-height: 90%;
    min-width: 800px;
    object-fit: contain;
  }
}

.close-button {
  position: fixed;
  top: 40px;
  right: 40px;
  z-index: 99999;
  width: 100px;
  height: 100px;
  font-size: 80px;
  line-height: 96px;
  color: white;
  cursor: pointer;
  background: rgb(0 0 0 / 50%);
  border: 2px solid rgb(255 255 255 / 20%);
  border-radius: 50%;
  box-shadow: 0 4px 20px rgb(0 0 0 / 20%);
  transition: all 0.3s;

  &:hover {
    background: rgb(0 0 0 / 50%);
    transform: scale(1.1);
  }
}

.task-details-container {
  /* padding-bottom: 182px; */
}

.el-table {
  --el-table-border-color: #f0f0f0;
  --el-table-header-bg-color: #f8fafc;
}

/* 告警快照弹窗样式 */
.snapshot-image-container {
  width: 100%;
  margin-bottom: 20px;
}

.image-wrapper {
  position: relative;
  width: 100%;
  height: 0;
  padding-bottom: 75%; /* 4:3 图片比例 */
  overflow: hidden;
  background-color: #f5f5f5;
  border-radius: 4px;
}

.snapshot-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.temperature-overlay {
  position: absolute;
  top: 0;
  left: 0;
  display: flex;
  width: 100%;
  height: 100%;
  padding: 10px;
  background: rgb(0 0 0 / 30%);
  align-items: flex-end;
  justify-content: center;
}

.temperature-info {
  padding: 8px 12px;
  font-size: 12px;
  color: #333;
  background: rgb(255 255 255 / 90%);
  border-radius: 4px;
}

.temperature-info div {
  margin: 2px 0;
}

.navigation-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  gap: 15px;
}

.navigation-left {
  display: flex;
  align-items: center;
}

.navigation-center {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
}

.page-info {
  font-size: 14px;
  color: #666;
}

.warning-details {
  margin-top: 20px;
}

.detail-item {
  display: flex;
  margin-bottom: 8px;
  align-items: center;
}

.detail-item .label {
  width: 80px;
  font-weight: 500;
  color: #666;
}

.detail-item .value {
  display: flex;
  color: #333;
  flex: 1;
  align-items: center;
  gap: 8px;
}

/* 使表格行可点击 */
.el-table__row {
  cursor: pointer;
}

.cursor-pointer {
  cursor: pointer;
}

.footer-form {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 50;
  padding: 16px;
  background: white;
  border-top: 1px solid #e5e7eb;
  box-shadow: 0 -4px 6px -1px rgb(0 0 0 / 10%);
}

.footer-form-inner {
  position: relative;
  padding: 16px 24px;
}

.el-form {
  width: calc(100% - 160px);
}

.el-form-item {
  width: 100% !important;
}

.el-form-item__content {
  width: 100%;
}

.footer-form-inner > div > .flex.items-start {
  position: static;
}

.footer-form-inner .el-form {
  margin-right: 160px;
}

.footer-form-inner .flex.items-start.space-x-2 {
  position: absolute;
  top: 24px;
  right: 24px;
  flex-direction: column;
  gap: 12px;
}

.footer-form {
  border-radius: 8px 8px 0 0;
  box-shadow: 0 -4px 12px rgb(0 0 0 / 8%);
}

.footer-form-inner {
  max-width: 1440px;
  padding: 0 16px;
  margin: 0 auto;
}

.fullscreen-preview {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  background: rgb(0 0 0 / 80%);
  align-items: center;
  justify-content: center;

  .preview-image {
    max-width: 90%;
    max-height: 90%;
    min-width: 800px;
    object-fit: contain;
  }
}

.close-button {
  position: fixed;
  top: 40px;
  right: 40px;
  z-index: 99999;
  width: 100px;
  height: 100px;
  font-size: 80px;
  line-height: 96px;
  color: white;
  cursor: pointer;
  background: rgb(0 0 0 / 50%);
  border: 2px solid rgb(255 255 255 / 20%);
  border-radius: 50%;
  box-shadow: 0 4px 20px rgb(0 0 0 / 20%);
  transition: all 0.3s;

  &:hover {
    background: rgb(0 0 0 / 50%);
    transform: scale(1.1);
  }
}

.ir-container {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 105;
  width: 100%;
  height: 100%;
}

.ir-item {
  display: flex;
  align-items: center;
  gap: 5px;
  border-radius: 20px;
}

.ir-item-top {
  position: absolute;
  top: 0;
  left: 0;
  padding: 10px 20px;
  color: white;
  border-radius: 10px;
}

.ir-item-bottom {
  position: absolute;
  top: 0;
  left: 0;
  padding: 10px 20px;
  color: white;
  border-radius: 10px;
}

.ir-label {
  margin-bottom: 5px;
  font-size: 14px;
}

.ir-value {
  font-size: 14px;
  font-weight: bold;
}

// 温度圆形样式
.temp-circle {
  display: flex;
  width: 14px;
  height: 14px;
  font-size: 12px;
  font-weight: bold;
  text-align: center;
  border: 2px solid white;
  border-radius: 50%;
  align-items: center;
  justify-content: center;
}

.temp-circle-red {
  color: white;
  background-color: red;
}

.temp-circle-blue {
  color: white;
  background-color: #409eff;
}
</style>
