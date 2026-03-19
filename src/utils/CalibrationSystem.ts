/**
 * AR 校準系統
 * 基於時間軸的關鍵幀插值管理
 */

export interface CalibrationOffset {
  yaw: number;
  pitch: number;
  roll: number;
  fovScale: number;
  alt: number;
  screenY?: number; // 屏幕垂直偏移 (像素)
  timeOffset: number;
}

export interface Keyframe {
  time: number; // 視頻時間戳 (秒)
  offset: CalibrationOffset;
}

export class CalibrationSystem {
  private keyframes: Keyframe[] = [];

  /**
   * 添加或更新關鍵幀
   * @param time 時間戳
   * @param offset 校準參數
   */
  addKeyframe(time: number, offset: CalibrationOffset) {
    // 檢查是否已存在該時間點附近的關鍵幀 (0.1s 誤差內)
    const existingIndex = this.keyframes.findIndex(k => Math.abs(k.time - time) < 0.1);
    
    if (existingIndex >= 0) {
      this.keyframes[existingIndex].offset = { ...offset };
    } else {
      this.keyframes.push({ time, offset: { ...offset } });
      // 保持按時間排序
      this.keyframes.sort((a, b) => a.time - b.time);
    }
  }

  /**
   * 清空所有關鍵幀
   */
  clearKeyframes() {
    this.keyframes = [];
  }

  /**
   * 獲取所有關鍵幀
   */
  getKeyframes() {
    return this.keyframes;
  }

  /**
   * 獲取指定時間的插值校準參數
   * @param time 當前視頻時間
   */
  getInterpolatedOffset(time: number): CalibrationOffset {
    if (this.keyframes.length === 0) {
      return this.getDefaultOffset();
    }

    // 1. 如果只有一個關鍵幀，直接返回
    if (this.keyframes.length === 1) {
      return this.keyframes[0].offset;
    }

    // 2. 找到前後關鍵幀
    // keyframes 已經是排序的
    let prev = this.keyframes[0];
    let next = this.keyframes[this.keyframes.length - 1];

    if (time <= prev.time) return prev.offset;
    if (time >= next.time) return next.offset;

    for (let i = 0; i < this.keyframes.length - 1; i++) {
      if (time >= this.keyframes[i].time && time < this.keyframes[i + 1].time) {
        prev = this.keyframes[i];
        next = this.keyframes[i + 1];
        break;
      }
    }

    // 3. 線性插值
    const t = (time - prev.time) / (next.time - prev.time);
    return this.lerpOffset(prev.offset, next.offset, t);
  }

  private getDefaultOffset(): CalibrationOffset {
    return {
      yaw: 0,
      pitch: 0,
      roll: 0,
      fovScale: 1.0,
      alt: 0,
      screenY: 0,
      timeOffset: 0
    };
  }

  private lerp(start: number, end: number, t: number): number {
    return start * (1 - t) + end * t;
  }

  private lerpOffset(start: CalibrationOffset, end: CalibrationOffset, t: number): CalibrationOffset {
    return {
      yaw: this.lerp(start.yaw, end.yaw, t),
      pitch: this.lerp(start.pitch, end.pitch, t),
      roll: this.lerp(start.roll, end.roll, t),
      fovScale: this.lerp(start.fovScale, end.fovScale, t),
      alt: this.lerp(start.alt, end.alt, t),
      screenY: this.lerp(start.screenY || 0, end.screenY || 0, t),
      timeOffset: this.lerp(start.timeOffset, end.timeOffset, t)
    };
  }
}
