<template>
  <div class="drone-control-wrapper">
    <div class="drone-control-header">Drone Flight Control</div>
    <div class="drone-control-box">
      <div class="box">
        <div class="row">
          <div class="drone-control"><el-button  :ghost="!flightController" size="small"  @click="onClickFightControl">{{ flightController ? 'Exit Remote Control' : 'Enter Remote Control'}}</el-button></div>
        </div>
        <div class="row">
          <div class="drone-control-direction">
            <el-button  size="small" ghost @mousedown="onMouseDown(KeyCode.KEY_Q)" @onmouseup="onMouseUp">
              <template #icon><RefreshLeft /></template>
              <span class="word">Q</span>
            </el-button>
            <el-button  size="small" ghost @mousedown="onMouseDown(KeyCode.KEY_W)" @onmouseup="onMouseUp">
              <template #icon><ArrowUpBold /></template><span class="word">W</span>
            </el-button>
            <el-button  size="small" ghost @mousedown="onMouseDown(KeyCode.KEY_E)" @onmouseup="onMouseUp">
              <template #icon><RefreshRight /></template><span class="word">E</span>
            </el-button>
            <el-button  size="small" ghost @mousedown="onMouseDown(KeyCode.KEY_C)" @onmouseup="onMouseUp">
              <template #icon><ArrowUp /></template>
            </el-button>
            <el-button  size="small" ghost @mousedown="onMouseDown(KeyCode.ARROW_UP)" @mouseup="onMouseUp">
              <template #icon><CaretTop /></template>
            </el-button>
            <br />
            <el-button  size="small" ghost @mousedown="onMouseDown(KeyCode.KEY_A)" @onmouseup="onMouseUp">
              <template #icon><ArrowLeftBold /></template><span class="word">A</span>
            </el-button>
            <el-button  size="small" ghost @mousedown="onMouseDown(KeyCode.KEY_S)" @onmouseup="onMouseUp">
              <template #icon><ArrowDownBold /></template><span class="word">S</span>
            </el-button>
            <el-button  size="small" ghost @mousedown="onMouseDown(KeyCode.KEY_D)" @onmouseup="onMouseUp">
              <template #icon><ArrowRightBold /></template><span class="word">D</span>
            </el-button>
            <el-button  size="small" ghost @mousedown="onMouseDown(KeyCode.KEY_Z)" @onmouseup="onMouseUp">
              <template #icon><ArrowDown /></template>
            </el-button>

            <el-button  size="small" ghost @mousedown="onMouseDown(KeyCode.ARROW_DOWN)" @mouseup="onMouseUp">
              <template #icon><CaretBottom /></template>
            </el-button>
          </div>
          <el-button  type="primary" size="small" danger ghost @click="handleEmergencyStop" >
            <template #icon><VideoPause /></template><span>Break</span>
          </el-button>
        </div>
        <div class="row">
          <DroneControlPopover
            :visible="flyToPointPopoverData.visible"
            :loading="flyToPointPopoverData.loading"
            @confirm="($event) => onFlyToConfirm(true)"
            @cancel="($event) =>onFlyToConfirm(false)"
          >
            <template #formContent>
              <div class="form-content">
              <el-form ref="formRef" :model="flyToPointPopoverData"  label-width="120px">
                <el-form-item label="经度:" prop="longitude">
                  <el-input-number v-model="flyToPointPopoverData.longitude" placeholder="请输入经度"/>
                </el-form-item>
                <el-form-item label="纬度:" prop="latitude">
                  <el-input-number v-model="flyToPointPopoverData.latitude" placeholder="请输入纬度"/>
                </el-form-item>
                <el-form-item label="高度(m):" prop="latitude">
                  <el-input-number v-model="flyToPointPopoverData.height" placeholder="请输入高度"/>
                </el-form-item>
              </el-form>
              </div>
            </template>
            
          </DroneControlPopover>
          <el-button  size="small" ghost @click="onShowFlyToPopover" >
            <span>Fly to</span>
          </el-button>
          <el-button  size="small" ghost @click="onStopFlyToPoint" >
            <span>Stop Fly to</span>
          </el-button>
          <DroneControlPopover
            :title="takeoffToPointPopoverData.title"
            :visible="takeoffToPointPopoverData.visible"
            :loading="takeoffToPointPopoverData.loading"
            @confirm="($event) => onTakeoffToPointConfirm(true)"
            @cancel="($event) =>onTakeoffToPointConfirm(false)"
          >
            <template #formContent>
              <div class="form-content">

                <el-form ref="formRef" :model="flyToPointPopoverData"  label-width="220px">
                  <el-form-item label="经度:" prop="longitude">
                    <el-input-number v-model="takeoffToPointPopoverData.longitude" placeholder="请输入经度"/>
                  </el-form-item>
                  <el-form-item label="纬度:" prop="latitude">
                    <el-input-number v-model="takeoffToPointPopoverData.latitude" placeholder="请输入纬度"/>
                  </el-form-item>
                  <el-form-item label="高度(m):" prop="height">
                    <el-input-number v-model="takeoffToPointPopoverData.height" placeholder="请输入高度"/>
                  </el-form-item>

                  <el-form-item label="Safe Takeoff Altitude(m):" prop="securityTakeoffHeight">
                    <el-input-number v-model="takeoffToPointPopoverData.securityTakeoffHeight" placeholder="请输入高度"/>
                  </el-form-item>

                  <el-form-item label="Return-to-Home Altitude(m):" prop="rthAltitude">
                    <el-input-number v-model="takeoffToPointPopoverData.rthAltitude" placeholder="请输入高度"/>
                  </el-form-item>

                  <el-form-item label="Lost Action:" prop="rcLostAction">
                    <el-select v-model="takeoffToPointPopoverData.rcLostAction" placeholder="请选择Lost Action" clearable>
                      <el-option
            v-for="dict in LostControlActionInCommandFLightOptions" :key="dict.value"
                        :label="dict.label" :value="dict.value" />
                    </el-select>
                  </el-form-item>


                  <el-form-item label="Wayline Lost Action:" prop="exitWaylineWhenRcLost">
                    <el-select v-model="takeoffToPointPopoverData.exitWaylineWhenRcLost" placeholder="请选择Wayline Lost Action" clearable>
                      <el-option
            v-for="dict in WaylineLostControlActionInCommandFlightOptions" :key="dict.value"
                        :label="dict.label" :value="dict.value" />
                    </el-select>
                  </el-form-item>


                  <el-form-item label="Return-to-Home Mode:" prop="rthMode">
                    <el-select v-model="takeoffToPointPopoverData.rthMode" placeholder="请选择Return-to-Home Mode" clearable>
                      <el-option
            v-for="dict in RthModeInCommandFlightOptions" :key="dict.value"
                        :label="dict.label" :value="dict.value" />
                    </el-select>
                  </el-form-item>


                  <el-form-item label="Commander Mode Lost Action:" prop="commanderModeLostAction">
                    <el-select v-model="takeoffToPointPopoverData.commanderModeLostAction" placeholder="请选择Commander Mode Lost Action" clearable>
                      <el-option
            v-for="dict in CommanderModeLostActionInCommandFlightOptions" :key="dict.value"
                        :label="dict.label" :value="dict.value" />
                    </el-select>
                  </el-form-item>

                  <el-form-item label="Commander Flight Mode:" prop="commanderFlightMode">
                    <el-select v-model="takeoffToPointPopoverData.commanderFlightMode" placeholder="请选择Commander Mode Lost Action" clearable>
                      <el-option
            v-for="dict in CommanderFlightModeInCommandFlightOptions" :key="dict.value"
                        :label="dict.label" :value="dict.value" />
                    </el-select>
                  </el-form-item>

                  <el-form-item label="Commander Flight Height(m)" prop="commanderFlightHeight">
                    <el-input-number v-model="takeoffToPointPopoverData.commanderFlightHeight" placeholder="请输入高度"/>
                  </el-form-item>
                </el-form>
              </div>
            </template>
          </DroneControlPopover>

            <el-button  size="small" ghost @click="onShowTakeoffToPointPopover" >
              <span>一键起飞</span>
            </el-button>
            <div v-for="(cmdItem) in cmdList" :key="cmdItem.cmdKey" class="control-cmd-item">
              <el-button  :loading="cmdItem.loading" size="small" ghost @click="sendControlCmd(cmdItem, 0)">
                {{ cmdItem.operateText }}
              </el-button>
            </div>
            <div>
              <el-button  size="small" ghost @click="openLivestreamAgora" >
                <span>Agora Live</span>
              </el-button>
              <el-button  size="small" ghost @click="openLivestreamOthers" >
                <span>RTMP/GB28181 Live</span>
              </el-button>
            </div>
          
        </div>
    </div>
    <div class="box">
      <div class="row">
        <el-select  v-model="payloadSelectInfo.value" style="width: 110px; margin-right: 5px" :options="payloadSelectInfo.options" @change="handlePayloadChange"/>
        <div class="drone-control">
          <el-button  type="primary" size="small" @click="onAuthPayload">Payload Control</el-button>
        </div>
      </div>
      <div class="row">
        <DroneControlPopover
          :visible="gimbalResetPopoverData.visible"
          :loading="gimbalResetPopoverData.loading"
          @confirm="($event) => onGimbalResetConfirm(true)"
          @cancel="($event) =>onGimbalResetConfirm(false)"
        >
          <template #formContent>
            <div class="form-content">
              <div>
                <span class="form-label">reset mode:</span>
                <el-select
                  v-model="gimbalResetPopoverData.resetMode"
                  style="width: 180px"
                  :options="GimbalResetModeOptions"
                />
              </div>
            </div>
          </template>
          <el-button size="small" ghost @click="onShowGimbalResetPopover">
            <span>Gimbal Reset</span>
          </el-button>
        </DroneControlPopover>
        <el-button size="small" ghost @click="onSwitchCameraMode">
          <span>Camera Mode Switch</span>
        </el-button>
      </div>
      <div class="row">
        <el-button  size="small" ghost @click="onStartCameraRecording">
          <span>Start Recording</span>
        </el-button>
        <el-button  size="small" ghost @click="onStopCameraRecording">
          <span>Stop Recording</span>
        </el-button>
      </div>
      <div class="row">
        <el-button  size="small" ghost  @click="onTakeCameraPhoto">
          <span>Take Photo</span>
        </el-button>
        <DroneControlPopover
          :visible="zoomFactorPopoverData.visible"
          :loading="zoomFactorPopoverData.loading"
          @confirm="($event) => onZoomFactorConfirm(true)"
          @cancel="($event) =>onZoomFactorConfirm(false)"
        >
          <template #formContent>
            <div class="form-content">
              <div>
                <span class="form-label">camera type:</span>
                <el-select
                  v-model="zoomFactorPopoverData.cameraType"
                  style="width: 120px"
                  :options="ZoomCameraTypeOptions"
                />
              </div>
              <div>
                <span class="form-label">zoom factor:</span>
                <el-input-number v-model="zoomFactorPopoverData.zoomFactor" :min="2" :max="200" />
              </div>
            </div>
          </template>
          
        </DroneControlPopover>
        <el-button  size="small" ghost @click="($event) => onShowZoomFactorPopover()">
          <span class="word" @click=";">Zoom变焦</span>
        </el-button>
        <DroneControlPopover
            :visible="cameraAimPopoverData.visible"
            :loading="cameraAimPopoverData.loading"
            @confirm="($event) => onCameraAimConfirm(true)"
            @cancel="($event) =>onCameraAimConfirm(false)"
          >
            <template #formContent>
              <div class="form-content">
                <div>
                  <span class="form-label">camera type:</span>
                  <el-select
                    v-model="cameraAimPopoverData.cameraType"
                    style="width: 120px"
                    :options="CameraTypeOptions"
                  />
                </div>
                <div>
                  <span class="form-label">locked:</span>
                  <el-switch v-model:checked="cameraAimPopoverData.locked"/>
                </div>
                <div>
                  <span class="form-label">x:</span>
                  <el-input-number v-model="cameraAimPopoverData.x" :min="0" :max="1"/>
                </div>
                <div>
                  <span class="form-label">y:</span>
                  <el-input-number v-model="cameraAimPopoverData.y" :min="0" :max="1"/>
                </div>
              </div>
            </template>
            
          </DroneControlPopover>
          <el-button  size="small" ghost @click="($event) => onShowCameraAimPopover()">
            <span class="word" @click=";">AIM</span>
          </el-button>
      </div>
    </div>
    </div>
    <!-- 信息提示 -->
    <DroneControlInfoPanel :message="drcInfo"/>
  </div>
