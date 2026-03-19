<template>
  <div class="dock-info-module">
    <!-- 第一行：标题状态栏 -->
    <div class="header-section">
      <div class="device-type">机场</div>
      <div class="status-divider">|</div>
      <div class="online-status">
        <el-tag v-if="DJIDockInfo?.basicOsd?.modeCode" :type="formatModeCodeTypeColor(DJIDockInfo?.basicOsd?.modeCode)">{{ formatModeCode(DJIDockInfo?.basicOsd?.modeCode) || '离线' }}</el-tag>
        <el-tag v-else type="info">离线</el-tag>
      </div>
      <div class="status-divider">|</div>
      <div class="hms-log">
        <el-tooltip content="24小时HMS日志" placement="top">
          <div class="hms-badge" @click="handleHmsClick">
            <el-badge :value="hmsCount > 0 ? hmsCount : ''" :max="99">
              <span>{{
                hmsCount > 0 ? `最新HMS: ${latestHmsMessage}` : "当前正常"
              }}</span>
            </el-badge>
          </div>
        </el-tooltip>
      </div>
    </div>

    <!-- 第二行：内容区域 -->
    <div class="content-section">
      <!-- 左侧：设备基本信息 -->
      <div class="left-section">
        <div class="device-image">
          <img :src="dockImage" alt="机场设备" class="device-img" />
        </div>
        <div class="device-subtype">{{ dockBaseInfo.typeDict || "--" }}</div>
        <div class="firmware-version">
          固件版本：{{ dockBaseInfo.firmwareVersion || "--" }}
        </div>
        <div class="device-name">{{ dockBaseInfo.deviceName || "--" }}</div>
        <div class="device-sn">
          SN: {{ dockBaseInfo.deviceSn || "--" }}
          <el-icon class="copy-icon" @click="copySn">
            <DocumentCopy />
          </el-icon>
        </div>
        <div class="maintenance-section">
          <div class="maintenance-item" @click="handleMaintenanceClick">
            <span class="font-bold">保养服务</span>
            <el-popover
              placement="top"
              trigger="hover"
            >
              <template #reference>
                <span class="maintenance-status" :class="{ overdue: isMaintenanceOverdue }">
                  {{ maintenanceStatusText }}
                </span>
              </template>
              <div class="popover-content">
                <div class="popover-item" v-if="props.dockBaseInfo?.maintenanceInfoVO?.dockMaintenanceInfoVO?.dockRegularMaintenanceExpire">
                  <span class="popover-value">常规保养超期：{{ props.dockBaseInfo?.maintenanceInfoVO?.dockMaintenanceInfoVO?.dockRegularMaintenanceExpireDays }}天</span>
                </div>
                <div class="popover-item" v-else>
                  <span class="popover-value">常规保养剩余：{{ props.dockBaseInfo?.maintenanceInfoVO?.dockMaintenanceInfoVO?.dockRegularMaintenanceRemainDaysStr }}</span>
                </div>
                <div class="popover-item" v-if="props.dockBaseInfo?.maintenanceInfoVO?.dockMaintenanceInfoVO?.dockBasicMaintenanceExpire">
                  <span class="popover-value">基础保养超期：{{ props.dockBaseInfo?.maintenanceInfoVO?.dockMaintenanceInfoVO?.dockBasicMaintenanceExpireDays }}天</span>
                </div>
                <div class="popover-item" v-else>
                  <span class="popover-value">基础保养剩余：{{ props.dockBaseInfo?.maintenanceInfoVO?.dockMaintenanceInfoVO?.dockBasicMaintenanceRemainDaysStr }}</span>
                </div>
                <!-- <div class="popover-item" v-if="props.dockBaseInfo.maintenanceInfoVO.dockMaintenanceInfoVO.osdDroneMaintainStatus">
                  <span class="popover-value">保养记录：{{ props.dockBaseInfo.maintenanceInfoVO.dockMaintenanceInfoVO.osdDroneMaintainStatus }}</span>
                </div> -->
              </div>
            </el-popover>
          </div>
        </div>

        <div class="industry-care-section">
          <div class="industry-care-item" @click="handleIndustryCareClick">
            <span class="font-bold">行业无忧</span>
            
            <div v-if="isIndustryCareBound" class="care-date">
              到期：{{ props.dockBaseInfo?.maintenanceInfoVO?.dockMaintenanceInfoVO?.industryWorryDate }}
            </div>
            <span v-else class="care-status" :class="{ bound: isIndustryCareBound }">
              {{ isIndustryCareBound ? "已绑定" : "未绑定" }}
            </span>
          </div>
        </div>
      </div>

      <!-- 右侧：设备属性 -->
      <div class="right-section">
        <div class="properties-grid">
          <div
          class="property-item"
          v-for="property in dockProperties"
          :key="property.key"
        >
          <!-- 标定状态Popover -->
          <el-popover
            v-if="property.key === 'calibration' 
            && DJIDockInfo?.basicOsd?.positionState?.calibration"
            placement="top"
            :width="200"
            trigger="hover"
          >
            <template #reference>
              <div class="property-value">{{ DJIDockInfo?.basicOsd?.positionState?.calibration ? '已标定' : '未标定' }}</div>
            </template>
            <div class="popover-content">
              <div class="popover-title">标定信息</div>
              <div class="popover-item">
                <span class="popover-label">经度:</span>
                <span class="popover-value">{{ formatCoordinate(DJIDockInfo?.basicOsd?.longitude) }}</span>
              </div>
              <div class="popover-item">
                <span class="popover-label">纬度:</span>
                <span class="popover-value">{{ formatCoordinate(DJIDockInfo?.basicOsd?.latitude) }}</span>
              </div>
              <div class="popover-item">
                <span class="popover-label">高度:</span>
                <span class="popover-value">{{ DJIDockInfo?.basicOsd?.height || 0 }}米</span>
              </div>
            </div>
          </el-popover> 
          
          <!-- 备降点Popover -->
           <el-popover
            v-else-if="property.key === 'alternateLandPoint' && DJIDockInfo?.basicOsd?.alternateLandPoint?.configured"
            placement="top"
            :width="200"
            trigger="hover"
          >
            <template #reference>
              <div class="property-value">{{ property.value }}</div>
            </template>
            <div class="popover-content">
              <div class="popover-title">备降点信息</div>
              <div class="popover-item">
                <span class="popover-label">经度:</span>
                <span class="popover-value">{{ formatCoordinate(DJIDockInfo?.basicOsd?.alternateLandPoint?.longitude) }}</span>
              </div>
              <div class="popover-item">
                <span class="popover-label">纬度:</span>
                <span class="popover-value">{{ formatCoordinate(DJIDockInfo?.basicOsd?.alternateLandPoint?.latitude) }}</span>
              </div>
              <div class="popover-item">
                <span class="popover-label">转移高度:</span>
                <span class="popover-value">{{ DJIDockInfo?.basicOsd?.alternateLandPoint?.safeLandHeight || 0 }}米</span>
              </div>
            </div>
          </el-popover>
          
          <!-- 其他属性 -->
          <div v-else class="property-value">{{ property.value }}</div>
          <div class="property-label">{{ property.label }}</div>
        </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { DocumentCopy } from "@element-plus/icons-vue";
