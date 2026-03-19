<template>
  <div
    class="dashboard-compass-wrapper"
    style="
      position: relative;
      transform: scale(0.7);
      transform-origin: center;
    "
  >
    <div class="hsi-wrapper flex-center-alignment">
      <div class="hsi-middle-wrapper">
        <div class="pitch-bar-wrapper">
          <el-tooltip
            class="box-item"
            effect="dark"
            content="相机俯仰角"
            placement="top-start"
            trigger="hover"
          >
            <div class="pitch-bar-text">{{ gimbalPitch }}°</div>
          </el-tooltip>

          <div class="pitch-bar" style="background: currentcolor"></div>
          <div class="marker" style="top: 37.5%"></div>
          <div class="marker zero-marker"></div>
          <div class="marker" style="top: 68.75%"></div>
          <div class="marker" style="top: 87.5%"></div>
          <span class="gimbal-icon" :style="{top: gimbalTop, fontSize: '10px'}">
            <span class="gimbal-icon-inner" style="font-size: 8px"></span>
          </span>
        </div>
      
        <div class="hsi">
          <!---->
          <el-tooltip
            class="box-item"
            effect="dark"
            content="飞行器偏航角"
            placement="top-start"
            trigger="hover"
          >
            <div class="hsi-direction-angle">{{ attitudeHead }}°</div>
          </el-tooltip>

          <svg height="179" width="146" class="hsi-compass">
            <!-- <g>
              <rect
                x="71.5"
                y="22"
                width="9"
                height="30"
                fill="#00EE8B"
                stroke-width="0.2"
                stroke="#000000"
              />
            </g> -->
            <g :transform="`rotate(${attitudeHead},73,105)`">
              <image
                x="0"
                y="32"
                :xlink:href="hsiCompassOoutlinedSvg"
                height="146"
                width="146"
              />
              <!-- 运动方向指示器 -->
              <g :transform="`rotate(${motionDirection}, 73, 105)`">
                <polygon points="73,45 68,55 78,55" fill="#73aba1" stroke="rgba(255, 255, 255, 0.8)" stroke-width="1" />
                <line x1="73" y1="55" x2="73" y2="65" stroke="#73aba1" stroke-width="2" />
              </g>
              <!-- home 点 todo -->
              <!-- <image
                xlink:href="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTRweCIgaGVpZ2h0PSIxNHB4IiB2aWV3Qm94PSIwIDAgMTQgMTQiIHZlcnNpb249IjEuMSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4bWxuczp4bGluaz0iaHR0cDovL3d3dy53My5vcmcvMTk5OS94bGluayI+CiAgICA8ZGVmcz4KICAgICAgICA8cGF0aCBkPSJNNi4wOTM3NSwwIEM5LjQ1OTIzNTE5LDAgMTIuMTg3NSwyLjcyODI2NDgxIDEyLjE4NzUsNi4wOTM3NSBDMTIuMTg3NSw5LjQ1OTIzNTE5IDkuNDU5MjM1MTksMTIuMTg3NSA2LjA5Mzc1LDEyLjE4NzUgQzIuNzI4MjY0ODEsMTIuMTg3NSAwLDkuNDU5MjM1MTkgMCw2LjA5Mzc1IEMwLDIuNzI4MjY0ODEgMi43MjgyNjQ4MSwwIDYuMDkzNzUsMCBaIE02LjA5Mzc1LDEuMzEyNSBDMy40NTMxMzg1NCwxLjMxMjUgMS4zMTI1LDMuNDUzMTM4NTQgMS4zMTI1LDYuMDkzNzUgQzEuMzEyNSw4LjczNDM2MTQ2IDMuNDUzMTM4NTQsMTAuODc1IDYuMDkzNzUsMTAuODc1IEM4LjczNDM2MTQ2LDEwLjg3NSAxMC44NzUsOC43MzQzNjE0NiAxMC44NzUsNi4wOTM3NSBDMTAuODc1LDMuNDUzMTM4NTQgOC43MzQzNjE0NiwxLjMxMjUgNi4wOTM3NSwxLjMxMjUgWiBNNS4xMzE4NzUsMi44ODc1IEw1LjEzMTg3NSw1LjMyODc1IEw3LjE3OTM3NSw1LjMyODc1IEw3LjE3OTM3NSwyLjg4NzUgTDguNjM2MjUsMi44ODc1IEw4LjYzNjI1LDkuMDMgTDcuMTc5Mzc1LDkuMDMgTDcuMTc5Mzc1LDYuNDcwNjI1IEw1LjEzMTg3NSw2LjQ3MDYyNSBMNS4xMzE4NzUsOS4wMyBMMy42NzUsOS4wMyBMMy42NzUsMi44ODc1IEw1LjEzMTg3NSwyLjg4NzUgWiIgaWQ9InBhdGgtdWd2amFxMzZ4Ny0xIj48L3BhdGg+CiAgICA8L2RlZnM+CiAgICA8ZyBpZD0i6aG16Z2iLTEiIHN0cm9rZT0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIxIiBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPgogICAgICAgIDxnIGlkPSLnlLvmnb8iIHRyYW5zZm9ybT0idHJhbnNsYXRlKC05MjEzLjAwMDAwMCwgLTQ2NDAuMDAwMDAwKSI+CiAgICAgICAgICAgIDxnIGlkPSLnvJbnu4QtM+Wkh+S7vS0zNyIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNzgyNy4wMDAwMDAsIDQzNzkuMDAwMDAwKSI+CiAgICAgICAgICAgICAgICA8ZyBpZD0i57yW57uELTIiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDAuMDAwMDAwLCAxLjAwMDAwMCkiPgogICAgICAgICAgICAgICAgICAgIDxnIGlkPSLnvJbnu4QtNTHlpIfku70tNjIiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDEwNzguMDAwMDAwLCAyMy4wMDAwMDApIj4KICAgICAgICAgICAgICAgICAgICAgICAgPGcgaWQ9Iue8lue7hC01NSIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMC4wMDAwMDAsIDIwMi4wMDAwMDApIj4KICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxnIGlkPSLnvJbnu4QtNDgiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDEyLjAwMDAwMCwgNy4wMDAwMDApIj4KICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8ZyBpZD0i57yW57uELTMyIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwLjAwMDAwMCwgMjYuMDAwMDAwKSI+CiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxnIGlkPSIy5Zu+5qCHLzE2cHgvaG9tZSIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMjk2Ljg3NTAwMCwgMi44NzUwMDApIj4KICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxnIGlkPSLnvJbnu4QiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDAuMDAwMDAwLCAtMC4wMDAwMDApIj4KICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8bWFzayBpZD0ibWFzay11Z3ZqYXEzNng3LTIiIGZpbGw9IndoaXRlIj4KICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPHVzZSB4bGluazpocmVmPSIjcGF0aC11Z3ZqYXEzNng3LTEiPjwvdXNlPgogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDwvbWFzaz4KICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8dXNlIGlkPSLlvaLnirbnu5PlkIgiIGZpbGw9IiNGRkNDMDAiIGZpbGwtcnVsZT0ibm9uemVybyIgeGxpbms6aHJlZj0iI3BhdGgtdWd2amFxMzZ4Ny0xIj48L3VzZT4KICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDwvZz4KICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPC9nPgogICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDwvZz4KICAgICAgICAgICAgICAgICAgICAgICAgICAgIDwvZz4KICAgICAgICAgICAgICAgICAgICAgICAgPC9nPgogICAgICAgICAgICAgICAgICAgIDwvZz4KICAgICAgICAgICAgICAgIDwvZz4KICAgICAgICAgICAgPC9nPgogICAgICAgIDwvZz4KICAgIDwvZz4KPC9zdmc+Cg=="
                height="16"
                width="16"
                x="87.82984723380699"
                y="52.45979465446867"
              /> -->
            </g>
          </svg>

          <svg
            width="100"
            height="100"
            xmlns="http://www.w3.org/2000/svg"
            class="horizontal-obstacle-avoidance"
          >
            <!-- 灰色 -->
            <g>
              <path
                d="M50 50 L85.35533905932738 14.644660940672622 A50 50 0 0 0 14.64466094067263 14.644660940672622 Z"
                fill="rgba(255, 255, 255, 0.15)"
              />
              <path
                d="M50 50 L14.64466094067263 14.644660940672622 A50 50 0 0 0 14.644660940672622 85.35533905932738 Z"
                fill="rgba(255, 255, 255, 0.15)"
              />
              <path
                d="M50 50 L14.644660940672622 85.35533905932738 A50 50 0 0 0 85.35533905932738 85.35533905932738 Z"
                fill="rgba(255, 255, 255, 0.15)"
              />
              <path
                d="M50 50 L85.35533905932738 85.35533905932738 A50 50 0 0 0 85.35533905932738 14.64466094067263 Z"
                fill="rgba(255, 255, 255, 0.15)"
              />
            </g>

            <!-- 环形  -->
            <g>
              <path
                d="M73.57022603955159 26.42977396044841 A33.333333333333336 33.333333333333336 0 0 0 26.429773960448415 26.42977396044841"
                fill="transparent"
                stroke-width="0.5"
                stroke="rgba(255, 255, 255, 0.3)"
              />
              <path
                d="M26.429773960448415 26.42977396044841 A33.333333333333336 33.333333333333336 0 0 0 26.42977396044841 73.57022603955159"
                fill="transparent"
                stroke-width="0.5"
                stroke="rgba(255, 255, 255, 0.3)"
              />
              <path
                d="M26.42977396044841 73.57022603955159 A33.333333333333336 33.333333333333336 0 0 0 73.57022603955159 73.57022603955159"
                fill="transparent"
                stroke-width="0.5"
                stroke="rgba(255, 255, 255, 0.3)"
              />
              <path
                d="M73.57022603955159 73.57022603955159 A33.333333333333336 33.333333333333336 0 0 0 73.57022603955159 26.42977396044842"
                fill="transparent"
                stroke-width="0.5"
                stroke="rgba(255, 255, 255, 0.3)"
              />
              <path
                d="M61.78511301977579 38.21488698022421 A16.666666666666668 16.666666666666668 0 0 0 38.21488698022421 38.21488698022421"
                fill="transparent"
                stroke-width="0.5"
                stroke="rgba(255, 255, 255, 0.3)"
              />
              <path
                d="M38.21488698022421 38.21488698022421 A16.666666666666668 16.666666666666668 0 0 0 38.21488698022421 61.78511301977579"
                fill="transparent"
                stroke-width="0.5"
                stroke="rgba(255, 255, 255, 0.3)"
              />
              <path
                d="M38.21488698022421 61.78511301977579 A16.666666666666668 16.666666666666668 0 0 0 61.78511301977579 61.78511301977579"
                fill="transparent"
                stroke-width="0.5"
                stroke="rgba(255, 255, 255, 0.3)"
              />
              <path
                d="M61.78511301977579 61.78511301977579 A16.666666666666668 16.666666666666668 0 0 0 61.78511301977579 38.21488698022421"
                fill="transparent"
                stroke-width="0.5"
                stroke="rgba(255, 255, 255, 0.3)"
              />
            </g>

            <g>
              <image
                xlink:href="data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz4KPHN2ZyB3aWR0aD0iNDBweCIgaGVpZ2h0PSI0MHB4IiB2aWV3Qm94PSIwIDAgNDAgNDAiIHZlcnNpb249IjEuMSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4bWxuczp4bGluaz0iaHR0cDovL3d3dy53My5vcmcvMTk5OS94bGluayI+CiAgICA8dGl0bGU+MuWbvuaghy8zMnB4L2FpcmNyYWZ0L0w8L3RpdGxlPgogICAgPGcgaWQ9IjLlm77moIcvMzJweC9haXJjcmFmdC9MIiBzdHJva2U9Im5vbmUiIHN0cm9rZS13aWR0aD0iMSIgZmlsbD0ibm9uZSIgZmlsbC1ydWxlPSJldmVub2RkIj4KICAgICAgICA8ZyBpZD0i57yW57uEIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSg4LjAwMDAwMCwgMS4wMDAwMDApIj4KICAgICAgICAgICAgPHBhdGggZD0iTTEyLDAgTDI0LDI5IEwxMiwyNC40NTEyNzY0IEwwLDI5IEwxMiwwIFoiIGlkPSJUcmlhbmdsZS0xIiBmaWxsPSIjNUNBREZGIj48L3BhdGg+CiAgICAgICAgICAgIDxwb2x5Z29uIGlkPSJUcmlhbmdsZS0yIiBmaWxsPSIjRkZGRkZGIiBwb2ludHM9IjEyIDAgMTYgMjYuMTQwNTg0NiAxMiAzMSI+PC9wb2x5Z29uPgogICAgICAgICAgICA8cG9seWdvbiBpZD0iVHJpYW5nbGUtMiIgZmlsbD0iIzAwNEI5OSIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMTAuMDAwMDAwLCAxNS41MDAwMDApIHNjYWxlKC0xLCAxKSB0cmFuc2xhdGUoLTEwLjAwMDAwMCwgLTE1LjUwMDAwMCkgIiBwb2ludHM9IjggMCAxMiAyNi4xNDA1ODQ2IDggMzEiPjwvcG9seWdvbj4KICAgICAgICA8L2c+CiAgICA8L2c+Cjwvc3ZnPg=="
                x="33"
                y="34"
                height="33"
                width="33"
              />
            </g>
          </svg>

          <svg
            width="16"
            height="73"
            xmlns="http://www.w3.org/2000/svg"
            class="vertical-obstacle-avoidance"
          >
            <g id="up">
              <g id="up-background">
                <rect
                  x="4.5"
                  y="0"
                  width="7"
                  height="36.5"
                  fill="rgba(255, 255, 255, 0.2)"
                  stroke-width="0.5"
                  stroke="rgba(0, 0, 0, 0.6)"
                />
              </g>
              <!---->
            </g>
            <g id="down">
              <g id="down-background">
                <rect
                  x="4.5"
                  y="36.5"
                  width="7"
                  height="36.5"
                  fill="rgba(255, 255, 255, 0.2)"
                  stroke-width="0.5"
                  stroke="rgba(0, 0, 0, 0.6)"
                />
              </g>
              <!---->
            </g>
            <g id="med">
              <rect
                x="0.6"
                y="35.5"
                width="11"
                height="2"
                fill="rgba(255, 255, 255, 1)"
                stroke-width="0.2"
                stroke="rgba(0, 0, 0, 0.6)"
              />
            </g>
            <g id="limit-block"><!----><!----></g>
          </svg>

          <svg
            width="3"
            height="50"
            xmlns="http://www.w3.org/2000/svg"
            class="vertical-velocity-vector"
          >
            <path
              d="M1.5 25 L1.5 19.375"
              stroke-width="8"
              stroke="rgba(255, 255, 255, 1)"
            /></svg
          ><!---->
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import hsiCompassOoutlinedSvg from "@/assets/svgs/hsi-compass-outlined.svg";
import EventBus from "@/event-bus";

