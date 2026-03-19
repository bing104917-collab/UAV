<template>
  <div>
    <!-- 顶部操作栏 -->
    <div class="flex justify-between items-center mb-4">
      <div class="flex items-center gap-4">
        <span class="text-sm font-bold text-gray-700">配置设备：</span>
        <el-select v-model="currentDeviceId" placeholder="请选择设备" style="width: 200px" @change="handleDeviceChange">
          <el-option
            v-for="device in devices"
            :key="device.id"
            :label="device.deviceName"
            :value="device.id"
          />
        </el-select>
      </div>
      
      <div class="flex gap-2">
        <el-button type="default" @click="resetConfig">
          <el-icon class="mr-1"><Refresh /></el-icon>
          重置配置
        </el-button>
        <el-button type="primary" @click="saveConfig">
          <el-icon class="mr-1"><Check /></el-icon>
          保存配置
        </el-button>
      </div>
    </div>
    
    <!-- 配置卡片容器 -->
    <div class="flex flex-col gap-4" v-if="currentDevice">
      <!-- 聯繫方式配置卡片 -->
      <ContentWrap title="联系方式配置">
        <div class="flex gap-6 flex-wrap">
          <div class="flex items-center gap-2 min-w-[300px]">
            <div class="flex items-center gap-2 text-gray-600 min-w-[120px]">
              <el-icon><Phone /></el-icon>
              <span>联系人电话：</span>
            </div>
            <el-input 
              v-model="currentDevice.linkUserPhone" 
              placeholder="请输入联系人电话" 
              clearable
            />
          </div>
        </div>
      </ContentWrap>

      <!-- HMS 健康级别警告配置卡片 -->
      <ContentWrap title="HMS 健康级别警告">
        <template #header>
          <div class="flex items-center gap-4 w-full">
            <el-tag type="info" size="small">系统预设警告（共{{ hmsTotalCount }}项）</el-tag>
            <el-input 
              v-model="hmsSearchKey" 
              placeholder="搜索警告名称..." 
              style="width: 200px"
            >
              <template #prefix>
                <el-icon class="el-input__icon"><Search /></el-icon>
              </template>
            </el-input>
          </div>
        </template>
        
        <!-- HMS 通知列表 (树状表格) -->
        <el-table
          :data="hmsTreeData"
          row-key="id"
          default-expand-all
          :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
          style="width: 100%"
          max-height="600"
        >
          <!-- 警告信息名称列 -->
          <el-table-column label="警告信息名称" min-width="300">
            <template #default="{ row }">
              <div v-if="row.isGroup" class="flex items-center gap-2 font-bold text-gray-700" style="display: inline-flex;">
                <span 
                  class="px-2 py-0.5 rounded text-xs text-white font-medium"
                  :class="row.color"
                >
                  {{ row.label }}
                </span>
              </div>
              <div v-else class="flex items-center gap-2 pl-4">
                <span 
                  class="w-2 h-2 rounded-full"
                  :class="{
                    'bg-blue-400': row.hms_level === 0,
                    'bg-yellow-500': row.hms_level === 1,
                    'bg-red-500': row.hms_level === 2
                  }"
                ></span>
                <span>{{ row.hms_name }}</span>
              </div>
            </template>
          </el-table-column>

          <!-- 通知方式列 -->
          <el-table-column label="通知方式" width="250" align="center">
            <template #header>
              <div class="flex justify-center gap-4">
                <div class="flex items-center">
                  <el-checkbox 
                    :model-value="isAllHmsSms" 
                    :indeterminate="isIndeterminateHmsSms"
                    label="短信" 
                    size="small"
                    @change="handleHmsSmsAllChange"
                  />
                </div>
                <div class="flex items-center">
                  <el-checkbox 
                    :model-value="isAllHmsCall" 
                    :indeterminate="isIndeterminateHmsCall"
                    label="电话" 
                    size="small"
                    @change="handleHmsCallAllChange"
                  />
                </div>
              </div>
            </template>
            <template #default="{ row }">
              <div class="flex justify-center gap-8">
                <!-- Group Level Toggle for SMS/Call -->
                <template v-if="row.isGroup">
                  <el-checkbox 
                    :model-value="getGroupSmsState(row)"
                    :indeterminate="getGroupSmsIndeterminate(row)"
                    size="small"
                    @change="(val) => handleGroupSmsChange(row, val)"
                  />
                  <el-checkbox 
                    :model-value="getGroupCallState(row)"
                    :indeterminate="getGroupCallIndeterminate(row)"
                    size="small"
                    @change="(val) => handleGroupCallChange(row, val)"
                  />
                </template>
                <template v-else>
                  <el-checkbox 
                    v-model="row.notifySms" 
                    size="small"
                    @change="updateNotificationMethod(row)"
                  />
                  <el-checkbox 
                    v-model="row.notifyCall" 
                    size="small"
                    @change="updateNotificationMethod(row)"
                  />
                </template>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </ContentWrap>
      
      <!-- 自定义任务级别警告配置卡片 -->
      <ContentWrap title="自定义任务级别警告">
        <template #header>
          <div class="flex items-center gap-4 w-full">
            <el-tag type="primary" size="small">用户自定义警告（共{{ filteredCustomNotifications.length }}项）</el-tag>
            <el-input 
              v-model="customSearchKey" 
              placeholder="搜索警告名称..." 
              style="width: 200px"
              @input="filterCustomNotifications"
            >
              <template #prefix>
                <el-icon class="el-input__icon"><Search /></el-icon>
              </template>
            </el-input>
          </div>
        </template>
        
        <!-- 自定义通知列表 (树状表格样式) -->
        <el-table
          :data="filteredCustomNotifications"
          style="width: 100%"
          max-height="600"
        >
          <!-- 警告信息名称列 -->
          <el-table-column label="警告信息名称" min-width="300">
            <template #default="{ row }">
              <div class="flex items-center gap-2 pl-4">
                <span class="px-2 py-0.5 rounded text-xs text-white font-medium bg-purple-500">自定义</span>
                <span>{{ row.func_name }}</span>
              </div>
            </template>
          </el-table-column>

          <!-- 通知方式列 -->
          <el-table-column label="通知方式" width="250" align="center">
            <template #header>
              <div class="flex justify-center gap-4">
                <div class="flex items-center">
                  <el-checkbox 
                    :model-value="isAllCustomSms" 
                    :indeterminate="isIndeterminateCustomSms"
                    label="短信" 
                    size="small"
                    @change="handleCustomSmsAllChange"
                  />
                </div>
                <div class="flex items-center">
                  <el-checkbox 
                    :model-value="isAllCustomCall" 
                    :indeterminate="isIndeterminateCustomCall"
                    label="电话" 
                    size="small"
                    @change="handleCustomCallAllChange"
                  />
                </div>
              </div>
            </template>
            <template #default="{ row }">
              <div class="flex justify-center gap-8">
                <el-checkbox 
                  v-model="row.notifySms" 
                  size="small"
                  @change="updateNotificationMethod(row)"
                />
                <el-checkbox 
                  v-model="row.notifyCall" 
                  size="small"
                  @change="updateNotificationMethod(row)"
                />
              </div>
            </template>
          </el-table-column>
        </el-table>
      </ContentWrap>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { 
  ElTag, ElRadioGroup, ElRadio, ElCheckbox, ElSwitch, 
  ElButton, ElIcon, ElInput, ElEmpty, ElSelect, ElOption,
  ElMessage,
  alertEmits
} from 'element-plus';
import { Check, Search, Refresh, Phone, ChatDotSquare } from '@element-plus/icons-vue';
import { ManageDeviceHmsApi } from '@/api/tongbei/hms';
import { DeviceApi } from '@/api/tongbei/device';

