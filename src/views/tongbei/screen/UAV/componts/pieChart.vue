<template>
  <div class="charData" ref="pieChartRef"></div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { VChart } from '@visactor/vchart';

const pieChartRef = ref<HTMLDivElement | null>(null);

onMounted(() => {
  if (pieChartRef.value) {
    // VCHART_MODULE.registerMorph();

    const pieSpec = {
      background: 'transparent',
      type: 'pie',
      data: [
        {
          values: [
            { type: '巡护面积', value: Math.random() },
            { type: '未巡护面积', value: Math.random() }
          ]
        }
      ],
      outerRadius: 0.8,
      innerRadius: 0.5,
      valueField: 'value',
      categoryField: 'type',
      tooltip: false,
      // 置饼图标签样式
      label: {
        visible: true,
        style: {
          fontSize: 36, // 设置字体大小，可根据需要调整
        }
      },
    };

    const barSpec = Object.assign({}, pieSpec, {
      type: 'bar',
      xField: 'type',
      yField: 'value',
      seriesField: 'type',
      barWidth: 120,
      // 置饼图标签样式
      label: {
        visible: false
      },
      // 添加 axes 配置项来设置 x 轴和 y 轴的样式
      axes: [
        {
          orient: 'bottom', // x 轴
          label: {
            style: {
              fontSize: 30, // 设置 x 轴标签字体大小
              fill: '#53e6b4', // 设置 x 轴标签字体颜色
            },
          },
        },
        {
          orient: 'left', // y 轴
          label: {
            style: {
              fontSize: 30, // 设置 y 轴标签字体大小
              fill: '#53e6b4', // 设置 y 轴标签字体颜色
            },
          },
        },
      ],
      
    });

    const specs = [pieSpec, barSpec];

    const vchart = new VChart(specs[0], { dom: pieChartRef.value });

    vchart.renderSync();
    let count = 1;
    setInterval(() => {
      vchart.updateSpec(specs[count % 2]);
      count++;
    }, 5000);
  }
});
</script>

<style scoped lang="less">
  .charData {
    width: 100%;
    height: 100%;
    // margin-right: 15%;
  }
</style>