</template>

<script setup lang="ts">
import { defineProps, reactive, ref, watch, computed, onMounted, onUnmounted, watchEffect } from 'vue'
// import { Select, message, Button } from 'ant-design-vue'
const message = useMessage() // 消息弹窗
import { PayloadInfo, DeviceInfoType, ControlSource, DeviceOsdCamera, DrcStateEnum } from '@/types/device'
import { useDockStore } from '@/store/modules/dock/useDockStore'
// import { postDrcEnter, postDrcExit } from '@/api/drc'
import { DeviceApi } from '@/api/tongbei/device'
import { useMqtt, DeviceTopicInfo } from './use-mqtt'
import { VideoPause, RefreshLeft, RefreshRight, ArrowUpBold, ArrowDownBold, ArrowLeftBold, ArrowRightBold, ArrowUp, ArrowDown, CaretTop , 
  CaretBottom } from '@element-plus/icons-vue'
import { useManualControl, KeyCode } from './use-manual-control'
import { usePayloadControl } from './use-payload-control'
import { CameraMode, CameraType, CameraTypeOptions, ZoomCameraTypeOptions, CameraListItem } from '@/types/live-stream'
import { useDroneControlWsEvent } from './use-drone-control-ws-event'
import { useDroneControlMqttEvent } from './use-drone-control-mqtt-event'
import {
  postFlightAuth, LostControlActionInCommandFLight, WaylineLostControlActionInCommandFlight, ERthMode,
  ECommanderModeLostAction, ECommanderFlightMode
} from '@/api/drone-control/drone'
import { useDroneControl } from './use-drone-control'
import {
  GimbalResetMode, GimbalResetModeOptions, LostControlActionInCommandFLightOptions, WaylineLostControlActionInCommandFlightOptions,
  RthModeInCommandFlightOptions, CommanderModeLostActionInCommandFlightOptions, CommanderFlightModeInCommandFlightOptions
} from '@/types/drone-control'
import DroneControlPopover from './DroneControlPopover.vue'
import DroneControlInfoPanel from './DroneControlInfoPanel.vue'
import { noDebugCmdList as baseCmdList, DeviceCmdItem, DeviceCmd } from '@/types/device-cmd'
import { useDockControl } from './use-dock-control'

