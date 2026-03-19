<template>
  <v-scale-screen width="9600" height="2700" :fullScreen="fullScreen">
    <div class="layout-container">
      <!-- 头部标题 -->
      <SuperScreenHeader />
      <div class="left-section">
        <div class="left-box">
          <div class="left-top">
            <!-- 左边上部 -->
            <div class="left-top-content">
              <!-- 左边上部内容1 -->
              <div class="left-top-img">
                <img src="@/assets/imgs/images/nomorlTitle.png" alt="left top image" />
              </div>
              <div class="left-top-title">
                任务数据概览
                <span class="subtitle"> | Task Data Overview </span>
              </div>
              <!-- 引入子组件 -->
              <div class="left-compole">
                <div class="left-top-sampleData">
                  <!-- 上半部分 -->
                  <div class="left-top-sampleData-top">
                    <div
                      style="display: flex; justify-content: space-between; width: 90%"
                    >
                      <div style="font-size: 62px; font-weight: 400">
                        {{ currentData.top.title }}
                      </div>
                      <div style="font-size: 80px; font-weight: bold">
                        {{ currentData.top.value }}
                      </div>
                    </div>
                    <div style="width: 90%; font-size: 50px; color: #226e54">
                      {{ currentData.top.subtitle }}
                    </div>
                  </div>
                  <!-- 下半部分 -->
                  <div class="left-top-sampleData-bottom">
                    <div
                      style="display: flex; justify-content: space-between; width: 90%"
                    >
                      <div style="font-size: 62px; font-weight: 400">
                        {{ currentData.bottom.title }}
                      </div>
                      <div style="font-size: 80px; font-weight: bold">
                        {{ currentData.bottom.value }}
                      </div>
                    </div>
                    <div style="width: 90%; font-size: 50px; color: #226e54">
                      {{ currentData.bottom.subtitle }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="left-top-item">
              <div class="left-top-img">
                <img src="@/assets/imgs/images/nomorlTitle.png" alt="left top image" />
              </div>
              <div class="left-top-title">
                任务类型分布
                <span class="subtitle"> | Task Type Distribution </span>
              </div>

              <div class="left-top-line-chart">
                <div class="left-top-sampleData">
                  <pieChart2  source="today" />
                </div>
              </div>
            </div>
          </div>
          <!--  -->
          <div class="left-bottom">
            <div class="left-bottom-content">
              <div class="left-top-img">
                <img src="@/assets/imgs/images/longTitle.png" alt="left top image" />
              </div>
              <div class="section-title">
                近七日任务排期列表
                <span class="subtitle"> | Task Scheduling List for the Next Seven Days
                </span>
              </div>
              <div class="section-content">
                <bottomVtable :height="1260" />
              </div>
            </div>
          </div>
        </div>
        <div class="left-top">
          <!-- 左边上部 -->
          <div class="left-top-content">
            <!-- 左边上部内容1 -->
            <div class="left-top-img">
              <img src="@/assets/imgs/images/nomorlTitle.png" alt="left top image" />
            </div>
            <div class="left-top-title">
              数据概览
              <span class="subtitle"> | Data Overview </span>
            </div>
            <!-- 引入子组件 -->
            <div class="left-compole">
              <div class="left-top-sampleData">
                <!-- 上半部分 -->
                <div class="left-top-sampleData-top">
                  <div style="display: flex; justify-content: space-between; width: 90%">
                    <div style="font-size: 42px; font-weight: 400">
                      {{ currentData.top.title }}
                    </div>
                    <div style="font-size: 80px; font-weight: bold">
                      {{ currentData.top.value }}
                    </div>
                  </div>
                  <div style="width: 90%; font-size: 50px; color: #226e54">
                    {{ currentData.top.subtitle }}
                  </div>
                </div>
                <!-- 下半部分 -->
                <div class="left-top-sampleData-bottom">
                  <div style="display: flex; justify-content: space-between; width: 90%">
                    <div style="font-size: 42px; font-weight: 400">
                      {{ currentData.bottom.title }}
                    </div>
                    <div style="font-size: 80px; font-weight: bold">
                      {{ currentData.bottom.value }}
                    </div>
                  </div>
                  <div style="width: 90%; font-size: 50px; color: #226e54">
                    {{ currentData.bottom.subtitle }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 装饰 -->
        <div class="middleLeft">
          <div class="middleLeftTop">
            <img src="@/assets/imgs/images/taskTitle.png" alt="left top image" />
          </div>
          <div class="middleLeftBottom">
            <img src="@/assets/imgs/images/uavleft.png" alt="left top image" />
          </div>
        </div>
      </div>

      <!-- 分屏区域 -->
      <LiveBar ref="liveBarRef" :liveDatas="liveDatas" @active-change="activeChange" />

      <div class="right-section">
        <div class="right-box">
          <div class="right-top-content width100">
            <div class="left-top-img width100">
              <img src="@/assets/imgs/images/longTitle.png" alt="left top image" />
            </div>
            <div class="section-title">
              机场列表
              <span class="subtitle"> | Dock List </span>
            </div>
          </div>

          <div class="deviceList">
            <template v-for="(i, index) in list" :key="index">
              <div class="child-element2" :class="i.deviceStatus == 1 ? '' : 'img-grey'">
                <!-- 左边 30% 是图片 -->
                <div class="left-image" @click="handleClick(i)">
                  <!-- 这里可以替换为实际的图片路径 -->
                  <img
                    v-if="i.typeDict == '330'"
                    src="@/assets/imgs/images/dock/dock3.png"
                    :title="i.deviceStatus == 1 ? '' : '离线设备'"
                  />
                  <img
                    v-else
                    src="@/assets/imgs/images/dock/dock2.png"
                    alt="Device Image"
                  />
                </div>
                <!-- 右边是概况信息 -->
                <div class="right-info">
                  <div
                    class="device-name"
                  >
                    设备名称：{{ i.deviceName}}
                  </div>
                  <div
                    class="organization"
                  >
                    所属组织：{{
                      getDictLabel(
                        DICT_TYPE.DOCK_DEVICE_BELONGING_PROJECT,
                        i.belongingProject
                      )
                    }}
                  </div>
                  <div class="device-status">
                    <!-- 根据状态显示不同颜色文字 -->
                    <span :class="i.deviceStatus == 1 ? 'text-idle' : 'text-working'">
                      设备状态：
                      {{ deviceStatusFormat(i.deviceStatus) }}
                    </span>
                  </div>
                  <div class="device-status" v-if="i.deviceStatus == 1">
                    <!-- 根据状态显示不同颜色文字 -->
                    <span :class="i.modeCode === 'IDLE' ? 'text-idle' : 'text-working'">
                      作业状态：
                      {{ formatModeCode(i.modeCode) }}
                    </span>
                  </div>
                  <div class="ctrl-btn-group">
                    <el-tooltip
                      class="box-item"
                      effect="dark"
                      content="一键起飞"
                      placement="top"
                    >
                      <img class="svg-icon" @click="takeOff(i)" :src="svg_takeOff" />
                    </el-tooltip>

                    <el-tooltip
                      class="box-item"
                      effect="dark"
                      :content="i.returnHomeType ? '取消返航' : '一键返航'"
                      placement="top"
                    >
                      <img
                        class="svg-icon grayscale-img"
                        style="position: relative; top: 3px"
                        @click="returnHome(i)"
                        :src="svg_turnBack"
                      />
                    </el-tooltip>

                    <el-tooltip
                      class="box-item"
                      effect="dark"
                      content="观看直播"
                      placement="top"
                    >
                      <img
                        class="svg-icon"
                        style="position: relative; top: 8px"
                        @click="liveBroadcast(i)"
                        :src="svg_liveBroadcast"
                      />
                    </el-tooltip>
                  </div>
                </div>
              </div>
            </template>
            <!-- 分页 -->
            
          </div>
        </div>
        <div class="screen-pagination">
            <Pagination  :total="total" v-model:page="queryParams.pageNo" v-model:limit="listLimit" :layout="'total,  prev, pager, next'"  @pagination="getList" />
            </div>
        <div class="middleRight">
          <div class="middleRightBottom">
            <img src="@/assets/imgs/images/uavright.png" alt="left top image" />
          </div>
          <div class="middleRightTop">
            <img src="@/assets/imgs/images/deviceTitle.png" alt="left top image" />
          </div>
        </div>
      </div>
    </div>
    <TaskDialog ref="taskDialogRef" @confirm="subTask" />
  </v-scale-screen>

  <!-- 添加弹窗模板 -->
</template>

<script lang="ts" setup>
import { DeviceApi, DeviceVO } from "@/api/tongbei/device";
import { TaskApi } from '@/api/tongbei/task'
import { TaskDetailApi } from '@/api/tongbei/taskdetail'
// 引入子组件
import bottomVtable from "./componts/bottomVtable.vue";
import pieChart2 from "./componts/pieChart2.vue";
import SuperScreenHeader from "./componts/SuperScreenHeader.vue"; // 引入 SuperScreenHeader  头部组件
import TaskDialog from "./components/TaskDialog.vue"; // 引入 TaskDialog 弹窗组件
import LiveBar from "./componts/LiveBar.vue"; // 引入 LiveBar 直播组件
import { DICT_TYPE, getDictLabel, getDictObj, getIntDictOptions } from "@/utils/dict";

import svg_takeOff from "@/assets/svgs/takeOff.svg";
import svg_turnBack from "@/assets/svgs/turnBack.svg";
import svg_liveBroadcast from "@/assets/svgs/liveBroadcast.svg";

// 引入 v-scale-screen 组件
import VScaleScreen from "v-scale-screen";
import { ref, onMounted, onUnmounted } from "vue";
import { useRouter, useRoute } from "vue-router";
const router = useRouter();
const route = useRoute(); // 引入 useRoute 来获取当前路由信息
// 定义两组数据
const dataSets :any = ref([
  {
    top: {
      title: "今日任务总数",
      value: 0,
      subtitle: "",
    },
    bottom: {
      title: "今日进行中任务",
      value: 0,
      subtitle: "",
    }
  },
  {
    top: {
      title: "今日待办任务",
      value: 0,
      subtitle: "",
    },
    bottom: {
      title: "今日已办结任务",
      value: 0,
      subtitle: "",
    }
  },
]);



const currentData = ref(dataSets.value[0]);

let intervalId:any = null;

const fullScreen = ref(true);

const liveBarRef = ref(null); // 在setup顶部添加这行

// 添加弹窗状态控制
const taskDialogRef = ref(null);
// 模拟航线数据

const takeOff = (row) => {
  if (row.deviceStatus !== 1) {
    ElMessage.warning("当前无人机场不是在线状态，无法执行该操作");
    return;
  }

  if (row.modeCode !== "IDLE") {
    ElMessage.warning("当前无人机状态不是空闲状态，无法执行该操作");
    return;
  }

  taskDialogRef.value.openDialog(row);
};

const returnHomeType = ref(false);
// 立即返航
const returnHome = async (row) => {
  console.log("row", row);

  if (row.deviceStatus !== 1) {
    ElMessage.warning("当前无人机场不是在线状态，无法执行该操作");
    return;
  }

  if (row.modeCode !== "WORKING") {
    ElMessage.warning("当前无人机状态不是作业状态，无法执行该操作");
    return;
  }

  try {
    const shouldReturn = !row.returnHomeType;
    row.returnHomeType = shouldReturn;

    if (shouldReturn) {
      const res = await DeviceApi.returnHome(row.deviceSn);
      console.log("返航指令已发送:", res);
      if (res.code === 0) {
        ElMessage.success("返航指令已发送");
      }
    } else {
      const res = await DeviceApi.cancelReturnHome(row.deviceSn);
      console.log("取消返航成功:", res);
      if (res.code === 0) {
        ElMessage.success("取消返航指令已发送");
      }
    }
  } catch (e) {
    console.error("操作失败:", e);
    row.returnHomeType = !row.returnHomeType; // 状态回滚
    ElMessage.error(`${row.returnHomeType ? "返航" : "取消返航"}操作失败`);
  } finally {
    // 可添加loading状态控制
  }
};

const deviceStatusFormat = (status) => {
  switch (status) {
    case 1:
      return "在线";
    case 2:
      return "离线";
    case 3:
      return "故障";
    case 4:
      return "维护中";
    default:
      return "其他";
  }
};

const liveBroadcast = (row) => {
  if (!(row.deviceStatus == 1 || row.deviceStatus == 4)) {
    ElMessage.warning("当前无人机场不是在线状态，无法执行该操作");
    return;
  }
  console.log(`触发观看操作，无人机索引:`, row);
  liveDatas.value = [];

  liveDatas.value = [row].map((device) => {
    return {
      ...device,
      liveSrc:
        device.modeCode == "IDLE"
          ? `${import.meta.env.VITE_RTC_URL}/webrtc?app=live&stream=${
              device.deviceSn
            }-165-0-7&type=play`
          : `${import.meta.env.VITE_RTC_URL}/webrtc?app=live&stream=${
              device.childSn
            }-99-0-0&type=play`,
      videoId:
        device.modeCode == "IDLE"
          ? `${device.deviceSn}/165-0-7/normal-0`
          : `${device.childSn}/99-0-0/normal-0`,
      liveName: device.deviceName,
      url_type: 4,
    };
  });
  liveBarRef.value?.liveChange?.("1");
};

const formatModeCode = (val) => {
  return (
    {
      IDLE: "空闲中", // 空闲中
      DEBUGGING: "现场调试", // 现场调试
      REMOTE_DEBUGGING: "远程调试", // 远程调试
      UPGRADING: "固件升级中", // 固件升级中
      WORKING: "作业中", // 作业中
    }[val] || "其他"
  );
};

const toTaskDetails = (item) => {
  console.log(`触发观看操作，无人机索引: ${item}`);
  // 这里可以添加实际的观看逻辑，例如打开直播页面
  router.push({
    name: "showTaskDetails",
    query: {
      taskId: item,
    },
  });
};

const subTask = (params) => {
  console.log("params", params);

  router.push({
    name: "showTaskDetails",
    query: {
      ...params,
    },
  });
};

const loading = ref(true); // 列表的加载中
const list = ref<DeviceVO[]>([]); // 列表的数据
const total = ref(0); // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 100,
  deviceName: undefined,
  deviceType: undefined,
  deviceSn: undefined,
  firmwareVersion: undefined,
  deviceStatus: undefined,
  belongingProject: undefined,
  startTime: [],
  createTime: [],
  picUrl: undefined,
  longitude: undefined,
  latitude: undefined,
  subType: undefined,
  remark: undefined,
  domain: undefined,
  typeDict: undefined,
});
const baseUrl = ref(localStorage.getItem("baseUrl"));

