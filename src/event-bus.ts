// 简单的事件总线实现
class EventBus {
  private events: Map<string, Function[]> = new Map();

  /**
   * 监听事件
   * @param event 事件名称
   * @param callback 回调函数
   */
  on(event: string, callback: Function): void {
    if (!this.events.has(event)) {
      this.events.set(event, []);
    }
    this.events.get(event)!.push(callback);
  }

  /**
   * 移除事件监听
   * @param event 事件名称
   * @param callback 回调函数（可选，不传则移除所有监听）
   */
  off(event: string, callback?: Function): void {
    if (!this.events.has(event)) {
      return;
    }

    if (!callback) {
      // 移除所有监听
      this.events.delete(event);
    } else {
      // 移除特定监听
      const callbacks = this.events.get(event)!;
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
      if (callbacks.length === 0) {
        this.events.delete(event);
      }
    }
  }

  /**
   * 触发事件
   * @param event 事件名称
   * @param data 事件数据
   */
  emit(event: string, data?: any): void {
    if (!this.events.has(event)) {
      return;
    }

    const callbacks = this.events.get(event)!;
    callbacks.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error(`EventBus error in event '${event}':`, error);
      }
    });
  }

  /**
   * 一次性监听事件
   * @param event 事件名称
   * @param callback 回调函数
   */
  once(event: string, callback: Function): void {
    const onceCallback = (data: any) => {
      callback(data);
      this.off(event, onceCallback);
    };
    this.on(event, onceCallback);
  }

  /**
   * 检查事件是否有监听器
   * @param event 事件名称
   */
  has(event: string): boolean {
    return this.events.has(event) && this.events.get(event)!.length > 0;
  }

  /**
   * 获取事件监听器数量
   * @param event 事件名称
   */
  listenerCount(event: string): number {
    return this.events.has(event) ? this.events.get(event)!.length : 0;
  }

  /**
   * 移除所有事件监听器
   */
  removeAllListeners(): void {
    this.events.clear();
  }
}

// 创建全局事件总线实例
const eventBus = new EventBus();

// 导出默认实例
export default eventBus;