const props = defineProps<{
  sn: string,
  deviceInfo: DeviceInfoType,
  payloads: null | PayloadInfo[]
}>()

const dockStore = useDockStore()
const clientId = computed(() => {
  return dockStore.clientId
})

const initCmdList = baseCmdList.map(cmdItem => Object.assign({}, cmdItem))
const cmdList = ref(initCmdList)

const {
  sendDockControlCmd
} = useDockControl()

// 键盘事件处理
function handleKeyDown (event: KeyboardEvent) {
  const keyMap = {
    q: KeyCode.KEY_Q,
    w: KeyCode.KEY_W,
    e: KeyCode.KEY_E,
    a: KeyCode.KEY_A,
    s: KeyCode.KEY_S,
    d: KeyCode.KEY_D,
    arrowup: KeyCode.ARROW_UP,
    arrowdown: KeyCode.ARROW_DOWN,
    z: KeyCode.KEY_Z,
    c: KeyCode.KEY_C
  }

  const keyCode = keyMap[event.key.toLowerCase()]
  if (keyCode) {
    onMouseDown(keyCode)
  }
}

function handleKeyUp () {
  onMouseUp()
}

onMounted(() => {
  // window.addEventListener('keydown', handleKeyDown)
  // window.addEventListener('keyup', handleKeyUp)
})