import { EAirConditionerState } from "@/types/enums";
import { NetworkStateTypeEnum, DeviceImageMap } from "@/types/device";

import { DeviceApi, DeviceVO } from "@/api/tongbei/device";
import { DICT_TYPE, getIntDictOptions, getStrDictOptions } from "@/utils/dict";
import {
  formatRainfall,
  formatWindSpeed,
  formatWindDirection,
  formatModeCode,
  formatSignalQuality,
  formatCoordinate,
  formatAccTime,
  formatModeCodeTypeColor,
} from "@/utils/dock-info-format";

import EventBus from "@/event-bus";
import { useDockStore } from '@/store/modules/dock/useDockStore'
import dock3 from "@/assets/imgs/images/dock/dock3.png";


const store = useDockStore()
// 机场图片映射 - 直接使用 DeviceImageMap 返回的图片资源
const getDeviceImage = (typeDict?: string) => {
  console.log("typeDict:", typeDict);
  return typeDict && DeviceImageMap[typeDict] ? DeviceImageMap[typeDict] : dock3;
};

const dockImage = computed(() => getDeviceImage(props.dockBaseInfo.typeDict));

const props = defineProps<{
  dockBaseInfo: DeviceVO;
}>();

const emit = defineEmits<{
  hmsClick: [];
  maintenanceClick: [];
  industryCareClick: [];
}>();

// HMS相关数据
const hmsCount = ref(0);
const latestHmsMessage = ref("");

