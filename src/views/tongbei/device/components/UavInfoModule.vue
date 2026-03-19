<template>
  <div class="uav-info-module">
    <!-- 第一行：标题状态栏 -->
    <div class="header-section">
      <div class="device-type">无人机</div>
      <div class="status-divider">|</div>
  

      <div class="online-status">
        <el-tag v-if="DJIUavInfo?.modeCode" :type="formatModeCodeTypeColor(DJIUavInfo?.modeCode)">{{ formatModeCode(DJIUavInfo?.modeCode) || '离线' }}</el-tag>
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
          <img :src="uavImage" alt="无人机设备" class="device-img" />
        </div>
        <div class="device-subtype">{{ uavInfo.typeDict || "--" }}</div>
        <div class="firmware-version">
          固件版本：{{ uavInfo.firmwareVersion || "--" }}
        </div>
        <div class="device-name">{{ uavInfo.deviceName || "--" }}</div>
        <div class="device-sn">
          SN: {{ uavInfo.deviceSn || "--" }}
          <el-icon class="copy-icon" @click="copySn">
            <DocumentCopy />
          </el-icon>
        </div>

        <div class="maintenance-section">
          <div class="maintenance-item" @click="handleMaintenanceClick">
            <span class="font-bold">保养服务</span>
            <el-popover
              placement="top"
              width="200"
              trigger="hover"
            >
              <template #reference>
                <span class="maintenance-status" :class="{ overdue: isMaintenanceOverdue }">
                  {{ maintenanceStatusText }}
                </span>
              </template>
              <div class="popover-content">
                <div class="popover-item" v-if="props.dockBaseInfo?.maintenanceInfoVO?.deviceMaintenanceInfoVO?.deviceRegularMaintenanceExpire">
                  <span class="popover-value">常规保养超期：{{ props.dockBaseInfo?.maintenanceInfoVO?.deviceMaintenanceInfoVO?.deviceRegularMaintenanceExpireDays }}天</span>
                </div>
                <div class="popover-item" v-else>
                  <span class="popover-value">常规保养剩余：{{ props.dockBaseInfo?.maintenanceInfoVO?.deviceMaintenanceInfoVO?.deviceRegularMaintenanceRemainDaysStr }}</span>
                </div>
                <div class="popover-item" v-if="props.dockBaseInfo?.maintenanceInfoVO?.deviceMaintenanceInfoVO?.deviceDeepMaintenanceExpire">
                  <span class="popover-value">深度保养超期：{{ props.dockBaseInfo?.maintenanceInfoVO?.deviceMaintenanceInfoVO?.deviceDeepMaintenanceExpireDays }}天</span>
                </div>
                <div class="popover-item" v-else>
                  <span class="popover-value">深度保养剩余：{{ props.dockBaseInfo?.maintenanceInfoVO?.deviceMaintenanceInfoVO?.deviceDeepMaintenanceRemainDaysStr }}</span>
                </div>
                <!-- <div class="popover-item" v-if="props.dockBaseInfo.maintenanceInfoVO.deviceMaintenanceInfoVO.osdDroneMaintainStatus">
                  <span class="popover-value">保养记录：{{ props.dockBaseInfo.maintenanceInfoVO.deviceMaintenanceInfoVO.osdDroneMaintainStatus }}</span>
                </div> -->
              </div>
            </el-popover>
          </div>
        </div>

        <div class="industry-care-section">
          <div class="industry-care-item" @click="handleIndustryCareClick">
            <span class="font-bold">行业无忧</span>
            
            <div v-if="isIndustryCareBound" class="care-date">
              到期：{{ props.dockBaseInfo?.maintenanceInfoVO?.deviceMaintenanceInfoVO?.industryWorryDate }}
            </div>
            <div v-else class="care-status" :class="{ bound: isIndustryCareBound }">
              <span class="font-bold">未绑定</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧：设备属性 -->
      <div class="right-section">
        <!-- 第一行：基本信息 -->
        <div class="properties-row">
          <div
            class="property-item"
            v-for="property in basicProperties"
            :key="property.key"
          >
            <div class="property-value">{{ property.value }}</div>
            <div class="property-label">{{ property.label }}</div>
          </div>
        </div>

        <!-- 第二行：电池信息 -->
        <div class="properties-row battery-section" :class="batteryLoopLevelClass">
          <div class="property-item" :style="{ backgroundColor: batteryLoopLevelColor }">
            <div class="property-value">电池</div>
            <div class="property-label"></div>
          </div>
          <div
            class="property-item"
            v-for="property in batteryProperties"
            :key="property.key"
            :style="{ backgroundColor: batteryLoopLevelColor }"
          >
            <div class="property-value">
              {{ property.value }}
            </div>
            <div class="property-label">
              {{ property.label }}
              <el-tooltip
                v-if="
                  property.key === 'loopTimes' &&
                  property.description &&
                  property.level !== 'normal'
                "
                :content="property.description"
                placement="top"
              >
                <el-icon class="info-icon"><InfoFilled /></el-icon>
              </el-tooltip>
            </div>
          </div>
        </div>

        <!-- 第三行：可编辑属性 -->
        <DeviceSettingBox :sn="props.dockBaseInfo.deviceSn" :deviceInfo="DJIDeviceInfo" />
      </div>
    </div>

    
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { Edit, InfoFilled, DocumentCopy } from "@element-plus/icons-vue";
import {
  formatRainfall,
  formatWindSpeed,
  formatWindDirection,
  formatModeCode,
  formatSignalQuality,
  formatCoordinate,
  formatAccTime,
  formatModeCodeTypeColor,
  formatFlightTime,
} from "@/utils/dock-info-format";
import { DeviceApi, DeviceVO } from "@/api/tongbei/device";
import DeviceSettingBox from "@/components/g-map/DeviceSettingBox.vue";