// 状态管理
const hmsSearchKey = ref(''); // HMS搜索关键词
const customSearchKey = ref(''); // 自定义搜索关键词

const modifiedConfigIds = ref(new Set()); // 只更新被修改过的数据，禁止全量更新

// 设备管理数据
const devices = ref([]);
const currentDeviceId = ref(null);
const currentDevice = ref(null);

// 初始化数据
onMounted(async () => {
  await loadDevices();
});

// 加载设备列表
const loadDevices = async () => {
  try {
    const res = await DeviceApi.getDeviceList();
    devices.value = res || [];
    
    // 如果有设备，默认选中第一个
    if (devices.value.length > 0) {
      currentDeviceId.value = devices.value[0].id;
      await handleDeviceChange(devices.value[0].id);
    }
  } catch (error) {
    console.error('Failed to load devices:', error);
  }
};

// 处理设备切换
const handleDeviceChange = async (val) => {
  try {
    // 获取设备详情以确保获取所有字段（包括 linkUserPhone）
    const res = await DeviceApi.getDevice(val);
    const detailDevice = res || {};
    
    // 重置搜索条件
    hmsSearchKey.value = '';
    customSearchKey.value = '';
    modifiedConfigIds.value.clear();
    
    // 构造当前设备对象（包含配置）
    // 尝试兼容 linkUserPhone 和 link_user_phone
    const phone = detailDevice.linkUserPhone || detailDevice.link_user_phone || '';
    
    const device = {
      ...detailDevice,
      linkUserPhone: phone,
      hmsNotifications: [],
      customNotifications: []
    };
    
    currentDevice.value = device;
    currentDeviceId.value = val;
    
    // 加载HMS配置
    await loadHmsConfigs();
    
    // 初始化备份
    deviceInitialStates.set(val, JSON.parse(JSON.stringify(currentDevice.value)));
  } catch (error) {
    console.error('Failed to load device details:', error);
    ElMessage.error('获取设备详情失败');
  }
};

