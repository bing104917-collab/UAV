<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="128px">
      <el-form-item label="航线名称" prop="name">
        <el-input
v-model="queryParams.name" placeholder="请输入航线名称" clearable @keyup.enter="handleQuery"
          class="!w-240px" />
      </el-form-item>

      <!-- <el-form-item label="无人机设备类型" prop="droneModelKey">
        <el-select v-model="queryParams.droneModelKey" placeholder="请选择无人机设备类型" clearable class="!w-240px">
          <el-option
v-for="dict in getIntDictOptions(DICT_TYPE.DOCK_DEVICE_SUB_TYPE)" :key="dict.value"
            :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item> -->

      <el-form-item label="无人机" prop="deviceSn">
        <el-select v-model="queryParams.deviceSn" placeholder="请选择无人机" clearable class="!w-240px">
          <el-option
v-for="dict in deviceOptions" :key="dict.value"
            :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>

      <el-form-item label="航线类型" prop="templateTypes">
        <el-select v-model="queryParams.templateTypes" placeholder="请选择航线类型" clearable class="!w-240px">
          <el-option
v-for="dict in getIntDictOptions(DICT_TYPE.TEMPLATE_TYPES)" :key="dict.value" :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>

      <el-form-item>
        <el-button @click="handleQuery">
          <Icon icon="ep:search" class="mr-5px" /> 搜索
        </el-button>
        <el-button @click="resetQuery">
          <Icon icon="ep:refresh" class="mr-5px" /> 重置
        </el-button>
      </el-form-item>
    </el-form>
    <div class="mt-15px">
      <el-button type="primary" plain @click="openWayLineGenerator('create')"  v-hasPermi="['tongbei:wayline:create']">
        <Icon icon="ep:plus" class="mr-5px" /> 创建航线
      </el-button>

      <el-button type="warning" plain @click="openForm('create')" v-hasPermi="['tongbei:wayline:create']">
        <Icon icon="ep:plus" class="mr-5px" /> 导入航线
      </el-button>

      <el-button type="info" plain @click="navigateToAnnotationInfo">
        <Icon icon="ep:edit" class="mr-5px" /> 标注信息
      </el-button>

    

      <!-- <el-button
 type="success" plain @click="handleExport" :loading="exportLoading"
        v-hasPermi="['tongbei:wayline:export']">
        <Icon icon="ep:download" class="mr-5px" /> 导出
      </el-button> -->
    </div>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table 
      v-loading="loading" 
      :data="list" 
      :stripe="true" 
      :show-overflow-tooltip="true" 
      @row-click="handleRowClick"
      class="cursor-pointer"
    >
      <el-table-column label="航线名称" align="center" prop="name" />
      <el-table-column label="无人机" align="center" prop="deviceSn">
        <template  #default="scope">
          <el-tag v-if="scope.row.deviceName"> {{scope.row.deviceName}}</el-tag>
          <span v-else> -- </span>
        </template>
        
      </el-table-column>
      <!-- <el-table-column label="无人机设备类型" align="center" prop="droneModelKey">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.DOCK_DEVICE_SUB_TYPE" :value="scope.row.droneModelKey" />
        </template>
      </el-table-column> -->

      <el-table-column label="航线类型" align="center" prop="templateTypes">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.TEMPLATE_TYPES" :value="scope.row.templateTypes + ''" />
        </template>
      </el-table-column>
      <!-- <el-table-column label="创建人" align="center" prop="userName" /> -->
      <el-table-column label="创建时间" align="center" prop="createTime" :formatter="dateFormatter" width="180px" />
      <el-table-column label="操作" align="center" min-width="120px">
        <template #default="scope">
          <el-button
link type="primary" @click.stop="openWayLineGenerator('update', scope.row.id)"
            v-hasPermi="['tongbei:wayline:update']">
            编辑航线
          </el-button>
          
          <el-button
link type="primary" @click.stop="openForm('update', scope.row.id)"
            v-hasPermi="['tongbei:wayline:update']">
            重命名
          </el-button>
          
          <el-button link type="danger" @click.stop="handleDelete(scope.row.id)" v-hasPermi="['tongbei:wayline:delete']">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
:total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize"
      @pagination="getList" />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <WaylineFileForm ref="formRef" @success="getList" />

  <!-- 航线预览窗口/图标 -->
  <div