onUnmounted(() => {
  // window.removeEventListener('keydown', handleKeyDown)
  // window.removeEventListener('keyup', handleKeyUp)
})

async function sendControlCmd (cmdItem: DeviceCmdItem, index: number) {
  cmdItem.loading = true
  const result = await sendDockControlCmd({
    sn: props.sn,
    cmd: cmdItem.cmdKey,
    action: cmdItem.action
  }, false)
  if (result) {
    message.success('Return home successful')
    if (flightController.value) {
      exitFlightCOntrol()
    }
  } else {
    console.error('Failed to return home')
  }
  cmdItem.loading = false
}

const { flyToPoint, stopFlyToPoint, takeoffToPoint } = useDroneControl()
const MAX_SPEED = 14

const flyToPointPopoverData = reactive({
  visible: false,
  loading: false,
  latitude: null as null | number,
  longitude: null as null | number,
  height: null as null | number,
  maxSpeed: MAX_SPEED,
})

function onShowFlyToPopover () {
  flyToPointPopoverData.visible = !flyToPointPopoverData.visible
  flyToPointPopoverData.loading = false
  flyToPointPopoverData.latitude = null
  flyToPointPopoverData.longitude = null
  flyToPointPopoverData.height = null
}

async function onFlyToConfirm (confirm: boolean) {
  if (confirm) {
    if (!flyToPointPopoverData.height || !flyToPointPopoverData.latitude || !flyToPointPopoverData.longitude) {
      message.error('Input error')
      return
    }
    try {
      await flyToPoint(props.sn, {
        max_speed: flyToPointPopoverData.maxSpeed,
        points: [
          {
            latitude: flyToPointPopoverData.latitude,
            longitude: flyToPointPopoverData.longitude,
            height: flyToPointPopoverData.height
          }
        ]
      })
    } catch (error) {
    }
  }
  flyToPointPopoverData.visible = false
}