// 加载HMS配置
const loadHmsConfigs = async () => {
  if (!currentDevice.value) return;
  
  try {
    // 获取配置列表 (这里获取的是所有配置，假设为第一页，size足够大)
    const res = await ManageDeviceHmsApi.getHmsConfigPage({ pageNo: 1, pageSize: 100 });
    const rawList = res.list || [];
    
    // 映射后端数据到前端格式
    const mappedList = rawList.map(item => ({
      id: item.id,
      type: item.type,
      actions: item.actions,
      hms_level: item.hmsLevel,
      active: item.isActive.toString(),
      hms_name: item.type === 1 ? item.hmsName : undefined,
      func_name: item.type === 2 ? item.funcName : undefined,
      notifySms: item.actions === 1 || item.actions === 3,
      notifyCall: item.actions === 2 || item.actions === 3
    }));

    // 分配到当前设备的配置中
    currentDevice.value.hmsNotifications = mappedList.filter(item => item.type === 1);
    currentDevice.value.customNotifications = mappedList.filter(item => item.type === 2);
    
    // 更新备份（需要重新备份，因为hmsConfigs是异步加载的）
    deviceInitialStates.set(currentDevice.value.id, JSON.parse(JSON.stringify(currentDevice.value)));
  } catch (error) {
    console.error('Failed to load HMS configs:', error);
  }
};

// 备份初始配置
const deviceInitialStates = new Map();

// HMS 总数
const hmsTotalCount = computed(() => {
  return currentDevice.value ? currentDevice.value.hmsNotifications.length : 0;
});

// HMS 树状数据生成
const hmsTreeData = computed(() => {
  if (!currentDevice.value) return [];
  
  const allItems = currentDevice.value.hmsNotifications;
  const search = hmsSearchKey.value.toLowerCase();
  
  // 1. 过滤
  let visibleItems = allItems;
  if (search) {
    visibleItems = allItems.filter(item => 
      item.hms_name && item.hms_name.toLowerCase().includes(search)
    );
  }
  
  // 2. 分组
  const groups = [
    { level: 0, label: '0 级 (普通)', color: 'bg-blue-400' },
    { level: 1, label: '1 级 (重要)', color: 'bg-yellow-500' },
    { level: 2, label: '2 级 (紧急)', color: 'bg-red-500' }
  ];
  
  const tree = [];
  groups.forEach(g => {
    // 找到该级别下的所有项目
    const children = visibleItems.filter(item => item.hms_level === g.level);
    
    // 如果该级别下有项目
    if (children.length > 0) {
      tree.push({
        id: `group-${g.level}`,
        label: g.label,
        isGroup: true,
        hms_level: g.level,
        color: g.color,
        children: children
      });
    }
  });
  
  return tree;
});

