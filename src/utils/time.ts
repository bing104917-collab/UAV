import {
  DATE_FORMAT,
  DEFAULT_PLACEHOLDER
} from '@/utils/constants'
import moment, { Moment } from 'moment'

// 时间字符串 或者 Unix 时间戳（毫秒数）
export function formatDateTime (time: string | number, format = DATE_FORMAT) {
  return time ? moment(time).format(format) : DEFAULT_PLACEHOLDER
}

// Unix 时间戳 (秒或毫秒)
export function formatUnixTime (time: number, format = DATE_FORMAT): string {
  if (!time) return DEFAULT_PLACEHOLDER
  
  // 检测时间戳单位：如果时间戳长度大于10位，说明是毫秒级，需要转换为秒级
  const timestamp = time.toString().length > 10 ? time / 1000 : time
  
  return moment.unix(timestamp).format(format)
}
