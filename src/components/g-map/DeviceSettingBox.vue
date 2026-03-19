<template>
  <div class="device-setting-wrapper">
    <!-- <div class="device-setting-header">Device Property Set</div> -->
    <div class="device-setting-box">
      <!-- 飞行器夜航灯 -->
      <div class="control-setting-item">
        <div class="control-setting-item-left">
          <div class="item-label">
            {{ deviceSetting[DeviceSettingKeyEnum.NIGHT_LIGHTS_MODE_SET].label }}
            <el-tooltip
v-if="getDeviceSettingTooltip(DeviceSettingKeyEnum.NIGHT_LIGHTS_MODE_SET)" :content="getDeviceSettingTooltip(DeviceSettingKeyEnum.NIGHT_LIGHTS_MODE_SET)
              " placement="top" effect="light">
              <el-icon class="info-icon">
                <InfoFilled />
              </el-icon>
            </el-tooltip>
          </div>
          <div class="item-status">
            {{ deviceSetting[DeviceSettingKeyEnum.NIGHT_LIGHTS_MODE_SET].value }}
          </div>
        </div>
        <div class="control-setting-item-right">
          <DeviceSettingPopover
:width="240" :visible="deviceSetting[DeviceSettingKeyEnum.NIGHT_LIGHTS_MODE_SET].popConfirm.visible
            " :loading="deviceSetting[DeviceSettingKeyEnum.NIGHT_LIGHTS_MODE_SET].popConfirm.loading
              " @confirm="
              onConfirm(
                deviceSetting[DeviceSettingKeyEnum.NIGHT_LIGHTS_MODE_SET].settingKey
              )
              " @cancel="
              onCancel(
                deviceSetting[DeviceSettingKeyEnum.NIGHT_LIGHTS_MODE_SET].settingKey
              )
              ">
            <template #formContent>
              <div class="form-content">
                <span class="form-label" style="margin-right: 8px">{{
                  deviceSetting[DeviceSettingKeyEnum.NIGHT_LIGHTS_MODE_SET].label
                }}:</span>

                <!-- {{ deviceSettingFormModel.nightLightsState }} -->
                <el-switch active-text="开" inactive-text="关" v-model="deviceSettingFormModel.nightLightsState" />
              </div>
            </template>
            <!-- <a @click="onShowPopConfirm(deviceSetting[DeviceSettingKeyEnum.NIGHT_LIGHTS_MODE_SET].settingKey)">Edit</a> -->
            <el-button
:disabled="btnDisabled" :title="btnTitle" type="primary" link class="edit-btn" @click="
              onShowPopConfirm(
                deviceSetting[DeviceSettingKeyEnum.NIGHT_LIGHTS_MODE_SET].settingKey
              )
              ">
              <el-icon>
                <Edit />
              </el-icon>
            </el-button>
          </DeviceSettingPopover>
        </div>
      </div>
      <!-- 限高 -->
      <div class="control-setting-item">
        <div class="control-setting-item-left">
          <div class="item-label">
            {{ deviceSetting[DeviceSettingKeyEnum.HEIGHT_LIMIT_SET].label }}
            <el-tooltip
v-if="getDeviceSettingTooltip(DeviceSettingKeyEnum.HEIGHT_LIMIT_SET)"
              :content="getDeviceSettingTooltip(DeviceSettingKeyEnum.HEIGHT_LIMIT_SET)" placement="top" effect="light">
              <el-icon class="info-icon">
                <InfoFilled />
              </el-icon>
            </el-tooltip>
          </div>
          <div class="item-status">
            {{ deviceSetting[DeviceSettingKeyEnum.HEIGHT_LIMIT_SET].value }}
          </div>
        </div>
        <div class="control-setting-item-right">
          <DeviceSettingPopover
:width="240" :visible="deviceSetting[DeviceSettingKeyEnum.HEIGHT_LIMIT_SET].popConfirm.visible
            " :loading="deviceSetting[DeviceSettingKeyEnum.HEIGHT_LIMIT_SET].popConfirm.loading
              " @confirm="
              onConfirm(deviceSetting[DeviceSettingKeyEnum.HEIGHT_LIMIT_SET].settingKey)
              " @cancel="
              onCancel(deviceSetting[DeviceSettingKeyEnum.HEIGHT_LIMIT_SET].settingKey)
              ">
            <template #formContent>
              <div class="form-content">
                <span class="form-label" style="margin-right: 8px">{{
                  deviceSetting[DeviceSettingKeyEnum.HEIGHT_LIMIT_SET].label }}:</span>
                <el-input-number v-model="deviceSettingFormModel.heightLimit" :min="20" :max="1500" />
                m
              </div>
            </template>
            <el-button