v-show="previewVisible" 
       ref="previewContainerRef"
       class="fixed z-[2000] shadow-[0_0_15px_rgba(0,0,0,0.15)] transition-all duration-300 ease-in-out bg-white border border-gray-300"
       :class="[
         isMinimized ? 'bottom-8 right-8 w-12 h-12 rounded-full cursor-pointer hover:scale-110 flex items-center justify-center overflow-hidden hover:shadow-[0_0_20px_rgba(0,0,0,0.25)] hover:border-blue-400' : 
         isExpanded ? 'bottom-5 right-5 w-[800px] h-[600px] rounded-lg flex flex-col overflow-hidden' :
         'bottom-5 right-5 w-[400px] h-[300px] rounded-lg flex flex-col overflow-hidden'
       ]"
       @click="isMinimized ? toggleMinimize() : null"
       title="点击展开预览"
  >
    <!-- 最小化状态显示的图标 -->
    <div v-show="isMinimized" class="text-primary w-full h-full flex items-center justify-center bg-white cursor-pointer" @click="toggleMinimize">
       <Icon icon="ep:map-location" class="text-2xl text-blue-500 mb-1.5" />
    </div>

    <!-- 展开状态的内容 -->
    <div v-show="!isMinimized" class="flex flex-col w-full h-full">
      <!-- 标题栏 -->
      <div class="flex justify-between items-center px-3 py-2 bg-gray-50 border-b border-gray-200 select-none">
        <span class="font-bold text-sm truncate flex-1 text-gray-700 flex items-center" :title="previewRouteData.fileName">
          <Icon icon="ep:location" class="mr-1 text-blue-500 mb-0.1"/>
          {{ previewRouteData.fileName || '航线预览' }}
        </span>
        <div class="flex items-center space-x-3 pr-1">
           <!-- 放大/缩小按钮 -->
           <Icon 
             v-if="!isExpanded"
             icon="ep:full-screen" 
             class="cursor-pointer hover:text-blue-500 text-gray-500 text-lg transition-colors duration-200" 
             @click.stop="toggleExpand" 
             title="放大" 
           />
           <svg 
             v-else
             @click.stop="toggleExpand" 
             class="cursor-pointer hover:text-blue-500 text-gray-500 text-lg w-[1.125rem] h-[1.125rem] transition-colors duration-200" 
             viewBox="0 0 1024 1024" 
             version="1.1" 
             xmlns="http://www.w3.org/2000/svg"
             fill="currentColor"
            >
              <path d="M285.4 0c-14.9 0-26.9 12.1-26.9 26.9v192L56.7 19c-10.5-10.5-27.5-10.4-38 0.2-10.5 10.5-10.4 27.6 0.1 38L220 256.7H28.7c-14.9 0-26.9 12.1-26.9 26.9 0 14.9 12.1 26.9 26.9 26.9h256.7c3.5 0 7-0.7 10.3-2.1 3.3-1.4 6.3-3.4 8.8-5.9 0.4-0.4 0.5-1 0.9-1.4 1.9-2.2 3.7-4.6 4.8-7.3 1.1-2.6 1.4-5.3 1.6-8 0.1-0.8 0.4-1.4 0.4-2.2V26.9C312.3 12.1 300.3 0 285.4 0zM714.7 293.8c1.1 2.8 2.9 5.1 4.8 7.3 0.4 0.4 0.5 1 0.9 1.4 2.5 2.5 5.5 4.5 8.8 5.9 3.3 1.4 6.8 2.1 10.3 2.1h256.7c14.9 0 26.9-12.1 26.9-26.9 0-14.9-12.1-26.9-26.9-26.9H805l201.2-199.4c10.6-10.5 10.6-27.5 0.2-38.1-10.5-10.6-27.6-10.7-38.1-0.2L766.5 219V27c0-14.9-12.1-26.9-26.9-26.9S712.7 12.2 712.7 27v256.7c0 0.8 0.4 1.4 0.4 2.2 0.2 2.6 0.6 5.4 1.6 7.9zM310.3 730.2c-1.1-2.8-2.9-5.1-4.8-7.3-0.4-0.4-0.5-1-0.9-1.4-2.5-2.5-5.4-4.5-8.7-5.9-3.3-1.4-6.8-2.1-10.3-2.1H28.7c-14.9 0-26.9 12.1-26.9 26.9 0 14.9 12.1 26.9 26.9 26.9H220L18.8 966.8c-10.6 10.5-10.6 27.5-0.2 38.1 5.3 5.3 12.2 8 19.1 8 6.9 0 13.7-2.6 19-7.8l201.7-200v192c0 14.9 12.1 26.9 26.9 26.9 14.9 0 26.9-12.1 26.9-26.9V740.4c0-0.8-0.4-1.4-0.4-2.2-0.1-2.7-0.5-5.5-1.5-8zM996.3 713.4H739.6h-0.1c-3.5 0-7 0.7-10.3 2.1-3.3 1.4-6.3 3.4-8.7 5.9-0.4 0.4-0.5 1-0.9 1.4-1.9 2.2-3.7 4.6-4.8 7.3-1.1 2.6-1.4 5.3-1.6 8-0.1 0.8-0.4 1.4-0.4 2.2V997c0 14.9 12.1 26.9 26.9 26.9s26.9-12.1 26.9-26.9V805l201.7 200c5.3 5.2 12.1 7.8 19 7.8s13.9-2.7 19.1-8c10.5-10.6 10.4-27.6-0.2-38.1L805 767.3h191.2c14.9 0 26.9-12.1 26.9-26.9 0.1-14.9-12-27-26.8-27z" />
            </svg>
           <!-- 最小化按钮 -->
           <Icon icon="ep:minus" class="cursor-pointer hover:text-blue-500 text-gray-400 text-lg" @click.stop="toggleMinimize" title="最小化" />
        </div>
      </div>
      
      <!-- 地图区域 -->
      <div class="flex-1 relative w-full overflow-hidden bg-gray-100">
        <div v-if="loadError" class="flex flex-col items-center justify-center w-full h-full text-gray-400 bg-gray-50">
           <Icon icon="ep:warning" class="text-4xl mb-2 text-gray-300" />
           <span class="text-sm">航线数据不存在</span>
        </div>
        <!-- 保持实例 -->
        <MapPreview
          v-else
          :waypoints="previewRouteData.waypoints"
          :scan-path="previewRouteData.scanPath"
          :is-patrol-mode="previewRouteData.isPatrolMode"
          :takeoff-point="previewRouteData.takeoffPoint"
          :center="previewRouteData.center"
          :initial-height="2000"
          :stats="previewRouteData.stats"
          class="w-full h-full"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import download from '@/utils/download'