defineOptions({ name: "CompassPC" });

// 定义类型接口
interface Payload {
  gimbalPitch: number;
}

interface UavInfo {
  payloads?: Payload[];
  attitudeHead?: number;
  velocityX?: number;
  velocityY?: number;
  velocityZ?: number;
}

interface DockInfo {
  dockInfo: any;
  uavInfo: UavInfo;
}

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

const calculateGimbalTop = (pitch: number) => {
  // 已知点:
  // pitch=0 => top=50%
  // pitch=-90 => top=87.5%
  // 计算斜率: (87.5 - 50)/(-90 - 0) = -0.4167
  // 公式: top = 50 + (-0.4167 * pitch)
  return `${50 + -0.4167 * pitch}%`;
};

const gimbalTop = computed(() => {
  return calculateGimbalTop(gimbalPitch.value);
});

const dockInfo = ref<DockInfo>({ dockInfo: {}, uavInfo: {} });



// 云台俯仰角：
const gimbalPitch = computed(() => {
  const payloads = dockInfo.value.uavInfo.payloads;
  if (payloads && payloads.length > 0) {
    return payloads[0].gimbalPitch || 0;
  }
  return 0;
});

// 机身偏航角：
const attitudeHead = computed(() => {
  return dockInfo.value.uavInfo.attitudeHead || 0;
});

