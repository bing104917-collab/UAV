<template>
  <div class="charData" ref="pieChartRef1"></div>
</template>

<script lang="ts" setup>
import { ref, onMounted } from "vue";
import { VChart } from "@visactor/vchart";
import { DeviceApi } from "@/api/tongbei/device";
const pieChartRef1 = ref<HTMLDivElement | null>(null);



const props = defineProps({
  source: {
    type: String,
    default: "",
  }
});

const ChartData = ref([]);

onMounted(async () => {
  try {
    let listData = [];
    if (props.source === "today") {
        console.log('props.source',props.source)
       listData = await DeviceApi.getStaticDaylyTaskTypeInfo();
    }else{
       listData = await DeviceApi.getStaticTaskTypeInfo();
    }

    ChartData.value = [
      {
        label: "定时任务",
        value: listData?.dailyTasksCounts || 0,
      },
      {
        label: "临时任务",
        value: listData?.urgentTasksCounts || 0,
      },
      {
        label: "外部任务",
        value: listData?.otherTaskCounts || 0,
      },
    ];
    console.log("ChartData.value ====>", ChartData.value);
  } catch (err) {
    console.log("err", err);
  }

  if (pieChartRef1.value) {
    /**
     * 定义图表配置对象
     * 此配置用于创建一个饼图，包含图表的各种样式、动画、数据等设置
     */
    const spec = {
      // 设置图表背景为透明
      background: "transparent",
      // 图表类型为饼图
      type: "pie",
      // 指定用于分类的字段
      categoryField: "label",
      // 指定用于表示数值的字段
      valueField: "value",
      // 指定用于系列划分的字段
      seriesField: "label",
      // 启用图表动画
      animation: true,
      /**
       * 图表出现时的动画设置
       * 对于饼图，采用从角度开始增长的动画效果
       */
      animationAppear: {
        pie: {
          // 动画类型为从角度开始增长
          type: "growAngleIn",
          // 动画缓动函数为线性
          easing: "linear",
          // 动画持续时间为 1000 毫秒
          duration: 1000,
        },
      },
      /**
       * 图表正常状态下的动画设置
       * 这里设置了饼图的外半径动态变化动画，包括放大和缩小的循环效果
       */
      animationNormal: {
        pie: [
          {
            // 动画通道，这里设置外半径的变化
            channel: {
              outerRadius: {
                // 外半径的起始值，取自当前图形项的外半径
                from: (...p) => {
                  return p[1].graphicItem.attribute.outerRadius;
                },
                // 外半径的结束值，在当前外半径基础上增加 10
                to: (...p) => {
                  return p[1].graphicItem.attribute.outerRadius + 10;
                },
              },
            },
            // 动画开始时间为 5000 毫秒后
            startTime: 5000,
            // 逐个动画的间隔为 1000 毫秒
            oneByOne: 1000,
            // 动画持续时间为 500 毫秒
            duration: 500,
            // 动画循环播放
            loop: true,
            // 动画缓动函数为线性
            easing: "linear",
            // 动画结束后延迟 5500 毫秒再开始下一次循环
            delayAfter: 5500,
            // 控制选项，不立即应用动画
            controlOptions: {
              immediatelyApply: false,
            },
          },
          {
            // 动画通道，这里设置外半径的变化
            channel: {
              outerRadius: {
                // 外半径的起始值，在当前外半径基础上增加 10
                from: (...p) => {
                  return p[1].graphicItem.attribute.outerRadius + 10;
                },
                // 外半径的结束值，恢复到当前外半径
                to: (...p) => {
                  return p[1].graphicItem.attribute.outerRadius;
                },
              },
            },
            // 动画开始时间为 5000 毫秒后
            startTime: 5000,
            // 逐个动画的间隔为 1000 毫秒
            oneByOne: 1000,
            // 动画持续时间为 500 毫秒
            duration: 500,
            // 动画缓动函数为线性
            easing: "linear",
            // 动画延迟 500 毫秒开始
            delay: 500,
            // 动画结束后延迟 5000 毫秒再开始下一次循环
            delayAfter: 5000,
            // 动画循环播放
            loop: true,
            // 控制选项，不立即应用动画
            controlOptions: {
              immediatelyApply: false,
            },
          },
        ],
      },
      // 图表样式设置
      // 饼图的外半径比例，相对于容器大小
      outerRadius: 0.75,
      // 饼图的半径比例，相对于容器大小
      radius: 0.75,
      // 饼图的内半径比例，相对于容器大小
      innerRadius: 0.6075,
      // 饼图扇形之间的间隔角度
      padAngle: 2,
      // 饼图扇形的圆角半径
      cornerRadius: 0,
      // 标记样式设置，这里是饼图的状态样式
      pie: {
        state: {
          // 鼠标悬停在饼图扇形上的样式
          hover: {
            // 鼠标指针样式为手型
            cursor: "pointer",
            // 填充不透明度为 0.8
            fillOpacity: 0.8,
            // 描边颜色
            stroke: "#58595B",
            // 描边宽度
            lineWidth: 1,
            // 元素的层级
            zIndex: 500,
            // 外半径比例，相对于容器大小
            outerRadius: 0.8,
          },
          // 饼图扇形被选中时的样式
          selected: {
            // 鼠标指针样式为手型
            cursor: "pointer",
            // 填充不透明度为 1
            fillOpacity: 1,
            // 描边颜色
            stroke: "#58595B",
            // 描边宽度
            lineWidth: 1,
            // 外半径比例，相对于容器大小
            outerRadius: 0.8,
          },
          // 饼图扇形反向选中时的样式
          selected_reverse: {
            // 填充不透明度为 0.3
            fillOpacity: 0.3,
            // 描边宽度
            lineWidth: 0.3,
          },
        },
      },
      // 置饼图标签样式
      label: {
        visible: true,
        style: {
          fontSize: 36, // 设置字体大小，可根据需要调整
        },
      },
      // 全局样式设置，图表的内边距
      padding: {
        left: 6,
        right: 6,
        top: 6,
        bottom: 6,
      },
      // 颜色设置，根据分类字段设置不同的颜色
      color: {
        // 指定用于颜色映射的字段
        field: "label",
        // 颜色类型为序数型
        type: "ordinal",
        // 颜色范围，按顺序对应分类字段的值
        range: ["#409eff", "#f9a909", "#53e6b4", "#B8E7FE", "#00D689"],
        // 特定的颜色映射，这里为空
        specified: {},
      },
      // 组件样式设置，这里是图例的设置
      legends: [
        {
          // 图例类型为离散型
          type: "discrete",
          // 图例可见
          visible: true,
          // 图例的 ID
          id: "legend-discrete",
          // 图例的方向为底部
          orient: "bottom",
          // 图例的位置为起始位置
          position: "start",
          // 图例的布局类型为正常
          layoutType: "normal",
          // 图例的最大行数为 1
          maxRow: 1,
          // 图例标题的样式设置
          title: {
            textStyle: {
              // 标题字体大小
              fontSize: 36,
              // 标题字体颜色
              fill: "#53e6b4",
            },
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
              size: 36,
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
                fillOpacity: 0.001,
              },
            },
            // 图例项标签的样式设置
            label: {
              style: {
                // 标签字体大小
                fontSize: 36,
                // 标签字体颜色
                fill: "rgba(255,255,255,1)",
                // 标签字体族
                fontFamily: "D-DIN",
                // 标签字体粗细
                fontWeight: "normal",
              },
              // 标签未选中时的样式
              state: {
                unSelected: {
                  // 未选中时的填充不透明度
                  fillOpacity: 0.2,
                },
              },
            },
            // 图例项形状的样式设置
            shape: {
              style: {
                // 形状描边宽度
                lineWidth: 0,
                // 形状类型为圆形
                symbolType: "circle",
                // 形状大小
                size: 36,
                // 形状填充不透明度
                fillOpacity: 1,
                // 形状宽度
                width: 12,
                // 形状高度
                height: 7.416,
              },
            },
          },
          // 图例分页器的样式设置
          pager: {
            // 分页器布局为水平
            layout: "horizontal",
            // 分页器内边距
            padding: 0,
            // 分页器文本样式
            textStyle: {},
            // 分页器间距
            space: 0,
            // 分页器处理按钮的样式设置
            handler: {
              // 上一页按钮形状
              preShape: "triangleLeft",
              // 下一页按钮形状
              nextShape: "triangleRight",
              // 按钮样式
              style: {},
              // 按钮禁用状态样式
              state: {
                disable: {},
              },
            },
          },
          // 图例的对齐方式
          alignSelf: "start",
          // 图例的内边距
          padding: {
            top: 16,
            bottom: 0,
            left: 0,
            right: 0,
          },
        },
      ],
      // 工具提示设置
      tooltip: {
        // 工具提示可见
        visible: true,
        // 工具提示渲染模式为 canvas
        renderMode: "canvas",
        // 标记相关的工具提示设置
        mark: {
          // 标记工具提示可见
          visible: true,
          // 更新工具提示内容的函数
          updateContent: (prev, datum, context) => {
            prev.forEach((p) => {
              // p.shapeType = tooltipShape
              // 给工具提示的值添加 .00 后缀
              p.value = p.value;
            });
            return prev;
          },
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
              right: 10,
            },
            // 面板背景颜色
            backgroundColor: "rgba(8, 28, 48, 0.95)",
            // 面板边框设置
            border: {
              // 边框颜色
              color: "#CFCFCF",
              // 边框宽度
              width: 0,
              // 边框圆角半径
              radius: 2,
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
              color: "rgba(0, 0, 0, 0.2)",
            },
          },
          // 工具提示标题标签样式
          titleLabel: {
            // 标题字体大小
            fontSize: 36,
            // 标题字体颜色
            fontColor: "#FFF",
            // 标题字体粗细
            fontWeight: "bold",
            // 标题字体族
            fontFamily: "D-DIN",
            // 标题对齐方式
            align: "left",
            // 标题行高
            lineHeight: 18,
          },
          // 工具提示键标签样式
          keyLabel: {
            // 键标签字体大小
            fontSize: 36,
            // 键标签字体颜色
            fontColor: "rgba(255,255,255,0.65)",
            // 键标签字体粗细
            fontWeight: "normal",
            // 键标签字体族
            fontFamily: "SourceHanSansCN-Normal",
            // 键标签对齐方式
            align: "left",
            // 键标签行高
            lineHeight: 18,
          },
          // 工具提示值标签样式
          valueLabel: {
            // 值标签字体大小
            fontSize: 36,
            // 值标签字体颜色
            fontColor: "#FFF",
            // 值标签字体粗细
            fontWeight: "normal",
            // 值标签字体族
            fontFamily: "D-DIN",
            // 值标签对齐方式
            align: "right",
            // 值标签行高
            lineHeight: 18,
          },
          // 工具提示形状样式
          shape: {
            // 形状大小
            size: 10,
            // 形状间距
            spacing: 10,
          },
          // 工具提示行间距
          spaceRow: 10,
        },
        // 维度相关的工具提示设置
        dimension: {
          // 维度工具提示可见
          visible: true,
          // 更新维度工具提示内容的函数
          updateContent: (prev, datum, context) => {
            prev.forEach((p) => {
              // p.shapeType = tooltipShape
              // 给维度工具提示的值添加 .00 后缀
              p.value = p.value;
            });
            return prev;
          },
        },
      },
      // 十字准线设置
      crosshair: {
        // x 轴字段的十字准线设置
        xField: {
          line: {
            style: {
              // 十字准线填充不透明度
              fillOpacity: 1,
              // 十字准线填充颜色
              fill: "rgba(80,156,255,0.1)",
            },
          },
          // x 轴十字准线不可见
          visible: false,
        },
        // y 轴字段的十字准线设置
        yField: {
          line: {
            style: {
              // 十字准线填充不透明度
              fillOpacity: 1,
              // 十字准线填充颜色
              fill: "rgba(80,156,255,0.1)",
            },
          },
          // y 轴十字准线不可见
          visible: false,
        },
      },
      // 装饰标记设置
      extensionMark: [
        {
          // 装饰标记名称
          name: "arc_inner_shadow",
          // 装饰标记类型为弧形
          type: "arc",
          // 装饰标记关联的数据 ID
          dataId: "data",
          // 装饰标记样式设置
          style: {
            // 弧形扇形之间的间隔角度
            padAngle: (Math.PI / 180) * 2,
            // 装饰标记不可交互
            interactive: false,
            // 弧形起始角度
            startAngle: (...params) => {
              return params[0]["__VCHART_ARC_START_ANGLE"];
            },
            // 弧形结束角度
            endAngle: (...params) => {
              return params[0]["__VCHART_ARC_END_ANGLE"];
            },
            // 弧形内半径
            innerRadius: (...params) => {
              return params[1].getLayoutRadius() * 0.6075 - 20;
            },
            // 弧形外半径
            outerRadius: (...params) => {
              // console.log('params-shadow', params[1].getLayoutRadius(), params[1].getCenter())
              return params[1].getLayoutRadius() * 0.6075;
            },
            // 弧形填充不透明度
            fillOpacity: 0.3,
            // 弧形填充颜色
            fill: (...params) => {
              return params[1].seriesColor(params[0]["label"]);
            },
            // 装饰标记可见
            visible: true,
            // 装饰标记 x 坐标
            x: (...params) => {
              return params[1].getCenter().x();
            },
            // 装饰标记 y 坐标
            y: (...params) => {
              return params[1].getCenter().y();
            },
          },
        },
        {
          // 装饰标记名称
          name: "arc_inner",
          // 装饰标记类型为符号
          type: "symbol",
          // 装饰标记关联的数据 ID（注释掉，可能未使用）
          // dataId: 'id0',
          // 装饰标记样式设置
          style: {
            // 装饰标记不可交互
            interactive: false,
            // 符号大小
            size: (...params) => {
              console.log("params", params);
              return params[1].getLayoutRadius() * 2 * 0.6075 - 50;
            },
            // 符号填充不透明度
            fillOpacity: 0,
            // 符号填充颜色（注释掉，可能未使用）
            // fill: 'red',
            // 符号描边宽度
            lineWidth: 1,
            // 符号描边不透明度
            strokeOpacity: 0.5,
            // 符号描边样式
            stroke: {
              // 描边为锥形渐变
              gradient: "conical",
              // 渐变起始角度
              startAngle: 0,
              // 渐变结束角度
              endAngle: Math.PI * 2,
              // 渐变停止点设置
              stops: [
                {
                  // 渐变偏移量
                  offset: 0,
                  // 渐变颜色
                  color: "#FFF",
                  // 渐变不透明度
                  opacity: 0,
                },
                {
                  // 渐变偏移量
                  offset: 1,
                  // 渐变颜色
                  color: "yellow",
                  // 渐变不透明度
                  opacity: 1,
                },
              ],
            },
            // 装饰标记可见
            visible: true,
            // 装饰标记 x 坐标
            x: (...params) => {
              return params[1].getCenter().x();
            },
            // 装饰标记 y 坐标
            y: (...params) => {
              return params[1].getCenter().y();
            },
          },
        },
        {
          // 装饰标记名称
          name: "arc_outter",
          // 装饰标记类型为符号
          type: "symbol",
          // 装饰标记关联的数据 ID（注释掉，可能未使用）
          // dataId: 'id0',
          // 装饰标记样式设置
          style: {
            // 装饰标记不可交互
            interactive: false,
            // 符号大小
            size: (...params) => {
              console.log("params-outer", params, params[1].getLayoutRadius());
              return params[1].getLayoutRadius() * 2 * 0.75 + 30;
            },
            // 符号填充不透明度
            fillOpacity: 0,
            // 符号填充颜色（注释掉，可能未使用）
            // fill: 'red',
            // 符号描边宽度
            lineWidth: 1,
            // 符号描边不透明度
            strokeOpacity: 0.5,
            // 符号描边样式
            stroke: {
              // 描边为锥形渐变
              gradient: "conical",
              // 渐变起始角度
              startAngle: 0,
              // 渐变结束角度
              endAngle: Math.PI * 2,
              // 渐变停止点设置
              stops: [
                {
                  // 渐变偏移量
                  offset: 0,
                  // 渐变颜色
                  color: "#FFF",
                  // 渐变不透明度
                  opacity: 0,
                },
                {
                  // 渐变偏移量
                  offset: 1,
                  // 渐变颜色
                  color: "#FFF",
                  // 渐变不透明度
                  opacity: 1,
                },
              ],
            },
            // 装饰标记可见
            visible: true,
            // 装饰标记 x 坐标
            x: (...params) => {
              return params[1].getCenter().x();
            },
            // 装饰标记 y 坐标
            y: (...params) => {
              return params[1].getCenter().y();
            },
          },
        },
      ],
      // 图表数据设置
      data: [
        {
          // 数据 ID
          id: "data",
          values: ChartData.value,
          // 数据字段设置
          fields: {
            label: {
              // 字段别名
              alias: "Province",
              // 字段定义域
              domain: ["定时任务", "临时任务", "外部任务"],
              // 字段排序索引
              sortIndex: 0,
            },
            value: {
              // 字段别名
              alias: "Sales",
            },
          },
        },
      ],
    };
    // 创建 VChart 实例，传入配置对象和 DOM 元素
    const vchart = new VChart(spec, { dom: pieChartRef1.value });
    // 异步渲染图表
    vchart.renderAsync();
    window["vchart"] = vchart;
  }
});
</script>

<style scoped lang="less">
.charData {
  width: 100%;
  height: 100%;
}
</style>
