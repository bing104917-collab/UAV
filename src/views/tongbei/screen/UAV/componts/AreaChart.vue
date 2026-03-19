<template>
  <div class="charData" ref="chartRef"></div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { VChart } from '@visactor/vchart';
import { DeviceApi } from '@/api/tongbei/device'

const chartRef = ref<HTMLDivElement | null>(null);

const ChartData = ref([])

onMounted(async() => {

  let month = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月']

  try{
    ChartData.value = await DeviceApi.getStatisticalDuration() 
    console.log('AreaChart1 ============>',ChartData.value)
    
    ChartData.value = ChartData.value.map((item: any) => {
      return {
        time: month[Number(item.time) - 1],
        value: item.value
      }
    })

   

  }catch(err){
    console.log('err',err)
  }


  if (chartRef.value) {
    const spec = {
      type: 'area',
      background: 'transparent',
      data: {
        values: ChartData.value 
      },
      xField: 'time',
      yField: 'value',
      // 添加 axes 配置来去除横轴虚线
      axes: [
        {
          orient: 'bottom',
          grid: false, // 设置 grid 为 false 去除网格线
          line: {
            style: {
              stroke: '#53e6b4', // 轴线颜色
              lineWidth: 2    // 轴线宽度
            }
          },
          // 设置 x 轴标签样式
          label: {
            style: {
              fill: '#53e6b4',   // 标签文字颜色
              fontSize: 24    // 标签文字大小
            }
          }
        },
        {
          orient: 'left',
          grid: false, // 如果需要，也可以去除纵轴网格线
          label: {
            style: {
              fill: '#53e6b4',  // 标签文字颜色
              fontSize: 24    // 标签文字大小
            }
          }
        }
      ],
      tooltip: {
        // 工具提示可见
        visible: true,
        // 工具提示渲染模式为 canvas
        renderMode: 'canvas',
        // 标记相关的工具提示设置
        mark: {
          // 标记工具提示可见
          visible: true,
          // 更新工具提示内容的函数
          updateContent: (prev, datum, context) => {
            prev.forEach(p => {
              // p.shapeType = tooltipShape
              // 给工具提示的值添加 .00 后缀
              p.value = p.value + 'h';
            });
            return prev;
          }
        },
        // 工具提示样式设置
        style: {
          // 工具提示面板样式
          panel: {
            // 面板内边距
            padding: {
              top: 5,
              bottom: 10,
              left: 10,
              right: 10
            },
            // 面板背景颜色
            backgroundColor: 'rgba(8, 28, 48, 0.95)',
            // 面板边框设置
            border: {
              // 边框颜色
              color: '#CFCFCF',
              // 边框宽度
              width: 0,
              // 边框圆角半径
              radius: 2
            },
            // 面板阴影设置
            shadow: {
              // 阴影 x 偏移量
              x: 0,
              // 阴影 y 偏移量
              y: 4,
              // 阴影模糊度
              blur: 12,
              // 阴影扩散度
              spread: 0,
              // 阴影颜色
              color: 'rgba(0, 0, 0, 0.2)'
            }
          },
          // 工具提示标题标签样式
          titleLabel: {
            // 标题字体大小
            fontSize: 36,
            // 标题字体颜色
            fontColor: '#FFF',
            // 标题字体粗细
            fontWeight: 'bold',
            // 标题字体族
            fontFamily: 'D-DIN',
            // 标题对齐方式
            align: 'left',
            // 标题行高
            lineHeight: 18
          },
          // 工具提示键标签样式
          keyLabel: {
            // 键标签字体大小
            fontSize: 36,
            // 键标签字体颜色
            fontColor: 'rgba(255,255,255,0.65)',
            // 键标签字体粗细
            fontWeight: 'normal',
            // 键标签字体族
            fontFamily: 'SourceHanSansCN-Normal',
            // 键标签对齐方式
            align: 'left',
            // 键标签行高
            lineHeight: 18
          },
          // 工具提示值标签样式
          valueLabel: {
            // 值标签字体大小
            fontSize: 36,
            // 值标签字体颜色
            fontColor: '#FFF',
            // 值标签字体粗细
            fontWeight: 'normal',
            // 值标签字体族
            fontFamily: 'D-DIN',
            // 值标签对齐方式
            align: 'right',
            // 值标签行高
            lineHeight: 18
          },
          // 工具提示形状样式
          shape: {
            // 形状大小
            size: 10,
            // 形状间距
            spacing: 10
          },
          // 工具提示行间距
          spaceRow: 10
        },
        // 维度相关的工具提示设置
        dimension: {
          // 维度工具提示可见
          visible: true,
          // 更新维度工具提示内容的函数
          updateContent: (prev, datum, context) => {
            prev.forEach(p => {
              // p.shapeType = tooltipShape
              // 给维度工具提示的值添加 .00 后缀
              p.value = p.value + 'h';
            });
            return prev;
          }
        }
      },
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

    const vchart = new VChart(spec, { dom: chartRef.value });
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