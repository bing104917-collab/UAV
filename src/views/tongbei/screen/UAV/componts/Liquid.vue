<template>
  <div class="charData" ref="pieChart4"></div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from "vue";
import { VChart, registerLiquidChart } from "@visactor/vchart";
import { WaylineFileApi } from "@/api/tongbei/wayline";
registerLiquidChart();

const pieChart4 = ref<HTMLDivElement | null>(null);

const ChartData = ref([]);

let dataDict = {
  visibleLight: "可见光照片",
  infraredLight: "红外照片",
  visibleLightMp4: "可见光视频",
  infraredLightMp4: "红外视频",
};

onMounted(async () => {
  // ChartData.value = await WaylineFileApi.getStaticsMediaFiles({ groupId: 2222 });

  // console.log("getStaticsMediaFiles ===>", ChartData.value);
  // ChartData.value = ChartData.value
  //   .map((item: any) => {
  //     return {
  //       type: dataDict[item.type] || item.type,
  //       value: item.sum,
  //     };
  //   })
  //   .filter((item: any) => {
  //     return item.x != "";
  //   });

  // let types =[]
  // ChartData.value.forEach((item: any) => {
  //   types.push(item.label)
  // })

  if (pieChart4.value) {
 
    const getCenterX = (context) => {
      const { x } = context.getLiquidBackPosAndSize();
      return x;
    };
    let  alarmValue = 0.9

    const getLen = (context) => {
      const {
        size: liquidBackSize,
        width: liquidBackWidth,
        height: liquidBackHeight,
      } = context.getLiquidBackPosAndSize();

      const { maskShape = "circle", reverse = false } = context.vchart._spec;
      const targetRatio = alarmValue;
      // console.log('targteRatio', alarmValue, targetRatio);
      if (maskShape === "circle") {
        return (
          (Math.sqrt(1 - (targetRatio - 0.5) * (targetRatio - 0.5) * 4) *
            liquidBackSize) /
          2
        );
      } else if (maskShape === "rect") {
        return liquidBackWidth / 2;
      } else if (maskShape === "square") {
        return liquidBackSize / 2;
      } else if (maskShape === "diamond") {
        return targetRatio <= 0.5
          ? liquidBackHeight * targetRatio
          : liquidBackHeight * (1 - targetRatio);
      } else if (maskShape === "triangle") {
        const triangleHeight = liquidBackSize;
        return (triangleHeight * (reverse ? targetRatio : 1 - targetRatio)) / 2;
      } else if (maskShape === "star") {
        let range = [];
        if (reverse) {
          range = [0.38, 0.615];
        } else {
          range = [0.385, 0.62];
        }
        const { size: liquidBackSize, startY } = context.getLiquidBackPosAndSize();

        if (targetRatio <= range[0] || targetRatio >= range[1]) {
          const width = (liquidBackSize / 2) * 0.956;
          const radius = width / Math.cos(Math.PI / 10);
          const remainY =
            (radius + radius * Math.cos(Math.PI / 5)) *
            (reverse ? targetRatio : 1 - targetRatio);
          return remainY * Math.tan(Math.PI / 10);
        }
        const width = (liquidBackSize / 2) * 0.956;
        const radius = width / Math.cos(Math.PI / 10);
        const totalHeight = radius + radius * Math.cos(Math.PI / 5);
        const targetHeight = (reverse ? 1 - targetRatio : targetRatio) * totalHeight;
        return (targetHeight - totalHeight * 0.24) / Math.tan(Math.PI / 5);
      } else if (maskShape === "drop") {
        const range = 0.5;
        const circleCenter = 0.65;
        const height = liquidBackSize * 0.97;
        const width = height * 0.675;
        const radius = width / 2;
        // circle part
        const computeRatio = reverse ? 1 - targetRatio : targetRatio;

        if (computeRatio >= range) {
          return Math.sqrt(
            Math.pow(radius, 2) -
              Math.pow(Math.abs(computeRatio - circleCenter) * height, 2)
          );
        } // triangle part
        return computeRatio * height * 0.57 - 8;
      }
      return liquidBackWidth / 2;
    };
    const getY = (context) => {
      const { maskShape = "circle", reverse = false } = context.vchart._spec;
      const targetRatio = alarmValue;
      const offsetReverse = reverse ? 1 : -1;
      const {
        y: liquidBackCenterY,
        size: liquidBackSize,
      } = context.getLiquidBackPosAndSize();
      if (maskShape === "star") {
        if (reverse) {
          const width = (liquidBackSize / 2) * 0.956;
          const radius = width / Math.cos(Math.PI / 10);
          const endY =
            liquidBackCenterY -
            liquidBackSize / 2 +
            (radius + radius * Math.cos(Math.PI / 5));
          const startY = liquidBackCenterY - liquidBackSize / 2;
          return startY + targetRatio * (endY - startY);
        }
        const width = (liquidBackSize / 2) * 0.956;
        const radius = width / Math.cos(Math.PI / 10);
        const startY =
          liquidBackCenterY -
          liquidBackSize / 2 +
          (radius + radius * Math.cos(Math.PI / 5));
        const endY = liquidBackCenterY - liquidBackSize / 2;
        return startY + targetRatio * (endY - startY);
      } else if (maskShape === "drop") {
        const {
          size: liquidBackSize,
          startY: liquidStartY,
        } = context.getLiquidBackPosAndSize();
        let height;
        let startY;
        let endY;
        if (reverse) {
          height = liquidBackSize * 0.97;
          startY = liquidBackSize * 0.017 + liquidStartY;
          endY = startY + height;
        } else {
          height = liquidBackSize * 0.97;

          endY = liquidBackSize * 0.017 + liquidStartY;
          startY = endY + height;
        }
        return startY + targetRatio * (endY - startY);
      }
      return liquidBackCenterY + offsetReverse * (targetRatio - 0.5) * liquidBackSize;
    };

    /** --step3: construct spec and render chart -- */
    const spec = {
      background: "transparent",
      type: "liquid",
      valueField: "value",
      padding: 80,
      data: {
        id: "data2",
        values: [
          {
            value: 0.2,
          },
        ],
      },
      outlineMargin: 10,
      outlinePadding: 20,
      indicator: {
        visible: true,
        trigger: "select",
        title: {
          visible: true,
          style: {
            fontSize: 40,
            text: "已用容量",
          },
        },
        content: [
          {
            visible: true,
            style: {
              fontSize: 40,
              text: (data) => {
                if (data) {
                  const value = data["value"];
                  return value ? `${value}%` : null;
                }
                // return '123gb';
              },
            },
          },
        ],
      },
      liquid: {
        style: {
          fill: {
            gradient: "linear",
            x0: 0,
            x1: 0,
            y0: 1,
            y1: 0,
            stops: [
              {
                offset: 0,
                color:"rgb(50,121,77, 0.2)",
              },
              {
                offset: 0.4,
                color:"rgb(50,121,77, 0.4)",
              },
              {
                offset: 1,
                color: "rgb(50,121,77, 0.8)",
              },
            ],
          },
        },
      },
      extensionMark: [
        {
          type: 'rule',
          style: {
            stroke: '#FF69A2',
            x: (datum, context) => {
              return getCenterX(context) - getLen(context);
            },
            x1: (datum, context) => {
              return getCenterX(context) + getLen(context);
            },
            y: (datum, context) => {
              return getY(context);
            },
            y1: (datum, context) => {
              return getY(context);
            }
          }
        },
        {
          type: 'symbol',
          style: {
            fill: '#FF69A2',
            size: 10,
            x: (datum, context) => {
              return getCenterX(context) - getLen(context);
            },
            y: (datum, context) => {
              return getY(context);
            },
            symbolType: 'triangle',
            angle: 90
          }
        },
        {
          type: 'symbol',
          style: {
            fill: '#FF69A2',
            size: 10,
            x: (datum, context) => {
              return getCenterX(context) + getLen(context);
            },
            y: (datum, context) => {
              return getY(context);
            },
            symbolType: 'triangle',
            angle: -90
          }
        },
        {
          type: 'text',
          style: {
            text: () => '警戒值' + 90 + '%',
            fill: '#FF69A2',
            fontSize: 40,
            x: (datum, context) => {
              return getCenterX(context) + getLen(context) + 10;
            },
            y: (datum, context) => {
              return getY(context);
            },
            textBaseline: 'middle',
            textAlign: 'left'
          }
        }
      ],
      animation: true,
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