import { useDockStore } from "@/store/modules/dock/useDockStore";
import { DeviceImageMap, DEVICE_MODEL_KEY } from "@/types/device";
import m4td from "@/assets/imgs/images/dock/m4td.png";

const store = useDockStore();

const props = defineProps<{
  uavInfo: DeviceVO;
  dockBaseInfo: DeviceVO;
}>();

const emit = defineEmits<{
  hmsClick: [];
  maintenanceClick: [];
  industryCareClick: [];
}>();

// 使用ref来存储设备信息，避免computed缓存问题
const DJIDockInfo = ref({});
const DJIUavInfo = ref({});

// 监听props变化，及时更新设备信息
const updateDeviceInfo = () => {
  if (props.dockBaseInfo?.deviceSn) {
    DJIDockInfo.value = store.deviceState.dockInfo[props.dockBaseInfo.deviceSn] || {};
  } else {
    DJIDockInfo.value = {};
  }
  
  const uavSn = props.uavInfo?.deviceSn || props.dockBaseInfo?.childSn;
  if (uavSn) {
    DJIUavInfo.value = store.deviceState.deviceInfo[uavSn] || {};
  } else {
    DJIUavInfo.value = {};
  }
};

// 监听props变化
watch(() => [props.dockBaseInfo?.deviceSn, props.uavInfo?.deviceSn, props.dockBaseInfo?.childSn], () => {
  updateDeviceInfo();
}, { immediate: true });

// 监听store变化
watch(() => store.deviceState, () => {
  updateDeviceInfo();
}, { deep: true });

const DJIDeviceInfo = computed(() => {
  return {
    gateway: {},
    dock: DJIDockInfo.value, // 机场
    device: DJIUavInfo.value, // 飞机
  };
});

// 无人机图片映射 - 直接使用 DeviceImageMap 返回的图片资源
const getDeviceImage = (typeDict?: string) => {
  console.log("typeDict:", typeDict);
  return typeDict && DeviceImageMap[typeDict] ? DeviceImageMap[typeDict] : m4td;
};


const uavImage = computed(() => getDeviceImage(props.uavInfo.typeDict));

// HMS相关数据
const hmsCount = ref(0);
const latestHmsMessage = ref("");

// 计算基本属性
const basicProperties = computed(() => {
  return [
    {
      key: "totalFlightTime",
      label: "累计飞行时长",
      value: formatFlightTime(
        DJIUavInfo.value?.positionState?.totalFlightTime ||
          props.uavInfo.totalFlightTime ||
          0
      ),
    },
    {
      key: "totalFlightSorties",
      label: "飞行架次",
      value: `${
        DJIUavInfo.value?.positionState?.totalFlightSorties ||
        props.uavInfo.totalFlightSorties ||
        "--"
      } 次`,
    },
    {
      key: "quality",
      label: "图传",
      value: formatSignalQuality(DJIUavInfo.value?.positionState?.quality || "--"),
    },
    {
      key: "positionState",
      label: "搜星状态",
      value: `${DJIUavInfo.value?.positionState?.rtkNumber || "--"}`,
    },
  ];
});