// 保养状态计算
const isMaintenanceOverdue = computed(() => {
  const maintenanceInfo = props.dockBaseInfo?.maintenanceInfoVO?.dockMaintenanceInfoVO;
  // 只要基础保养或常规保养任一超期，就显示已超期
  return maintenanceInfo?.dockBasicMaintenanceExpire || maintenanceInfo?.dockRegularMaintenanceExpire;
});

// 保养状态文本
const maintenanceStatusText = computed(() => {
  const maintenanceInfo = props.dockBaseInfo?.maintenanceInfoVO?.dockMaintenanceInfoVO;
  if (maintenanceInfo?.dockBasicMaintenanceExpire || maintenanceInfo?.dockRegularMaintenanceExpire) {
    return "已超期";
  } else {
    return "正常";
  }
});

// 行业无忧状态
const isIndustryCareBound = computed(() => {
  return !!props.dockBaseInfo?.maintenanceInfoVO?.dockMaintenanceInfoVO?.industryWorryDate;
});

// 计算机场属性
const dockProperties = computed(() => {
  return [
    {
      key: "accTime",
      label: "累计运行时长",
      value: formatAccTime(DJIDockInfo.value?.workOsd?.accTime || 0),
    },
    {
      key: "jobNumber",
      label: "作业架次",
      value: `${DJIDockInfo.value?.workOsd?.jobNumber || 0} 次`,
    },
    {
      key: "gpsNumber",
      label: "机场搜星",
      value: `${DJIDockInfo.value?.basicOsd?.positionState?.rtkNumber || 0} 颗`,
    },
    {
      key: "calibration",
      label: "标定状态",
      value: DJIDockInfo.value?.basicOsd?.positionState?.calibration ? "已标定" : "未标定",
    },
    {
      key: "networkType",
      label: "网络",
      value:
        NetworkStateTypeEnum[DJIDockInfo.value?.basicOsd?.networkState?.type || 2] ==
        NetworkStateTypeEnum.ETHERNET
          ? "以太网"
          : "4G",
    },
    {
      key: "alternateLandPoint",
      label: "备降点",
      value: DJIDockInfo.value?.basicOsd?.alternateLandPoint?.configured ? "已设置" : "未设置",
    },
    {
      key: "airConditionerState",
      label: "空调状态",
      value:
        EAirConditionerState[DJIDockInfo.value?.basicOsd?.airConditioner?.airConditionerState || 0] ||
        "关闭",
    },
    {
      key: "batterySwitch",
      label: "蓄电池开关",
      value: DJIDockInfo.value?.workOsd?.backupBattery?.switch == 1 ? "开启" : "关闭",
    },
    {
      key: "batteryVoltage",
      label: "蓄电池电压",
      value: `${((DJIDockInfo.value?.workOsd?.backupBattery?.voltage || 0) / 1000).toFixed(1)}V`,
    },
    {
      key: "batteryTemperature",
      label: "蓄电池温度",
      value: `${DJIDockInfo.value?.workOsd?.backupBattery?.temperature || 0}℃`,
    },
    {
      key: "temperature",
      label: "舱内温度",
      value: `${DJIDockInfo.value?.basicOsd?.temperature || 0}℃`,
    },
    {
      key: "humidity",
      label: "舱内湿度",
      value: `${DJIDockInfo.value?.basicOsd?.humidity || 0}%`,
    },
    {
      key: "environmentTemperature",
      label: "舱外温度",
      value: `${DJIDockInfo.value?.basicOsd?.environmentTemperature || 0}℃`,
    },
    {
      key: "rainfall",
      label: "雨量",
      value: formatRainfall(DJIDockInfo.value?.basicOsd?.rainfall) || "无雨",
    },
    {
      key: "windSpeed",
      label: "风速",
      value: `${DJIDockInfo.value?.basicOsd?.windSpeed || 0} m/s`,
    },
  ];
});



// 事件处理
const handleHmsClick = () => {
  emit("hmsClick");
};

const handleMaintenanceClick = () => {
  emit("maintenanceClick");
};

const handleIndustryCareClick = () => {
  emit("industryCareClick");
};

// 复制SN
const copySn = async () => {
  const sn = props.dockBaseInfo.deviceSn;
  if (!sn) {
    ElMessage.warning("SN为空，无法复制");
    return;
  }
  
  try {
    await navigator.clipboard.writeText(sn);
    ElMessage.success("SN已复制到剪贴板");
  } catch (err) {
    console.error("复制失败:", err);
    ElMessage.error("复制失败，请手动复制");
  }
};


