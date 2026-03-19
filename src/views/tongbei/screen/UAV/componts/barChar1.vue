<template>
  <div class="charData" ref="chartRef1"></div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { VChart } from '@visactor/vchart';

const chartRef1 = ref<HTMLDivElement | null>(null);

onMounted(() => {
  if (chartRef1.value) {
    const path =
      'M 8.25 -11 L 11 -11 V -8.25 L -8.25 11 H -11 V 8.25 L 8.25 -11 Z M -11 -11 H -8.3789 L -11 -8.2539 V -11 Z M 11 11 H 8.3789 L 11 8.2539 V 11 Z';
    const spec = {
      background: 'transparent',
      type: 'linearProgress',
      data: [
        {
          id: 'id0',
          values: [
            {
              type: '在线设备',
              value: 0.6, // 示例值，你可以根据实际情况修改
              text: '60%'
            },
            {
              type: '离线设备',
              value: 0.15, // 示例值，你可以根据实际情况修改
              text: '15%'
            },
            {
              type: '维修设备',
              value: 0.25, // 示例值，你可以根据实际情况修改
              text: '25%'
            }
          ]
        }
      ],
      direction: 'horizontal',
      xField: 'value',
      yField: 'type',
      seriesField: 'type',
      track: {
        style: {
          opacity: 0.3
        }
      },
      progress: {
        topPadding: 10,
        bottomPadding: 10,
        style: {
          texture: path,
          textureSize: 120,
          texturePadding: 0,
          textureRatio: 1,
          textureColor: 'orange',
          textureOptions: datum => {
            return {
              // useNewCanvas: true,
              beforeDynamicTexture: (ctx, row, column, rowCount, columnCount, ratio, graphic) => {
                const dx = ratio - 0.5;
                const size = 120;
                ctx.translate(dx * size, 0);
              },
              dynamicTexture: (ctx, row, column, rowCount, columnCount, ratio, graphic) => {
                const dx = ratio - 0.5;
                const size = 120;
                ctx.translate(-dx * size, 0);
                ctx.fillStyle = 'white';
                ctx.globalAlpha = 0.6;
                ctx.fill();
              }
            };
          }
        }
      },
      animationAppear: {
        progress: {
          channel: {
            textureRatio: {
              from: 0,
              to: 1
            }
          },
          easing: 'linear',
          duration: 3000,
          loop: true
        }
      },
      cornerRadius: 10,
      bandWidth: 10,
      axes: [
        {
          orient: 'left',
          label: { visible: false },
          type: 'band',
          domainLine: { visible: false },
          tick: { visible: false }
        },
        { orient: 'bottom', label: { visible: true }, type: 'linear', visible: false }
      ]
    };

    const vchart = new VChart(spec, { dom: chartRef1.value });

    vchart.renderSync();
  }
});
</script>

<style scoped lang="less">
 .charData {
   width: 80%;
   height: 100%;
 }
</style>