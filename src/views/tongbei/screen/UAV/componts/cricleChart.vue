<template>
  <div class="charData" ref="cricleChartRef"></div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { VChart } from '@visactor/vchart';
import { DeviceApi } from '@/api/tongbei/device'

const cricleChartRef = ref<HTMLDivElement | null>(null);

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
      month: dataJsonDict[item.time],
      type: '无人机',
      value: item.value
    } 
  })
  // 人工数据
  const rg = [
            {
              month: '一月',
              value: 8,
              type: '人工'
            },
            {
              month: '二月',
              value: 11,
              type: '人工'
            },
            {
              month: '三月',
              value: 15,
              type: '人工'
            },
            {
              month: '四月',
              value: 24,
              type: '人工'
            },
            {
              month: '五月',
              value: 46,
              type: '人工'
            },
            {
              month: '六月',
              value: 50,
              type: '人工'
            },
            {
              month: '七月',
              value: 60,
              type: '人工'
            },
            {
              month: '八月',
              value: 63,
              type: '人工'
            },
            {
              month: '九月',
              value: 57,
              type: '人工'
            },
            {
              month: '十月',
              value: 53,
              type: '人工'
            },
            {
              month: '十一月',
              value: 30,
              type: '人工'
            },
            {
              month: '十二月',
              value: 14,
              type: '人工'
            },
]

  if (cricleChartRef.value) {
    const spec = {
      type: 'radar',
      background: 'transparent',
      data: [
        {
          values: [].concat(ChartData.value,rg),
        }
      ],
      categoryField: 'month',
      valueField: 'value',
      seriesField: 'type',
      stack: true,
      percent: true,
      area: {
        visible: true // show area
      },
      axes: [
        {
          orient: 'radius',
          min: 0,
          domainLine: {
            visible: true
          },
          label: {
            visible: false,
            // formatMethod: val => {
            //   return val * 100 + '%';
            // }
            style: {
              fill: '#53e6b4',   // 标签文字颜色
              fontSize: 60    // 标签文字大小
            }
          },
          grid: {
            smooth: false,
            style: {
              lineDash: [0]
            }
          }
        },
        {
          orient: 'angle',
          tick: {
            visible: false
          },
          domainLine: {
            visible: false
          },
          grid: {
            style: {
              lineDash: [0]
            }
          },
          label: {
            style: {
              fill: '#53e6b4',   // 标签文字颜色
              fontSize: 32    // 标签文字大小
            }
          }
        }
      ],
      legends: [
        {
          // 图例类型为离散型
          type: 'discrete',
          // 图例可见
          visible: true,
          // 图例的 ID
          id: 'legend-discrete',
          // 图例的方向为底部
          orient: 'bottom',
          // 图例的位置为起始位置
          position: 'start',
          // 图例的布局类型为正常
          layoutType: 'normal',
          // 图例的最大行数为 1
          maxRow: 1,
          // 图例标题的样式设置
          title: {
            textStyle: {
              // 标题字体大小
              fontSize: 36,
              // 标题字体颜色
              fill: '#53e6b4'
            }
          },
          // 图例的布局层级
          layoutLevel: 30,
          // 图例项的样式设置
          item: {
            // 图例项可聚焦
            focus: true,
            // 图例项聚焦时的图标样式
            focusIconStyle: {
              // 图标大小
              size: 36
            },
            // 图例项的最大宽度
            maxWidth: 400,
            // 图例项行间距
            spaceRow: 0,
            // 图例项列间距
            spaceCol: 0,
            // 图例项内边距
            padding: 0,
            // 图例项背景设置
            background: {
              // 背景可见性
              visible: false,
              style: {
                // 背景填充不透明度
                fillOpacity: 0.001
              }
            },
            // 图例项标签的样式设置
            label: {
              style: {
                // 标签字体大小
                fontSize: 42,
                // 标签字体颜色
                fill: 'rgba(255,255,255,1)',
                // 标签字体族
                fontFamily: 'D-DIN',
                // 标签字体粗细
                fontWeight: 'normal'
              },
              // 标签未选中时的样式
              state: {
                unSelected: {
                  // 未选中时的填充不透明度
                  fillOpacity: 0.2
                }
              }
            },
            // 图例项形状的样式设置
            shape: {
              style: {
                // 形状描边宽度
                lineWidth: 0,
                // 形状类型为圆形
                symbolType: 'circle',
                // 形状大小
                size: 36,
                // 形状填充不透明度
                fillOpacity: 1,
                // 形状宽度
                width: 12,
                // 形状高度
                height: 7.416
              }
            }
          },
          // 图例分页器的样式设置
          pager: {
            // 分页器布局为水平
            layout: 'horizontal',
            // 分页器内边距
            padding: 0,
            // 分页器文本样式
            textStyle: {},
            // 分页器间距
            space: 0,
            // 分页器处理按钮的样式设置
            handler: {
              // 上一页按钮形状
              preShape: 'triangleLeft',
              // 下一页按钮形状
              nextShape: 'triangleRight',
              // 按钮样式
              style: {},
              // 按钮禁用状态样式
              state: {
                disable: {}
              }
            }
          },
          // 图例的对齐方式
          alignSelf: 'start',
          // 图例的内边距
          padding: {
            top: 16,
            bottom: 0,
            left: 0,
            right: 0
          }
        }
      ],
      zoom: {
        enabled: true,
        scale: 10, // 放大比例
      }
    };


    const vchart = new VChart(spec, { dom: cricleChartRef.value });
    vchart.renderAsync();
    window['vchart'] = vchart;
  }
});
</script>

<style scoped lang="less">
 .charData {
   width: 100%;
   height: 100%;
 }
</style>