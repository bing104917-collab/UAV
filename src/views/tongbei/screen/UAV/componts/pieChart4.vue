<template>
  <div class="charData" ref="pieChart4"></div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from "vue";
import { VChart } from "@visactor/vchart";
import { WaylineFileApi } from "@/api/tongbei/wayline";

const pieChart4 = ref<HTMLDivElement | null>(null);

const ChartData = ref([]);

let dataDict = {
  visibleLight: "可见光照片",
  infraredLight: "红外照片",
  visibleLightMp4: "可见光视频",
  infraredLightMp4: "红外视频",
};

onMounted(async () => {
  ChartData.value = await WaylineFileApi.getStaticsMediaFiles({ groupId: 2222 });

  console.log("getStaticsMediaFiles ===>", ChartData.value);
  ChartData.value = ChartData.value
    .map((item: any) => {
      return {
        type: dataDict[item.type]|| item.type,
        value: item.sum,
      };
    })
    .filter((item: any) => {
      return item.x != "";
    });

  // let types =[]
  // ChartData.value.forEach((item: any) => {
  //   types.push(item.label)
  // })

  if (pieChart4.value) {
    const spec = {
      background: 'transparent',
      type: "pie",
      data: [
        {
          id: "id0",
          values: ChartData.value,
        },
      ],
      outerRadius: 0.7,
      innerRadius: 0.5,
      // padAngle: 0.6,
      valueField: 'value',
      categoryField: 'type',
      pie: {
        style: {
          cornerRadius: 10
        },
        state: {
          hover: {
            outerRadius: 0.75,
            stroke: '#000',
            lineWidth: 1
          },
          selected: {
            outerRadius: 0.75,
            stroke: '#000',
            lineWidth: 1
          }
        }
      },
      label: {
        visible: true,
        style: {
              // fill: '#53e6b4',  // 标签文字颜色
              fontSize: 40    // 标签文字大小
            }
      },
      tooltip: {
        mark: {
          content: [
            {
              key: (datum) => datum["type"],
              value: (datum) => datum["value"],
            },
          ],
        },
      },
    };

    // const vchart = new VChart(spec, { dom: CONTAINER_ID });

    const vchart = new VChart(spec, { dom: pieChart4.value });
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
