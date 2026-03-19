<template>
  <v-scale-screen width="9600" height="2700" :fullScreen="fullScreen">
    <div class="layout-container" :class="{ 'red-blinking': showAlert }">
      <!-- 头部标题 -->
      <SuperScreenHeader @exercise-start="handleExerciseStart" />

      <div class="left-section">
        <div class="left-top">
          <!-- 左边上部 -->
          <div class="left-top-content">
            <!-- 左边上部内容1 -->
            <div class="left-top-img">
              <img src="@/assets/imgs/images/nomorlTitle.png" alt="left top image" />
            </div>
            <div class="left-top-title">
              数据概览
              <span class="subtitle">
                | Data Overview
              </span>
            </div>
            <!-- 引入子组件 -->
            <div class="left-compole">
              <div class="left-top-sampleData">
                <!-- 上半部分 -->
                <div class="left-top-sampleData-top">
                  <div style="display:flex;justify-content: space-between;width:90%;">
                    <div style="font-size: 52px; font-weight: 400;">{{ currentData.top.title }}</div>
                    <div style="font-size: 80px; font-weight: bold;">
                       <template v-if="currentData.top.value == '加载中...'">
                        {{currentData.top.value}}
                       </template>
                       <template v-else>
                       <CountTo :duration="1000" :start-val="0" :end-val="currentData.top.value" /> {{currentData.top.title == '总架次' ?'次':'km'}}</template>
                    </div>
                  </div>
                  <div style="width:90%;font-size: 52px;color: #226e54;">{{ currentData.top.subtitle }}</div>
                </div>
                <!-- 下半部分 -->
                <div class="left-top-sampleData-bottom">
                  <div style="display:flex;justify-content: space-between;width:90%;">
                    <div style="font-size: 52px; font-weight: 400;">{{ currentData.bottom.title }}</div>
                    <div style="font-size: 80px; font-weight: bold;">
                      <template v-if="currentData.bottom.value == '加载中...'">
                        {{currentData.bottom.value}}
                       </template>
                       <template v-else>
                       <CountTo  :duration="1000" :start-val="0" :end-val="currentData.bottom.value" /> {{currentData.bottom.title == '飞行时长' ?'h':'台'}}</template>
                    </div>
                  </div>
                  <div style="width:90%;font-size: 52px;color: #226e54;">{{ currentData.bottom.subtitle }}</div>
                </div>
              </div>
            </div>
          </div>
          <div class="left-top-item">
            <div class="left-top-img">
              <img src="@/assets/imgs/images/nomorlTitle.png" alt="left top image" />
            </div>
            <div class="left-top-title">
              飞行航线覆盖率
              <span class="subtitle">
                | Flight route coverage
              </span>
            </div>
            <div class="left-top-line-chart">
              <div class="left-top-sampleData">
                <pieChart />
              </div>
            </div>
          </div>
        </div>
        <div class="left-middle">
          <div class="left-middle-content">
            <div class="left-top-img">
              <img src="@/assets/imgs/images/nomorlTitle.png" alt="left top image" />
            </div>
            <div class="section-title">
              设备状态统计
              <span class="subtitle">
                | Device Status Statistics
              </span>
            </div>
            <div class="section-content">
              <pieChart1 />
            </div>
          </div>
          <div class="left-middle-item">
            <div class="left-top-img">
              <img src="@/assets/imgs/images/nomorlTitle.png" alt="left top image" />
            </div>
            <div class="section-title">
              飞行时长统计
              <span class="subtitle">
                | Flight Duration Statistics
              </span>
            </div>
            <div class="section-content">
              <AreaChart />
            </div>
          </div>
        </div>
        <div class="left-bottom">
          <div class="left-bottom-content">
            <div class="left-top-img">
              <img src="@/assets/imgs/images/longTitle.png" alt="left top image" />
            </div>
            <div class="section-title">
              飞行架次统计
              <span class="subtitle">
                | Flight Frequency Statistics
              </span>
            </div>
            <div class="section-content">
              <barChar2 />
            </div>
          </div>

        </div>
        <div class="middleLeft">
          <div class="middleLeftTop">
            <img src="@/assets/imgs/images/uav.png" alt="left top image" />
          </div>
          <div class="middleLeftBottom">
            <img src="@/assets/imgs/images/uavleft.png" alt="left top image" />
          </div>
        </div>
      </div>

      <div class="right-section">
        <div class="right-top">
          <div class="right-top-content">
            <div class="left-top-img">
              <img src="@/assets/imgs/images/nomorlTitle.png" alt="left top image" />
            </div>
            <div class="section-title">
              任务概况
              <span class="subtitle">
                | Task Overview
              </span>
            </div>
            <div class="section-content">
              <div class="videoData">
                <video class="videoStyle" autoplay loop muted>
                  <source src="@/assets/imgs/images/sucai.mp4" type="video/mp4" />
                </video>
                <div class="currentPoit">{{ currentStarnge.value }}</div>

                <div class="dataCurrentPoit">
                  <table>
                    <tbody>
                      <tr