async function onStopFlyToPoint () {
  await stopFlyToPoint(props.sn)
}

const takeoffToPointPopoverData = reactive({
  title: '一键起飞',
  visible: false,
  loading: false,
  latitude: null as null | number,
  longitude: null as null | number,
  height: 500 as null | number,
  securityTakeoffHeight: null as null | number,
  maxSpeed: MAX_SPEED,
  rthAltitude: null as null | number,
  rcLostAction: LostControlActionInCommandFLight.RETURN_HOME,
  exitWaylineWhenRcLost: WaylineLostControlActionInCommandFlight.EXEC_LOST_ACTION,
  rthMode: ERthMode.SETTING,
  commanderModeLostAction: ECommanderModeLostAction.CONTINUE,
  commanderFlightMode: ECommanderFlightMode.SETTING,
  commanderFlightHeight: null as null | number,
})

function onShowTakeoffToPointPopover () {
  takeoffToPointPopoverData.visible = !takeoffToPointPopoverData.visible
  takeoffToPointPopoverData.loading = false
  takeoffToPointPopoverData.latitude = 45.722446
  takeoffToPointPopoverData.longitude = 126.621698
  takeoffToPointPopoverData.securityTakeoffHeight = 100
  takeoffToPointPopoverData.rthAltitude = 100
  takeoffToPointPopoverData.rcLostAction = LostControlActionInCommandFLight.RETURN_HOME
  takeoffToPointPopoverData.exitWaylineWhenRcLost = WaylineLostControlActionInCommandFlight.EXEC_LOST_ACTION
  takeoffToPointPopoverData.rthMode = ERthMode.SETTING
  takeoffToPointPopoverData.commanderModeLostAction = ECommanderModeLostAction.CONTINUE
  takeoffToPointPopoverData.commanderFlightMode = ECommanderFlightMode.SETTING
  takeoffToPointPopoverData.commanderFlightHeight = 100
}

async function onTakeoffToPointConfirm (confirm: boolean) {
  if (confirm) {
    if (!takeoffToPointPopoverData.height ||
        !takeoffToPointPopoverData.latitude ||
        !takeoffToPointPopoverData.longitude ||
        !takeoffToPointPopoverData.securityTakeoffHeight ||
        !takeoffToPointPopoverData.rthAltitude ||
        !takeoffToPointPopoverData.commanderFlightHeight) {
      message.error('Input error')
      return
    }
    try {
      await takeoffToPoint(props.sn, {
        target_latitude: takeoffToPointPopoverData.latitude,
        target_longitude: takeoffToPointPopoverData.longitude,
        target_height: takeoffToPointPopoverData.height,
        security_takeoff_height: takeoffToPointPopoverData.securityTakeoffHeight,
        rth_altitude: takeoffToPointPopoverData.rthAltitude,
        max_speed: takeoffToPointPopoverData.maxSpeed,
        rc_lost_action: takeoffToPointPopoverData.rcLostAction,
        exit_wayline_when_rc_lost: takeoffToPointPopoverData.exitWaylineWhenRcLost,
        rth_mode: takeoffToPointPopoverData.rthMode,
        commander_mode_lost_action: takeoffToPointPopoverData.commanderModeLostAction,
        commander_flight_mode: takeoffToPointPopoverData.commanderFlightMode,
        commander_flight_height: takeoffToPointPopoverData.commanderFlightHeight,
      })
    } catch (error) {
    }
  }
  takeoffToPointPopoverData.visible = false
}