import { dateFormatter } from '@/utils/formatTime'
import { WaylineFileApi, WaylineFileVO } from '@/api/tongbei/wayline'
import { DeviceApi, DeviceListVO } from '@/api/tongbei/device'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import WaylineFileForm from './WaylineFileForm.vue'
import MapViewer from "../WayLineGenerator/MapViewer.vue";
import MapPreview from "./MapPreview.vue";
import { useRoute } from "vue-router";
import { calculateRouteStats, CAMERA_PRESETS } from '@/utils/utils/polygonRouteGenerator';
import { onClickOutside } from '@vueuse/core'

/** Wayline file information 列表 */
defineOptions({ name: 'Wayline' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化
const router = useRouter(); // 路由

const loading = ref(true) // 列表的加载中
const list = ref<WaylineFileVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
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
  createTime: [],
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

// 预览相关
const previewVisible = ref(false);
const isMinimized = ref(false); // 是否最小化
const isExpanded = ref(false); // 是否放大
const loadError = ref(false); // 加载错误状态
const previewContainerRef = ref(null); // 预览窗口容器引用

// 点击外部最小化
onClickOutside(previewContainerRef, (event) => {
  // 只有在预览可见且未最小化且未放大时才触发
  if (previewVisible.value && !isMinimized.value && !isExpanded.value) {
    isMinimized.value = true;
  }
})

const toggleMinimize = () => {
  isMinimized.value = !isMinimized.value;
  // 最小化时重置放大状态
  if (isMinimized.value) {
    isExpanded.value = false;
  }
};

const toggleExpand = () => {
  isExpanded.value = !isExpanded.value;
};

const previewRouteData = ref({
  fileName: '',
  waypoints: [] as any[],
  scanPath: [] as any[],
  isPatrolMode: false,
  takeoffPoint: undefined as string | undefined,
  center: { lng: 0, lat: 0 },
  stats: {
    gsd: '-',
    area: '-',
    length: '-',
    time: '-',
    photos: '-'
  }
});

const closePreview = () => {
  // 关闭时，不仅隐藏，也可以选择重置最小化状态
  previewVisible.value = false;
  // isMinimized.value = false; // 可选：关闭后下次打开是否默认为展开？
};

// 导航至标注信息页面
const navigateToAnnotationInfo = () => {
  window.location.href = '/tongbei/wayline/AnnotationInfo';
};

// 导航至智能驾舱PC页面
const navigateToPC = () => {
  router.push('/showTaskDetailsPC');
};

const formatSeconds = (seconds: any) => {
  if (!seconds) return '-';
  const num = Number(seconds);
  if (isNaN(num)) return seconds;
  const m = Math.floor(num / 60);
  const s = Math.floor(num % 60);
  return `${m}m ${s}s`;
};

const formatArea = (area: any) => {
  if (!area || isNaN(Number(area))) return '-';
  const val = Number(area);
  if (val >= 1000000) {
    return (val / 1000000).toFixed(2) + ' km²';
  }
  return val.toFixed(2) + ' m²';
};

const formatLength = (length: any) => {
  if (!length || isNaN(Number(length))) return '-';
  const val = Number(length);
  if (val >= 1000) {
    return (val / 1000).toFixed(2) + ' km';
  }
  return val.toFixed(0) + ' m';
};

// 加载航线详情数据
const loadRouteDetail = async (id: number, minimize: boolean = false) => {
  loadError.value = false;
  try {
    const res = await WaylineFileApi.getWaylineFile(id);
    if (res && res.kmzInfo) {
      const kmzInfo = res.kmzInfo;
      const templateType = kmzInfo.templateType;
      // Identify patrol/mapping mode (same logic as WayLineGenerator)
      const isPatrolMode = templateType === 'mapping2d' || templateType === 'mapping3d' || templateType === 'patrol';
      
      let displayWaypoints: any[] = [];
      let displayScanPath: any[] = [];
      
      if (isPatrolMode) {
        // In mapping mode:
        // routePointList contains the generated scan path (flight path)
        displayScanPath = kmzInfo.routePointList || [];
        // coordinates (or routePointListOri) contains the boundary points
        displayWaypoints = kmzInfo.coordinates || kmzInfo.routePointListOri || [];
      } else {
        // In waypoint mode:
        // routePointList contains the user-defined waypoints
        displayWaypoints = kmzInfo.routePointList || [];
      }

      const takeoffPoint = kmzInfo.takeOffRefPoint;

      let center = { lng: 116.4074, lat: 39.9042 }; // Default Beijing
      
      // Determine center
      if (takeoffPoint) {
        const [lat, lng] = takeoffPoint.split(',').map(Number);
        if (!isNaN(lat) && !isNaN(lng)) {
          center = { lng, lat };
        }
      } else if (displayWaypoints.length > 0) {
        const wp = displayWaypoints[0];
        center = { 
          lng: wp.longitude || wp.lng, 
          lat: wp.latitude || wp.lat 
        };
      } else if (displayScanPath.length > 0) {
        const sp = displayScanPath[0];
        center = { 
          lng: sp.longitude || sp.lng, 
          lat: sp.latitude || sp.lat 
        };
      }

      // Initialize stats
      const stats = {
        gsd: '-',
        area: '-',
        length: '-',
        time: '-',
        photos: '-',
        waypointCount: '-'
      };

      // 1. Try to read saved stats first
      if (kmzInfo) {
        const gsdVal = kmzInfo.gsd || kmzInfo.globalParams?.gsd;
        if (gsdVal) stats.gsd = parseFloat(gsdVal).toFixed(2);

        const areaVal = kmzInfo.area || kmzInfo.waylineInfo?.area;
        if (areaVal) stats.area = formatArea(areaVal);

        const lenVal = kmzInfo.totalLength || kmzInfo.waylineInfo?.length || kmzInfo.waylineInfo?.totalLength || kmzInfo.distance;
        if (lenVal) stats.length = formatLength(lenVal);

        const timeVal = kmzInfo.totalTime || kmzInfo.waylineInfo?.totalTime || kmzInfo.waylineInfo?.time || kmzInfo.time;
        if (timeVal) stats.time = formatSeconds(timeVal);

        const photoVal = kmzInfo.photoCount || kmzInfo.waylineInfo?.photoCount || kmzInfo.waylineInfo?.count;
        if (photoVal) stats.photos = photoVal;

        // 获取航点数
        // 如果是航点模式，航点数就是 routePointList 的长度
        // 如果是建图模式，航点数可能是生成的 flight path 长度
        if (!isPatrolMode) {
             const wpCount = kmzInfo.routePointList?.length || kmzInfo.waypointCount;
             if (wpCount) stats.waypointCount = wpCount;
        } else {
             // 建图模式下，通常不显示航点数，或者显示生成的航点数
             // 这里根据需求，如果 kmzInfo 中有记录则显示
             if (kmzInfo.waypointCount) stats.waypointCount = kmzInfo.waypointCount;
        }
      }

      // 2. If stats are missing (e.g. old data), calculate them on the fly
      // We check if key stats are missing or '0'/'0.00'
      const isInvalid = (val: any) => !val || val === '-' || val === '0' || val === '0.00' || val === 0;
      const needsCalculation = isInvalid(stats.length) || isInvalid(stats.area) || isInvalid(stats.photos) || isInvalid(stats.gsd);

      if (needsCalculation) {
        console.log('Stats missing, calculating on the fly...');
        
        // Prepare data for calculation
        // Ensure points have lat/lng properties
        const formatPoints = (points: any[]) => points.map(p => ({
          ...p,
          lat: p.latitude || p.lat,
          lng: p.longitude || p.lng,
          height: p.height || p.altitude
        }));

        const flightPath = formatPoints(isPatrolMode ? displayScanPath : displayWaypoints);
        const boundary = isPatrolMode ? formatPoints(displayWaypoints) : undefined;
        
        // Get camera settings
        const aircraftModel = (kmzInfo.aircraftModel || 'm30').toLowerCase();
        // Handle model name variations if needed
        const cameraKey = Object.keys(CAMERA_PRESETS).find(k => aircraftModel.includes(k)) || 'm30';
        const camera = CAMERA_PRESETS[cameraKey] || CAMERA_PRESETS.m30;
        
        const height = kmzInfo.globalHeight || 50;
        const overlapH = kmzInfo.mappingTypeReq?.orthoCameraOverlapH || 80;

        try {
          // Calculate stats
          const calcResult = calculateRouteStats(flightPath, boundary || undefined, {
            height: height,
            camera: camera,
            overlapRate: parseFloat((overlapH / 100).toFixed(1))
          });

          // Update stats if calculated values are valid
          if (calcResult) {
             if (isInvalid(stats.length)) stats.length = formatLength(calcResult.totalDistance);
             if (isInvalid(stats.time)) stats.time = formatSeconds(calcResult.flightTime);
             if (isInvalid(stats.photos)) stats.photos = calcResult.photoCount;
             if (isPatrolMode && isInvalid(stats.area)) {
               stats.area = formatArea(calcResult.surveyArea);
             }
             // 补算航点数
             if (isInvalid(stats.waypointCount)) {
                 stats.waypointCount = flightPath.length.toString();
             }
          }

          // Calculate GSD
          // 只有当航线配置中确实存在 GSD 设置（通常意味着有对应的 UI 组件）时才显示
          // 检查 kmzInfo 中是否有 gsd 相关的配置，或者 globalParams 中有
          // 或者如果是面状航线，且有高度设置
          if (isPatrolMode && camera && height > 0) {
             // 再次确认是否应该显示：只有当 kmzInfo 中明确有 gsd 字段，或者我们确信这是应该显示 GSD 的模式
             // 这里的逻辑是：如果能计算出来，并且是面状航线，我们就认为它有这个特征。
             // 如果需要严格对应“编辑页面中有如图特征”，则需要依赖保存的数据中有标记。
             // 假设保存的数据中如果有 gsd 字段，或者 globalParams.gsd，则认为应该显示。
             // 如果没有保存的 gsd，我们尝试计算，但只有在计算成功且确实是面状航线时才赋值。
             
             // 修正逻辑：只有当 kmzInfo 中已有 gsd 记录（说明用户侧有这个组件），或者这是新建的面状航线且具备计算条件时
             // 但对于旧数据或者未保存 GSD 的数据，可能无法准确判断是否“有如图特征”。
             // 我们可以放宽一点：如果是面状航线 (mapping2d/3d)，通常都有 GSD。
             // 如果是航点航线 (waypoint)，通常没有。
             
             const gsdMeters = (height * camera.sensorWidth) / (camera.focalLength * camera.imageWidth);
             const calculatedGsd = (gsdMeters * 100).toFixed(2);
             
             // 如果 stats.gsd 还是无效值，则赋值计算结果
             if (isInvalid(stats.gsd)) {
                 stats.gsd = calculatedGsd;
             }
          } else {
             // 如果不是面状航线，或者无法计算，且原数据也没有，确保它是无效值以便隐藏
             if (isInvalid(stats.gsd)) {
                 stats.gsd = '-';
             }
          }

        } catch (e) {
          console.error("Error calculating route stats", e);
        }
      } else {
        // 如果不需要重新计算，但航点数缺失，尝试补充
        if (isInvalid(stats.waypointCount)) {
            // 简单使用航点列表长度
            const pts = isPatrolMode ? displayScanPath : displayWaypoints;
            if (pts && pts.length > 0) stats.waypointCount = pts.length.toString();
        }
      }

      previewRouteData.value = {
        fileName: res.name || kmzInfo.fileName,
        waypoints: displayWaypoints,
        scanPath: displayScanPath,
        isPatrolMode,
        takeoffPoint,
        center,
        stats
      };
      
      previewVisible.value = true;
      isMinimized.value = minimize; // 根据参数决定是否最小化
    } else {
        throw new Error('No KMZ Info');
    }
  } catch (error) {
    console.error("Failed to load route details for preview", error);
    
    // 设置错误状态
    loadError.value = true;
    previewRouteData.value = {
      fileName: '航线不存在',
      waypoints: [],
      scanPath: [],
      isPatrolMode: false,
      takeoffPoint: undefined,
      center: { lng: 116.4074, lat: 39.9042 },
      stats: { gsd: '-', area: '-', length: '-', time: '-', photos: '-' }
    };
    
    previewVisible.value = true;
    isMinimized.value = minimize;

    // 只有在非最小化模式下（即用户主动点击时）才弹出错误提示，或者你可以选择都不弹
    if (!minimize) {
      // message.error("获取航线详情失败"); // 已有界面提示，可省略
    }
  }
};

const handleRowClick = async (row: any) => {
  await loadRouteDetail(row.id, false);
};

const deviceOptions = ref<DeviceListVO[]>([]);

const baseUrl = ref(localStorage.getItem("baseUrl"));
    
const getDeviceList = async () => {
  try {
    const data = await DeviceApi.getDeviceList();
    deviceOptions.value = data.map((item: any) => ({
      ...item,
      value: item.deviceSn,
      label: item.deviceName, //+ '：' + item.deviceSn,
      picUrl: item.picUrl ? `${baseUrl.value}${item.picUrl}` : null,
    }));
    console.log("deviceOptions", deviceOptions.value);
  } finally {
  }
};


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
/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await WaylineFileApi.getWaylineFilePage(queryParams)
    list.value = data.list.map((item: any) => ({
      ...item,
      deviceName: deviceOptions.value.filter(child => {
        return child.value == item.deviceSn})?.[0]?.label || item.deviceSn,
    }))
    total.value = data.total

    // 自动预加载第一条航线数据并最小化显示
    if (list.value.length > 0) {
      loadRouteDetail(list.value[0].id, true);
    } else {
      // 列表为空
      loadError.value = true;
      previewRouteData.value.fileName = '暂无航线';
      previewVisible.value = true;
      isMinimized.value = true;
    }
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}
// 编辑航线
const openWayLineGenerator = (type: string, id?: number) => {
  console.log("openWayLineGenerator", type, id);
  router.push({
    name: "WayLineMap",
    query: {
      id: id,
      type: type
    },
  });
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await WaylineFileApi.deleteWaylineFile(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch { }
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await WaylineFileApi.exportWaylineFile(queryParams)
    download.excel(data, 'Wayline file information.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(() => {
  getDeviceList()
  getList()
})


</script>