const liveDatas = ref([]);
/** 查询列表 */
const getList = async () => {
  loading.value = true;
  try {
    const data = await DeviceApi.getDevicePage(queryParams2);
    list.value = data.list.map((device) => {
      // console.log('picUrl ----------', device.picUrl)
      return {
        ...device,
        picUrl: device.picUrl ? `${baseUrl.value}${device.picUrl}` : null,
        returnHomeType: false,
      };
    });
    // 根据页码和每页大小动态计算列表切片
    const startIndex = (queryParams.pageNo - 1) * listLimit.value;
    const endIndex = startIndex + listLimit.value;
    list.value = list.value.slice(startIndex, endIndex);

    total.value = data.total;
  } finally {
    loading.value = false;
  }
};
const listLimit = ref(6);

const playerListLimit = ref(4);

const queryParams2 = reactive({
  pageNo: 1,
  pageSize: 100,
  deviceName: undefined,
  deviceType: undefined,
  deviceSn: undefined,
  firmwareVersion: undefined,
  deviceStatus: undefined,
  belongingProject: undefined,
  startTime: [],
  createTime: [],
  picUrl: undefined,
  longitude: undefined,
  latitude: undefined,
  subType: undefined,
  remark: undefined,
  domain: undefined,
  typeDict: undefined,
});

