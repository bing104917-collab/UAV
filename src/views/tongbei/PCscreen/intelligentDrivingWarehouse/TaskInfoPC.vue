<template>
  <div class="device-info-wrapper">
    <TitleBarPC title="任务动态" />

    <!-- 任务列表 -->
    <div class="device-item">
      
      <div class="single-box">
        <div class="single-content2" v-for="(item ,index) in list" :key="index" @click="openDetails(item)" >
          
          <div class="single-content-item">
            <div class="icon-box">
              <img class="svg-icon " :src="svg_rwyj" />
            </div>
            <div class="item-title">
              <div class="item-title-child">
                <span class="left-info"> {{ formatDate(item.waylineEndTime) }} </span>
                <span class="right-info"> {{ getDictLabel(DICT_TYPE.TASK_STATUS, item.taskStatus)}} </span>
              </div>
              <div class="item-title-child">
                <span class="left-info">
                  <el-tag effect="dark" :type="item.taskType == 2 ? 'danger' : item.taskType == 1 ? 'primary' : 'warning'">
                    {{ getDictLabel(DICT_TYPE.TASK_TYPE, item.taskType)}}
                  </el-tag>
                </span>
              </div>
              <div class="item-title-name">{{item.taskName}}</div>
            </div>
          </div>
        </div>

      </div>

    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { VideoCamera } from '@element-plus/icons-vue';
import { DICT_TYPE, getDictLabel, getDictObj ,getIntDictOptions} from '@/utils/dict'
import { TaskApi, TaskVO } from '@/api/tongbei/task'
import { TaskDetailApi, TaskDetailVO } from '@/api/tongbei/taskdetail'
import { dateFormatter ,formatDate } from '@/utils/formatTime'
import dayjs from "dayjs";
import TitleBarPC from './TitleBarPC.vue';
import EventBus from '@/event-bus'

defineOptions({ name: 'TaskInfoPC' })

// 导入图标
import svg_dtrw from '@/assets/svgs/dtrw.svg';
import svg_jbxx from '@/assets/svgs/jbxx.svg';
import svg_rwmc from '@/assets/svgs/rwmc.svg';
import svg_rwms from '@/assets/svgs/rwms.svg';
import svg_rwly from '@/assets/svgs/rwly.svg';

import svg_rwqt from '@/assets/svgs/rwqt.svg';
import svg_rwds from '@/assets/svgs/rwds.svg';
import svg_rwyj from '@/assets/svgs/rwyj.svg';


import svg_dock_title from '@/assets/svgs/dock_title.svg';
import svg_dock from '@/assets/svgs/dock.svg';
import svg_rainfall from '@/assets/svgs/rainfall.svg';
import svg_temperature from '@/assets/svgs/temperature.svg';
import svg_dock_type from '@/assets/svgs/dock_type.svg';
import svg_network from '@/assets/svgs/network.svg';
import svg_network_rate from '@/assets/svgs/network_rate.svg';
import svg_signal from '@/assets/svgs/signal.svg';

import svg_uav from '@/assets/svgs/uav.svg';
import svg_l_a_l from '@/assets/svgs/l_a_l.svg';
import svg_speedometer from '@/assets/svgs/speedometer.svg';
import svg_battery from '@/assets/svgs/battery.svg';
import svg_star_search from '@/assets/svgs/star_search.svg';
import svg_wind_speed from '@/assets/svgs/wind_speed.svg';
import svg_pan_tilt_angle from '@/assets/svgs/pan_tilt_angle.svg';
import svg_capacity from '@/assets/svgs/capacity.svg';
import svg_distance from '@/assets/svgs/distance.svg';
import svg_height from '@/assets/svgs/height.svg';