// 运动方向（基于速度向量计算）
const motionDirection = computed(() => {
  const velocityX = dockInfo.value.uavInfo.velocityX || 0;
  const velocityY = dockInfo.value.uavInfo.velocityY || 0;
  
  // 计算运动方向角度
  let direction = Math.atan2(velocityY, velocityX) * (180 / Math.PI);
  // 转换为0-360度
  direction = (direction + 360) % 360;
  
  return direction;
});



const setDockInfo = (payload: any) => {
  if (payload) {
    dockInfo.value = payload;
  }
};

// 修改 onMounted 部分
onMounted(() => {
  EventBus.on("dockInfo", setDockInfo);
});

onUnmounted(() => {
  EventBus.off("dockInfo");
});
</script>

<style scoped lang="less">
.flex-center-alignment {
  justify-content: center;
  align-items: center;
  display: flex;
}

.dashboard-compass-wrapper {
  display: flex;
  width: 100%;
  height: 100%;
  background: var(--fh2-basic-bg-color);
  flex-shrink: 0;
  justify-content: center;
  align-items: center;

  .hsi-wrapper[data-v-8592cbe8] {
    width: 100%;
    height: 100%;
  }
}

.hsi-middle-wrapper {
  position: relative;
  display: flex;
  width: 100%;
  height: 100%;
  padding-left: 0;
  justify-content: center;
  align-items: center;
}