const activeChange = async (index) => {
  console.log("activeChange =======", index);
  playerListLimit.value = index;
  loading.value = true;
  try {
    const data = await DeviceApi.getDevicePage(queryParams2);
    liveDatas.value = data.list.map((device) => {
      return {
        ...device,
        liveSrc:
          device.modeCode == "IDLE"
            ? `${import.meta.env.VITE_RTC_URL}/webrtc?app=live&stream=${
                device.deviceSn
              }-165-0-7&type=play`
            : `${import.meta.env.VITE_RTC_URL}/webrtc?app=live&stream=${
                device.childSn
              }-99-0-0&type=play`,
        videoId:
          device.modeCode == "IDLE"
            ? `${device.deviceSn}/165-0-7/normal-0`
            : `${device.childSn}/99-0-0/normal-0`,
        liveName: device.deviceName,
        url_type: 4,
      };
    });
    liveDatas.value = liveDatas.value.slice(0, playerListLimit.value);
  } finally {
    loading.value = false;
  }
};

const timer1 = ref<NodeJS.Timeout | null>(null);

const ChartData:any = ref([])

onMounted(async () => {
  console.log("LiveBar实例:", liveBarRef.value);

  try{
    await activeChange(4)
    ChartData.value = await TaskApi.getDeviceStatusDaylyInfo() 
    console.log('getStatisticalFlightInfo ============>',ChartData.value)

    dataSets.value = [{
          top: {
            title: '任务总数',
            value: parseInt(ChartData.value?.totalCounts || 0),
            subtitle: ''
          },
          bottom: {
            title: '今日进行中任务',
            value: parseInt(ChartData.value?.runningCounts || 0),
            subtitle: ''
          }
        },
        {
          top: {
            title: '今日待办任务',
            value: parseInt(ChartData.value?.notStartedCounts || 0),
            subtitle: ''
          },
          bottom: {
            title: '今日已完成任务',
            value: parseInt(ChartData.value?.abnormalCounts + ChartData.value?.completedCounts + ChartData.value?.pendingApprovalCounts || 0),
            subtitle:``
          }
        }
      ]
        console.log('dataSets.value ====>',dataSets.value)

  }catch(err){
    console.log('err',err)
  }


  intervalId = setInterval(() => {
    // 找到当前数据在 dataSets 中的索引
    let currentIndex = 0;
    for (let i = 0; i < dataSets.value.length; i++) {
      if (
        dataSets.value[i].top.title === currentData.value.top.title &&
        dataSets.value[i].bottom.title === currentData.value.bottom.title
      ) {
        currentIndex = i;
        break;
      }
    }
    // 正确计算下一个索引，实现循环切换
    const nextIndex = (currentIndex + 1) % dataSets.value.length;
    currentData.value = dataSets.value[nextIndex];
    // console.log('Switched to data at index:', nextIndex); // 添加日志输出
  }, 8000); // 每 5 秒切换一次

  getList();
  timer1.value = setInterval(getList, 15000);

  

});