const deviceTopicInfo: DeviceTopicInfo = reactive({
  sn: props.sn,
  pubTopic: '',
  subTopic: ''
})

useMqtt(deviceTopicInfo)

// 飞行控制
// const drcState = computed(() => {
//   return store.state.deviceState?.dockInfo[props.sn]?.link_osd?.drc_state === DrcStateEnum.CONNECTED
// })
const flightController = ref(false)

async function onClickFightControl () {
  if (flightController.value) {
    exitFlightCOntrol()
    return
  }
  enterFlightControl()
}

// 定义一个异步函数 enterFlightControl，用于进入飞行控制模式。
async function enterFlightControl () {
  console.log('进入飞行控制模式')
  try {
    // 调用 postDrcEnter API 请求进入 DRC（飞行控制）权限。参数包括 client_id 和 dock_sn。
    const { code, data } = await DeviceApi.postDrcEnter({
      clientId: clientId.value,
      dockSn: props.sn,
    })
    console.log('进入 DRC 权限成功', data, code)
    // 如果返回码为 0，表示请求成功。
    if (code === 0) {
      // 设置 flightController 为 true，表示当前已进入飞行控制状态。
      flightController.value = true

      // 如果 data.sub 存在且不为空，则将第一个订阅主题赋值给 deviceTopicInfo.subTopic。
      if (data.sub && data.sub.length > 0) {
        deviceTopicInfo.subTopic = data.sub[0]
      }

      // 如果 data.pub 存在且不为空，则将第一个发布主题赋值给 deviceTopicInfo.pubTopic。
      if (data.pub && data.pub.length > 0) {
        deviceTopicInfo.pubTopic = data.pub[0]
      }

      // 如果当前无人机控制源 droneControlSource 不是 ControlSource.A（即非本客户端控制），则调用 postFlightAuth 获取飞行控制权。
      if (droneControlSource.value !== ControlSource.A) {
        await postFlightAuth(props.sn)
      }

      // 显示成功获取飞行控制的消息提示。
      message.success('Get flight control successfully')
    }
  } catch (error: any) {
    // 捕获并处理异常，目前未做具体错误处理。
  }
}

// 退出飞行控制
async function exitFlightCOntrol () {
  try {
    const { code } = await DeviceApi.postDrcExit({
      clientId: clientId.value,
      dockSn: props.sn,
    })
    if (code === 0) {
      flightController.value = false
      deviceTopicInfo.subTopic = ''
      deviceTopicInfo.pubTopic = ''
      message.success('Exit flight control')
    }
  } catch (error: any) {
  }
}

// drc mqtt message
const { drcInfo, errorInfo } = useDroneControlMqttEvent(props.sn)

const {
  handleKeyup,
  handleEmergencyStop,
  resetControlState,
} = useManualControl(deviceTopicInfo, flightController)

function onMouseDown (type: KeyCode) {
  console.log('onMouseDown', type)
  handleKeyup(type)
}

function onMouseUp () {
  resetControlState()
}

// 负载控制
const payloadSelectInfo = {
  value: null as any,
  controlSource: undefined as undefined | ControlSource,
  options: [] as any,
  payloadIndex: '' as string,
  camera: undefined as undefined | DeviceOsdCamera // 当前负载osd信息
}

const handlePayloadChange = (value: string) => {
  const payload = props.payloads?.find(item => item.payload_sn === value)
  if (payload) {
    payloadSelectInfo.payloadIndex = payload.payload_index || ''
    payloadSelectInfo.controlSource = payload.control_source
    payloadSelectInfo.camera = undefined
  }
}

