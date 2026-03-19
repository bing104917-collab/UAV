<template>
  <!-- 根据传入的 height 参数设置元素高度 -->
  <div class="charDatas" ref="vchartRef" :style="{ height: height + 'px' }"></div>
</template>

<script lang="ts" setup>
import { ref, onMounted, defineProps } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import * as VTable from '@visactor/vtable';
// 导入 VTablePlugins
import * as VTablePlugins from '@visactor/vtable-plugins';
import { TaskApi, TaskVO } from '@/api/tongbei/task'
import { TaskDetailApi, TaskDetailVO } from '@/api/tongbei/taskdetail'
import { DICT_TYPE, getDictLabel, getDictObj ,getIntDictOptions} from '@/utils/dict'
import dayjs from 'dayjs'

const queryParams = reactive({
  pageNo: 1,
  pageSize: 20,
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
  beginTime: [],
})
const loading = ref(true) // 列表的加载中
const list = ref<TaskDetailVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const timer = ref<NodeJS.Timeout | null>(null);
/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await TaskDetailApi.getTaskDetailPage(queryParams)
    list.value = data.list.map(item => { 
      return {
        ...item,
        taskResource: getDictLabel(DICT_TYPE.TASK_RESOURCE, item.taskResource),
        taskStatus: getDictLabel(DICT_TYPE.TASK_STATUS, item.taskStatus),
        deviceName: item.deviceDO?.deviceName || '',
        taskType:getDictLabel(DICT_TYPE.TASK_TYPE, item.taskType),
        details:item,
        beginTime: item.beginTime ? dayjs(item.beginTime).format('YYYY-MM-DD HH:mm:ss') : '',
      }
    })
    total.value = data.total
    console.log('list.value',list.value)
  } finally {
    loading.value = false
  }
}


// 定义接收的 props 参数
const props = defineProps({
  height: {
    type: Number,
    default: 600 // 默认高度为 600px
  }
});

const vchartRef = ref<HTMLDivElement | null>(null);
const router = useRouter() // 路由
onMounted(async () => {
  // const startTime = dayjs().subtract(6, 'day').startOf("day").format("YYYY-MM-DD HH:mm:ss");
  // const endTime = dayjs().endOf("day").format("YYYY-MM-DD HH:mm:ss");

  const startTime = dayjs().startOf("day").format("YYYY-MM-DD HH:mm:ss");
  const endTime = dayjs().add(6, "day").endOf("day").format("YYYY-MM-DD HH:mm:ss");
  queryParams.beginTime = [startTime, endTime];
  await getList()
  if (vchartRef.value) {
    const records = [
      ...list.value
    ]

    const columns = [
      {
        field: 'beginTime',
        title: '开始时间',
        width: '460'
      },
      {
        field: 'taskResource',
        title: '任务来源',
        width: '460'
      },
      {
        field: 'taskType',
        title: '任务类型',
        width: '250',
        // range: ["#409eff", "#f9a909", "#53e6b4", "#B8E7FE", "#00D689"],
        style: {
          padding: [16, 28, 16, 28],
            color(args) {
              
              if (args.dataValue == '定时任务') return '#409eff';
              if (args.dataValue == '临时任务') return '#f9a909';
              if (args.dataValue == '外部任务') return '#53e6b4';
              return '#909399';
            },
        }
      },
      {
        field: 'taskName',
        title: '任务名称',
        width: '580'
      },
      {
        field: 'taskStatus',
        title: '任务状态',
        width: '250',
        style: {
          padding: [16, 28, 16, 28],
            color(args) {
              if (args.dataValue == '未开始') return '#909399';
              if (args.dataValue == '进行中') return '#15803d';
              if (args.dataValue == '待审核') return '#e6a23c';
              if (args.dataValue == '已办结') return '#67c23a';
              if (args.dataValue == '任务异常') return '#f56c6c';
              if (args.dataValue == '任务取消') return 'gray';
              return 'gray';
            },
        }
      },
      // {
      //   field: '230517143221023',
      //   title: '负责人',
      //   width: '350'
      // },
      {
        field: 'deviceName',
        title: '设备信息',
        width: '350'
      },
      {
        field: 'details',
        title: '操作',
        width: '300',
        cellType: 'button',
        text: '查看',
        style: {
          color: '#000',
          buttonStyle:{
            buttonColor: '#53e6b4',
            buttonBorderRadius: '20px',
            buttonHoverColor: 'yellow',
            buttonBorderColor: 'green',
            buttonPadding: 10,
          }
        },
        
      }
    ];

    const {
      CLICK_CELL,
      DBLCLICK_CELL,
    } = VTable.ListTable.EVENT_TYPE;

    
    const option = {
      records,
      columns,
      widthMode: 'standard',
      // 设置固定行高
      defaultHeaderRowHeight: 120,
      defaultRowHeight: 95, 
      // transpose: true, // 设置转置效果，将列转变为行显示
      theme: {
        underlayBackgroundColor: 'rgba(255,255,255,0)',
        headerStyle: {
          bgColor: 'rgba(83,230,180,0)',
          color: '#038f60',
          borderLineWidth: 0,
          fontSize: 46,
          rowHeight: 180 ,
          fontweight: 'bold'
        },
        bodyStyle: {
          bgColor: 'rgba(255,255,255,0)',
          color: '#53e6b4',
          borderLineWidth: 0,
          fontSize: 42,
          height: 180
        },
        frameStyle: {
          borderColor: 'rgba(83,230,180,0.3)',
          borderLineWidth: 0,
          cornerRadius: 20
        }
      }
    };

    // 创建 VTable 实例
    const tableInstance = new VTable.ListTable(vchartRef.value, option);
    tableInstance.on(CLICK_CELL, (...args) => {

      console.log(CLICK_CELL, args[0].value)

      const rowData = args[0].value; // 获取点击行数据
      console.log('点击行数据:', rowData.id,  rowData);
      // return 
      if(rowData.id) {
        // 使用Vue Router跳转（需确保已安装vue-router）
        router.push({
          path: '/showTaskDetails', // 替换为实际目标路径
          query: {
            taskId: rowData.id, // 假设数据中包含id字段
            deviceSn: rowData.deviceDO?.deviceSn || '',
            uavSn: rowData.deviceDO?.childSn || '',
          }
        });
      }

    });


    const ca = new VTablePlugins.CarouselAnimationPlugin(tableInstance, {
      rowCount: 2,
      replaceScrollAction: true
    });

    ca.play();

  }
});
</script>

<style scoped lang="less">
.charDatas {
  width: 2600px;
  // 移除原有的固定高度设置
  font-size: 60px;
  // background: #000;
}
</style>