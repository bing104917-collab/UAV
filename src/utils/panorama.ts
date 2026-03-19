// 包含三个主要部分：

// 1. toRad(deg) :
   
//    - 功能 ：一个简单的数学辅助函数。
//    - 作用 ：将角度（Degree）转换为弧度（Radian），这是进行三角函数计算（如 sin, cos）的必要前提。
// 2. calculateSphericalPosition(target, camera) :
   
//    - 功能 ：计算目标点（如另一张照片）相对于当前全景图相机位置的 全景球坐标 （Yaw/偏航角 和 Pitch/俯仰角）以及 距离 。
//    - 核心逻辑 ：
//      - 输入 ：目标点和相机的 GPS 信息（经纬度、海拔）。
//      - 计算方位角 (Yaw) ：利用大圆航线公式，计算出目标点在相机的哪个方向（例如北偏东 30 度）。
//      - 计算距离 ：利用地球半径计算两点间的地表距离。
//      - 计算俯仰角 (Pitch) ：根据两点的高度差（绝对海拔差）和水平距离，计算出仰角或俯角。
//    - 输出 ：返回 { yaw, pitch, distance } ，这些数据直接用于在全景图查看器（Photo Sphere Viewer）中定位 Marker。
// 3. parseImageData(url) :
   
//    - 功能 ：解析一张网络图片的元数据（Metadata）。
//    - 核心逻辑 ：
//      - 使用 exifr 库异步读取图片的 Exif、XMP 和 GPS 数据。
//      - 智能提取 ：不仅提取标准的经纬度，还专门针对 DJI 无人机提取其特有的 XMP 标签：
//        - AbsoluteAltitude : 绝对海拔（用于精确的高度差计算）。
//        - RelativeAltitude : 相对高度（用于展示给用户看，如“相对起飞点高度”）。
//        - GimbalYawDegree / FlightYawDegree : 无人机的飞行朝向或云台朝向（这对于校准全景图的正北方向至关重要）。
//    - 输出 ：返回一个包含标准化地理信息的对象，供后续计算使用。

import exifr from 'exifr'

// 辅助函数：将角度转换为弧度
export const toRad = (deg: number) => deg * Math.PI / 180

// 辅助函数：根据 GPS 计算球面坐标 (偏航角/俯仰角)
export const calculateSphericalPosition = (target: any, camera: any) => {
  if (!target.latitude || !target.longitude || !camera.latitude || !camera.longitude) return null
  
  const dLat = toRad(target.latitude - camera.latitude)
  const dLon = toRad(target.longitude - camera.longitude)
  const lat1 = toRad(camera.latitude)
  const lat2 = toRad(target.latitude)

  // 1. 计算方位角 (Yaw)
  const y = Math.sin(dLon) * Math.cos(lat2)
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon)
  const bearing = Math.atan2(y, x) // 结果为弧度 (-PI 到 PI)

  // 2. 计算距离 (大圆距离)
  const R = 6371000 // 地球半径 (米)
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1) * Math.cos(lat2) *
            Math.sin(dLon/2) * Math.sin(dLon/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  const distance = R * c

  // 3. 计算俯仰角 (仰角)
  // 优先使用相对高度进行计算（如果两者都有），因为全景图通常带有相对于起飞点的相对高度
  let heightDiff = 0
  if (target.RelativeAltitude !== undefined && camera.RelativeAltitude !== undefined) {
    heightDiff = target.RelativeAltitude - camera.RelativeAltitude
  } else {
    const targetAlt = target.AbsoluteAltitude ?? 0
    const cameraAlt = camera.AbsoluteAltitude ?? 0
    heightDiff = targetAlt - cameraAlt
  }
  
  const pitch = Math.atan2(heightDiff, distance)

  return { yaw: bearing, pitch: pitch, distance: distance }
}

export const parseImageData = async (url: string) => {
  try {
    const data = await exifr.parse(url, {
      tiff: true,
      xmp: true,
      gps: true
    })
    
    return {
      url: url,
      latitude: data?.latitude,
      longitude: data?.longitude,
      // 尝试在 DJI 常见的 XMP 标签中查找海拔高度
      AbsoluteAltitude: data?.AbsoluteAltitude ? parseFloat(data.AbsoluteAltitude) : (data?.GPSAltitude || 0),
      RelativeAltitude: data?.RelativeAltitude ? parseFloat(data.RelativeAltitude) : 0,
      // 提取云台偏航角 (朝向) 用于方向校正
      GimbalYawDegree: data?.GimbalYawDegree ? parseFloat(data.GimbalYawDegree) : 0,
      FlightYawDegree: data?.FlightYawDegree ? parseFloat(data.FlightYawDegree) : 0,
      name: url.split('/').pop()
    }
  } catch (e) {
    console.warn('Failed to parse EXIF for', url, e)
    return null
  }
}
