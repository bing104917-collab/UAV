# XMP 无人机元数据翻译

## 基本信息

| 英文字段 | 中文翻译 | 数值 |
|---------|---------|------|
| Version | 版本 | 1.6 |
| ImageSource | 图像来源 | - |
| ZoomCamera | 变焦相机 | - |
| GpsStatus | GPS状态 | RTK（实时动态定位） |
| AltitudeType | 高度类型 | RtkAlt（RTK高度） |

## 位置信息

| 英文字段 | 中文翻译 | 数值 |
|---------|---------|------|
| GPSLatitude | GPS纬度 | 45°43'17.77" N（北纬45度43分17.77秒） |
| GPSLongitude | GPS经度 | 126°37'25.19" E（东经126度37分25.19秒） |
| AbsoluteAltitude | 绝对高度 | +274.392米 |
| RelativeAltitude | 相对高度 | +107.576米 |

## 云台角度

| 英文字段 | 中文翻译 | 数值 |
|---------|---------|------|
| GimbalRollDegree | 云台横滚角 | +0.00° |
| GimbalYawDegree | 云台偏航角 | +147.80° |
| GimbalPitchDegree | 云台俯仰角 | -64.40° |

## 飞行姿态

| 英文字段 | 中文翻译 | 数值 |
|---------|---------|------|
| FlightRollDegree | 飞行器横滚角 | +3.90° |
| FlightYawDegree | 飞行器偏航角 | +147.40° |
| FlightPitchDegree | 飞行器俯仰角 | +0.20° |

## 飞行速度

| 英文字段 | 中文翻译 | 数值 |
|---------|---------|------|
| FlightXSpeed | X轴飞行速度 | 0.0 m/s |
| FlightYSpeed | Y轴飞行速度 | -0.1 m/s |
| FlightZSpeed | Z轴飞行速度 | 0.0 m/s |

## 相机设置

| 英文字段 | 中文翻译 | 数值 |
|---------|---------|------|
| CamReverse | 相机反转 | 0（否） |
| GimbalReverse | 云台反转 | 0（否） |
| SensorTemperature | 传感器温度 | 2.0°C |
| ShutterType | 快门类型 | Electronic（电子快门） |
| WhiteBalanceCCT | 白平衡色温 | 5986K |
| SensorFPS | 传感器帧率 | 29.97 fps |
| LensPosition | 镜头位置 | 24 |
| LensInfinitePosition | 镜头无限远位置 | 22 |
| LensTemperature | 镜头温度 | 4.2°C |
| NdValue | ND滤镜值 | 10 |

## 设备信息

| 英文字段 | 中文翻译 | 数值 |
|---------|---------|------|
| ProductName | 产品名称 | M4TD |
| DroneModel | 无人机型号 | M4TD |
| CameraSerialNumber | 相机序列号 | 53HFMCS0M7X5RR |
| DroneSerialNumber | 无人机序列号 | 1581F8HGX252U00A028G |

## 激光测距仪(LRF)信息

| 英文字段 | 中文翻译 | 数值 |
|---------|---------|------|
| LRFStatus | 激光测距仪状态 | Normal（正常） |
| LRFTargetDistance | 目标距离 | 118.546米 |
| LRFTargetLon | 目标经度 | 126.6240160° |
| LRFTargetLat | 目标纬度 | 45.7212139° |
| LRFTargetAlt | 目标高度 | 0.684米 |
| LRFTargetAbsAlt | 目标绝对高度 | 167.500米 |

## 其他信息

| 英文字段 | 中文翻译 | 数值 |
|---------|---------|------|
| SurveyingMode | 测绘模式 | 0（关闭） |
| SelfData | 自定义数据 | - |
| FlightLineInfo | 航线信息 | 4c74e73a-c1ca-40c3-846a-d51cddf14246 |
| SelectAngle | 选择角度 | - |

---

**备注：**
- M4TD 是大疆经纬 M4TD 无人机型号
- RTK 表示使用了实时动态差分定位技术，定位精度更高
- 云台俯仰角为-64.40°表示相机向下倾斜拍摄