// function getCurrentCamera (cameraList: CameraListItem[], cameraIndex?: string):CameraListItem | null {
//   let camera = null
//   cameraList.forEach(item => {
//     if (item.camera_index === cameraIndex) {
//       camera = item
//     }
//   })
//   return camera
// }

// const currentCamera = computed(() => {
//   return getCurrentCamera(props.deviceInfo.dock.basic_osd.live_capacity?.device_list[0]?.camera_list as CameraListItem[], camera_index)
// })
// 更新负载信息
watch(() => props.payloads, (payloads) => {
  if (payloads && payloads.length > 0) {
    payloadSelectInfo.value = payloads[0].payload_sn
    payloadSelectInfo.controlSource = payloads[0].control_source || ControlSource.B
    payloadSelectInfo.payloadIndex = payloads[0].payload_index || ''
    payloadSelectInfo.options = payloads.map(item => ({ label: item.payload_name, value: item.payload_sn }))
    payloadSelectInfo.camera = undefined
  } else {
    payloadSelectInfo.value = null
    payloadSelectInfo.controlSource = undefined
    payloadSelectInfo.options = []
    payloadSelectInfo.payloadIndex = ''
    payloadSelectInfo.camera = undefined
  }
}, {
  immediate: true,
  deep: true
})
watch(() => props.deviceInfo.device, (droneOsd) => {
  if (droneOsd && droneOsd.cameras) {
    payloadSelectInfo.camera = droneOsd.cameras.find(item => item.payload_index === payloadSelectInfo.payloadIndex)
  } else {
    payloadSelectInfo.camera = undefined
  }
}, {
  immediate: true,
  deep: true
})

// ws 消息通知
const { droneControlSource, payloadControlSource } = useDroneControlWsEvent(props.sn, payloadSelectInfo.value)
watch(() => payloadControlSource, (controlSource) => {
  payloadSelectInfo.controlSource = controlSource.value
}, {
  immediate: true,
  deep: true
})
const {
  checkPayloadAuth,
  authPayload,
  resetGimbal,
  switchCameraMode,
  takeCameraPhoto,
  startCameraRecording,
  stopCameraRecording,
  changeCameraFocalLength,
  cameraAim,
} = usePayloadControl()

async function onAuthPayload () {
  const result = await authPayload(props.sn, payloadSelectInfo.payloadIndex)
  if (result) {
    payloadControlSource.value = ControlSource.A
  }
}

const gimbalResetPopoverData = reactive({
  visible: false,
  loading: false,
  resetMode: null as null | GimbalResetMode,
})

function onShowGimbalResetPopover () {
  gimbalResetPopoverData.visible = !gimbalResetPopoverData.visible
  gimbalResetPopoverData.loading = false
  gimbalResetPopoverData.resetMode = null
}

async function onGimbalResetConfirm (confirm: boolean) {
  if (confirm) {
    if (gimbalResetPopoverData.resetMode === null) {
      message.error('Please select reset mode')
      return
    }
    gimbalResetPopoverData.loading = true
    try {
      await resetGimbal(props.sn, {
        payload_index: payloadSelectInfo.payloadIndex,
        reset_mode: gimbalResetPopoverData.resetMode
      })
    } catch (err) {
    }
  }
  gimbalResetPopoverData.visible = false
}

async function onSwitchCameraMode () {
  if (!checkPayloadAuth(payloadSelectInfo.controlSource)) {
    return
  }
  const currentCameraMode = payloadSelectInfo.camera?.camera_mode
  await switchCameraMode(props.sn, {
    payload_index: payloadSelectInfo.payloadIndex,
    camera_mode: currentCameraMode === CameraMode.Photo ? CameraMode.Video : CameraMode.Photo
  })
}

async function onTakeCameraPhoto () {
  if (!checkPayloadAuth(payloadSelectInfo.controlSource)) {
    return
  }
  await takeCameraPhoto(props.sn, payloadSelectInfo.payloadIndex)
}

