/**
 * AR 數學工具類
 * 負責坐標系轉換、FOV 計算等核心數學邏輯
 */

export class CoordinateTransformer {
  /**
   * 將 DJI/SRT 的姿態角轉換為 Cesium Camera 的 HPR (Heading, Pitch, Roll)
   * 
   * @param djiYaw DJI 偏航角 (度) - 通常 0 為正北，順時針增加
   * @param djiPitch DJI 俯仰角 (度) - 通常 0 為水平，-90 為垂直向下
   * @param djiRoll DJI 翻滾角 (度)
   * @param magneticDeclination 磁偏角 (度) - 東偏為正，西偏為負，用於修正磁北與真北差異
   * @returns 包含 heading, pitch, roll (弧度) 的對象
   */
  static djiToCesium(djiYaw: number, djiPitch: number, djiRoll: number, magneticDeclination: number = 0) {
    // Cesium setView:
    // Heading: Angle from North, increasing clockwise. (0 is North, 90 is East).
    // Pitch: Angle from local horizontal plane. (-90 is looking down).
    // Roll: Rotation about the direction vector.
    
    // 應用磁偏角修正：True Heading = Magnetic Heading + Declination
    const trueHeading = djiYaw + magneticDeclination;

    const heading = this.toRadians(trueHeading);
    const pitch = this.toRadians(djiPitch);
    const roll = this.toRadians(djiRoll);

    return { heading, pitch, roll };
  }

  /**
   * 根據水平 FOV 和寬高比計算垂直 FOV (Cesium PerspectiveFrustum 使用垂直 FOV)
   * 
   * @param fovXHorizontal 水平 FOV (弧度)
   * @param aspectRatio 寬高比 (width / height)
   * @returns 垂直 FOV (弧度)
   */
  static horizontalFovToVertical(fovXHorizontal: number, aspectRatio: number): number {
    // tan(fovY/2) = tan(fovX/2) / aspect
    return 2 * Math.atan(Math.tan(fovXHorizontal / 2) / aspectRatio);
  }

  /**
   * 根據傳感器尺寸和焦距計算 FOV
   * @param sensorSize 傳感器尺寸 (mm)
   * @param focalLength 焦距 (mm)
   * @returns FOV (弧度)
   */
  static calculateFovFromFocalLength(sensorSize: number, focalLength: number): number {
    return 2 * Math.atan(sensorSize / (2 * focalLength));
  }

  /**
   * 角度轉弧度
   */
  static toRadians(deg: number): number {
    return deg * Math.PI / 180;
  }

  /**
   * 弧度轉角度
   */
  static toDegrees(rad: number): number {
    return rad * 180 / Math.PI;
  }
}

/**
 * 姿態平滑濾波器 (Exponential Moving Average)
 * 用於減少相機抖動
 */
export class PoseSmoother {
  private alpha: number; // 平滑係數 (0~1)，越小越平滑但延遲越高
  private lastValue: number | null = null;

  constructor(alpha: number = 0.5) {
    this.alpha = alpha;
  }

  /**
   * 重置濾波器
   */
  reset() {
    this.lastValue = null;
  }

  /**
   * 輸入新值並獲取平滑後的值
   * @param newValue 當前測量值
   * @param isAngle 是否為角度值 (處理 0/360 跳變)
   */
  filter(newValue: number, isAngle: boolean = false): number {
    if (this.lastValue === null) {
      this.lastValue = newValue;
      return newValue;
    }

    if (isAngle) {
      // 處理角度跳變，例如 359 -> 1
      let diff = newValue - this.lastValue;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      
      this.lastValue = this.lastValue + this.alpha * diff;
      
      // 歸一化到 0-360
      this.lastValue = (this.lastValue % 360 + 360) % 360;
    } else {
      this.lastValue = this.lastValue * (1 - this.alpha) + newValue * this.alpha;
    }

    return this.lastValue;
  }
}