.hsi-middle-wrapper .speed-wrapper {
  position: absolute;
  top: 71px;
  left: 16px;
  display: flex;
  font-weight: 700;
  flex-direction: column;
  align-items: flex-start;
}

.hsi-middle-wrapper .altitude-wrapper {
  position: absolute;
  top: 71px;
  right: 2px;
  display: flex;
  font-weight: 700;
  flex-direction: column;
  align-items: flex-end;
}

.hsi-middle-wrapper .pitch-bar-wrapper {
  position: absolute;
  top: 66px;
  left: 96px;
}

.pitch-bar-wrapper .pitch-bar-text {
  position: absolute;
  top: -25px;
  width: 80px;
  margin-left: -34px;
  font-size: 16px;
  font-weight: 700;
  line-height: 24px;
  color: #00ee8b;
  text-align: center;
}

.pitch-bar {
  width: 7px;
  height: 73px;
  color: rgb(255 255 255 / 20%);
  box-shadow: 0 0 0 0.4px rgb(0 0 0 / 60%);
}

.marker {
  position: absolute;
  width: 7px;
  height: 2px;
  background-color: #fff;
  transform: translateY(-50%);
  box-shadow: 0 0 0 0.4px rgb(0 0 0 / 60%);
}

.zero-marker {
  top: 50%;
  left: 0;
  width: 12px;
}

