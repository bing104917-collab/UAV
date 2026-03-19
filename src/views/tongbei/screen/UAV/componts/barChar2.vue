<template>
  <div class="charData" ref="barChartRef2"></div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { VChart } from '@visactor/vchart';
import { DeviceApi } from '@/api/tongbei/device'


const barChartRef2 = ref<HTMLDivElement | null>(null);

const ChartData = ref([])

onMounted(async() => {
  let dataJsonDict = {
    '01': '一月',
    '02': '二月',
    '03': '三月',
    '04': '四月',
    '05': '五月',
    '06': '六月',
    '07': '七月',
    '08': '八月',
    '09': '九月',
    '10': '十月',
    '11': '十一月',
    '12': '十二月',
  }
  ChartData.value = await DeviceApi.getStaticFlightSorties() 

  ChartData.value = ChartData.value.map((item: any) => {
    return {
      x: dataJsonDict[item.time],
      y: item.value
    } 
  })

  if (barChartRef2.value) {
    const spec = {
      type: 'bar',
      background: 'transparent',
      xField: 'x',
      yField: 'y',
      barWidth: 60, 
      axes: [
        {
          orient: 'bottom',
          sampling: false,
          label: {
            autoRotate: true,
            autoHide: true,
            style: {
              fill: '#53e6b4',  // 标签文字颜色
              fontSize: 28    // 标签文字大小
            }
          },
          
        },
        {
          orient: 'left',
          grid: false, // 如果需要，也可以去除纵轴网格线
          label: {
            style: {
              fill: '#53e6b4',  // 标签文字颜色
              fontSize: 28    // 标签文字大小
            }
          }
        }
      ],
      // 修改渐变效果配置
      barStyle: {
        fill: {
          type: 'linear',
          x0: 0,
          y0: 0,
          x1: 0,
          y1: 1,
          colorStops: [
            { offset: 0, color: '#00f4ff' }, // 简化颜色表示
            { offset: 1, color: '#004da7' }
          ]
        },
        barBorderRadius: [30, 30, 30, 100],
        shadowColor: 'rgba(0,160,221,1)',
        shadowBlur: 4,
      },
      // 添加动画配置
      animation: {
        bar: {
          type: 'growIn',
          duration: 1000, // 动画持续时间，单位为毫秒
          easing: 'cubicOut' // 动画缓动函数
        }
      },
      data: [
        {
          id: 'event_analysis_stack',
          values: ChartData.value 
        }
      ]
    };
    const vchart = new VChart(spec, { dom: barChartRef2.value });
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