const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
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
  taskExecDate: [],
  taskExecTime: [],
  taskExecFrequency: undefined,
  flightPlan: undefined,
  deviceId: undefined,
  taskInspectionMethod: undefined,
  file: undefined,
  createTime: [],
  beginTime: [] as any,
})
const loading = ref(true) // 列表的加载中
const list = ref<TaskDetailVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const timer = ref<NodeJS.Timeout | null>(null);
const isFirstLoad = ref(true); // 是否是首次加载标志
/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await TaskDetailApi.getTaskDetailPageCompleted(queryParams)
    // 按任务结束时间倒序排序，确保最新的任务动态显示在最前面
    list.value = data.list.sort((a, b) => {
      return new Date(b.waylineEndTime).getTime() - new Date(a.waylineEndTime).getTime()
    })
    total.value = data.total
    // 只有在首次加载时才自动触发最新任务的点击事件
    if (isFirstLoad.value && list.value.length > 0) {
      openDetails(list.value[0])
      isFirstLoad.value = false; // 重置标志位，后续不再自动触发
    }
  } finally {
    loading.value = false
  }
}
const router = useRouter() // 路由
/** 详情操作*/
const openDetails = (row: any) => {
  console.log('openDetails', row)
  EventBus.emit('nav-to-task-log', row)
}

onMounted(async() => {
  // 设置默认时间范围：最近一个月
  const startTime = dayjs().subtract(1, "month").startOf("day").format("YYYY-MM-DD HH:mm:ss");
  const endTime = dayjs().endOf("day").format("YYYY-MM-DD HH:mm:ss");
  queryParams.beginTime = [startTime, endTime];
  await getList()
  timer.value = setInterval(getList, 15000);
})

onUnmounted(() => {
  if (timer.value) clearInterval(timer.value);
});
</script>
<style scoped lang="less">
.device-info-wrapper {
  width: 100%;
  height: 100%;
  padding: 0 12px;
  background: #081418;
  color: #fff;
  font-size: 14px;
  border-radius: 8px;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .device-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .svg-icon {
    width: 16px;
    /* 图标宽度，根据实际情况调整 */
    height: 16px;
    /* 图标高度，根据实际情况调整 */
    fill: #fff;
    /* 图标颜色，根据实际情况调整 */
  }

  .icon-80px {
    width: 20px;
    height: 20px;
  }

  .icon-100px {
    width: 28px;
    height: 28px;
  }

  .device-item-title {
    width: 100%;
    background: linear-gradient(to right, #73aba1, #081418);
    padding: 6px 10px;
    border-radius: 4px;
    margin-bottom: 10px;
    display: flex;
    // justify-content: center;
    align-items: center;

    .icon-box {
      margin-right: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }

  .device-content {
    display: flex;
    flex-wrap: wrap;
    gap: 15px;
    font-size: 14px;


    .device-content-item {
      padding: 10px;
      padding-left: 0;
      background: #0d2029;
      width: calc(50% - 20px);
      border-radius: 6px;
      display: flex;

      .icon-box {
        width: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .device-content-item-info {
        >div {
          margin-bottom: 5px;
        }

        flex: 1;
      }
    }
  }

  .single-content {
    width: 100%;
    padding: 10px;
    padding-left: 0;
    border-radius: 6px;
    display: flex;
    justify-content: space-between;
    background: #0d2029;
    margin-bottom: 15px;
    font-size: 14px;

    .single-content-item {
      display: flex;

      .icon-box {
        width: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .item-title {
        flex: 1;
      }
    }
  }
  .single-box{
    flex: 1;
    overflow-y: auto;
    padding-right: 5px;
    padding-bottom: 10px;
    
    /* 隐藏滚动条 */
    &::-webkit-scrollbar {
      display: none;
    }
    -ms-overflow-style: none;  /* IE and Edge */
    scrollbar-width: none;  /* Firefox */
  }
  .single-content2 {
    width: 100%;
    padding: 12px 10px;
    border-radius: 6px;
    display: flex;
    justify-content: space-between;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    margin-bottom: 12px;
    font-size: 12px;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      background: rgba(115, 171, 161, 0.1);
      border-color: rgba(115, 171, 161, 0.3);
    }

    .single-content-item {
      width: 100%;
      display: flex;

      .icon-box {
        width: 28px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .item-title {
        flex: 1;
      }
    }


    .item-title-child {
      display: flex;
      padding: 4px 0;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 4px;

      .left-info {
        color: #53e6b4;

        .el-tag {
          font-size: 12px;
          height: 20px;
          line-height: 18px;
          padding: 0 6px;
        }
      }

      .right-info {
        color: #d1d5db;
        word-break: break-all;
        white-space: normal;
      }
    }

    .item-title-name {
      color: #d1d5db;
      word-break: break-all;
      white-space: normal;
      padding-left: 4px;
      margin-top: 4px;
      line-height: 1.4;
    }
  }
}
</style>