:disabled="btnDisabled" type="primary" link class="edit-btn" @click="
              onShowPopConfirm(
                deviceSetting[DeviceSettingKeyEnum.HEIGHT_LIMIT_SET].settingKey
              )
              ">
              <el-icon>
                <Edit />
              </el-icon>
            </el-button>
          </DeviceSettingPopover>
        </div>
      </div>
      <!-- 限远 -->
      <div class="control-setting-item">
        <div class="control-setting-item-left">
          <div class="item-label">
            {{ deviceSetting[DeviceSettingKeyEnum.DISTANCE_LIMIT_SET].label }}
            <el-tooltip
v-if="getDeviceSettingTooltip(DeviceSettingKeyEnum.DISTANCE_LIMIT_SET)"
              :content="getDeviceSettingTooltip(DeviceSettingKeyEnum.DISTANCE_LIMIT_SET)" placement="top"
              effect="light">
              <el-icon class="info-icon">
                <InfoFilled />
              </el-icon>
            </el-tooltip>
          </div>
          <div class="item-status">
            {{ deviceSetting[DeviceSettingKeyEnum.DISTANCE_LIMIT_SET].value }}
          </div>
        </div>
        <div class="control-setting-item-right">
          <DeviceSettingPopover
:width="240" :visible="deviceSetting[DeviceSettingKeyEnum.DISTANCE_LIMIT_SET].popConfirm.visible
            " :loading="deviceSetting[DeviceSettingKeyEnum.DISTANCE_LIMIT_SET].popConfirm.loading
              " @confirm="
              onConfirm(deviceSetting[DeviceSettingKeyEnum.DISTANCE_LIMIT_SET].settingKey)
              " @cancel="
              onCancel(deviceSetting[DeviceSettingKeyEnum.DISTANCE_LIMIT_SET].settingKey)
              ">
            <template #formContent>
              <div class="form-content">
                <span class="form-label" style="margin-right: 8px">{{
                  deviceSetting[DeviceSettingKeyEnum.DISTANCE_LIMIT_SET].label
                }}:</span>
                <el-switch
style="margin-right: 10px" active-text="开" inactive-text="关"
                  v-model="deviceSettingFormModel.distanceLimitStatus.state" />
                <el-input-number
v-if="deviceSettingFormModel.distanceLimitStatus.state"
                  v-model="deviceSettingFormModel.distanceLimitStatus.distanceLimit" :min="15" :max="8000" />
                <span
v-if="deviceSettingFormModel.distanceLimitStatus.state" class="unit"
                  style="margin-left: 8px">m</span>
              </div>
            </template>
            <el-button
:disabled="btnDisabled" type="primary" link class="edit-btn" @click="
              onShowPopConfirm(
                deviceSetting[DeviceSettingKeyEnum.DISTANCE_LIMIT_SET].settingKey
              )
              ">
              <el-icon>
                <Edit />
              </el-icon>
            </el-button>
          </DeviceSettingPopover>
        </div>
      </div>
      <!-- 水平避障 -->
      <div class="control-setting-item">
        <div class="control-setting-item-left">
          <div class="item-label">
            {{ deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_HORIZON].label }}
            <el-tooltip
v-if="
              getDeviceSettingTooltip(DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_HORIZON)
            " :content="getDeviceSettingTooltip(DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_HORIZON)
                " placement="top" effect="light">
              <el-icon class="info-icon">
                <InfoFilled />
              </el-icon>
            </el-tooltip>
          </div>
          <div class="item-status">
            {{ deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_HORIZON].value }}
          </div>
        </div>
        <div class="control-setting-item-right">
          <DeviceSettingPopover
:width="240" :visible="deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_HORIZON].popConfirm
              .visible
            " :loading="deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_HORIZON].popConfirm
                .loading
              " @confirm="
              onConfirm(
                deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_HORIZON].settingKey
              )
              " @cancel="
              onCancel(
                deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_HORIZON].settingKey
              )
              ">
            <template #formContent>
              <div class="form-content">
                <span class="form-label" style="margin-right: 8px">{{
                  deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_HORIZON].label
                }}:</span>
                <el-switch