// 跳转智能座舱 
const handleClick = (row) => {
  console.log("row", row);
  TaskDetailApi.getLastTaskDetailByDeviceId({id:row.id}).then((res) => {
    console.log("res", res);
    if(res) {
      router.push({
        name: "showTaskDetails",
        query: {
          taskId: res,
          deviceSn: row.deviceSn,
          uavSn: row.childSn
        },
      });
    }
  });
 
}

onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId);
  }
  if (timer1.value) clearInterval(timer1.value);
});
</script>

<style scoped lang="less">
.screen-pagination{
  display: flex;
  justify-content: flex-end;
  align-items: center;
  width: 100%;
  margin: 40px 0;
  position: absolute;
  bottom: 0;
  right: 0;
  z-index: 1000;
  :deep(.el-pagination) {
    transform: scale(1);
    transform-origin: right center;
    margin-right: 100px;
    
    .btn-prev,
    .btn-next,
    .el-pager li,
    .el-pagination__jump {
      font-size: 40px;
      min-width: 80px;
      height: 80px;
      line-height: 80px;
    }
    
    .el-pagination__total,
    .el-pagination__sizes {
      font-size: 40px;
      margin: 0 20px;
    }
    
    .el-pagination__jump {
      font-size: 40px;
      
      .el-input {
        width: 120px;
        
        .el-input__inner {
          height: 60px;
          font-size: 40px;
        }
      }
    }
    .el-pagination .btn-next .el-icon, .el-pagination .btn-prev .el-icon {
      font-size: 40px;
    }
  }
}
.taskDialog {
  width: 40% !important;
  padding: 0 100px;
  background: rgba(34, 110, 84, 0.9) !important;
  border: 2px solid rgba(255, 255, 255, 0.3) !important;
  border-radius: 40px !important;
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 1000;

  .my-header {
    font-size: 80px;
    line-height: 160px;
    color: #fff;
    margin-bottom: 80px;
  }

  .grayscale-img {
    filter: grayscale(100%);
  }

  /* 修正样式穿透选择器 */
  :deep(.el-table) {
    background: transparent;

    .cell {
      line-height: 150px;
    }

    th {
      background: rgba(34, 110, 84, 0.7);
      color: #fff;
      font-size: 54px;
      height: 150px;
    }

    tr {
      background: rgba(255, 255, 255, 0.1);
      height: 150px;
      font-size: 48px;
      color: #fff;

      &:hover {
        color: #000;
        background: rgba(34, 110, 84, 0.6) !important;

        .el-radio__label {
          color: #000;
        }

        .el-radio__input.is-checked + .el-radio__label {
          color: #000;
        }

        .el-radio__inner {
          border-color: rgba(255, 255, 255, 0.9) !important;
        }
      }

      &.current-row {
        background: rgba(34, 110, 84, 0.6) !important;
      }
    }
  }

  :deep(.el-radio) {
    .el-radio__input.is-checked + .el-radio__label {
      color: #fff;
    }

    .el-radio__input.is-checked .el-radio__inner {
      background: #fff;
    }

    --el-radio-font-size: 54px;
    color: #fff;

    &__inner {
      width: 60px;
      height: 60px;
      border-color: rgba(255, 255, 255, 0.5);

      &::after {
        width: 30px;
        height: 30px;
        background: rgba(34, 110, 84, 0.6);
      }
    }
  }

  .dialog-footer {
    padding: 40px 0;
    text-align: center;

    .el-button {
      font-size: 54px;
      margin: 0 40px;
      padding: 60px 120px;
    }
  }

  .status-tip {
    font-size: 64px;
    font-weight: bold;
    padding: 40px 0;
    text-align: center;

    &.success {
      color: #1296db;
    }

    &.warning {
      color: #e6a23c;
    }
  }
}