// 计算电池循环次数档位信息
const getBatteryLoopLevel = (loopTimes: number) => {
  if (!loopTimes || loopTimes === 0)
    return {
      level: "normal",
      color: "#67C23A",
      text: "正常",
      description: "电池状态正常",
    };

  if (loopTimes < 250)
    return {
      level: "normal",
      color: "#67C23A",
      text: "正常",
      description: "电池状态正常",
    };
  if (loopTimes < 300)
    return {
      level: "warning",
      color: "#E6A23C",
      text: "注意",
      description: "电池循环次数较多，建议定期检查",
    };
  if (loopTimes < 350)
    return {
      level: "danger",
      color: "#F56C6C",
      text: "重点监控",
      description: "电池循环次数达到300次，纳入重点监控对象",
    };
  if (loopTimes < 400)
    return {
      level: "critical",
      color: "#F56C6C",
      text: "限制使用",
      description: "电池循环次数达到350次，原则上不再用于关键或复杂环境任务",
    };
  return {
    level: "forbidden",
    color: "#F56C6C",
    text: "禁止飞行",
    description: "电池循环次数超过400次，严格禁止用于飞行作业",
  };
};

// 计算电池模块背景色和样式
const batteryLoopLevelClass = computed(() => {
  const loopTimes = DJIUavInfo.value?.battery?.batteries[0]?.loopTimes;
  const loopLevel = getBatteryLoopLevel(loopTimes);

  if (loopLevel.level === "normal") return "battery-normal";
  if (loopLevel.level === "warning") return "battery-warning";
  if (loopLevel.level === "danger") return "battery-danger";
  if (loopLevel.level === "critical") return "battery-critical";
  return "battery-forbidden";
});

const batteryLoopLevelColor = computed(() => {
  const loopTimes = DJIUavInfo.value?.battery?.batteries[0]?.loopTimes;
  const loopLevel = getBatteryLoopLevel(loopTimes);

  if (loopLevel.level === "normal") return "#f0f9ff"; // 正常状态浅蓝色背景
  if (loopLevel.level === "warning") return "#fff7e6"; // 警告状态浅橙色背景
  if (loopLevel.level === "danger") return "#fff2f0"; // 危险状态浅红色背景
  if (loopLevel.level === "critical") return "#fff2f0"; // 严重状态浅红色背景
  return "#fff2f0"; // 禁止状态浅红色背景
});

// 计算电池属性
const batteryProperties = computed(() => {
  const loopTimes = DJIUavInfo.value?.battery?.batteries[0]?.loopTimes;
  const loopLevel = getBatteryLoopLevel(loopTimes);

  return [
    {
      key: "loopTimes",
      label: "循环次数",
      value: `${loopTimes || "--"} 次`,
      level: loopLevel.level,
      color: loopLevel.color,
      text: loopLevel.text,
      description: loopLevel.description,
    },
    {
      key: "highVoltageStorageDays",
      label: "高电量存储",
      value: `${
        DJIUavInfo.value?.battery?.batteries[0]?.highVoltageStorageDays || "--"
      } 天`,
    },
    {
      key: "voltage",
      label: "电压",
      value: `${
        ((DJIUavInfo.value?.battery?.batteries[0]?.voltage || 0) / 1000).toFixed(1) ||
        "--"
      }V`,
    },
    {
      key: "temperature",
      label: "温度",
      value: `${DJIUavInfo.value?.battery?.batteries[0]?.temperature || "--"}℃`,
    },
    {
      key: "capacityPercent",
      label: "电量",
      value: `${DJIUavInfo.value?.battery?.batteries[0]?.capacityPercent || "--"}%`,
    },
  ];
});

// 保养状态计算
const isMaintenanceOverdue = computed(() => {
  const maintenanceInfo = props.dockBaseInfo?.maintenanceInfoVO?.deviceMaintenanceInfoVO;
  // 只要深度保养或常规保养任一超期，就显示已超期
  return maintenanceInfo?.deviceDeepMaintenanceExpire || maintenanceInfo?.deviceRegularMaintenanceExpire;
});

// 保养状态文本
const maintenanceStatusText = computed(() => {
  const maintenanceInfo = props.dockBaseInfo?.maintenanceInfoVO?.deviceMaintenanceInfoVO;
  if (maintenanceInfo?.deviceDeepMaintenanceExpire || maintenanceInfo?.deviceRegularMaintenanceExpire) {
    return "已超期";
  } else {
    return "正常";
  }
});

