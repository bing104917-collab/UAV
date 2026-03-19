<template>
  <div class="charData" ref="chartRef1"></div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { VChart } from '@visactor/vchart';
import { DeviceApi } from '@/api/tongbei/device'

const chartRef1 = ref<HTMLDivElement | null>(null);

const ChartData = ref([])

onMounted(async() => {
  let scheduledTasks = []
  let temporaryAssignments = []
  let month = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月']

  try{
    ChartData.value = await DeviceApi.getStaticFlightJobTypes() 
    console.log('AreaChart1 ============>',ChartData.value)
    scheduledTasks = ChartData.value.scheduledTasks
    temporaryAssignments = ChartData.value.temporaryAssignments
    scheduledTasks = scheduledTasks.map((item: any) => {
      return {
        time: month[Number(item.time) - 1],
        type: '定时任务',
        value: item.value
      }
    })

    temporaryAssignments = temporaryAssignments.map((item: any) => {
      return {
        time: month[Number(item.time) - 1],
        type: '临时任务',
        value: item.value
      }
    })

  }catch(err){
    console.log('err',err)
  }

  if (chartRef1.value) {
    const spec = {
      type: 'area',
      background: 'transparent',
      data: {
        fields: {
          type: {
            domain: ['定时任务', '临时任务'],
            sortIndex: 0
          }
        },
        values: [].concat(scheduledTasks, temporaryAssignments)
      },
      xField: 'time',
      yField: 'value',
      // 添加 axes 配置来去除横轴虚线
      seriesField: 'type',
      axes: [
        {
          orient: 'bottom',
          grid: false,// 设置 grid 为 false 去除网格线
          // 设置 x 轴标签样式
          label: {
            style: {
              fill: '#53e6b4',   // 标签文字颜色
              fontSize: 26    // 标签文字大小
            }
          }
        },
        {
          orient: 'left',
          grid: false, // 如果需要，也可以去除纵轴网格线
          // 设置 x 轴标签样式
          label: {
            style: {
              fill: '#53e6b4',   // 标签文字颜色
              fontSize: 40    // 标签文字大小
            }
          }
        }
      ],
      series: [
        {
          type: 'area',
          line: {
            lineWidth: 30 // 设置线的粗细，可根据需要调整
          }
        }
      ],
      animationNormal: {
        area: {
          loop: 100,
          duration: 1500,
          easing: 'quadIn',
          customParameters: {
            streamLength: 30,
            attribute: { stroke: 'white', strokeOpacity: 0.8, lineWidth: 2 }
          }
        }
      }
    };

    const vchart = new VChart(spec, { dom: chartRef1.value });
    vchart.renderAsync();
  }
});
</script>

<style scoped lang="less">
.charData {
  width: 100%;
  height: 100%;
}
</style>