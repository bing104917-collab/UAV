<template>
  <div class="zoom-wrapper">
    <div class="camera-zoom-scale drag-cancel short">
      <div id="zoom-scale-in-live" @click="handleZoomClick" ref="containerRef">
        <!-- 添加点击事件监听 -->
        <div
          id="zoom-scale-current"
          class="current-scale"
          :style="{ bottom: currentPosition }"
        ></div>
        <!-- 拖拽有bug 待修复 -->
        <!-- <div
          id="zoom-scale-current-drag"
          class="current-scale drag"
          draggable="true"
          :style="{ bottom: currentPosition }"
          @dragstart="handleDragStart"
          @drag="handleDragging"
          @dragend="handleDragEnd"
        ></div> -->
        <div id="zoom-scale-point-container" class="point-container" style="bottom: 0%">
          <span id="zoom-scale-point" class="point optical"></span
          ><span id="zoom-scale-label" class="label">1X</span>
        </div>
        <div id="zoom-scale-point-container" class="point-container" style="bottom: 20%">
          <span id="zoom-scale-point" class="point optical"></span
          ><span id="zoom-scale-label" class="label">3X</span>
        </div>
        <div id="zoom-scale-point-container" class="point-container" style="bottom: 40%">
          <span id="zoom-scale-point" class="point optical"></span
          ><span id="zoom-scale-label" class="label">7X</span>
        </div>
        <div id="zoom-scale-point-container" class="point-container" style="bottom: 60%">
          <span id="zoom-scale-point" class="point optical"></span
          ><span id="zoom-scale-label" class="label">14X</span>
        </div>
        <div id="zoom-scale-point-container" class="point-container" style="bottom: 80%">
          <span id="zoom-scale-point" class="point optical"></span
          ><span id="zoom-scale-label" class="label">56X</span>
        </div>
        <div id="zoom-scale-point-container" class="point-container" style="bottom: 100%">
          <span id="zoom-scale-point" class="point optical"></span
          ><span id="zoom-scale-label" class="label">112X</span>
        </div>
        <div class="scale-container">
          <div id="zoom-scale-config" class="scale-area" style="height: 20%">
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
          </div>
          <div id="zoom-scale-config" class="scale-area" style="height: 20%">
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
          </div>
          <div id="zoom-scale-config" class="scale-area" style="height: 20%">
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
          </div>
          <div id="zoom-scale-config" class="scale-area" style="height: 20%">
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
          </div>
          <div id="zoom-scale-config" class="scale-area" style="height: 20%">
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
            <div id="zoom-scale-mark" class="scale"></div>
          </div>
        </div>
      </div>
    </div>
    
    <div
      v-if="cameraType == 'ir'"
      class="ir-factor-switcher drag-cancel"
      @click="handleIrSwitch"
    >
      <span class="title"> IR </span
      ><span class="number"> {{ irJson[irIndex]["name"] }} </span>
    </div>

    <div class="linked-zoom drag-cancel">
      <span class="uranus-icon"
        ><svg
          class="svgfont svgfont-linkage-zoom"
          style="fill: rgb(255 255 255); width: 22px; height: 22px"
        >
          <use xlink:href="#linkage-zoom" /></svg
      ></span>
    </div>

    <!---->
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, defineEmits } from "vue";

defineOptions({ name: "ZoomBar" });

// 定义接收的 props 参数
const props = defineProps({
  zoom: {
    type: Number,
    default: 3,
  },
  cameraType: {
    type: String,
    default: "wide",
  },
});
const irIndex = ref(0);
const irJson = ref([
  {
    name: "0X",
    value: 2,
  },
  {
    name: "5X",
    value: 5,
  },
  {
    name: "10X",
    value: 10,
  },
  {
    name: "20X",
    value: 20,
  },
  // {
  //   name: "20X",
  //   value: 28,
  // },
]);

// 定义事件发射器
const emit = defineEmits(["update:zoom", "update:zoom-ir"]);

// 拖拽相关变量
const dragStartY = ref(0);
const containerRef = ref<HTMLElement | null>(null);

// 拖拽开始事件处理
const handleDragStart = (e: DragEvent) => {
  dragStartY.value = e.clientY;
};