active-text="开" inactive-text="关"
                  v-model="deviceSettingFormModel.obstacleAvoidanceHorizon" />
              </div>
            </template>
            <el-button
:disabled="btnDisabled" type="primary" link class="edit-btn" @click="
              onShowPopConfirm(
                deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_HORIZON]
                  .settingKey
              )
              ">
              <el-icon>
                <Edit />
              </el-icon>
            </el-button>
          </DeviceSettingPopover>
        </div>
      </div>
      <!-- 上视避障 -->
      <div class="control-setting-item">
        <div class="control-setting-item-left">
          <div class="item-label">
            {{ deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_UPSIDE].label }}
            <el-tooltip
v-if="
              getDeviceSettingTooltip(DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_UPSIDE)
            " :content="getDeviceSettingTooltip(DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_UPSIDE)
                " placement="top" effect="light">
              <el-icon class="info-icon">
                <InfoFilled />
              </el-icon>
            </el-tooltip>
          </div>
          <div class="item-status">
            {{ deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_UPSIDE].value }}
          </div>
        </div>
        <div class="control-setting-item-right">
          <DeviceSettingPopover
:width="240" :visible="deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_UPSIDE].popConfirm
              .visible
            " :loading="deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_UPSIDE].popConfirm
                .loading
              " @confirm="
              onConfirm(
                deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_UPSIDE].settingKey
              )
              " @cancel="
              onCancel(
                deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_UPSIDE].settingKey
              )
              ">
            <template #formContent>
              <div class="form-content">
                <span class="form-label" style="margin-right: 8px">{{
                  deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_UPSIDE].label
                }}:</span>
                <el-switch active-text="开" inactive-text="关" v-model="deviceSettingFormModel.obstacleAvoidanceUpside" />
              </div>
            </template>
            <el-button
:disabled="btnDisabled" type="primary" link class="edit-btn" @click="
              onShowPopConfirm(
                deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_UPSIDE].settingKey
              )
              ">
              <el-icon>
                <Edit />
              </el-icon>
            </el-button>
          </DeviceSettingPopover>
        </div>
      </div>
      <!-- 下视避障 -->
      <div class="control-setting-item">
        <div class="control-setting-item-left">
          <div class="item-label">
            {{ deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_DOWNSIDE].label }}
            <el-tooltip
v-if="
              getDeviceSettingTooltip(DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_DOWNSIDE)
            " :content="getDeviceSettingTooltip(DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_DOWNSIDE)
                " placement="top" effect="light">
              <el-icon class="info-icon">
                <InfoFilled />
              </el-icon>
            </el-tooltip>
          </div>
          <div class="item-status">
            {{ deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_DOWNSIDE].value }}
          </div>
        </div>
        <div class="control-setting-item-right">
          <DeviceSettingPopover
:width="240" :visible="deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_DOWNSIDE].popConfirm
              .visible
            " :loading="deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_DOWNSIDE].popConfirm
                .loading
              " @confirm="
              onConfirm(
                deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_DOWNSIDE].settingKey
              )
              " @cancel="
              onCancel(
                deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_DOWNSIDE].settingKey
              )
              ">
            <template #formContent>
              <div class="form-content">
                <span class="form-label" style="margin-right: 8px">{{
                  deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_DOWNSIDE].label
                }}:</span>
                <el-switch
active-text="开" inactive-text="关"
                  v-model="deviceSettingFormModel.obstacleAvoidanceDownside" />
              </div>
            </template>
            <el-button
:disabled="btnDisabled" type="primary" link class="edit-btn" @click="
              onShowPopConfirm(
                deviceSetting[DeviceSettingKeyEnum.OBSTACLE_AVOIDANCE_DOWNSIDE]
                  .settingKey
              )
              ">
              <el-icon>
                <Edit />
              </el-icon>
            </el-button>
          </DeviceSettingPopover>
        </div>
      </div>
      <!-- 备降转移高（只读） -->
      <div class="control-setting-item">
        <div class="control-setting-item-left">
          <div class="item-label">
            {{ deviceSetting[DeviceSettingKeyEnum.ALTERNATE_LAND_HEIGHT].label }}
            <el-tooltip