// 获取组短信状态
const getGroupSmsState = (row) => {
  if (!row.children || row.children.length === 0) return false;
  return row.children.every(item => item.notifySms);
};

// 获取组短信是否半选
const getGroupSmsIndeterminate = (row) => {
  if (!row.children || row.children.length === 0) return false;
  const count = row.children.filter(item => item.notifySms).length;
  return count > 0 && count < row.children.length;
};

// 处理组短信变更
const handleGroupSmsChange = (row, val) => {
  if (row.children) {
    row.children.forEach(item => {
      item.notifySms = val;
      updateNotificationMethod(item);
    });
  }
};

// 获取组电话状态
const getGroupCallState = (row) => {
  if (!row.children || row.children.length === 0) return false;
  return row.children.every(item => item.notifyCall);
};

// 获取组电话是否半选
const getGroupCallIndeterminate = (row) => {
  if (!row.children || row.children.length === 0) return false;
  const count = row.children.filter(item => item.notifyCall).length;
  return count > 0 && count < row.children.length;
};

// 处理组电话变更
const handleGroupCallChange = (row, val) => {
  if (row.children) {
    row.children.forEach(item => {
      item.notifyCall = val;
      updateNotificationMethod(item);
    });
  }
};

// HMS 全选短信狀態
const isAllHmsSms = computed(() => {
  if (!hmsTreeData.value.length) return false;
  let allChildren = [];
  hmsTreeData.value.forEach(g => { if (g.children) allChildren = allChildren.concat(g.children); });
  return allChildren.length > 0 && allChildren.every(item => item.notifySms);
});

const isIndeterminateHmsSms = computed(() => {
  if (!hmsTreeData.value.length) return false;
  let allChildren = [];
  hmsTreeData.value.forEach(g => { if (g.children) allChildren = allChildren.concat(g.children); });
  const count = allChildren.filter(item => item.notifySms).length;
  return count > 0 && count < allChildren.length;
});

const handleHmsSmsAllChange = (val) => {
  hmsTreeData.value.forEach(group => {
    if (group.children) {
      group.children.forEach(item => {
        item.notifySms = val;
        updateNotificationMethod(item);
      });
    }
  });
};

// HMS 全选電話狀態
const isAllHmsCall = computed(() => {
  if (!hmsTreeData.value.length) return false;
  let allChildren = [];
  hmsTreeData.value.forEach(g => { if (g.children) allChildren = allChildren.concat(g.children); });
  return allChildren.length > 0 && allChildren.every(item => item.notifyCall);
});

const isIndeterminateHmsCall = computed(() => {
  if (!hmsTreeData.value.length) return false;
  let allChildren = [];
  hmsTreeData.value.forEach(g => { if (g.children) allChildren = allChildren.concat(g.children); });
  const count = allChildren.filter(item => item.notifyCall).length;
  return count > 0 && count < allChildren.length;
});

const handleHmsCallAllChange = (val) => {
  hmsTreeData.value.forEach(group => {
    if (group.children) {
      group.children.forEach(item => {
        item.notifyCall = val;
        updateNotificationMethod(item);
      });
    }
  });
};

// 筛选自定义通知（搜索）
const filteredCustomNotifications = computed(() => {
  if (!currentDevice.value) return [];
  return currentDevice.value.customNotifications.filter(item => {
    return item.func_name && item.func_name.toLowerCase().includes(customSearchKey.value.toLowerCase());
  });
});

// 自定义 全选短信狀態
const isAllCustomSms = computed(() => {
  const list = filteredCustomNotifications.value;
  return list.length > 0 && list.every(item => item.notifySms);
});

const isIndeterminateCustomSms = computed(() => {
  const list = filteredCustomNotifications.value;
  const count = list.filter(item => item.notifySms).length;
  return count > 0 && count < list.length;
});