.layout-container {
  display: grid;
  // grid-template-rows: 270px 2430px; /* 标题部分占 10% 高度，剩余部分占 90% 高度 */
  height: 2700px;
  /* 假设占满整个视口高度 */
  // 添加背景图
  width: 9600px;
  /* 修改为 200%，确保宽度超出视口 */
  // 修改为仅横向滚动
  overflow-x: auto;
  /* 修改为 auto，确保滚动条按需显示 */
  overflow-y: hidden;
  background-image: url("@/assets/imgs/images/bgscreen.png");
  background-size: cover;
  background-position: center;
  position: relative; // 确保 layout-container 有定位属性
  z-index: 1; // 设置 z-index
  margin: 0 !important;
}

.content-section {
  display: grid;
  grid-template-columns: 30% 40% 30%;
  /* 左、中、右部分宽度比例 */
  height: 2430px;
  position: absolute;
  width: 100%;
  z-index: 10;
  top: 270px;
}

.left-section,
.right-section {
  display: grid;
  grid-template-rows: 1fr 1fr 1fr;
  /* 上中下高度比例为 1:1:1 */
}

.left-section {
  // background-color: #f0f0f0;
  height: 2430px;
  position: absolute;
  width: 30%;
  z-index: 10;
  left: 0;
  top: 270px;

  .left-top,
  .left-box {
    background-image: url("@/assets/imgs/images/lefttop.png");
    background-size: 100% 100%;
    background-position: center;
    background-repeat: no-repeat;
    height: 790px;
    margin-bottom: 20px;
    width: 100%;
    display: flex;

    .left-top-content,
    .left-top-item {
      width: 48%;
      height: 100%;
      // background:red;
      display: inline-block;
      margin-left: 2%;
      position: relative;

      .left-top-img {
        position: absolute;
        top: 0;
        left: 0%;
        width: 90%;
        height: 108px;
        display: flex;
        justify-content: center;
        align-items: center;

        img {
          width: 100%;
          height: 100%;
          // object-fit: contain;
        }
      }

      .left-top-title {
        width: 100%;
        height: 20%;
        // line-height: 20%;
        color: #ffffff;
        font-size: 42px;
        text-align: left;
        padding-left: 5%;
        padding-top: 30px;
      }

      .left-compole,
      .left-top-line-chart {
        width: 90%;
        height: 650px;
        // background:blue;
      }
    }
  }

  .left-middle,
  .left-bottom,
  .left-box {
    background-size: 100% 100%;
    background-position: center;
    background-repeat: no-repeat;
    height: 1580px;
    margin-bottom: 20px;
    display: flex;

    .left-bottom-content {
      width: 95%;
      height: 100%;
      display: inline-block;
      margin-left: 2%;
      position: relative;

      .left-top-img {
        position: absolute;
        top: 0;
        left: 0%;
        width: 95%;
        height: 108px;
        display: flex;
        justify-content: center;
        align-items: center;

        img {
          width: 100%;
          height: 100%;
          // object-fit: contain;
        }
      }

      .section-title {
        width: 100%;
        height: 108px;
        // line-height: 20%;
        color: #ffffff;
        font-size: 44px;
        text-align: left;
        padding-left: 100px;
        padding-top: 20px;
      }

      .section-content {
        width: 100%;
        height: 90%;
        display: flex;
        justify-content: center;
        align-items: center;
      }
    }

    .left-middle-content,
    .left-middle-item,
    .left-bottom-item {
      width: 48%;
      height: 100%;
      display: inline-block;
      margin-left: 2%;
      position: relative;

      .left-top-img {
        position: absolute;
        top: 0;
        left: 0%;
        width: 95%;
        height: 108px;
        display: flex;
        justify-content: center;
        align-items: center;

        img {
          width: 100%;
          height: 100%;
          // object-fit: contain;
        }
      }

      .section-title {
        width: 100%;
        height: 108px;
        // line-height: 20%;
        color: #ffffff;
        font-size: 42px;
        text-align: left;
        padding-left: 5%;
        padding-top: 20px;
      }

      .section-content {
        width: 100%;
        height: 80%;
        display: flex;
        justify-content: center;
        align-items: center;
      }
    }
  }

  .left-middle {
    width: 96%;
    background-image: url("@/assets/imgs/images/leftcenter.png");
  }

  .left-bottom {
    width: 100%;
    // background-image: url('@/assets/imgs/images/leftbottom.png');
  }

  .left-box {
    height: 2430px;
    background-size: 100% 100%;
    background-position: center;
    background-repeat: no-repeat;
    background-image: url("@/assets/imgs/images/left.png");
    display: block;
  }
}