const DJIDockInfo = computed(() => store.deviceState.dockInfo[props.dockBaseInfo.deviceSn])


// 模拟加载HMS数据
onMounted(() => {
  // 模拟加载HMS数据
  hmsCount.value = 0; // 模拟无HMS日志
  latestHmsMessage.value = "";
});

// 组件卸载时移除监听
onUnmounted(() => {
});
</script>

<style scoped lang="scss">

@media (width <= 1200px) {
  .properties-grid .property-item {
    width: calc(33.333% - 12px);
  }
}

@media (width <= 768px) {
  .content-section {
    flex-direction: column;
  }

  .left-section {
    width: 100%;
  }

  .properties-grid .property-item {
    width: calc(50% - 12px);
  }
}

.dock-info-module {
  max-height: 400px;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgb(0 0 0 / 10%);
}

.header-section {
  display: flex;
  padding-bottom: 8px;
  margin-bottom: 16px;
  border-bottom: 1px solid #e8e8e8;
  align-items: center;

  .device-type {
    font-size: 14px;
    font-weight: bold;
    color: #333;
  }

  .status-divider {
    margin: 0 8px;
    color: #ccc;
  }

  .online-status {
    padding: 4px 8px;
    font-size: 12px;
    border-radius: 4px;

    &.online {
      color: #1890ff;
      background: #f0f9ff;
    }

    &.offline {
      color: #ff4d4f;
      background: #fff2f0;
    }
  }

  .hms-log {
    margin-left: auto;
    font-size: 12px;

    .hms-badge {
      cursor: pointer;

      :deep(.el-badge__content) {
        background: #ff4d4f;
      }
    }
  }
}

.content-section {
  display: flex;
  gap: 16px;
}

.left-section {
  display: flex;
  width: 30%;
  text-align: center;
  flex-direction: column;
  align-items: center;

  .device-image {
    margin-bottom: 12px;

    .device-img {
      width: 100px;
      height: 100px;
      object-fit: contain;
    }
  }

  .device-subtype {
    margin-bottom: 6px;
    font-size: 16px;
    font-weight: bold;
    color: #333;
  }

  .firmware-version {
    margin-bottom: 6px;
    font-size: 12px;
    color: #666;
  }

  .device-name {
    margin-bottom: 6px;
    font-size: 14px;
    color: #333;
  }

  .device-sn {
    display: flex;
    margin-bottom: 16px;
    font-size: 12px;
    color: #999;
    align-items: center;
    gap: 4px;

    .copy-icon {
      color: #15803d;
      cursor: pointer;
      transition: color 0.3s;

      &:hover {
        color: #389e0d;
      }
    }
  }

  .maintenance-section,
  .industry-care-section {
    width: 100%;
    margin-bottom: 12px;

    .maintenance-item,
    .industry-care-item {
      display: flex;
      padding: 6px 10px;
      font-size: 12px;
      cursor: pointer;
      background: #f5f5f5;
      border-radius: 4px;
      transition: background 0.3s;
      justify-content: space-between;
      align-items: center;

      &:hover {
        background: #e8e8e8;
      }

      .maintenance-status.overdue {
        font-weight: bold;
        color: #f90;
      }

      .care-status.bound {
        font-weight: bold;
        color: #52c41a;
      }
    }
  }
}

.right-section {
  flex: 1;

  .properties-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;

    .property-item {
      width: calc(25% - 6px);
      padding: 6px 4px;
      text-align: center;
      background: #f8f9fa;
      border-radius: 6px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;

      .property-value {
        margin-bottom: 4px;
        font-size: 14px;
        font-weight: bold;
        color: #333;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
        cursor: pointer;
        
        &:hover {
          color: #1890ff;
        }
      }

      .property-label {
        font-size: 12px;
        color: #666;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
      }
    }
  }
}

/* Popover样式 */
.popover-content {
  .popover-title {
    margin-bottom: 8px;
    font-size: 14px;
    font-weight: bold;
    color: #333;
    text-align: center;
  }
  
  .popover-item {
    display: flex;
    justify-content: space-between;
    margin-bottom: 6px;
    font-size: 12px;
    
    .popover-label {
      font-weight: normal;
      color: #666;
    }
    
    .popover-value {
      font-weight: bold;
      color: #333;
    }
  }
}
</style>