// 行业无忧状态
const isIndustryCareBound = computed(() => {
  return !!props.dockBaseInfo?.maintenanceInfoVO?.deviceMaintenanceInfoVO?.industryWorryDate;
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
  const sn = props.uavInfo.deviceSn;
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

// 模拟加载HMS数据
onMounted(() => {
  console.warn("DJIUavInfo====>", 'DJIDockInfo.value', DJIDockInfo.value, 'DJIUavInfo', DJIUavInfo.value, store.deviceState.deviceInfo, props.dockBaseInfo.deviceSn, props.uavInfo.deviceSn);
  // 这里可以调用API获取HMS数据
  hmsCount.value = 0; // 模拟无HMS日志  
  latestHmsMessage.value = "";
});
</script>

<style scoped lang="scss">


@media (width <= 1200px) {
  .properties-row .property-item {
    min-width: 100px;
  }
}

@media (width <= 768px) {
  .content-section {
    flex-direction: column;
  }

  .left-section {
    width: 100%;
  }

  .properties-row {
    flex-wrap: wrap;

    .property-item {
      min-width: calc(50% - 8px);
    }
  }
}

.uav-info-module {
  padding: 20px;
  margin-top: 10px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgb(0 0 0 / 10%);
}

.header-section {
  display: flex;
  padding-bottom: 10px;
  margin-bottom: 20px;
  border-bottom: 1px solid #e8e8e8;
  align-items: center;

  .device-type {
    font-size: 14px;
    font-weight: bold;
    color: #333;
  }

  .status-divider {
    margin: 0 10px;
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

  .properties-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 11px;

    .property-item {
      min-width: 70px;
      padding: 6px 4px;
      text-align: center;
      background: #f8f9fa;
      border-radius: 6px;
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;

      .property-value {
        margin-bottom: 4px;
        font-size: 14px;
        font-weight: bold;
        color: #333;
      }

      .property-label {
        font-size: 12px;
        color: #666;
      }
    }
  }

  .battery-section {
    border-radius: 6px;
    transition: background-color 0.3s ease;

    &.battery-normal {
      .property-item {
        background: #f0f9ff;
        border: 1px solid #e6f7ff;
      }
    }

    &.battery-warning {
      .property-item {
        background: #fff7e6;
        border: 1px solid #ffe7ba;
      }
    }

    &.battery-danger,
    &.battery-critical,
    &.battery-forbidden {
      .property-item {
        background: #fff2f0;
        border: 1px solid #ffccc7;
      }
    }

    .property-item {
      .loop-times-value {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        font-weight: bold;

        .loop-status-badge {
          padding: 2px 6px;
          font-size: 10px;
          font-weight: normal;
          color: white;
          white-space: nowrap;
          border-radius: 10px;
        }
      }

      .property-label {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4px;

        .info-icon {
          font-size: 12px;
          color: #999;
          cursor: pointer;

          &:hover {
            color: #1890ff;
          }
        }
      }
    }
  }

  .editable-properties {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;

    .editable-item {
      display: flex;
      flex-direction: row;
      justify-content: space-between;
      align-items: center;
      padding: 6px 10px;
      text-align: center;
      background: #f8f9fa;
      border-radius: 6px;

      &.disabled {
        cursor: not-allowed;
        opacity: 0.5;

        .edit-btn {
          pointer-events: none;
        }
      }

      .property-name-section {
        display: flex;
        align-items: center;
        gap: 4px;

        .property-name {
          font-size: 14px;
          color: #666;
        }

        .info-icon {
          font-size: 12px;
          color: #999;
          cursor: pointer;

          &:hover {
            color: #1890ff;
          }
        }
      }

      .property-value-section {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;

        .property-value {
          font-size: 14px;
          font-weight: bold;
          color: #333;
        }

        .edit-btn {
          padding: 4px;

          &:hover {
            color: #1890ff;
          }
        }
      }
    }
  }
}

.edit-dialog-content {
  .edit-options {
    .el-radio-group {
      display: flex;
      gap: 20px;
    }
  }

  .edit-range {
    .range-hint {
      margin-top: 8px;
      font-size: 12px;
      color: #999;
      text-align: center;
    }
  }
}

.device-setting-section {
  padding: 16px;
  margin-top: 20px;
  background: #f8f9fa;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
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