.middleLeft,
.middleRight {
  position: absolute;
  z-index: 10;
  top: 0;
  width: 330px;
  height: 2430px;
  // background:red;
  display: flex; // 添加 flex 布局
  align-items: center; // 垂直居中

  .middleLeftTop,
  .middleRightTop {
    width: 40%;
    height: 860px; // 占据三分之一的高度
    display: flex;
    justify-content: center;
    align-items: center;

    img {
      width: 100%;
      height: 100%;
    }
  }

  .middleLeftTop,
  .middleRightBottom {
    margin-right: 10%;
  }

  .middleLeftBottom,
  .middleRightBottom {
    width: 50%;
    height: 2000px; // 占据三分之一的高度
    display: flex;
    justify-content: center;
    align-items: center;

    img {
      width: 100%;
      height: 100%;
    }
  }
}

.middleLeft {
  right: -250px;
}

.middleRight {
  left: -250px;
}

.right-section {
  height: 2430px;
  position: absolute;
  width: 30%;
  z-index: 10;
  right: 0;
  top: 270px;
  // background-color: #f0f0f0;

  .right-top,
  .right-box,
  .right-middle,
  .right-bottom {
    background-size: 100% 100%;
    background-position: center;
    background-repeat: no-repeat;
    height: 790px;
    margin-bottom: 20px;
    display: flex;

    .right-bottom-content {
      margin-left: 5%;
      width: 2500px;
      height: 790px;
      display: inline-block;
      position: relative;

      .section-title {
        width: 2700px;
        height: 108px;
        // line-height: 20%;
        color: #ffffff;
        font-size: 42px;
        text-align: left;
        padding-left: 5%;
        padding-top: 20px;
      }

      .left-top-img {
        position: absolute;
        top: 0;
        left: 0%;
        width: 2600px;
        height: 108px;
        display: flex;
        justify-content: center;
        align-items: center;

        img {
          width: 100%;
          height: 100%;
          // object-fit: contain;
        }
      }

      .section-content {
        width: 2600px;
        height: 80%;
        // background: #fff;
        display: flex;
        justify-content: center;
        align-items: center;
      }
    }

    .right-top-content,
    .right-top-item,
    .right-middle-content,
    .right-middle-item,
    .right-bottom-item {
      width: 48%;
      height: 100%;
      display: inline-block;
      margin-left: 2%;
      position: relative;

      .section-title {
        width: 100%;
        height: 108px;
        // line-height: 20%;
        color: #ffffff;
        font-size: 42px;
        text-align: left;
        padding-left: 5%;
        padding-top: 20px;
      }

      .left-top-img {
        position: absolute;
        top: 0;
        left: 0%;
        width: 90%;
        height: 108px;
        display: flex;
        justify-content: center;
        align-items: center;

        img {
          width: 100%;
          height: 100%;
          // object-fit: contain;
        }
      }

      .section-content {
        width: 90%;
        height: 80%;
        display: flex;
        justify-content: center;
        align-items: center;
      }
    }
  }

  .right-box {
    height: 2430px;
    background-size: 100% 100%;
    background-position: center;
    background-repeat: no-repeat;
    background-image: url("@/assets/imgs/images/right.png");
  }

  .right-top {
    background-image: url("@/assets/imgs/images/righttop.png");
  }

  .right-middle {
    background-image: url("@/assets/imgs/images/rightcenter.png");
    width: 96%;
    margin-left: 4%;
  }

  .right-bottom {
    background-image: url("@/assets/imgs/images/rightbottom.png");
  }
}