const handleCustomSmsAllChange = (val) => {
  filteredCustomNotifications.value.forEach(item => {
    item.notifySms = val;
    updateNotificationMethod(item);
  });
};

// 自定义 全选电话狀態
const isAllCustomCall = computed(() => {
  const list = filteredCustomNotifications.value;
  return list.length > 0 && list.every(item => item.notifyCall);
});

const isIndeterminateCustomCall = computed(() => {
  const list = filteredCustomNotifications.value;
  const count = list.filter(item => item.notifyCall).length;
  return count > 0 && count < list.length;
});

const handleCustomCallAllChange = (val) => {
  filteredCustomNotifications.value.forEach(item => {
    item.notifyCall = val;
    updateNotificationMethod(item);
  });
};

// 更新通知方式（同步actions字段）
const updateNotificationMethod = (item) => {
  if (item.notifySms && item.notifyCall) {
    item.actions = 3; // 全部
  } else if (item.notifySms) {
    item.actions = 1; // 短信
  } else if (item.notifyCall) {
    item.actions = 2; // 电话
  } else {
    item.actions = 0; // 无
  }
  
  // 自动更新激活状态：只要选中了任意一种通知方式，即视为激活
  item.active = (item.notifySms || item.notifyCall) ? '1' : '0';
  
  modifiedConfigIds.value.add(item.id);
  console.log('item.id', item.id)
};

// 保存配置
const saveConfig = async () => {
  if (!currentDevice.value) return;
  
  try {
    // 1. 保存设备联系方式
    // 移除不必要的字段，只保留DeviceVO需要的字段 + linkUserPhone
    const deviceToUpdate = {
      ...currentDevice.value,
      hmsNotifications: undefined, // 移除
      customNotifications: undefined // 移除
    };
    
    await DeviceApi.updateDevice(deviceToUpdate);

    // 2. 保存HMS配置
    const allNotifications = [
      ...currentDevice.value.hmsNotifications,
      ...currentDevice.value.customNotifications
    ];

    // 筛选出已修改的配置
    const modifiedItems = allNotifications.filter(item => modifiedConfigIds.value.has(item.id));

    // 逐个更新
    const updatePromises = modifiedItems.map(item => {
      return ManageDeviceHmsApi.updateDroneNoticeConfig({
        id: item.id,
        type: item.type,
        actions: item.actions,
        funcName: item.func_name,
        hmsLevel: item.hms_level,
        hmsName: item.hms_name,
        isActive: parseInt(item.active)
      });
    });

    await Promise.all(updatePromises);
    
    // 清空修改记录
    modifiedConfigIds.value.clear();

    ElMessage.success('保存配置成功');
    
    // 保存後更新備份
    deviceInitialStates.set(currentDevice.value.id, JSON.parse(JSON.stringify(currentDevice.value)));
    
  } catch (error) {
    console.error('Save config failed:', error);
    ElMessage.error('保存配置失败');
  }
};

// 重置配置
const resetConfig = () => {
  if (!currentDevice.value) return;
  
  const initialState = deviceInitialStates.get(currentDevice.value.id);
  if (initialState) {
    // 恢復該設備的初始狀態
    const deviceIndex = devices.value.findIndex(d => d.id === currentDevice.value.id);
    if (deviceIndex !== -1) {
      // 这里的devices.value[index]不包含hms配置，所以我们不能直接替换devices数组里的项来恢复全量数据
      // 而是直接恢复 currentDevice 的值
      currentDevice.value = JSON.parse(JSON.stringify(initialState));
      
      // 注意：这里没有更新 devices.value 列表里的项，如果列表用于显示名称等不会受影响
      // 如果需要，也可以更新列表中的 linkUserPhone
      devices.value[deviceIndex].linkUserPhone = initialState.linkUserPhone;
    }
  }

  hmsSearchKey.value = '';
  customSearchKey.value = '';
  modifiedConfigIds.value.clear();
};
</script>

<style scoped>
/* 移除所有全局/页面级样式，使用 Tailwind/UnoCSS 原子类 */
</style>