async function onStartCameraRecording () {
  if (!checkPayloadAuth(payloadSelectInfo.controlSource)) {
    return
  }
  await startCameraRecording(props.sn, payloadSelectInfo.payloadIndex)
}

async function onStopCameraRecording () {
  if (!checkPayloadAuth(payloadSelectInfo.controlSource)) {
    return
  }
  await stopCameraRecording(props.sn, payloadSelectInfo.payloadIndex)
}

const zoomFactorPopoverData = reactive({
  visible: false,
  loading: false,
  cameraType: null as null | CameraType,
  zoomFactor: null as null | number,
})

function onShowZoomFactorPopover () {
  zoomFactorPopoverData.visible = !zoomFactorPopoverData.visible
  zoomFactorPopoverData.loading = false
  zoomFactorPopoverData.cameraType = null
  zoomFactorPopoverData.zoomFactor = null
}

async function onZoomFactorConfirm (confirm: boolean) {
  if (confirm) {
    if (!zoomFactorPopoverData.zoomFactor || zoomFactorPopoverData.cameraType === null) {
      message.error('Please input Zoom Factor')
      return
    }
    zoomFactorPopoverData.loading = true
    try {
      await changeCameraFocalLength(props.sn, {
        payload_index: payloadSelectInfo.payloadIndex,
        camera_type: zoomFactorPopoverData.cameraType,
        zoom_factor: zoomFactorPopoverData.zoomFactor
      })
    } catch (err) {
    }
  }
  zoomFactorPopoverData.visible = false
}

const cameraAimPopoverData = reactive({
  visible: false,
  loading: false,
  cameraType: null as null | CameraType,
  locked: false,
  x: null as null | number,
  y: null as null | number,
})

function onShowCameraAimPopover () {
  cameraAimPopoverData.visible = !cameraAimPopoverData.visible
  cameraAimPopoverData.loading = false
  cameraAimPopoverData.cameraType = null
  cameraAimPopoverData.locked = false
  cameraAimPopoverData.x = null
  cameraAimPopoverData.y = null
}

function openLivestreamOthers () {
  dockStore.livestreamOthersVisible = true
}

function openLivestreamAgora () {
  dockStore.livestreamAgoraVisible = true
}

async function onCameraAimConfirm (confirm: boolean) {
  if (confirm) {
    if (cameraAimPopoverData.cameraType === null || cameraAimPopoverData.x === null || cameraAimPopoverData.y === null) {
      message.error('Input error')
      return
    }
    try {
      await cameraAim(props.sn, {
        payload_index: payloadSelectInfo.payloadIndex,
        camera_type: cameraAimPopoverData.cameraType,
        locked: cameraAimPopoverData.locked,
        x: cameraAimPopoverData.x,
        y: cameraAimPopoverData.y,
      })
    } catch (error) {
    }
  }
  cameraAimPopoverData.visible = false
}

watch(() => errorInfo, (errorInfo) => {
  if (errorInfo.value) {
    message.error(errorInfo.value)
    console.error(errorInfo.value)
    errorInfo.value = ''
  }
}, {
  immediate: true,
  deep: true
})
</script>

<style lang='scss' scoped>
.drone-control-wrapper{
  // border-bottom: 1px solid #515151;

  .drone-control-header{
    padding: 10px 10px 0;
    font-size: 14px;
    font-weight: 600;
  }

  .drone-control-box {
    display: flex;
    flex-wrap: 1;

    .box {
      width: 50%;
      padding: 5px;
      border: 0.5px solid rgb(255 255 255 / 30%);

      .row {
        display: flex;
        flex-wrap: wrap;
        padding: 2px;

        + .row{
          margin-bottom: 6px;
        }

        &::v-deep{
          .ant-btn{
            padding: 0 4px;
            margin-right: 5px;
            font-size: 12px;
          }
        }
      }

      .drone-control{
         &::v-deep{

          .ant-select-single:not(.ant-select-customize-input) .ant-select-selector{
           padding: 0 2px;
          }
        }
      }

      .drone-control-direction{
        margin-right: 10px;

        .ant-btn {
          // padding: 0px 1px;
          margin-right: 0;
        }

        .word{
          width: 12px;
          margin-left: 2px;
          font-size: 12px;
          color: #aaa;
        }
      }
    }
  }
}
</style>