.left-top-sampleData {
  width: 90%;
  height: 600px;
  // background:rgb(235, 235, 25);
  display: flex;
  flex-direction: column; // 上下分布
  justify-content: space-around; // 垂直方向均匀分布
  align-items: center; // 水平居中
  // background-color: rgba(0, 0, 0, 0.3); // 半透明黑色背景，与总体页面色调一致
  border-radius: 50px; // 圆角边框
  padding: 50px; // 内边距
}

.left-top-sampleData-top {
  width: 100%;
  height: 325px;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #ffffff; // 文字颜色与总体页面色调一致
  font-size: 42px;
  // 添加边框样式
  border: 10px solid #53e6b4;
  border-radius: 40px;
  padding: 20px;
  margin-bottom: 35px;
}

.left-top-sampleData-bottom {
  width: 100%;
  height: 325px;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #ffffff; // 文字颜色与总体页面色调一致
  font-size: 42px;
  border: 10px solid #038f60;
  border-radius: 40px;
  padding: 20px;
  margin-bottom: 35px;
}

.highlight {
  color: #ffffff; // 高亮显示的颜色
  font-weight: bold;
  // 添加蓝色半透明背景
  // background-color: rgba(0, 0, 255, 0.3);
  // 添加边框
  border: 10px solid rgb(1, 1, 116);
  padding: 10px;
  border-radius: 25px;
}

table {
  border-collapse: separate;
}

.currentPoit {
  width: 400px;
  height: 400px;
  position: absolute;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #f3f3f3;
  z-index: 99;
  top: 25px;
  left: 240px;
  font-size: 80px;
  font-weight: bold;
}

.videoData {
  display: flex;
  position: relative;
  width: 1350px;
  height: 610px;

  .videoStyle {
    width: 600px;
    height: 500px;
    margin: 0 100px;
  }

  .dataCurrentPoit {
    color: #53e6b4;
    width: 500px;
    // background:#000;
    font-size: 36px;
  }
}