// 拖拽处理逻辑
const handleDragging = (e: DragEvent) => {
  if (!containerRef.value) return;

  const rect = containerRef.value.getBoundingClientRect();
  // 限制clickY在容器范围内（0到containerHeight），避免超出导致bottomPercent为100%
  const clickY = Math.max(0, Math.min(e.clientY - rect.top, containerHeight));
  const containerHeight = rect.height;

  // 计算底部百分比（限制在0~100%）
  // 修正为从容器底部开始计算百分比（底部为0%，顶部为100%）
  // 统一计算方式：底部为0%（1X），顶部为100%（112X），与点击事件逻辑一致
  const bottomPercent = Math.min(
    100,
    Math.max(0, ((containerHeight - clickY) / containerHeight) * 100)
  );

  // 复用点击事件的缩放值计算逻辑
  let newZoom = zoomScaleMarks[0].value; // 初始化为最小值，避免未匹配时保持0
  for (let i = 1; i < zoomScaleMarks.length; i++) {
    const prev = zoomScaleMarks[i - 1];
    const curr = zoomScaleMarks[i];

    // 调整区间匹配条件避免重叠（最后一个区间保留<=）
    const isLastItem = i === zoomScaleMarks.length - 1;
    const prevPos = parseInt(prev.position);
    const currPos = parseInt(curr.position);
    // 精确匹配区间（最后一个区间包含上限）
    if (
      bottomPercent >= prevPos &&
      (isLastItem ? bottomPercent <= currPos : bottomPercent < currPos)
    ) {
      const posRange = parseInt(curr.position) - parseInt(prev.position);
      const valueRange = curr.value - prev.value;
      const progress = (bottomPercent - parseInt(prev.position)) / posRange;
      newZoom = prev.value + valueRange * progress;
      break;
    }
  }

  // 处理超出范围的情况
  if (bottomPercent < parseInt(zoomScaleMarks[0].position)) {
    newZoom = zoomScaleMarks[0].value;
  } else if (
    bottomPercent > parseInt(zoomScaleMarks[zoomScaleMarks.length - 1].position)
  ) {
    newZoom = zoomScaleMarks[zoomScaleMarks.length - 1].value;
  }

  // 更新状态
  // 确保childZoom更新为有效范围内的值
  childZoom.value = Math.min(
    zoomScaleMarks[zoomScaleMarks.length - 1].value,
    Math.max(zoomScaleMarks[0].value, newZoom)
  );
  emit("update:zoom", childZoom.value); // 实时触发更新
  console.log("Dragging - newZoom:", newZoom, "childZoom:", childZoom.value);
};

const handleDragEnd = () => {
  // 拖拽结束时通知父组件
  emit("update:zoom", childZoom.value);
  console.log("Drag ended - childZoom:", childZoom.value);
  console.log("Drag ended - props.zoom:", props.zoom);
  console.log("Drag operation ended");
};

const childZoom = ref(props.zoom);

// 监听父组件传递的zoom变化，同步更新childZoom
watch(
  () => props.zoom,
  (newVal) => {
    childZoom.value = newVal;
  }
);
const route = useRoute(); // 路由

// 监听  的变化
watch(
  () => route.query.taskId,
  async (newVal) => {
    if (newVal) {
      console.log("zoomBar 初始化", newVal);
      irIndex.value = 0;
    }
  }
);

const zoomScaleMarks = [
  { value: 1, position: "0%" },
  { value: 3, position: "20%" },
  { value: 7, position: "40%" },
  { value: 14, position: "60%" },
  { value: 56, position: "80%" },
  { value: 112, position: "100%" },
];

const currentPosition = computed(() => {
  console.log("childZoom.value: 变化了", childZoom.value);
  const zoom = childZoom.value;

  // 精确匹配预设值
  const exactMatch = zoomScaleMarks.find((mark) => mark.value === zoom);
  if (exactMatch) return exactMatch.position;

  // 区间插值计算
  for (let i = 1; i < zoomScaleMarks.length; i++) {
    const prev = zoomScaleMarks[i - 1];
    const curr = zoomScaleMarks[i];

    if (zoom > prev.value && zoom < curr.value) {
      const range = curr.value - prev.value;
      const progress = (zoom - prev.value) / range;
      const positionRange = parseInt(curr.position) - parseInt(prev.position);
      return `${parseInt(prev.position) + positionRange * progress}%`;
    }
  }

  // 处理超出范围的情况
  return zoom >= 112 ? "100%" : "0%";
});

// 处理缩放条点击事件
const handleZoomClick = (e: MouseEvent) => {
  const container = e.currentTarget as HTMLElement;
  const rect = container.getBoundingClientRect();

  // 计算点击位置相对于容器底部的百分比（容器高度方向）
  const containerHeight = rect.height;
  // 限制clickY在容器范围内（0到containerHeight），避免超出导致bottomPercent为100%
  const clickY = Math.max(0, Math.min(e.clientY - rect.top, containerHeight)); // 点击位置相对于容器顶部的Y坐标
  const bottomPercent = ((containerHeight - clickY) / containerHeight) * 100; // 转换为底部百分比（0%-100%）

  // 根据百分比计算对应的缩放值
  let newZoom = zoomScaleMarks[0].value; // 初始化为最小值，避免未匹配时保持0
  for (let i = 1; i < zoomScaleMarks.length; i++) {
    const prev = zoomScaleMarks[i - 1];
    const curr = zoomScaleMarks[i];
    const prevPos = parseInt(prev.position);
    const currPos = parseInt(curr.position);

    if (bottomPercent >= prevPos && bottomPercent <= currPos) {
      // 区间插值计算
      const posRange = currPos - prevPos;
      const valueRange = curr.value - prev.value;
      const progress = (bottomPercent - prevPos) / posRange;
      newZoom = prev.value + valueRange * progress;
      break;
    }
  }

  // 处理超出范围的情况
  if (bottomPercent < parseInt(zoomScaleMarks[0].position)) {
    newZoom = zoomScaleMarks[0].value;
  } else if (
    bottomPercent > parseInt(zoomScaleMarks[zoomScaleMarks.length - 1].position)
  ) {
    newZoom = zoomScaleMarks[zoomScaleMarks.length - 1].value;
  }

  // 更新状态并触发事件
  childZoom.value = Math.round(newZoom);
  emit("update:zoom", newZoom); // 通知父组件缩放值变化
};

