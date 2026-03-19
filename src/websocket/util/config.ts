import { ELocalStorageKey } from '@/types/enums'
import { CURRENT_CONFIG } from '@/api/http/config'
import { getRefreshToken } from '@/utils/auth'

export function getWebsocketUrl () {
  // const token: string = localStorage.getItem(ELocalStorageKey.Token) || '' as string
  // const url = CURRENT_CONFIG.websocketURL + '?x-auth-token=' + encodeURI(token)
  const url = import.meta.env.VITE_WS_URL + '?token=' + getRefreshToken()
  console.warn('getWebsocketUrl =======>', url)
  return url
}