v-if="getDeviceSettingTooltip(DeviceSettingKeyEnum.ALTERNATE_LAND_HEIGHT)" :content="getDeviceSettingTooltip(DeviceSettingKeyEnum.ALTERNATE_LAND_HEIGHT)
              " placement="top" effect="light">
              <el-icon class="info-icon">
                <InfoFilled />
              </el-icon>
            </el-tooltip>
          </div>
          <div class="item-status">
            {{ deviceSetting[DeviceSettingKeyEnum.ALTERNATE_LAND_HEIGHT].value }}
          </div>
        </div>
        <div class="control-setting-item-right">
          <!-- 备降转移高不可编辑，不显示编辑按钮 -->
        </div>
      </div>
      <!-- 返航预留电量（只读） -->
      <div class="control-setting-item">
        <div class="control-setting-item-left">
          <div class="item-label">
            {{ deviceSetting[DeviceSettingKeyEnum.REMAINING_POWER_FOR_RETURN_HOME].label }}
            <el-tooltip
v-if="getDeviceSettingTooltip(DeviceSettingKeyEnum.REMAINING_POWER_FOR_RETURN_HOME)" :content="getDeviceSettingTooltip(DeviceSettingKeyEnum.REMAINING_POWER_FOR_RETURN_HOME)
              " placement="top" effect="light">
              <el-icon class="info-icon">
                <InfoFilled />
              </el-icon>
            </el-tooltip>
          </div>
          <div class="item-status">
            {{ deviceSetting[DeviceSettingKeyEnum.REMAINING_POWER_FOR_RETURN_HOME].value }}
          </div>
        </div>
        <div class="control-setting-item-right">
          <DeviceSettingPopover
:width="240" :visible="deviceSetting[DeviceSettingKeyEnum.REMAINING_POWER_FOR_RETURN_HOME].popConfirm.visible
            " :loading="deviceSetting[DeviceSettingKeyEnum.REMAINING_POWER_FOR_RETURN_HOME].popConfirm.loading
              " @confirm="
              onConfirm(deviceSetting[DeviceSettingKeyEnum.REMAINING_POWER_FOR_RETURN_HOME].settingKey)
              " @cancel="
              onCancel(deviceSetting[DeviceSettingKeyEnum.REMAINING_POWER_FOR_RETURN_HOME].settingKey)
              ">
            <template #formContent>
              <div class="form-content">
                <span class="form-label" style="margin-right: 8px">{{
                  deviceSetting[DeviceSettingKeyEnum.REMAINING_POWER_FOR_RETURN_HOME].label }}:</span>
                <el-input-number v-model="deviceSettingFormModel.remainingPowerForReturnHome" :min="10" :max="70" />
                %
              </div>
            </template>
            <el-button
:disabled="btnDisabled" type="primary" link class="edit-btn" @click="
              onShowPopConfirm(
                deviceSetting[DeviceSettingKeyEnum.REMAINING_POWER_FOR_RETURN_HOME].settingKey
              )
              ">
              <el-icon>
                <Edit />
              </el-icon>
            </el-button>
          </DeviceSettingPopover>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import { DeviceInfoType } from "@/types/device";
import { useDockStore } from "@/store/modules/dock/useDockStore";
import { cloneDeep } from "lodash";
import {
  initDeviceSetting,
  initDeviceSettingFormModel,
  DeviceSettingKeyEnum,
} from "@/types/device-setting";
import {
  updateDeviceSettingInfoByOsd,
  updateDeviceSettingFormModelByOsd,
} from "@/utils/device-setting";
import { useDeviceSetting } from "./use-device-setting";
import DeviceSettingPopover from "./DeviceSettingPopover.vue";
import { Edit, InfoFilled } from "@element-plus/icons-vue";

const props = defineProps<{
  sn: string;
  deviceInfo: DeviceInfoType;
}>();

const dockStore = useDockStore();
const deviceSetting = ref(cloneDeep(initDeviceSetting));
const deviceSettingFormModelFromOsd = ref(cloneDeep(initDeviceSettingFormModel));
const deviceSettingFormModel = ref(cloneDeep(initDeviceSettingFormModel)); // 真实使用的formModel