.scaled-map {
  transform: scale(2);
  transform-origin: top left;
  /* 设置放大原点为左上角 */
  position: absolute;
  /* 确保放大后的位置正确 */
  top: 80px;
  z-index: 1;
  filter: brightness(1.3) contrast(1.8) grayscale(0.3) hue-rotate(320deg) invert(0)
    saturate(0.6) sepia(0);
}

.subtitle {
  font-size: 36px;
  color: rgba(235, 255, 253, 0.6);
}

.width100 {
  width: 100% !important;
}

.ctrl-btn-group {
  display: flex;
  justify-content: flex-start;
  /* 按钮均匀分布 */
  align-items: center;
  width: 100%;
  /* 宽度根据实际情况调整 */
  margin-top: 20px;
  /* 与上方内容的间距 */

  .box-item {
    cursor: pointer;
    /* 鼠标悬停时显示指针 */
    transition: all 0.3s ease;
    /* 过渡效果 */
    margin-right: 40px;

    &:hover {
      transform: scale(1.1);
      /* 鼠标悬停时放大 */
    }
  }

  .svg-icon {
    width: 80px;
    /* 图标宽度，根据实际情况调整 */
    height: 80px;
    /* 图标高度，根据实际情况调整 */
    fill: #fff;
    /* 图标颜色，根据实际情况调整 */
    margin-right: 40px;
  }
}

.scaled-map {
  transform: scale(2);
  transform-origin: top left;
  /* 设置放大原点为左上角 */
  position: absolute;
  /* 确保放大后的位置正确 */
  top: 80px;
  z-index: 1;
  filter: brightness(1.3) contrast(1.8) grayscale(0.3) hue-rotate(320deg) invert(0)
    saturate(0.6) sepia(0);
}

.subtitle {
  font-size: 36px;
  color: rgba(235, 255, 253, 0.6);
}

.width100 {
  width: 100% !important;
}

.deviceList {
  // background-color: #f0f0f0;
  height: 2180px;
  position: absolute;
  width: calc(94%);
  z-index: 10;
  right: 0;
  top: 120px;
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;

  .child-element2 {
    // 修改宽度以适应 Flex 布局
    width: calc(50% - 40px); // 假设每个子元素之间有 10px 的间距
    height: 33%;
    // 移除浮动属性
    // float: left;
    position: relative;
    // background-color: #081418;
    border-radius: 0.5rem;
    overflow: hidden;
    // border: 2px solid #081418;
    // 新增部分：设置每个子元素的外边距
    margin-bottom: 40px;
    margin-right: 40px;
    display: flex;
    align-items: center;
    // cursor: pointer;

    .left-image {
      width: 40%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
      img {
        max-width: 100%;
        max-height: 100%;
      }
    }

    .right-info {
      width: 60%;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      padding: 20px;

      .device-name,
      .organization,
      .device-status {
        font-size: 44px;
        color: #fff;
        margin-bottom: 30px;
        display: flex;
        align-items: left;

        .el-icon {
          position: relative;
          top: 6px;
          margin-right: 10px;
          font-size: 54px;
        }

        .icon-idle {
          color: #4ade80; // 空闲状态图标颜色
          margin-right: 10px;
        }

        .icon-working {
          color: #e8c88c; // 执行任务状态图标颜色
          margin-right: 10px;
        }

        .text-idle {
          color: #4ade80; // 空闲状态文字颜色
        }
        .text-working {
          color: #e8c88c; // 空闲状态文字颜色
        }
      }
    }
  }
}

.img-grey {
  filter: grayscale(100%) !important;
  -webkit-filter: grayscale(100%) !important; /* 兼容Webkit内核浏览器 */
  opacity: 0.85 !important; /* 降低图片透明度 */
}
.ctrl-btn-group {
  display: flex;
  justify-content: flex-start;
  /* 按钮均匀分布 */
  align-items: center;
  width: 100%;
  /* 宽度根据实际情况调整 */
  margin-top: 20px;
  /* 与上方内容的间距 */
  cursor: pointer;

  .box-item {
    cursor: pointer;
    /* 鼠标悬停时显示指针 */
    transition: all 0.3s ease;
    /* 过渡效果 */
    margin-right: 40px;

    &:hover {
      transform: scale(1.1);
      /* 鼠标悬停时放大 */
    }
  }

  .svg-icon {
    width: 80px;
    /* 图标宽度，根据实际情况调整 */
    height: 80px;
    /* 图标高度，根据实际情况调整 */
    fill: #fff;
    /* 图标颜色，根据实际情况调整 */
    margin-right: 40px;
  }
}
</style>