style="height: 135px;" v-for="(item, index) in listData" :key="index"
                        :class="{ 'highlight': index === currentIndex }" @click="currentIndex = index">
                        <td>{{ item.name }}</td>
                        <td style="padding: 0 50px;">{{ item.value }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>
          <div class="right-top-item">
            <div class="left-top-img">
              <img src="@/assets/imgs/images/nomorlTitle.png" alt="left top image" />
            </div>
            <div class="section-title">
              巡护情况
              <span class="subtitle">
                | Patrol Situation
              </span>
            </div>
            <div class="section-content">
              <cricleChart />
            </div>
          </div>
        </div>
        <div class="right-middle">
          <div class="right-middle-content">
            <div class="left-top-img">
              <img src="@/assets/imgs/images/nomorlTitle.png" alt="left top image" />
            </div>
            <div class="section-title">
              任务数统计
              <span class="subtitle">
                | Task Count Statistics
              </span>
            </div>
            <div class="section-content">
              <AreaChart1 />
            </div>
          </div>
          <div class="right-middle-item">
            <div class="left-top-img">
              <img src="@/assets/imgs/images/nomorlTitle.png" alt="left top image" />
            </div>
            <div class="section-title">
              任务类型统计
              <span class="subtitle">
                | Task Type Statistics
              </span>
            </div>
            <div class="section-content">
              <barChar3 />
            </div>
          </div>
        </div>
        <div class="right-bottom" style="padding-left:100px;">
          <div class="right-middle-content">
            <div class="left-top-img">
              <img src="@/assets/imgs/images/nomorlTitle.png" alt="left top image" />
            </div>
            <div class="section-title">
              任务素材统计
              <span class="subtitle">
                | Task Material Statistics
              </span>
            </div>
            <div class="section-content">
              <pieChart4 />
            </div>
          </div>
          <div class="right-middle-item">
            <div class="left-top-img">
              <img src="@/assets/imgs/images/nomorlTitle.png" alt="left top image" />
            </div>
            <div class="section-title">
              任务素材容量统计
              <span class="subtitle">
                | Statistics Of Task Material Capacity
              </span>
            </div>
            <div class="section-content">
              <Liquid />
            </div>
          </div>
        </div>

        <div class="middleRight">
          <div class="middleRightBottom">
            <img src="@/assets/imgs/images/uavright.png" alt="left top image" />
          </div>
          <div class="middleRightTop">
            <img src="@/assets/imgs/images/task.png" alt="left top image" />
          </div>

        </div>
      </div>

      <!-- 地图组件 -->
      <mapStyle class="scaled-map" @device-point-click="handleDeviceClick" @risk-point-click="handleMarkerClick" :config="riskPoints" />

      <div v-if="showAlert" :class="['alert-box', alertLevel == 'danger' ? 'bg_danger' : 'bg_warning']">
        <div class="alert-header">
          <span>发现野生保护动物</span>
          <button @click="closeAlert">×</button>
        </div>
        <div class="alert-content">
          {{ alertLocation }}发现野生保护动物，请立即派遣无人机进行确认。
        </div>
      </div>
    </div>
    <TaskDialog ref="taskDialogRef"  @confirm="subTask" />
  </v-scale-screen>

</template>

<script lang="ts" setup>


// 引入子组件
import SuperScreenHeader from './componts/SuperScreenHeader.vue'; // 引入 SuperScreenHeader  头部组件 
import AreaChart from './componts/AreaChart.vue';
import AreaChart1 from './componts/AreaChart1.vue'; // 任务数统计
import barChar2 from './componts/barChar2.vue';
import barChar3 from './componts/barChar3.vue'; // 任务类型统计
import pieChart from './componts/pieChart.vue';
import pieChart1 from './componts/pieChart1.vue';
import pieChart4 from './componts/pieChart4.vue';
import Liquid from './componts/Liquid.vue';
import cricleChart from './componts/cricleChart.vue';
import mapStyle from './mapStyle.vue';
import TaskDialog from './components/TaskDialog.vue'; // 引入 TaskDialog 弹窗组件
import mp3_warning from "@/assets/imgs/images/warning.mp3"
import { DeviceApi } from '@/api/tongbei/device'

// 引入 v-scale-screen 组件
import VScaleScreen from 'v-scale-screen'
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { CountTo } from '@/components/CountTo'
const router = useRouter();
// 定义两组数据
const dataSets:any = ref([
  {
    top: {
      title: '总架次',
      value: '加载中...',
      subtitle: '加载中...'
    },
    bottom: {
      title: '飞行时长',
      value: '加载中...',
      subtitle: '加载中...'
    }
  },
  {
    top: {
      title: '飞行距离',
      value: '加载中...',
      subtitle: '加载中...'
    },
    bottom: {
      title: '设备总数',
      value: '加载中...',
      subtitle: '加载中...'
    }
  }
]);

const currentData = ref(dataSets.value[0]);

let intervalId: number | null = null;

const handleExerciseStart = () => {
  console.log('开始演习');
  setTimeout(() => {
    showAlert.value = true;
  }, 2000);
};



const subTask = (params) => {
  console.log('params', params);

  router.push({
    name: 'showTaskDetails',
    query: {
      ...params
    }
  })
}

const ChartData = ref([])
const ChartData2 = ref([])

onMounted(async() => {

  try{
    ChartData.value = await DeviceApi.getStatisticalFlightInfo() 
    // console.log('getStatisticalFlightInfo ============>',ChartData.value)

    dataSets.value = [{
          top: {
            title: '总架次',
            value: parseInt(ChartData.value?.totalFlightSorties || 0),
            subtitle: '较上年增长0.0%'
          },
          bottom: {
            title: '飞行时长',
            value: parseInt(ChartData.value?.totalFlightTime || 0),
            subtitle: '日均飞行0h'
          }
        },
        {
          top: {
            title: '飞行距离',
            value: parseInt(ChartData.value?.totalFlightDistance || 0),
            subtitle: '覆盖面积 %'
          },
          bottom: {
            title: '设备总数',
            value: parseInt(ChartData.value?.totalDevices || 0),
            subtitle:`在线率${ChartData.value?.onlineRate}%`
          }
        }
      ]
        console.log('dataSets.value ====>',dataSets.value)

  }catch(err){
    console.log('err',err)
  }

  try{
    ChartData2.value = await DeviceApi.getStaticTaskTypeInfo() 
    console.log('getStaticTaskTypeInfo ============>',ChartData2.value)

    listData.value =[
      { name: '任务总数', value: ChartData2.value?.totalCounts || 0},
      { name: '临时任务', value: ChartData2.value?.urgentTasksCounts || 0 },
      { name: '定时任务', value: ChartData2.value?.dailyTasksCounts || 0 },
      { name: '外部任务', value: ChartData2.value?.otherTaskCounts || 0},
      
    ]
            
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

  // 每 3 秒切换一次
  listIntervalId = setInterval(switchList, 3000);
});

onUnmounted(() => {
  if (intervalId) {
    clearInterval(intervalId);
  }
  if (listIntervalId) {
    clearInterval(listIntervalId);
  }
});

// 定义列表数据
const listData = ref([
  { name: '任务总数', value: 0 },
  { name: '执行任务数', value: 0 },
  { name: '常规巡航任务', value: 0 },
  { name: '应急巡航任务', value: 0 }
]);

// 当前选中的索引
const currentIndex = ref(0);
const fullScreen = ref(true);
const showAlert = ref(false);
const alertLocation = ref("'北纬48.05度','东经127.52度'");
// 添加告警等级 ref
const alertLevel = ref('danger'); // 可以初始化为 'danger' 或 'warning'
// 创建一个 Audio 实例
const audio = new Audio(mp3_warning);
audio.loop = true; // 设置循环播放

// 监听 showAlert 的变化
watch(showAlert, (newValue) => {
  console.log('showAlert 变化:', newValue);
  if (newValue) {
    // 弹窗显示时播放音频
    audio.play().catch((error) => {
      console.error('音频播放失败:', error);
    });
  } else {
    // 弹窗关闭时停止播放音频
    audio.pause();
    audio.currentTime = 0; // 重置音频播放位置
  }
});

const riskPoints = ref([
]);

// 添加弹窗状态控制
const taskDialogRef =  ref(null)
// 任务数据点击事件
const handleMarkerClick = (params) => {
  console.log('Marker点击参数:', params);
  taskDialogRef.value.openDialog();
};

// 设备数据点击事件
const handleDeviceClick = (params) => {
  console.log('Marker点击参数:', params);
  taskDialogRef.value.openDialog(params);
};



const closeAlert = () => {
  showAlert.value = false;

  riskPoints.value = [{
    title: '发现野生保护动物，请立即派遣无人机进行确认。',
    visible: false,
    position: [127.52861254,48.05334852],
  }];
};


let listIntervalId: number | null = null;
const currentStarnge = ref(listData.value[0]);
// 自动切换列表项
const switchList = () => {
  currentIndex.value = (currentIndex.value + 1) % listData.value.length;
  // 修改这一行，使用 .value 修改 ref 对象的值
  currentStarnge.value = listData.value[currentIndex.value];
  // console.log(currentStarnge.value.value)
};



</script>

<style scoped lang="less">
.layout-container {
  position: relative;



  .alert-box {
    position: fixed;
    top: 100px;
    right: 100px;
    z-index: 1000;
    background: rgba(0, 0, 0, 0.8);
    border: 3px solid #ff4757;
    border-radius: 20px;
    padding: 40px;
    width: 1200px;
    color: #fff;
    animation: alertSlide 0.5s ease-out;

    .alert-header {
      display: flex;
      justify-content: space-between;
      font-size: 48px;
      margin-bottom: 30px;

      button {
        background: none;
        border: none;
        color: #ff4757;
        font-size: 64px;
        cursor: pointer;
      }
    }

    .alert-content {
      font-size: 42px;
      line-height: 1.5;
    }
  }

  @keyframes alertSlide {
    from {
      transform: translateX(100%);
    }

    to {
      transform: translateX(0);
    }
  }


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
  background-image: url('@/assets/imgs/images/bgscreen.png');
  background-size: cover;
  background-position: center;
  position: relative; // 确保 layout-container 有定位属性
  z-index: 1; // 设置 z-index
  margin: 0 !important;
}

.red-blinking::after {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  box-shadow: inset 0 0 150px 80px rgba(255, 0, 0, 0.5);
  animation: redBlink 1s infinite;
  pointer-events: none;
  z-index: 999;
}

@keyframes redBlink {

  0%,
  100% {
    opacity: 0;
  }

  50% {
    opacity: 1;
  }
}

.bg_danger {
  background: url('@/assets/imgs/images/danger.png') !important;
  background-size: cover !important;
}

.bg_warning {
  background: url('@/assets/imgs/images/warning.png') !important;
  background-size: cover !important;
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

  .left-top {
    background-image: url('@/assets/imgs/images/lefttop.png');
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

        ;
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
  .left-bottom {
    background-size: 100% 100%;
    background-position: center;
    background-repeat: no-repeat;
    height: 790px;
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

        ;
      }

      .section-title {
        width: 100%;
        height: 108px;
        // line-height: 20%;
        color: #ffffff;
        font-size: 44px;
        text-align: left;
        padding-left: 100px;
        padding-top: 25px;
      }

      .section-content {
        width: 100%;
        height: 80%;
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

        ;
      }

      .section-title {
        width: 100%;
        height: 108px;
        // line-height: 20%;
        color: #ffffff;
        font-size: 42px;
        text-align: left;
        padding-left: 5%;
        padding-top: 25px;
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
    background-image: url('@/assets/imgs/images/leftcenter.png');
  }

  .left-bottom {
    width: 100%;
    background-image: url('@/assets/imgs/images/leftbottom.png');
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
        padding-top: 25px;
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

        ;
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
        padding-top: 25px;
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

        ;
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

  .right-top {
    background-image: url('@/assets/imgs/images/righttop.png');
  }

  .right-middle {
    background-image: url('@/assets/imgs/images/rightcenter.png');
    width: 96%;
    margin-left: 4%;
  }

  .right-bottom {
    background-image: url('@/assets/imgs/images/rightbottom.png');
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
  filter: brightness(1.3) contrast(1.8) grayscale(0.3) hue-rotate(320deg) invert(0) saturate(0.6) sepia(0);
}

.subtitle {
  font-size: 36px;
  color: rgba(235, 255, 253, 0.6);
}
</style>