<template>
  <div class="charData" ref="barChartRef3"></div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { VChart } from '@visactor/vchart';
import { DeviceApi } from '@/api/tongbei/device'
import { TaskApi } from '@/api/tongbei/task'

const barChartRef3 = ref<HTMLDivElement | null>(null);

const ChartData = ref([])

onMounted(async() => {

  ChartData.value = await TaskApi.getStaticTaskResourceAll() 
  ChartData.value = ChartData.value.map((item: any) => {
    return {
      x: item.taskResourceName,
      y: item.sum
    } 
  }).filter((item: any) => {
    return item.x !=''
  })

  if (barChartRef3.value) {
    const spec = {
      type: 'bar',
      background: 'transparent',
      xField: 'x',
      yField: 'y',
      barWidth: 40, 
      bar: {
        style: {
          cornerRadius: 50,
          fill: {
            gradient: 'linear',
            x0: 0.5,
            y0: 0,
            x1: 0.5,
            y1: 1,
            stops: [
              {
                offset: 0,
                color: '#86DF6C'
              },
              {
                offset: 1,
                color: '#03fce7'
              }
            ]
          }
        },
        state: {
          selected: {
            stroke: '#000',
            lineWidth: 1
          }
        }
      },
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
          }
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
      // 添加渐变效果
      barStyle: {
        fill: {
          type: 'linear',
          x0: 0,
          y0: 0,
          x1: 0,
          y1: 1,
          colorStops: [
            { offset: 0, color: 'rgba(0, 255, 255, 1)' },
            { offset: 1, color: 'rgba(0, 0, 255, 1)' }
          ]
        }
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
    const vchart = new VChart(spec, { dom: barChartRef3.value });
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