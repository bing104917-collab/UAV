/**
 * 设备信息格式化工具函数
 * 用于格式化无人机和机场相关数据的显示
 */

/**
 * 格式化降雨量
 * @param val - 降雨量值
 * @returns 格式化后的降雨量描述
 */
export const formatRainfall = (val: string): string => {
  return (
    {
      NO: "无雨",
      LIGHT: "小雨",
      MODERATE: "中雨",
      HEAVY: "大雨",
    }[val] || "-"
  );
};

/**
 * 格式化风速
 * @param val - 风速值（单位：0.1m/s）
 * @returns 格式化后的风速字符串
 */
export const formatWindSpeed = (val: number): string => {
  if (val) {
    return (val / 10).toFixed(1) + "m/s";
  }
  return "-";
};

/**
 * 格式化风向
 * @param val - 风向值
 * @returns 格式化后的风向描述
 */
export const formatWindDirection = (val: string): string => {
  return (
    {
      NO: "无",
      NORTH: "北风",
      NORTHEAST: "东北风",
      EAST: "东风",
      SOUTHEAST: "东南风",
      SOUTH: "南风",
      SOUTHWEST: "西南风",
      WEST: "西风",
      NORTHWEST: "西北风",
    }[val] || "-"
  );
};

/**
 * 格式化机场状态码
 * @param val - 机场状态码
 * @returns 格式化后的状态描述
 */
export const formatModeCode = (val: string): string => {
  const modeMap = {
    IDLE: "空闲中", // 空闲中
    DEBUGGING: "现场调试", // 现场调试
    REMOTE_DEBUGGING: "远程调试", // 远程调试
    UPGRADING: "固件升级中", // 固件升级中
    WORKING: "作业中", // 作业中
  };

  // 参数验证和默认值处理
  if (val === null || val === undefined || typeof val !== "string") {
    return "";
  }

  return modeMap[val] || "";
};

export const formatModeCodeTypeColor = (val: string): string => {
  const modeMap = {
    IDLE: "success", // 空闲中
    DEBUGGING: "warning", // 现场调试
    REMOTE_DEBUGGING: "warning", // 远程调试
    UPGRADING: "warning", // 固件升级中
    WORKING: "warning", // 作业中
  };

  // 参数验证和默认值处理
  if (val === null || val === undefined || typeof val !== "string") {
    return "";
  }

  return modeMap[val] || "";
};



/**
 * 格式化信号质量
 * @param val - 信号质量值（0-5）
 * @returns 格式化后的信号质量描述
 */
export const formatSignalQuality = (val: number): string => {
  // 定义信号质量映射表
  const signalMap = {
    0: "无信号",
    1: "差",
    2: "较差",
    3: "一般",
    4: "较好",
    5: "好",
  };

  // 参数校验并设置默认值
  if (typeof val !== "number" || !Number.isInteger(val) || val < 0 || val > 5) {
    return "--"; // 对于无效输入统一返回"未知"
  }

  return signalMap[val];
};

/**
 * 格式化坐标值
 * @param value - 坐标值
 * @param limit - 保留小数位数，默认4位
 * @returns 格式化后的坐标字符串
 */
export const formatCoordinate = (value: number, limit = 4): string => {
  if (typeof value !== "number") return String(value);
  return value.toFixed(limit).replace(/\.?0+$/, ""); // 保留4位小数不四舍五入，并去除末尾无效0
};

// 格式化运行时长
export const formatAccTime = (runtime?: number) => {
  if (!runtime) return "0天";
  
  // 将秒转换为小时
  const hours = runtime / 3600;
  
  // 如果小于1小时，返回小时数
  if (hours < 1) {
    const minutes = Math.floor(runtime / 60);
    return minutes > 0 ? `${minutes}分钟` : `${runtime}秒`;
  }
  
  // 如果小于24小时，返回小时数
  if (hours < 24) {
    return `${Math.floor(hours)}小时`;
  }
  
  // 大于等于24小时，返回天数
  const days = Math.floor(hours / 24);
  return `${days}天`;
};


// 格式化飞行时长
export const formatFlightTime = (time?: number) => {
  if (!time) return '0小时'
  // 将秒转换为分钟
  const totalMinutes = Math.floor(time / 60)
  if (totalMinutes < 60) return `${totalMinutes}分钟`
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${hours}小时${minutes}分钟`
}