// 红外变焦
const handleIrSwitch = () => {
  console.log("切换红外变焦");
  irIndex.value++;
  if (irIndex.value == irJson.value.length) {
    irIndex.value = 0;
  }
  let zoomVal = irJson.value[irIndex.value].value
  console.log("切换红外变焦 irIndex ,",irIndex.value, 'zoomVal:',zoomVal)
  emit("update:zoom-ir", zoomVal); // 通知父组件缩放值变化
};

onMounted(async () => {});
onUnmounted(async() => {});
</script>

<style scoped lang="less">
.zoom-wrapper {
  z-index: 999; // 提高层级确保可见性
  position: absolute;
  bottom: 144px; // 48px * 3
  right: 48px; // 16px * 3
  transform: scale(3);
  transform-origin: right bottom;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.camera-zoom-scale {
  // 原始尺寸保持 40x120
  -webkit-user-select: none;
  user-select: none;
  background-color: rgba(0, 0, 0, 0.5);
  border-radius: 4px;
  flex-direction: column;
  width: 40px; // 缩放后实际 120px
  height: 120px; // 缩放后实际 360px
  display: flex;
  right: 8px;
}
.camera-zoom-scale.isFullScreen {
  height: 335px;
}
.camera-zoom-scale.short {
  height: 210px;
}
.camera-zoom-scale.zoom-disable {
  opacity: 0.5;
}
.camera-zoom-scale.zoom-disable #zoom-scale-in-live {
  cursor: not-allowed !important;
}
.camera-zoom-scale #zoom-scale-in-live {
  cursor: pointer;
  flex-direction: column;
  flex: 1;
  margin: 8px 0;
  display: flex;
  position: relative;
}
.camera-zoom-scale #zoom-scale-in-live .scale-container {
  pointer-events: none;
  flex-direction: column-reverse;
  width: 4px;
  height: 100%;
  display: flex;
  position: relative;
  left: 31px;
}
.camera-zoom-scale #zoom-scale-in-live .scale-container .scale-area {
  flex-direction: column-reverse;
  display: flex;
}
.camera-zoom-scale #zoom-scale-in-live .scale-container .scale-area.optical {
  background: rgba(216, 216, 216, 0.3);
}
.camera-zoom-scale #zoom-scale-in-live .scale-container .scale {
  border-top: 1px solid rgba(255, 255, 255, 0.5);
  flex: 1;
  width: 4px;
}
.camera-zoom-scale
  #zoom-scale-in-live
  .scale-container
  .scale[data-v-2ddbea45]:last-child {
  border-top: none;
}
.camera-zoom-scale .current-scale {
  z-index: 2;
  background-color: #fff;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  width: 12px;
  height: 12px;
  margin-bottom: -8px;
  display: flex;
  position: absolute;
  left: 27px;
}
.camera-zoom-scale .current-scale.drag {
  z-index: 2;
  background-color: transparent;
}
.camera-zoom-scale .point-container {
  text-align: right;
  align-items: flex-end;
  display: flex;
  position: absolute;
}
.camera-zoom-scale .point-container .point {
  background-color: #fff;
  width: 6px;
  height: 2px;
  margin-bottom: -2px;
  position: absolute;
  left: 30px;
}
.camera-zoom-scale .point-container .point.optical {
  width: 6px;
  height: 2px;
  left: 30px;
}
.camera-zoom-scale .point-container .label {
  text-align: right;
  color: #fff;
  width: 30px;
  font-size: 10px;
  line-height: 18px;
  display: block;
  position: absolute;
  top: -8px;
  left: -4px;
}

.ir-factor-switcher {
  cursor: pointer;
  -webkit-user-select: none;
  user-select: none;
  background-color: #3c3c3c;

  border-radius: 2px;
  justify-content: center;
  align-items: center;
  width: 53px;
  height: 24px;
  margin-top: 8px;
  display: flex;
}
.ir-factor-switcher:hover {
  background-color: #4c4c4c;
}
.ir-factor-switcher .title {
  color: #fff;
  opacity: 0.3;
  margin-right: 4px;
  font-size: 12px;
  line-height: 20px;
}
.ir-factor-switcher .number {
  color: #fff;
  font-size: 12px;
  line-height: 20px;
}
</style>
