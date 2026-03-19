// 引入unocss css
import '@/plugins/unocss'

// 导入全局的svg图标
import '@/plugins/svgIcon'

// 初始化多语言
import { setupI18n } from '@/plugins/vueI18n'

// 引入状态管理
import { setupStore } from '@/store'

// 全局组件
import { setupGlobCom } from '@/components'

import './styles/element/index.scss'

// 引入 element-plus
import { setupElementPlus } from '@/plugins/elementPlus'

// 引入 form-create
import { setupFormCreate } from '@/plugins/formCreate'

// 引入全局样式
import '@/styles/index.scss'

// 引入动画
import '@/plugins/animate.css'

// 路由
import router, { setupRouter } from '@/router'

// 指令
import { setupAuth, setupMountedFocus } from '@/directives'

// 引入cesium
import cesiumPlugin from '@/plugins/cesium.js'
// 引入vue-cesium
import VueCesium from 'vue-cesium'
import 'vue-cesium/dist/index.css'

import { createApp } from 'vue'

import App from './App.vue'

import './permission'

import '@/plugins/tongji' // 百度统计
import Logger from '@/utils/Logger'

import VueDOMPurifyHTML from 'vue-dompurify-html' // 解决v-html 的安全隐患
import veODesignDarkCulturalTourism from '@visactor/vchart-theme/public/veODesignDarkCulturalTourism.json';
import VChart from '@visactor/vchart';

veODesignDarkCulturalTourism.type = 'dark' as const;
// register the theme
VChart.ThemeManager.registerTheme('veODesignDarkCulturalTourism', veODesignDarkCulturalTourism);

// apply the theme
VChart.ThemeManager.setCurrentTheme('veODesignDarkCulturalTourism');
import VueAMap, {initAMapApiLoader} from '@vuemap/vue-amap';
// import VueAMapLoca from '@vuemap/vue-amap-loca';
// import VueAMapExtra from '@vuemap/vue-amap-extra';
import '@vuemap/vue-amap/dist/style.css'

const apiKeys = [
  {
  key: 'de68fb14b5cf4a755b28652f427c6048',
  securityJsCode: '38118cc16bdb763e19f4978cfcbddd38', // mc
  Loca:{
   version: '2.0.0' 
  },
},
{
  key: '1bdd5d6aa904df519e8bba5a2eed1949',
  securityJsCode: 'c9aed70b617059b4a6f77945d2b3feb7', // yao
  Loca:{
    version: '2.0.0' 
  } // 如果需要使用loca组件库，需要加载Loca
}
]


const getRandomApiKey = () => {
  return apiKeys[Math.floor(Math.random() * apiKeys.length)]
}



initAMapApiLoader(getRandomApiKey())

// 创建实例
const setupAll = async () => {
  const app = createApp(App)

  await setupI18n(app)

  setupStore(app)

  setupGlobCom(app)

  setupElementPlus(app)

  setupFormCreate(app)

  setupRouter(app)

  // directives 指令
  setupAuth(app)
  setupMountedFocus(app)

  await router.isReady()

  app.use(VueDOMPurifyHTML)

  // 使用vue-cesium - 配置本地Cesium资源
  app.use(VueCesium, {
    // cesiumPath: 'https://unpkg.com/cesium@1.90.0/Build/Cesium/Cesium.js', // 移除CDN，使用本地
    accessToken: import.meta.env.VITE_CESIUM_TOKEN || '',
    // 优化Cesium资源加载配置
    options: {
      defaultAccessToken: import.meta.env.VITE_CESIUM_TOKEN || '',
    }
  })

  app.mount('#app')
}

setupAll()

Logger.prettyPrimary(`欢迎使用`, import.meta.env.VITE_APP_TITLE)
Logger.prettyPrimary(`版本`, import.meta.env.VITE_APP_VERSION)