const btnDisabled = ref(true);
const btnTitle = ref(btnDisabled.value ? "飞行器已关机或未连接，无法操作" : "");
// 根据设备osd信息更新信息
watch(
  () => props.deviceInfo,
  (value) => {
    console.log("deviceInfo=========>", value.device);
    btnDisabled.value = value.dock?.basicOsd?.subDevice?.deviceOnlineStatus
      ? false
      : true || true;
    // console.log(
    //   "btnDisabled.value",
    //   btnDisabled.value,
    //   value.dock?.basicOsd?.subDevice?.deviceOnlineStatus
    // );
    updateDeviceSettingInfoByOsd(deviceSetting.value, value);
    updateDeviceSettingFormModelByOsd(deviceSettingFormModelFromOsd.value, value);
    // console.log('deviceInfo', value)
  },
  {
    immediate: true,
    deep: true,
  }
);

// 获取设备设置属性说明
const getDeviceSettingTooltip = (settingKey: string): string => {
  const tooltips: Record<string, string> = {
    nightLightsState:
      "飞行器夜航灯用于夜间飞行时提供照明，确保飞行安全。开启后飞行器会在夜间自动点亮灯光。",
    heightLimit:
      "限高是约束飞行器相对机场的最大作业高度，限高范围（20 - 1500m）。设置合理的限高可以确保飞行器在安全高度范围内作业。",
    distanceLimitStatus:
      "限远（15 - 8000m）是约束飞行器相对机场的最大作业距离。开启限远功能后可以防止飞行器飞离控制范围。",
    obstacleAvoidanceHorizon:
      "水平避障功能可以检测飞行器前方的障碍物并自动规避，确保飞行安全。建议在复杂环境中开启此功能。",
    obstacleAvoidanceUpside:
      "上视避障功能可以检测飞行器上方的障碍物，如树枝、电线等，防止飞行器与上方障碍物碰撞。",
    obstacleAvoidanceDownside:
      "下视避障功能可以检测飞行器下方的障碍物，确保在低空飞行或降落时的安全。",
    alternateLandHeight:
      "备降转移高是飞行器在遇到障碍物时自动转移的安全高度。当飞行器检测到前方有障碍物时，会自动上升到该高度进行避障。",
    remainingPowerForReturnHome:
      "返航预留电量是飞行器自动返航时保留的最低电量。当电量低于此值时，飞行器会自动启动返航程序，确保有足够电量安全返回。",
  };
  return tooltips[settingKey] || "";
};

function onShowPopConfirm(settingKey: DeviceSettingKeyEnum) {
  deviceSetting.value[settingKey].popConfirm.visible = true;
  deviceSettingFormModel.value = cloneDeep(deviceSettingFormModelFromOsd.value);
}

function onCancel(settingKey: DeviceSettingKeyEnum) {
  deviceSetting.value[settingKey].popConfirm.visible = false;
}

async function onConfirm(settingKey: DeviceSettingKeyEnum) {
  deviceSetting.value[settingKey].popConfirm.loading = true;
  const body = genDevicePropsBySettingKey(settingKey, deviceSettingFormModel.value);
  await setDeviceProps(props.sn, body);
  deviceSetting.value[settingKey].popConfirm.loading = false;
  deviceSetting.value[settingKey].popConfirm.visible = false;
}

// 更新设备属性
const { genDevicePropsBySettingKey, setDeviceProps } = useDeviceSetting();
</script>

<style lang="scss" scoped>
.device-setting-wrapper {
  .device-setting-box {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;

    .control-setting-item {
      display: flex;
      padding: 12px 16px;
      background: #f8f9fa;
      border: 1px solid #f8f9fa;
      border-radius: 6px;
      align-items: center;
      justify-content: space-between;
      transition: all 0.3s ease;
      gap: 8px;

      &:hover {
        border-color: #15803d;
        box-shadow: 0 2px 8px rgb(0 0 0 / 10%);
      }

      .control-setting-item-left {
        display: flex;
        flex-direction: row;
        flex: 1;
        justify-content: space-between;
        align-items: center;

        .item-label {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 4px;
          font-size: 14px;
          font-weight: 600;
          color: #666;
        }

        .item-status {
          font-size: 14px;
          font-weight: bold;
          color: #333;
        }
      }

      .control-setting-item-right {
        a {
          font-size: 14px;
          color: #1890ff;
          text-decoration: none;
          cursor: pointer;

          &:hover {
            color: #40a9ff;
            text-decoration: underline;
          }
        }
      }
    }
  }
}

@media (width <=768px) {
  .device-setting-box {
    grid-template-columns: 1fr;
  }
}
</style>
