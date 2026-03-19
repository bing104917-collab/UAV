/**
 * 全景图标记点接口定义
 * 用于描述全景图中展示的其他点位（如相邻照片、热点等）
 */
export interface PanoramaMarker {
  /** 图片资源的 URL 地址 */
  url: string
  /** 点位名称（用于 Tooltip 显示） */
  name?: string
  /** 纬度 (WGS84) */
  latitude?: number
  /** 经度 (WGS84) */
  longitude?: number
  /** 绝对海拔高度（米） */
  AbsoluteAltitude?: number
  /** 相对起飞点高度（米） */
  RelativeAltitude?: number
  /** 无人机/相机偏航角（度），用于校准正北方向 */
  FlightYawDegree?: number
  /** 云台偏航角（度），备用校准参数 */
  GimbalYawDegree?: number
  /** 允许扩展其他任意属性 */
  [key: string]: any
}

/**
 * 球面校正参数接口
 * 用于调整全景图的初始视角和旋转
 */
export interface SphereCorrection {
  /** 水平旋转校正（弧度），用于对齐正北 */
  pan: number
  /** 垂直倾斜校正（弧度） */
  tilt?: number
  /** 滚动旋转校正（弧度） */
  roll?: number
}