.marker.limit-marker {
  height: 1px;
  background-color: #e70102;
  transform: translateY(-100%);
}

.gimbal-icon {
  position: absolute;
  left: -13px;
  transform: rotate(90deg) translate(-50%);
}
.gimbal-icon .gimbal-icon-inner {
  background-color: #73aba1;
  width: 1em;
  height: 1em;
  margin: 0.5px 1px 1px;
  display: block;
  position: relative;
}

.gimbal-icon .gimbal-icon-inner:before {
  content: "";
  border-bottom: 0.5em solid #73aba1;
  border-left: 0.5em solid transparent;
  border-right: 0.5em solid transparent;
  width: 0;
  height: 0;
  display: block;
  position: absolute;
  bottom: 100%;
}

.attitude-view .pitch-editor .angle-number {
  position: absolute;
  top: -24px;
  right: -3px;
  color: #00ee8b;
}

.attitude-view .pitch-editor .angle-number .uranus-input-number {
  width: 29px;
  height: 20px;
  line-height: 12px;
}

.attitude-view
  .pitch-editor
  .angle-number
  .uranus-input-number
  .cockpit-app-ant-input-number-input-wrap
  input {
  height: 20px;
  padding: 0 2px;
  font-size: 12px;
  line-height: 12px;
}

.hsi-middle-wrapper .home-distance-wrapper {
  position: absolute;
  bottom: 0;
  left: 250px;
}

.hsi-middle-wrapper .hsi {
  position: relative;
  width: 180px;
  height: 180px;
  overflow: hidden;
}

.hsi-middle-wrapper .hsi .hsi-compass {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
}

.hsi-middle-wrapper .hsi .hsi-direction-angle {
  position: absolute;
  z-index: 2;
  width: 146px;
  font-size: 22px;
  font-weight: 700;
  line-height: 24px;
  color: #00ee8b;
  text-align: center;
  text-indent: 8px;
}

.hsi-middle-wrapper .hsi .horizontal-obstacle-avoidance {
  position: absolute;
  top: 55px;
  left: 23px;
  z-index: 2;
}

.hsi-middle-wrapper .hsi .vertical-obstacle-avoidance {
  position: absolute;
  top: 66px;
  left: 152px;
  z-index: 2;
}

.hsi-middle-wrapper .hsi .vertical-velocity-vector {
  position: absolute;
  top: 78px;
  left: 165px;
  z-index: 2;
}

.hsi-middle-wrapper .hsi .ptz-direction {
  position: absolute;
  top: 33px;
  left: 0;
  z-index: 2;
}
</style>
