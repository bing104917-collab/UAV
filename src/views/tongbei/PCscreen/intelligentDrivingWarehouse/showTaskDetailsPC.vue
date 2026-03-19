<template>
  <div class="screen-wrapper">
    <v-scale-screen width="1920" height="1080" :fullScreen="true" :autoScale="true">
    <div class="layout-container">
      <SuperScreenHeaderPC @toggle-panel="handleTogglePanel" />
      <div class="layout-content">
        <div v-if="isResizing || isResizingV" class="resize-overlay-global" :style="{ cursor: isResizing ? 'col-resize' : 'row-resize' }"></div>
        
        <ScreenDialogPC
          v-model="drawer"
          title="设备告警信息"
          size="65%"
          height="800px"
          style="z-index:9999;"
        >
          <HmsPC :deviceSn="dockSn" :childDeviceSn="uavSn" />
        </ScreenDialogPC>

        <!-- 任务下发弹窗 -->
        <TaskDialog ref="taskDialogRef" @confirm="handleTaskConfirm" />


        <!-- 任务动态面板 -->
        <div class="task-dynamic-panel" :class="{ 'is-show': showTaskDynamic }" :style="{ '--panel-width': '320px' }">
          <div class="panel-content">
            <div class="panel-column task-info-col">
              <TaskInfoPC />
            </div>
          </div>
        </div>

        <!-- 任务日志面板 -->
        <div class="task-dynamic-panel" :class="{ 'is-show': showTaskLog }" :style="{ '--panel-width': '320px' }">
          <div class="panel-content">
            <div class="panel-column flight-log-col">
              <FlightLogPC :details-data="detailsData" :kmz-url="kmzUrl" />
            </div>
          </div>
        </div>

        <!-- 设备信息面板 -->
        <div class="task-dynamic-panel" :class="{ 'is-show': showDeviceInfo }" :style="{ '--panel-width': '360px' }">
          <div class="panel-content">
            <div class="panel-column device-info-col">
              <DeviceInfoPC :dock-sn="dockSn" :uav-sn="uavSn" @open-hms-list="openHmsList" />
            </div>
          </div>
        </div>

        <!-- 告警记录面板 -->
        <div class="task-dynamic-panel" :class="{ 'is-show': showWarningRecord }" :style="{ '--panel-width': '360px' }">
          <div class="panel-content">
            <div class="panel-column warning-record-col">
              <WarningRecord :task-id="taskId" />
            </div>
          </div>
        </div>

        <!-- 左侧部分：地图和辅助信息 -->
        <div class="left-section" :class="{ 'is-resizing-active': isResizing || isResizingV }" :style="{ width: leftSectionWidth + 'px', minWidth: leftSectionWidth > 0 ? '200px' : '0' }">
          <!-- 地图模块 -->
          <div class="map-box greenBorder" :class="{ 'full-height': isMapFullHeight }" v-show="!isAuxFullHeight" :style="{ height: isMapFullHeight ? '100%' : `calc(${topSectionHeight}% - 7.5px)` }">
            <!-- 模块切换按钮 -->
            <div class="module-controls">
              <el-tooltip content="切换到主屏幕" placement="bottom" trigger="hover">
                <div class="control-btn" @click.stop="swapToMain('map')">
                  <img class="custom-icon" :src="svg_swap_main" width="16" height="16" />
                </div>
              </el-tooltip>
              <el-tooltip :content="isMapFullHeight ? '还原高度' : '高度全屏'" placement="bottom" trigger="hover">
                <div class="control-btn" @click.stop="toggleFullHeight('map')">
                  <img v-if="!isMapFullHeight" :src="svg_full_height" width="16" height="16" />
                  <img v-else :src="svg_exit_full_height" width="16" height="16" />
                </div>
              </el-tooltip>
            </div>

            <template v-if="mainModule === 'map'">
              <LiveBarOnePC v-if="uavShow == true && uavSn" :dock-sn="dockSn" :live-sn="uavSn" :live-type="'99-0-0'" :task-id="taskId" :main-module="mainModule" :mode-code="modeCode" :uav-info="uavInfo" />
              <LiveBarOnePC v-else-if="uavShow == false && dockSn" :dock-sn="dockSn" :live-sn="dockSn" :main-module="mainModule" :mode-code="modeCode" />
              <div v-else class="no-data-placeholder">直播未开启</div>
            </template>
            <div v-show="mainModule !== 'map'" id="sidebar-map-container" style="position: relative; width: 100%; height: 100%; flex: 1;"></div>
          </div>

          <!-- 垂直拖拽调节高度手柄 -->
          <div 
            v-if="!isMapFullHeight && !isAuxFullHeight" 
            class="resize-handler-v" 
            :class="{ 'is-resizing': isResizingV }" 
            @mousedown="startResizingV"
          >
            <div class="handler-line"></div>
          </div>

          <!-- 辅助信息模块 -->
          <div class="aux-info-box greenBorder" :class="{ 'full-height': isAuxFullHeight }" v-show="!isMapFullHeight" :style="{ height: isAuxFullHeight ? '100%' : `calc(${100 - topSectionHeight}% - 7.5px)` }">
            <!-- 模块切换按钮 -->
            <div class="module-controls">
              <el-tooltip content="切换到主屏幕" placement="top" trigger="hover">
                <div class="control-btn" @click.stop="swapToMain('aux')">
                  <img class="custom-icon" :src="svg_swap_main" width="16" height="16" />
                </div>
              </el-tooltip>
              <el-tooltip :content="isAuxFullHeight ? '还原高度' : '高度全屏'" placement="top" trigger="hover">
                <div class="control-btn" @click.stop="toggleFullHeight('aux')">
                  <img v-if="!isAuxFullHeight" :src="svg_full_height" width="16" height="16" />
                  <img v-else :src="svg_exit_full_height" width="16" height="16" />
                </div>
              </el-tooltip>
            </div>

            <template v-if="mainModule === 'aux'">
              <!-- 如果主屏幕在显示辅助信息，侧边栏显示原本的主直播 -->
              <LiveBarOnePC v-if="uavShow == true && uavSn" :dock-sn="dockSn" :live-sn="uavSn" :live-type="'99-0-0'" :task-id="taskId" :is-main-screen="false" :main-module="mainModule" :mode-code="modeCode" :uav-info="uavInfo" />
              <LiveBarOnePC v-else-if="uavShow == false && dockSn" :dock-sn="dockSn" :live-sn="dockSn" :is-main-screen="false" :main-module="mainModule" :mode-code="modeCode" />
              <div v-else class="no-data-placeholder">无人机直播未开启</div>
            </template>
            <el-tabs v-else v-model="activeAuxTab" class="aux-tabs">
              <el-tab-pane label="机场" name="airport">
                <!-- 机场直播画面 -->
                <LiveBarOnePC v-if="dockSn" :dock-sn="dockSn" :live-sn="dockSn" :live-type="'165-0-7'" :is-main-screen="false" :mode-code="modeCode" />
                <div v-else class="no-data-placeholder">未检测到机场设备</div>
              </el-tab-pane>
              <el-tab-pane label="辅助影像" name="auxiliary">
                <!-- 辅助影像直播 -->
                <LiveBarOnePC v-if="uavSn" :dock-sn="dockSn" :live-sn="uavSn" :live-type="'176-0-0'" :task-id="taskId" :is-main-screen="false" :mode-code="modeCode" />
                <div v-else class="no-data-placeholder">辅助影像直播未开启</div>
              </el-tab-pane>
              <el-tab-pane label="素材" name="live">
                <div v-if="isLoadingImages" class="loading-placeholder">
                  <el-icon class="is-loading"><Loading /></el-icon>
                  <span>图片正在加载中，请稍后...</span>
                </div>
                <div class="material-list-container" v-else-if="images.length > 0 || mp4Arr.length > 0">
                  <div class="material-grid">
                    <!-- 视频素材 -->
                    <div v-for="(vid, index) in mp4Arr" :key="'vid-'+index" class="material-item video-item" @click="handleVideoPreview(vid)">
                      <div class="video-thumb">
                        <video :src="vid" muted @mouseenter="(e) => (e.target as HTMLVideoElement).play()" @mouseleave="(e) => { (e.target as HTMLVideoElement).pause(); (e.target as HTMLVideoElement).currentTime = 0; }"></video>
                        <div class="play-icon">
                          <el-icon><VideoPlay /></el-icon>
                        </div>
                      </div>
                      <div class="item-info">视频素材 {{ index + 1 }}</div>
                    </div>
                    <!-- 图片素材 -->
                    <div v-for="(img, index) in images" :key="'img-'+index" class="material-item image-item" @click="handlePreview(index)">
                      <el-image :src="img" fit="cover" lazy>
                        <template #placeholder>
                          <div class="image-slot">加载中...</div>
                        </template>
                      </el-image>
                      <div class="item-info">拍摄照片 {{ index + 1 }}</div>
                    </div>
                  </div>
                </div>
                <div v-else class="no-data-placeholder">
                  <el-empty description="暂无飞行素材" :image-size="60" />
                </div>
              </el-tab-pane>
              <el-tab-pane label="云端智能算法" name="ai">
                <template v-if="mainModule === 'ai'">
                  <LiveBarOnePC v-if="uavShow == true && uavSn" :dock-sn="dockSn" :live-sn="uavSn" :live-type="'99-0-0'" :task-id="taskId" :is-main-screen="false" :main-module="mainModule" :mode-code="modeCode" :uav-info="uavInfo" />
                  <LiveBarOnePC v-else-if="uavShow == false && dockSn" :dock-sn="dockSn" :live-sn="dockSn" :is-main-screen="false" :main-module="mainModule" :mode-code="modeCode" />
                  <div v-else class="no-data-placeholder">无人机直播未开启</div>
                </template>
                <div v-else class="ai-algorithm-placeholder">
                  <el-empty description="智能算法模块正在接入中..." :image-size="100" />
                </div>
              </el-tab-pane>
            </el-tabs>
          </div>
        </div>

        <!-- 拖拽调节宽度手柄 -->
        <div class="resize-handler" :class="{ 'is-resizing': isResizing }" @mousedown="startResizing">
          <div class="handler-line"></div>
        </div>
        <!-- 右侧部分：大屏直播和飞控 -->
        <div class="right-section">
          <div class="main-live-box greenBorder">
            <!-- 垂直工具栏：与直播同高，位于左侧 -->
            <div class="vertical-toolbar-placeholder">
              <!-- 任务动态、任务日志、设备信息按钮已隐藏，功能通过SuperScreenHeaderPC控制 -->
              <div style="display: none;">
                <el-tooltip content="任务动态" placement="right" trigger="hover">
                  <div class="toolbar-item" :class="{ active: showTaskDynamic }" @click="showTaskDynamic = !showTaskDynamic; if(showTaskDynamic) { showTaskLog = false; showDeviceInfo = false; }">
                    <el-icon><List /></el-icon>
                  </div>
                </el-tooltip>
                <el-tooltip content="任务日志" placement="right" trigger="hover">
                  <div class="toolbar-item" :class="{ active: showTaskLog }" @click="showTaskLog = !showTaskLog; if(showTaskLog) { showTaskDynamic = false; showDeviceInfo = false; }">
                    <el-icon><Memo /></el-icon>
                  </div>
                </el-tooltip>
                <el-tooltip content="设备信息" placement="right" trigger="hover">
                  <div class="toolbar-item" :class="{ active: showDeviceInfo }" @click="showDeviceInfo = !showDeviceInfo; if(showDeviceInfo) { showTaskDynamic = false; showTaskLog = false; }">
                    <el-icon><Cpu /></el-icon>
                  </div>
                </el-tooltip>
              </div>

              <!-- <div class="toolbar-divider"></div> -->
             
               <el-tooltip content="拍照" placement="right" trigger="hover">
                <div class="toolbar-item" :class="{ disabled: !uavShow }" @click="handleToolbarAction('takePhoto')">
                  <el-icon><Camera /></el-icon>
                </div>
              </el-tooltip>
              <el-tooltip content="录像" placement="right" trigger="hover">
                <div class="toolbar-item" :class="{ active: isRecording, disabled: !uavShow }" @click="handleToolbarAction('toggleRecording')">
                  <el-icon><VideoCamera /></el-icon>
                </div>
              </el-tooltip>
               <el-tooltip content="喊话器" placement="right" trigger="hover">
                <div class="toolbar-item" :class="{ disabled: !uavShow }" @click="handleToolbarAction('toggleMegaphone')">
                  <el-icon><Microphone /></el-icon>
                </div>
              </el-tooltip>
              
              <el-tooltip :content="liveType === 'ir' ? (isSplitScreen ? '取消分屏' : '分屏显示') : '仅红外模式支持分屏'" placement="right" trigger="hover">
                <div 
                  class="toolbar-item" 
                  :class="{ active: isSplitScreen, disabled: liveType !== 'ir' }" 
                  @click="toggleSplitScreen"
                >
                  <el-icon><Grid /></el-icon>
                </div>
              </el-tooltip>
              <div class="toolbar-divider"></div>

              <!-- AI识别 -->
              <el-tooltip :content="aiDetectionStatus.enabled ? '关闭AI识别' : '开启AI识别'" placement="right" trigger="hover">
                <div 
                  class="toolbar-item" 
                  :class="{ active: aiDetectionStatus.enabled, disabled: !uavShow }"
                  @click="toggleAIDetection"
                >
                  <img 
                    width="22px" 
                    height="22px" 
                    :src="aiDetectionStatus.enabled ? iconAi1 : iconAi" 
                    alt="AI识别" 
                  />
                </div>
              </el-tooltip>

              <!-- AI目标跟随 -->
              <el-tooltip :content="aiTrackingStatus.enabled ? '关闭AI目标跟随' : '开启AI目标跟随'" placement="right" trigger="hover">
                <div 
                  class="toolbar-item" 
                  :class="{ active: aiTrackingStatus.enabled, disabled: !uavShow }"
                  @click="toggleAITracking"
                >
                  <img 
                    width="22px" 
                    height="22px" 
                    :src="aiTrackingStatus.enabled ? iconAiTracking1 : iconAiTracking" 
                    alt="AI目标跟随" 
                  />
                </div>
              </el-tooltip>

              <!-- 激光测距 -->
              <el-tooltip :content="laserRangingStatus.enabled ? '关闭激光测距' : '开启激光测距'" placement="right" trigger="hover">
                <div 
                  class="toolbar-item" 
                  :class="{ active: laserRangingStatus.enabled, disabled: !uavShow }"
                  @click="toggleLaserRanging"
                >
                  <img 
                    width="22px" 
                    height="22px" 
                    :src="laserRangingStatus.enabled ? iconLaserRanging1 : iconLaserRanging" 
                    alt="激光测距" 
                  />
                </div>
              </el-tooltip>

              <!-- 激光打点 -->
              <el-tooltip :content="laserPinPointStatus.enabled ? '关闭激光打点' : '开启激光打点'" placement="right" trigger="hover">
                <div 
                  class="toolbar-item" 
                  :class="{ active: laserPinPointStatus.enabled, disabled: !uavShow }"
                  @click="toggleLaserPinPoint"
                >
                  <img 
                    width="22px" 
                    height="22px" 
                    :src="laserPinPointStatus.enabled ? iconLaserPinPoint1 : iconLaserPinPoint" 
                    alt="激光打点" 
                  />
                </div>
              </el-tooltip>

              <!-- AR功能开关 -->
              <el-tooltip :content="isARMode ? '关闭AR' : '开启AR'" placement="right" trigger="hover">
                <div 
                  class="toolbar-item" 
                  :class="{ active: isARMode, disabled: !uavShow || mainModule !== 'uav_live' }" 
                  @click="toggleARMode"
                >
                  <span class="ar-icon-text">AR</span>
                </div>
              </el-tooltip>

              <div class="toolbar-divider"></div>
              
              <el-popover
            placement="right"
            :width="400"
            trigger="click"
            popper-class="camera-config-popover"
            :teleported="false"
          >
            <template #reference>
              <div class="toolbar-item">
                <el-tooltip content="相机配置" placement="right" trigger="hover">
                  <el-icon><Operation /></el-icon>
                </el-tooltip>
              </div>
            </template>
            <div class="camera-config-popover-content">
              <CameraConfiguration />
            </div>
          </el-popover>
              
              <el-popover
            placement="right"
            :width="1000"
            trigger="click"
            popper-class="keyboard-popover"
            :teleported="false"
          >
            <template #reference>
              <div class="toolbar-item">
                <el-tooltip content="操控说明" placement="right" trigger="hover">
                  <img :src="keyInfo_icon" class="keyboard-icon" />
                </el-tooltip>
              </div>
            </template>
            <div class="key-info-popover-content">
              <img :src="keyInfo" class="key-info-img-small" />
            </div>
          </el-popover>
              
              <div class="spacer"></div>
              
              <div class="placeholder-text">功能工具栏</div>
            </div>

            <!-- 直播内容包裹容器 -->
            <div class="live-content-wrapper">
              <!-- 主直播模块：根据 mainModule 状态切换显示内容 -->
              <div v-show="mainModule === 'map'" id="main-map-container" style="position: relative; width: 100%; height: 100%;"></div>
              
              <template v-if="mainModule === 'aux'">
                <el-tabs v-model="activeAuxTab" class="aux-tabs main-tabs">
                  <el-tab-pane label="机场" name="airport">
                    <!-- 机场直播画面 -->
                    <LiveBarOnePC v-if="dockSn" :dock-sn="dockSn" :live-sn="dockSn" :live-type="'165-0-7'" :is-main-screen="true" :main-module="mainModule" :mode-code="modeCode" />
                    <div v-else class="no-live">未检测到机场设备</div>
                  </el-tab-pane>
                  <el-tab-pane label="辅助影像" name="auxiliary">
                    <!-- 辅助影像直播 -->
                    <LiveBarOnePC v-if="uavSn" :dock-sn="dockSn" :live-sn="uavSn" :live-type="'176-0-0'" :task-id="taskId" :is-main-screen="true" :main-module="mainModule" :mode-code="modeCode" />
                    <div v-else class="no-data-placeholder">辅助影像直播未开启</div>
                  </el-tab-pane>
                  <el-tab-pane label="素材" name="live">
                    <div v-if="isLoadingImages" class="loading-placeholder">
                      <el-icon class="is-loading"><Loading /></el-icon>
                      <span>图片正在加载中，请稍后...</span>
                    </div>
                    <div class="material-list-container" v-else-if="images.length > 0 || mp4Arr.length > 0">
                      <div class="material-grid">
                        <div v-for="(vid, index) in mp4Arr" :key="'vid-'+index" class="material-item video-item" @click="handleVideoPreview(vid)">
                          <div class="video-thumb">
                            <video :src="vid" muted @mouseenter="(e) => (e.target as HTMLVideoElement).play()" @mouseleave="(e) => { (e.target as HTMLVideoElement).pause(); (e.target as HTMLVideoElement).currentTime = 0; }"></video>
                            <div class="play-icon"><el-icon><VideoPlay /></el-icon></div>
                          </div>
                          <div class="item-info">视频素材 {{ index + 1 }}</div>
                        </div>
                        <div v-for="(img, index) in images" :key="'img-'+index" class="material-item image-item" @click="handlePreview(index)">
                          <el-image :src="img" fit="cover" lazy/>
                          <div class="item-info">拍摄照片 {{ index + 1 }}</div>
                        </div>
                      </div>
                    </div>
                    <div v-else class="no-live"><el-empty description="暂无飞行素材" :image-size="60" /></div>
                  </el-tab-pane>
                  <el-tab-pane label="云端智能算法" name="ai">
                    <div class="ai-algorithm-placeholder">
                      <el-empty description="智能算法模块正在接入中..." :image-size="100" />
                    </div>
                  </el-tab-pane>
                </el-tabs>
              </template>
              <!-- 无人机直播布局 -->
              <template v-if="mainModule === 'uav_live'">
                <!-- 有无人机任务时显示无人机直播，没有时显示机场直播 -->
                <LiveBarOnePC v-if="uavShow == true && uavSn" :dock-sn="dockSn" :live-sn="uavSn" :live-type="'99-0-0'" :task-id="taskId" :is-main-screen="true" :main-module="mainModule" :mode-code="modeCode" :uav-info="uavInfo" />
                <LiveBarOnePC v-else-if="uavShow == false && dockSn" :dock-sn="dockSn" :live-sn="dockSn" :is-main-screen="true" :main-module="mainModule" :mode-code="modeCode" />
                <!-- 无人机视频操作层 -->
                <div id="live-full-picture" class="live-full-picture"></div>
                <div class="ai-container"></div>
                <div class="laser-ranging-container"></div>
              </template>

              <!-- HUD 覆盖层：罗盘、电池等（相对于 live-content-wrapper 定位） -->
              <div class="hud-overlay" v-if="mainModule === 'uav_live'">
                <BatteryModulePC v-if="uavSn" :width="'100%'" :scale="1" class="battery-hud" />
                
                <!-- 直播相机控制（左上角） -->
                <div v-if="uavSn" class="live-camera-controls">
                  <!-- 直播类型切换 -->
                  <div class="live-type-buttons">
                    <button 
                      v-for="(label, key) in liveOptions" 
                      :key="key"
                      :class="['camera-btn', { active: liveType === key, disabled: !uavSn || !uavShow }]"
                      :disabled="!uavSn || !uavShow"
                      @click="updateLiveType(key)"
                    >
                      {{ label }}
                    </button>
                  </div>

                  <!-- 直播质量切换 -->
                  <div class="live-quality-buttons">
                    <div class="quality-selector">
                      <!-- 当前选中的清晰度 -->
                      <button 
                        class="quality-btn active"
                        @click="isQualityOptionsOpen = !isQualityOptionsOpen"
                      >
                        {{ qualityOptions[quality] }}
                      </button>
                      <!-- 展开的清晰度选项 -->
                      <div v-if="isQualityOptionsOpen" class="quality-dropdown">
                        <button 
                          v-for="(label, key) in qualityOptions" 
                          :key="key"
                          :class="['quality-btn', { active: quality === key }]"
                          @click="() => {
                            handleQualityChange(key);
                            isQualityOptionsOpen = false;
                          }"
                        >
                          {{ label }}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 远程控制模块（包含飞行控制按钮和罗盘） -->
              <div v-if="mainModule === 'uav_live'" class="remote-control-hud">
                <FlightControllerPC
                  ref="DRC"
                  :sn="dockSn"
                  :uavSn="uavSn"
                  :groupId="2222"
                  :taskId="taskId.toString()"
                  :cameraType="'wide'"
                  :deviceInfo="{} as any"
                  :payloads="[]"
                />
              </div>

              <!-- 飞行控制按钮组 -->
              <div v-if="mainModule === 'uav_live'" class="flight-control-buttons">
                <!-- 空闲状态下显示一键起飞按钮 -->
                <template v-if="modeCode === 'IDLE' || modeCode === '0'">
                  <button 
                    class="control-btn"
                    @click="handleTakeOff"
                  >
                    一键起飞
                  </button>
                </template>
                <!-- 其他状态下显示一键返航、远程控制等按钮 -->
                <template v-else>
                  <!-- 远程调试模式下不显示这些按钮 -->
                  <template v-if="modeCode !== 'DEBUG'">
                    <button 
                      class="control-btn"
                      @click="handleToolbarAction('returnHome')"
                    >
                      一键返航
                    </button>
                    <button 
                      :class="['control-btn', { active: isFlightControl }]"
                      @click="handleToolbarAction('toggleControl')"
                    >
                      远程控制
                    </button>
                    <button 
                      class="control-btn"
                      @click="handleToolbarAction('toggleMission')"
                    >
                      {{ taskStatus === 0 ? '恢复任务' : '暂停任务' }}
                    </button>
                  </template>
                </template>
              </div>
            </div>
          </div>
        </div>

        <!-- 暂时隐藏的其他模块 -->
        <!--
        <div class="hidden-modules">
          <TaskInfoPC class="greenBorder -h40px" />
          <FlightLogPC :details-data="detailsData" class="greenBorder" />
          <FlightMaterialPC class="greenBorder" :images="images" :iot-length="iotLength" @preview="handlePreview" />
          <DeviceInfoPC :dock-sn="dockSn" :uav-sn="uavSn" @open-hms-list="openHmsList" class="greenBorder -h40px" />
        </div>

        <MegaphoneContainerPC v-if="showMegaphone" :dock-sn="dockSn" />
        
        <ScreenDialogPC
          v-model="drawer"
          title="设备告警信息"
          size="40%"
          height="2000px"
          style="z-index:9999;"
        >
          <HmsPC :deviceSn="dockSn" :childDeviceSn="uavSn" />
        </ScreenDialogPC>
        -->
      </div>
    </div>
  </v-scale-screen>
</div>

  <!-- 操控说明弹窗已改为 Popover -->
  
  <Teleport v-if="isMounted" :to="mainModule === 'map' ? '#main-map-container' : '#sidebar-map-container'">
    <FlightMap3d 
      :kmz-url="kmzUrl" 
      :details-data="detailsData" 
      :uav-info="uavInfo" 
      :home-center="homeCenter"
      :main-module="mainModule"
    />
    <div v-if="showMegaphone" class="megaphone-overlay">
      <MegaphoneContainerPC :dock-sn="dockSn" />
    </div>
  </Teleport>

  <div v-if="fullScreen" class="fullscreen-preview" @click="closePreview">
      <img v-if="previewIndex !== -1" :src="images[previewIndex]" class="preview-image" @click.stop />
      <video v-if="videoPreviewUrl" :src="videoPreviewUrl" class="preview-video" controls autoplay @click.stop></video>
      
      <!-- 上一张/下一张按钮 -->
      <button 
        v-if="previewIndex !== -1" 
        class="nav-button prev-button"
        @click.stop="prevImage"
        :disabled="previewIndex <= 0"
        aria-label="上一张"
      >
        &lt;
      </button>
      <button 
        v-if="previewIndex !== -1" 
        class="nav-button next-button"
        @click.stop="nextImage"
        :disabled="previewIndex >= images.length - 1"
        aria-label="下一张"
      >
        &gt;
      </button>
      
      <!-- 分页显示 -->
      <div v-if="previewIndex !== -1" class="pagination-info">
        {{ previewIndex + 1 }} / {{ images.length }}
      </div>
      
      <button 
        class="close-button"
        @click.stop="closePreview"
        aria-label="关闭"
      >
        ×
      </button>
    </div>

</template>

<script lang="ts" setup>
// 引入 v-scale-screen 组件
import VScaleScreen from 'v-scale-screen'

// 引入子组件
import SuperScreenHeaderPC from './SuperScreenHeaderPC.vue'; // 引入 SuperScreenHeader  头部组件 
import FlightLogPC from './FlightLogPC.vue'; // 引入 FlightLog  日志组件
import LiveBarOnePC from './LiveBarOnePC.vue'; // 引入 LiveBar 直播组件
import DeviceInfoPC from './DeviceInfoPC.vue'; // 引入 DeviceInfo 设备信息组件
import FlightMap3d from './mapContainerPC.vue'; // 引入 FlightMap3d 飞行地图组件
import FlightControllerPC from './FlightControllerPC.vue'; // 引入 FlightController 远程控制组件

import TaskInfoPC from './TaskInfoPC.vue'; // 引入 TaskInfo 任务信息组件
import BatteryModulePC from './BatteryModulePC.vue'; // 引入 BatteryModule 电量模块组件
import { ref, onMounted, onUnmounted, watch, reactive } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import request from '@/api/http/request';
import { 
  Camera, 
  VideoCamera, 
  HomeFilled, 
  Pointer, 
  Microphone,
  VideoPause,
  VideoPlay,
  Cpu,
  List,
  Memo,
  Grid,
  Setting,
  Operation,

} from '@element-plus/icons-vue'
import { TaskDetailApi } from '@/api/tongbei/taskdetail'
import { DeviceApi } from '@/api/tongbei/device'
import * as ConfigApi from '@/api/infra/config'
import EventBus from '@/event-bus'
import keyInfo_icon from "@/assets/svgs/keyInfo.svg";
import svg_swap_main from "@/assets/svgs/swap_main.svg";
import svg_full_height from "@/assets/svgs/full_height.svg";
import svg_exit_full_height from "@/assets/svgs/exit_full_height.svg";
import keyInfo from "@/assets/imgs/keyInfo.png";

// AI识别相关图标
import iconAi from "@/assets/svgs/AIshibie.svg";
import iconAi1 from "@/assets/svgs/AIshibie1.svg";
import iconAiTracking from "@/assets/svgs/targetTracking.svg";
import iconAiTracking1 from "@/assets/svgs/targetTracking1.svg";

// 激光测距和打点图标
import iconLaserRanging from "@/assets/svgs/LaserRanging.svg";
import iconLaserRanging1 from "@/assets/svgs/LaserRanging1.svg";
import iconLaserPinPoint from "@/assets/svgs/LaserPointer.svg";
import iconLaserPinPoint1 from "@/assets/svgs/LaserPointer1.svg";
// 喊话器组件
import MegaphoneContainerPC from './MegaphoneContainerPC.vue';
// 设备告警组件
import ScreenDialogPC from './screenDialogPC.vue';
import HmsPC from './hmsPC.vue';
import TaskDialog from '@/views/tongbei/screen/UAV/components/TaskDialog.vue';
// 相机配置组件
import CameraConfiguration from '../components/CameraConfiguration.vue';
import TaskDialogPC from './TaskDialogPC.vue';
import WarningRecord from './warningRecord.vue';

import { useConnectMqtt } from "@/components/g-map/use-connect-mqtt";
import iconTarget from "@/assets/svgs/shizixing.svg";
// 引入打点需要的 API
import { WaylineFileApi } from '@/api/tongbei/wayline';

const aiContainerRef = ref<HTMLElement>();

const showTaskDynamic = ref(true); // 任务动态面板显示，默认打开
const showTaskLog = ref(false); // 任务日志面板显示
const showDeviceInfo = ref(false); // 设备信息面板显示
const showWarningRecord = ref(false); // 告警记录面板显示
const drawer = ref(false); // 抽屉的显示
const showMegaphone = ref(false); // 控制喊话器显示状态
const isARMode = ref(false); // AR模式状态

const toggleARMode = () => {
  if (!uavShow.value || mainModule.value !== 'uav_live') {
    ElMessage.warning('AR功能仅支持无人机直播');
    return;
  }
  EventBus.emit('toggle-ar-mode');
};

// AI功能状态管理
const aiDetectionStatus = ref({
  enabled: false,
  filterTypes: {
    [2]: true, // 人
    [3]: true, // 车
    [4]: true, // 船
    [128]: true // 烟
  },
  typeCounts: {
    [2]: 0, // 人
    [3]: 0, // 车
    [4]: 0, // 船
    [128]: 0 // 烟
  }
});

const aiTrackingStatus = ref({
  enabled: false,
  trackingId: null as number | null
});

const laserRangingStatus = ref({
  enabled: false,
  measure_target_distance: 0,
  measure_target_longitude: 0,
  measure_target_latitude: 0,
  measure_target_altitude: 0
});
const toggleLaserPinPoint = async () => {
  if (!uavShow.value || !laserRangingStatus.value.enabled) {
    ElMessage.warning('请先开启激光测距并确保无人机在线');
    return;
  }

  const { measure_target_longitude, measure_target_latitude, measure_target_altitude, measure_target_distance } = laserRangingStatus.value;
  
  if (!measure_target_longitude) {
    ElMessage.warning('未获取到有效激光坐标');
    return;
  }

  try {
    const coordinates = [[measure_target_longitude, measure_target_latitude, measure_target_altitude]];
    const content = {
      type: 'Feature',
      properties: { color: '#2CA02C', clampToGround: true },
      geometry: { type: 'Point', coordinates: coordinates }
    };

    // 1. 调用接口保存到云端数据库
    await WaylineFileApi.createElement({
      elementName: `激光打点-${measure_target_distance.toFixed(1)}m`,
      elementData: {
        element_source: 1,
        type: 0,
        content: content,
        resource: { type: 0, content: content }
      }
    });

    // 2. 通知地图组件实时渲染新点位
    EventBus.emit('addPinPoint', { 
      elementName: `激光打点-${measure_target_distance.toFixed(1)}m`,
      coordinates: coordinates[0] 
    });

    ElMessage.success('云端打点成功');
  } catch (error) {
    ElMessage.error('打点失败');
  }
};

const laserPinPointStatus = ref({
  enabled: false
});

// 处理来自SuperScreenHeaderPC的面板切换事件
const handleTogglePanel = (panelType: string, isShow: boolean) => {
  // 重置所有面板状态
  showTaskDynamic.value = false
  showTaskLog.value = false
  showDeviceInfo.value = false
  showWarningRecord.value = false
  
  // 根据面板类型设置对应状态
  switch (panelType) {
    case 'taskDynamic':
      showTaskDynamic.value = isShow
      break
    case 'taskLog':
      showTaskLog.value = isShow
      break
    case 'deviceInfo':
      showDeviceInfo.value = isShow
      break
    case 'warningRecord':
      showWarningRecord.value = isShow
      break
  }
}



const activeAuxTab = ref('airport'); // 辅助板块当前激活的标签
const taskStatus = ref(0) // 任务状态
  const isMounted = ref(false);

  onMounted(() => {
    isMounted.value = true;
    
    // 监听 AR 模式变化
    EventBus.on('ar-mode-changed', (val: boolean) => {
      isARMode.value = val;
    });
  });

  onUnmounted(() => {
    EventBus.off('ar-mode-changed');
  });
  
  // 模块位置管理
  const mainModule = ref('uav_live'); // 主屏幕显示的内容: 'uav_live', 'map', 'aux'
  
  // 切换到主屏幕/交换位置
  const swapToMain = (moduleName: string) => {
    // 只有在非分屏模式下才允许切换主模块
    if (!isSplitScreen.value) {
      if (moduleName === 'map' || moduleName === 'aux') {
        // 如果当前主屏幕不是无人机直播，则切换到无人机直播
        if (mainModule.value !== 'uav_live') {
          mainModule.value = 'uav_live';
          console.log('已切换主屏幕模块至: uav_live');
        } else {
          // 如果当前主屏幕是无人机直播，则切换到指定模块
          mainModule.value = moduleName;
          console.log('已切换主屏幕模块至:', moduleName);
        }
      }
    } else {
      console.log('分屏模式下不允许切换主模块');
    }
  };

  // 高度全屏逻辑
  const isMapFullHeight = ref(false);
  const isAuxFullHeight = ref(false);

  const toggleFullHeight = (type: 'map' | 'aux') => {
    if (type === 'map') {
      isMapFullHeight.value = !isMapFullHeight.value;
      if (isMapFullHeight.value) isAuxFullHeight.value = false;
    } else {
      isAuxFullHeight.value = !isAuxFullHeight.value;
      if (isAuxFullHeight.value) isMapFullHeight.value = false;
    }
  };
  
  // 左侧面板宽度调节逻辑
const leftSectionWidth = ref(600); // 初始宽度
const isResizing = ref(false);

// 左侧两个模块高度调节逻辑
const topSectionHeight = ref(50); // 初始高度百分比 (50%)
const isResizingV = ref(false);

let cachedLeftSectionRect: DOMRect | null = null;
let cachedLayoutContentRect: DOMRect | null = null;
let cachedScaleY = 1;

const startResizingV = (e: MouseEvent) => {
  isResizingV.value = true;
  
  const leftSection = document.querySelector('.left-section');
  const layoutContent = document.querySelector('.layout-content');
  if (leftSection && layoutContent) {
    cachedLeftSectionRect = leftSection.getBoundingClientRect();
    cachedLayoutContentRect = layoutContent.getBoundingClientRect();
    cachedScaleY = cachedLayoutContentRect.height / (1080 - 80);
  }

  document.addEventListener('mousemove', handleMouseMoveV);
  document.addEventListener('mouseup', stopResizingV);
  e.preventDefault();
};

const handleMouseMoveV = (e: MouseEvent) => {
  if (!isResizingV.value || !cachedLeftSectionRect || !cachedScaleY) return;
  
  // 动态计算设计高度（去除 padding）
  const designTotalHeight = 1080 - 80 - 30;
  
  // 计算相对于容器顶部的像素偏移，并转回设计坐标系
  let relativeY = (e.clientY - cachedLeftSectionRect.top) / cachedScaleY;
  let newHeightPercent = (relativeY / designTotalHeight) * 100;
  
  // 限制范围 10% - 90%
  if (newHeightPercent < 10) newHeightPercent = 10;
  if (newHeightPercent > 90) newHeightPercent = 90;
  
  topSectionHeight.value = newHeightPercent;
};

const stopResizingV = () => {
  isResizingV.value = false;
  cachedLeftSectionRect = null;
  cachedLayoutContentRect = null;
  document.removeEventListener('mousemove', handleMouseMoveV);
  document.removeEventListener('mouseup', stopResizingV);
};

let cachedContainerRect: DOMRect | null = null;
let cachedScaleX = 1;

const startResizing = (e: MouseEvent) => {
  isResizing.value = true;
  
  const container = document.querySelector('.layout-content');
  if (container) {
    cachedContainerRect = container.getBoundingClientRect();
    cachedScaleX = cachedContainerRect.width / 1920;
  }

  document.addEventListener('mousemove', handleMouseMove);
  document.addEventListener('mouseup', stopResizing);
  // 防止拖动时选中文字
  e.preventDefault();
};

const handleMouseMove = (e: MouseEvent) => {
  if (!isResizing.value || !cachedContainerRect || !cachedScaleX) return;
  
  let newWidth = (e.clientX - cachedContainerRect.left) / cachedScaleX;
  
  // 限制范围 0-800
  if (newWidth < 0) newWidth = 0;
  if (newWidth > 800) newWidth = 800;
  
  leftSectionWidth.value = newWidth;
};

const stopResizing = () => {
  isResizing.value = false;
  cachedContainerRect = null;
  document.removeEventListener('mousemove', handleMouseMove);
  document.removeEventListener('mouseup', stopResizing);
};


const route = useRoute() // 路由

const homeCenter = ref([126.62808976388409, 45.72432615636681])
const uavInfo = ref({
});

const images = ref<string[]>([])
const isLoadingImages = ref(false) // 图片加载状态


// 当前选中的索引
const fullScreen = ref(false);
const previewIndex = ref(-1);
const videoPreviewUrl = ref('');

const handleVideoPreview = (url: string) => {
  videoPreviewUrl.value = url;
  previewIndex.value = -1;
  fullScreen.value = true;
};

const closePreview = () => {
  fullScreen.value = false;
  videoPreviewUrl.value = '';
  previewIndex.value = -1;
};

const uavShow = ref(false) // 无人机显示
const DRC = ref<InstanceType<typeof FlightControllerPC>>();
  // 添加 uavShow 状态管理
const uavShowTimeout = ref<NodeJS.Timeout | null>(null);

// 设备模式代码
const modeCode = ref<string>(''); // 用于控制一键起飞按钮的显示

// 从参考文件复制的设备状态监听函数
const setDockInfo = (data: any) => {
  console.log('接收到设备状态:', data);
  
  if (data.uavInfo) {
    uavInfo.value = data.uavInfo
  }
  
  // 更新modeCode
  if (data.modeCode) {
    modeCode.value = String(data.modeCode);
    
    // 如果接收到了状态数据，说明设备是在线的，更新本地状态以允许操作
    if (detailsData.value && detailsData.value.deviceDO) {
      detailsData.value.deviceDO.deviceStatus = 1;
    }
  }
  
  if (data.modeCode == 'WORKING') {
    // 如果已经在显示无人机直播，不需要重新设置定时器
    if (uavShow.value === true) {
      return;
    }
    
    // 清除可能存在的旧定时器
    if (uavShowTimeout.value) {
      clearTimeout(uavShowTimeout.value);
      uavShowTimeout.value = null;
    }
    
    // 设置定时器，1秒后切换到无人机直播
    uavShowTimeout.value = setTimeout(() => {
      uavShow.value = true;
      console.log('自动切换到无人机直播');
      uavShowTimeout.value = null;
    }, 1000);
  } else {
    // 清除WORKING状态的定时器
    if (uavShowTimeout.value) {
      clearTimeout(uavShowTimeout.value);
      uavShowTimeout.value = null;
    }
    
    // 只有当当前显示的是无人机直播，且任务状态不是进行中时才切换回机场直播
    if (uavShow.value === true && taskStatus.value !== 1 && taskStatus.value !== 2) {
      uavShow.value = false;
      console.log('切换回机场直播');
    }
  }
};

// 分屏功能相关变量
const isSplitScreen = ref(false); // 是否开启分屏
// 分屏相机类型状态
const leftScreenCamera = ref('wide'); // 左分屏相机类型
const rightScreenCamera = ref('zoom'); // 右分屏相机类型



// 切换AI识别
const toggleAIDetection = async () => {
  if (!uavShow.value) {
    ElMessage.warning('无人机未处于作业状态，无法使用此功能');
    return;
  }
  
  try {
    const on = aiDetectionStatus.value.enabled ? 0 : 1;
    
    const response = await DeviceApi.postAIDetectionSet({
      on: on,
      dockSn: dockSn.value || uavSn.value
    });
    
    if (response.code === 0) {
      aiDetectionStatus.value.enabled = !aiDetectionStatus.value.enabled;
      EventBus.emit('toggle-ai-detection', aiDetectionStatus.value.enabled);
      
      if (aiDetectionStatus.value.enabled) {
        ElMessage.success('AI识别已开启');
        // 通知LiveBarOnePC开始解析SEI数据
        EventBus.emit('start-sei-parsing');
      } else {
        ElMessage.info('AI识别已关闭');
        // 通知LiveBarOnePC停止解析SEI数据
        EventBus.emit('stop-sei-parsing');
        // 通知LiveBarOnePC清除AI识别结果
        EventBus.emit('clear-ai-detection');
      }
      
      console.log(`AI识别模式切换为: ${aiDetectionStatus.value.enabled ? '开启' : '关闭'}`);
    } else {
      ElMessage.error(`AI识别控制失败: ${response.message}`);
    }
  } catch (error) {
    console.error('AI识别控制错误:', error);
    ElMessage.error('AI识别控制失败，请检查网络连接');
  }
};

// 切换AI目标跟随
const toggleAITracking = async () => {
  if (!uavShow.value) {
    ElMessage.warning('无人机未处于作业状态，无法使用此功能');
    return;
  }
  
  try {
    if (aiTrackingStatus.value.enabled) {
      // 1. 先停止当前跟踪
      await DeviceApi.postAISpotlightZoomStop({
        dockSn: dockSn.value || uavSn.value
      });
      
      // 2. 关闭目标跟随模式
      const response = await DeviceApi.postAISpotlightZoomSet({
        on: 0,
        dockSn: dockSn.value || uavSn.value
      });
      
      if (response.code === 0) {
        aiTrackingStatus.value.enabled = false;
        aiTrackingStatus.value.trackingId = null;
        EventBus.emit('toggle-ai-tracking', aiTrackingStatus.value.enabled);
        ElMessage.success('AI目标跟随已关闭');
        // 通知LiveBarOnePC刷新显示以移除点击事件
        EventBus.emit('update-ai-display');
        console.log(`AI目标跟随模式切换为: 关闭`);
      } else {
        ElMessage.error(`关闭AI目标跟随模式失败: ${response.message}`);
      }
    } else {
      // 开启目标跟随模式
      // 检查是否开启了AI识别，如果没有开启则尝试开启
      if (!aiDetectionStatus.value.enabled) {
        ElMessage.info('正在开启AI识别以支持目标跟随...');
        await toggleAIDetection();
        if (!aiDetectionStatus.value.enabled) {
          return; // 开启失败则返回
        }
      }

      const response = await DeviceApi.postAISpotlightZoomSet({
        on: 1,
        dockSn: dockSn.value || uavSn.value
      });
      
      if (response.code === 0) {
        aiTrackingStatus.value.enabled = true;
        EventBus.emit('toggle-ai-tracking', aiTrackingStatus.value.enabled);
        ElMessage.success('AI目标跟随模式已开启，请在视频中点击目标进行跟随');
        // 通知LiveBarOnePC刷新显示以添加点击事件
        EventBus.emit('update-ai-display');
        console.log(`AI目标跟随模式切换为: 开启`);
      } else {
        ElMessage.error(`开启AI目标跟随失败: ${response.message}`);
      }
    }
  } catch (error) {
    console.error('AI目标跟随控制错误:', error);
    ElMessage.error('AI目标跟随控制失败');
  }
};

// 切换激光测距
const toggleLaserRanging = async () => {
  if (!uavShow.value) {
    ElMessage.warning('无人机未处于作业状态，无法使用此功能');
    return;
  }
  
  try {
    laserRangingStatus.value.enabled = !laserRangingStatus.value.enabled;
    EventBus.emit('toggle-laser-ranging', laserRangingStatus.value.enabled);
    ElMessage.success(laserRangingStatus.value.enabled ? '激光测距已开启' : '激光测距已关闭');
    console.log(`激光测距模式切换为: ${laserRangingStatus.value.enabled ? '开启' : '关闭'}`);
  } catch (error) {
    console.error('激光测距控制错误:', error);
    ElMessage.error('激光测距控制失败');
  }
};

// 激光测距状态更新处理函数
const handleLaserRangingStatusUpdate = (payload: any) => {
  if (!payload) return;
  const current = laserRangingStatus.value as any;
  Object.keys(current).forEach((key) => {
    if (key === 'enabled') return;
    if (Object.prototype.hasOwnProperty.call(payload, key)) {
      current[key] = payload[key];
    }
  });
};

// 监听激光测距状态更新事件
EventBus.on('laser-ranging-status-update', handleLaserRangingStatusUpdate);

const qualityOptions = reactive({
  0: "自适应",
  1: "流畅",
  2: "标清",
  3: "高清",
  4: "超清",
});

// 清晰度选择器展开状态
const isQualityOptionsOpen = ref(false);

const liveOptions = reactive({
  wide: "广角",
  zoom: "变焦",
  ir: "红外",
});

const quality = ref("0");
const liveType = ref("wide");
const payloadIndex = ref("99-0-0");

// 验证payloadIndex格式的辅助函数
const validatePayloadIndex = () => {
  const regex = /^\d+\-\d+\-\d+$/;
  if (!regex.test(payloadIndex.value)) {
    console.warn('payloadIndex格式不符合要求，使用默认值', payloadIndex.value);
    payloadIndex.value = '99-0-0';
  }
};

const handleQualityChange = async (selectedValue: string) => {
  console.log('handleQualityChange called with:', selectedValue, 'uavSn:', uavSn.value, 'dockSn:', dockSn.value, 'uavShow:', uavShow.value, 'payloadIndex:', payloadIndex.value);
  if (!uavSn.value && !dockSn.value) {
    ElMessage.error('设备未接入，无法切换直播质量');
    return;
  }
  try {
      // 验证payloadIndex格式
      validatePayloadIndex();
      const sn = uavShow.value == true ? uavSn.value : dockSn.value;
      // 后端API期望单连字符格式\d+-\d+-\d+
      const video_id = `${sn}/${payloadIndex.value}/normal-0`;
      console.log('Sending changeLiveQuality request:', { video_id, video_quality: parseInt(selectedValue) });
      await DeviceApi.changeLiveQuality({
        video_id: video_id,
        video_quality: parseInt(selectedValue),
      });
    quality.value = selectedValue;
    ElMessage.success(`直播质量已切换至:${qualityOptions[selectedValue]}`);
  } catch (e: any) {
    console.error("直播质量切换失败:", e);
    ElMessage.error(e.message || '直播质量切换失败');
  }
};

const updateLiveType = async (selectedValue: string) => {
  console.log('updateLiveType called with:', selectedValue, 'uavSn:', uavSn.value, 'dockSn:', dockSn.value, 'payloadIndex:', payloadIndex.value);
  if (!uavSn.value) {
    ElMessage.error('无人机未接入，无法切换镜头');
    return;
  }
  if (!dockSn.value) {
    ElMessage.error('机场设备未接入，无法切换镜头');
    return;
  }
  console.log("切换直播镜头:", selectedValue);
  const oldLiveType = liveType.value;
  try {
      // 验证payloadIndex格式
      validatePayloadIndex();
      // 确保获取负载控制权
      if(payLoadAuthority.value == false){
        await getPayloadAuthority();
      }
      // 使用uavSn构建video_id，后端API期望单连字符格式\d+-\d+-\d+
      const video_id = `${uavSn.value}/${payloadIndex.value}/${selectedValue}-0`;
      console.log('Sending changeLive request:', { video_id, video_type: selectedValue, dock_sn: dockSn.value });
      const data: any = await DeviceApi.changeLive({
        video_id: video_id,
        video_type: selectedValue,
        dock_sn: dockSn.value,
      });
    if(data.code == 0){
      EventBus.emit('cameraType', selectedValue )
      ElMessage.success(`直播镜头已切换至:${liveOptions[selectedValue]}`);
      console.log("切换直播镜头已切换至:", liveOptions[selectedValue]);
      liveType.value = selectedValue;
    }else{
      console.log('切换直播镜头失败',data)
      ElMessage.error(data.msg || '切换直播镜头失败');
      liveType.value = oldLiveType;
    }
  } catch (e: any) {
    console.error("切换直播镜头切换失败:", e);
    ElMessage.error(e.message || '切换直播镜头切换失败');
    liveType.value = oldLiveType;
  }
};

const setCameraInfo = (payload:any)=>{
  if(payload){
    // console.warn('setCameraInfo=====>',payload)
    quality.value = payload.video_quality.toString()
    if(payload.video_type && payload.video_type!=''){
      liveType.value = payload.video_type
    }
    // 获取直播源索引，确保格式符合正则表达式\d+\-\d+\-\d+
    // 但不允许将payloadIndex设置为辅助影像的176-0-0
    if (payload.video_id) {
      const parts = payload.video_id.split('/');
      if (parts.length > 1) {
        const tempIndex = parts[1];
        // 验证是否符合正则表达式\d+\-\d+\-\d+，且不是辅助影像的176-0-0
        const regex = /^\d+\-\d+\-\d+$/;
        if (regex.test(tempIndex) && tempIndex !== '176-0-0') {
          payloadIndex.value = tempIndex;
        } else {
          console.warn('payloadIndex格式不符合要求或为辅助影像，使用默认值', tempIndex);
          payloadIndex.value = '99-0-0';
        }
      } else {
        payloadIndex.value = '99-0-0';
      }
    } else {
      payloadIndex.value = '99-0-0';
    }
  }
}

const setCameraType = (payload:any)=>{
  if(payload){
    liveType.value = payload
  }
}

const onClickFightControl = async () => {
  await DRC.value?.onClickFightControl();
};

// 南北河设备信息
// const dockSn = ref('8UUXN2R00A01HY');
// const uavSn = ref('1581F8HGX253800A038L');

// const liveSn0 = ref('8UUXN2R00A01HY-165-0-7');
// const liveSn1 = ref('1581F8HGX253800A038L-99-0-0');


// 默认设备信息
const taskId = ref(Number(route.query.taskId) || 0)
const dockSn = ref(route.query.deviceSn as string)
const uavSn = ref(route.query.uavSn as string)
const jobId = ref(Number(route.query.jobId) || 0)
const kmzUrl = ref('');
const baseUrl = ref(localStorage.getItem('baseUrl')) 
const iotUrl = ref('')

const getIotUrl = async () => { 
  const data = await ConfigApi.getConfigKey('minioIot')
  console.log('data', data)
  if (data && data.length > 0) {
    iotUrl.value = data
    localStorage.setItem('iotUrl', iotUrl.value)
  }
} 

// 添加dockSn监听并发送给喊话器
watch(dockSn, (newVal) => {
  if (newVal) {
    EventBus.emit('setDockSn', { dockSn: newVal });
  }
}, { immediate: true });

const detailsData = ref<any>({}) // 任务详情数据

// 初始化uavShow状态
watch([detailsData, taskStatus], ([newDetailsData, newTaskStatus]) => {
  if (newDetailsData && (newTaskStatus === 1 || newTaskStatus === 2)) { // 如果任务状态是执行中(1:已恢复, 2:进行中)
    uavShow.value = true;
  }
}, { immediate: true });

const handlePreview = (index: number) => {
  previewIndex.value = index;
  fullScreen.value = true;
};

const prevImage = () => {
  if (previewIndex.value > 0) {
    previewIndex.value--;
  }
};

const nextImage = () => {
  if (previewIndex.value < images.value.length - 1) {
    previewIndex.value++;
  }
};

// 监听无人机状态变化，自动切换到辅助影像
watch([uavShow, taskStatus, mainModule], ([newUavShow, newTaskStatus, newMainModule]) => {
  if (newMainModule === 'aux' && newUavShow && newTaskStatus !== 0) {
    // 只有在辅助模块下，无人机作业时才自动跳转辅助影像直播
    activeAuxTab.value = 'auxiliary';
  }
}, { immediate: true });

const mp4Arr = ref<string[]>([])
const iotLength = ref(0)
const getPhotoList = async () => { 
  try {
    if (!jobId.value) {
      isLoadingImages.value = false
      return
    }
    const res = await DeviceApi.getFilesByJobId(jobId.value)
    // console.log('getPhotoList ======', res, res.length ,  iotLength.value );
    
    if (res?.length > 0) {
      // 使用临时变量避免直接修改响应式数组
      const newImages: string[] = [];
      const newMp4: string[] = [];
      
      const uniqueImageKeys = new Set([...images.value]); // 保留已有唯一键值
      const uniqueMp4Keys = new Set([...mp4Arr.value]);

      res.forEach((item: any) => {
        const fileName = String(item?.fileName || '').toLowerCase()
        const objectKey = String(item?.objectKey || '')
        const objectKeyLower = objectKey.toLowerCase()
        const fullPath = `${iotUrl.value}/tongbei/${objectKey}`

        const isJpeg = fileName.includes('.jpeg') || objectKeyLower.includes('.jpeg')
        if (isJpeg) {
          if (!uniqueImageKeys.has(fullPath)) {
            newImages.push(fullPath);
            uniqueImageKeys.add(fullPath);
          }
          return
        }

        const isMp4 = fileName.includes('.mp4') || objectKeyLower.includes('.mp4')
        if (isMp4) {
          if (!uniqueMp4Keys.has(fullPath)) {
            newMp4.push(fullPath);
            uniqueMp4Keys.add(fullPath);
          }
        }
      });

      // 仅在有新数据时更新数组
      if (newImages.length > 0) {
        images.value = [...images.value, ...newImages];
        iotLength.value = images.value.length;
      }
      if (newMp4.length > 0) {
        mp4Arr.value = [...mp4Arr.value, ...newMp4];
      }
    }
  } catch (e) {
    console.log('getPhotoList error', e);
  } finally {
    isLoadingImages.value = false
  }
}

const getLiveStatusParamBySn = async (dockSn: string, uavSn: string) => {
  if (!dockSn) return;
  try {
    const res = await DeviceApi.getLiveStatusParamBySn({
      sn: dockSn
    });
    
    console.log('getLiveStatusParamBySn', res);

    if(res && res.data && res.data.length > 0){
      let resData =  res.data.filter((item: any) => {
        return item.video_id.includes(uavShow.value == false ? dockSn : uavSn);
      });
      if (resData.length > 0) {
        EventBus.emit('cameraInfo', resData[0])
        console.log('getLiveStatusParamBySn =======> filter', resData[0]);
      }
    }
 
  }
  catch (e: any) {
    console.log('getLiveStatusParamBySn error', e);
    // ElMessage.error('获取直播参数失败');
  }
}


const timer1 = ref<NodeJS.Timeout | null>(null);
const initFun = async(id: number | string) =>{
    console.log('任务id', id)
    isLoadingImages.value = true
    images.value = []
    mp4Arr.value = []
    try {
      detailsData.value = await TaskDetailApi.getTaskDetail(Number(id))
      console.log('详情数据 ==========', detailsData.value)
      if (detailsData?.value?.deviceDO?.longitude && detailsData?.value?.deviceDO?.latitude) {
        kmzUrl.value = detailsData.value.kmzUrl ? baseUrl.value + detailsData.value.kmzUrl : ''
        homeCenter.value = [Number(detailsData.value.deviceDO.longitude),  Number(detailsData.value.deviceDO.latitude)]
      }
      dockSn.value = detailsData?.value?.deviceDO?.deviceSn || dockSn.value
      uavSn.value = detailsData?.value?.deviceDO?.childSn || uavSn.value
      // 获取直播状态
      if (dockSn.value && uavSn.value) {
        await getLiveStatusParamBySn(dockSn.value, uavSn.value)
      }
      EventBus.emit('dockSn', {
        dockSn: dockSn.value,
        uavSn: uavSn.value
      })
      jobId.value = detailsData?.value?.jobId || ''
      taskStatus.value = detailsData.value.taskStatus
      console.log('详情数据 dockSn', dockSn.value)
      console.log('详情数据 uavSn', uavSn.value)
      console.log('详情数据 kmzUrl', kmzUrl.value)
      console.log('详情数据 homeCenter =======', homeCenter.value)
      await getPhotoList() // 立即获取一次素材列表
      if (timer1.value) clearInterval(timer1.value);
      timer1.value = setInterval(getPhotoList, 5000);
    } catch (e: any) {
      console.error('初始化任务详情失败:', e)
      ElMessage.error('获取任务详情失败，请刷新页面重试')
    } finally {
      isLoadingImages.value = false
    }
}

// 安全赋值函数
const safeAssign = (target, source) => {
  Object.keys(target).forEach((key) => {
    if (source.hasOwnProperty(key)) {
      if (typeof target[key] === "object" && !Array.isArray(target[key])) {
        safeAssign(target[key], source[key]);
      } else {
        target[key] = source[key];
      }
    }
  });
};
// 获取工作状体 及 属性
/// uavShow.value
watch(uavShow, (newVal) => {
  if (newVal) {
    // 有无人机任务时，左下角默认显示辅助影像
    activeAuxTab.value = 'auxiliary';
    EventBus.emit('setDockSn', { dockSn: dockSn.value });
  } else {
    // 没有无人机任务时，左下角默认显示机场直播
    activeAuxTab.value = 'airport';
  }
});



// 负载控制权
const payLoadAuthority = ref(false)
const getPayloadAuthority = async () => {
  try {
    if (!dockSn.value) return;
    validatePayloadIndex();
    await DeviceApi.getAuthorityPayload({
      dockSn: dockSn.value,
      payloadIndex: payloadIndex.value,
    });
    payLoadAuthority.value = true
  } catch (e: any) {
    payLoadAuthority.value = false
    throw e
  }
};

// 工具栏状态
const isRecording = ref(false)
const isFlightControl = ref(false)
const returnHomeType = ref(false); // 返航状态
const isPauseMissionExecuting = ref(false); // 防止重复执行标志

// 拍照
const takePhoto = async () => {
  try {
    if (!dockSn.value) {
      ElMessage.error('机场设备未接入，无法拍照');
      return;
    }
    if (payLoadAuthority.value == false) {
      await getPayloadAuthority()
    }
    const res: any = await DeviceApi.getCameraPhotoTake({
      dockSn: dockSn.value,
      cmd: "camera_photo_take",
      data: {
        payloadIndex: payloadIndex.value,
      },
    });
    ElMessage.success("拍照成功");
    console.log("拍照:", res);
  } catch (e: any) {
    console.error("takePhoto error", e);
    ElMessage.error(e.message || "拍照失败");
  }
};

// 录像
const toggleRecording = async () => {
  try {
    if (!dockSn.value) {
      ElMessage.error('机场设备未接入，无法进行录像操作');
      return;
    }
    if (payLoadAuthority.value == false) {
      await getPayloadAuthority()
    }
    validatePayloadIndex();
    const shouldRecording = !isRecording.value;
    isRecording.value = shouldRecording;

    if (shouldRecording) {
      const res = await DeviceApi.getCameraPhotoTake({
        dockSn: dockSn.value,
        cmd: "camera_recording_start",
        data: {
          payloadIndex: payloadIndex.value,
        },
      });
      ElMessage.success("开始录像");
      console.log("开始录像:", res);
      EventBus.emit('recording-status', true)
    } else {
      const res = await DeviceApi.getCameraPhotoTake({
        dockSn: dockSn.value,
        cmd: "camera_recording_stop",
        data: {
          payloadIndex: payloadIndex.value,
        },
      });
      ElMessage.success("停止录像");
      console.log("停止录像:", res);
      EventBus.emit('recording-status', false)
      setTimeout(() => {
        getPhotoList()
      }, 2000)
    }
  } catch (e) {
    console.error("操作失败:", e);
    isRecording.value = !isRecording.value; // 状态回滚
    ElMessage.error(`${isRecording.value ? "录像" : "停止录像"}操作失败`);
  }
};

const handleTriggerStartRecording = async (recordTime: number) => {
  try {
    if (!isRecording.value) {
      await toggleRecording();
      setTimeout(async () => {
        if (isRecording.value) {
          await toggleRecording();
        }
      }, recordTime * 1000);
    }
  } catch (error) {
    console.error('录像操作失败:', error);
  }
};

// 返航
const returnHome = async () => {
  try {
    const shouldReturn = !returnHomeType.value;
    if (shouldReturn) {
      const res: any = await DeviceApi.returnHome(dockSn.value);
      if (res.code === 0) {
        ElMessage.success("返航指令已发送");
        returnHomeType.value = true;
        EventBus.emit('return-home', true);
      } else {
        ElMessage.error(res.msg || "返航指令发送失败");
      }
    } else {
      const res: any = await DeviceApi.cancelReturnHome(dockSn.value);
      if (res.code === 0) {
        ElMessage.success("取消返航指令已发送");
        returnHomeType.value = false;
        EventBus.emit('return-home', false);
      } else {
        ElMessage.error(res.msg || "取消返航指令发送失败");
      }
    }
  } catch (e: any) {
    console.error("返航操作失败:", e);
    ElMessage.error(e.message || "返航操作失败");
  }
};

// 暂停/恢复任务
const toggleMission = async () => {
  if (isPauseMissionExecuting.value) return;
  isPauseMissionExecuting.value = true;
  
  const currentStatus = taskStatus.value;
  try {
    const method = currentStatus === 0 ? "flighttask_recovery" : "flighttask_pause";
    const res: any = await DeviceApi.handlePauseTask({
      gatewaySn: dockSn.value,
      method: method,
    });
    
    if (res.code === 0) {
      if (currentStatus === 0) {
        ElMessage.success("任务已恢复");
        taskStatus.value = 1;
      } else {
        ElMessage.success("任务已暂停");
        taskStatus.value = 0;
      }
      EventBus.emit('task-status-change', taskStatus.value);
    } else {
      ElMessage.error(res.msg || (currentStatus === 0 ? "任务恢复失败" : "任务暂停失败"));
    }
  } catch (e: any) {
    console.error("任务操作失败:", e);
    ElMessage.error(e.message || "任务操作失败");
  } finally {
    isPauseMissionExecuting.value = false;
  }
};

// 处理工具栏动作
const handleToolbarAction = (action: string) => {
  console.log('Toolbar action:', action)
  
  // 检查设备连接状态 (针对需要设备连接的操作)
  const needsDevice = ['takePhoto', 'toggleRecording', 'returnHome', 'toggleControl', 'toggleMission'].includes(action);
  if (needsDevice && !uavSn.value && !dockSn.value) {
    ElMessage.error('设备未接入，无法进行此操作');
    return;
  }

  // 拍照、录像、喊话器、AI功能和激光功能只能在无人机作业时使用
  const droneOnlyActions = ['takePhoto', 'toggleRecording', 'toggleMegaphone'];
  if (droneOnlyActions.includes(action) && !uavShow.value) {
    ElMessage.warning('无人机未处于作业状态，无法使用此功能');
    return;
  }

  switch (action) {
    case 'takePhoto':
      takePhoto();
      break
    case 'toggleRecording':
      toggleRecording();
      break
    case 'returnHome':
      returnHome();
      break
    case 'toggleControl':
      onClickFightControl();
      break
    case 'toggleMegaphone':
      showMegaphone.value = !showMegaphone.value
      EventBus.emit('toggle-megaphone', showMegaphone.value)
      break
    case 'toggleMission':
      toggleMission();
      break
  }
}

const openHmsList = (row) => {
  console.log("openHmsList", row);
  drawer.value = true;
};

// 任务下发弹窗引用
const taskDialogRef = ref();

// 一键起飞处理函数
const handleTakeOff = () => {
  const device = detailsData.value.deviceDO;
  if (!device) return;

  // 综合判断在线状态：API返回状态为1或4，或者当前正接收到实时模式代码(说明物理连接正常)
  const isOnline = device.deviceStatus == 1 || device.deviceStatus == 4 || !!modeCode.value;

  if (!isOnline) {
    ElMessage.warning("当前无人机场不是在线状态，无法执行该操作");
    return;
  }

  // 综合判断空闲状态：支持 "IDLE"、"0" 或数字 0
  const isIdle = modeCode.value === "IDLE" || modeCode.value === "0" || String(modeCode.value) === "0";
  if (!isIdle) {
    ElMessage.warning("当前无人机状态不是空闲状态，无法执行该操作");
    return;
  }

  console.log('一键起飞', device);
  // 打开任务下发弹窗
  if (taskDialogRef.value) {
    taskDialogRef.value.openDialog(device);
  }
};

// 任务确认处理函数
const handleTaskConfirm = (taskData) => {
  console.log('任务确认:', taskData);
  if (taskData && taskData.taskId) {
    // 刷新当前页面的任务数据
    initFun(taskData.taskId);
  }
  ElMessage.success('任务发布成功');
};


// 分屏显示切换
const toggleSplitScreen = async () => {
  if (liveType.value !== 'ir') {
    ElMessage.warning('仅红外模式下支持分屏显示');
    return;
  }

  // 如果当前是分屏状态，则此次操作为取消分屏
  const newSplitState = !isSplitScreen.value;
  
  try {
    // 构建动态的后端接口地址
    const baseUrl = localStorage.getItem('baseUrl');
    const apiUrl = `${baseUrl}/admin-api/iot/devices/${dockSn.value}/payload/commands`;
    
    // 调用分屏接口
    const res: any = await request.post(apiUrl, {
      cmd: "camera_screen_split",
      data: {
        payloadIndex: payloadIndex.value || "99-0-0",
        enable: newSplitState // true为开启分屏，false为关闭分屏
      }
    });
    
    // 更新本地状态
    isSplitScreen.value = newSplitState;

    if (newSplitState) {
      ElMessage.success("分屏开启成功");
    } else {
      // 取消分屏时，额外重置一下直播类型为ir，确保界面显示正确
      liveType.value = 'ir';
      EventBus.emit('cameraType', 'ir');
      ElMessage.success("已切回单红外相机模式");
    }
  } catch (e) {
    console.error("分屏操作失败:", e);
  }
};


onMounted(async () => {
    // 连接或断开drc
    try {
      useConnectMqtt(true);
    } catch (e) {
      console.log(e);
    }
EventBus.on('ai-data-received', (data: any) => {
  if (!aiDetectionStatus.value.enabled) return;
  
  // 更新统计计数（用于左下角 UI 显示）
  const counts = { [2]: 0, [3]: 0, [4]: 0, [128]: 0 };
  data.groups?.forEach(group => {
    group.objects?.forEach(obj => {
      if (counts[obj.type] !== undefined) counts[obj.type]++;
    });
  });
  aiDetectionStatus.value.typeCounts = counts;
});
EventBus.on('laser-ranging-status-update', (payload: any) => {
  if (!payload) return;
  // 更新响应式数据以驱动模板中的 toFixed(1)
  Object.assign(laserRangingStatus.value, payload);
});
  EventBus.on("dockInfo", setDockInfo);
  EventBus.on('requestDockSn', () => {
    if (dockSn.value) {
      console.log('响应uavSn请求:', dockSn.value);
      EventBus.emit('setDockSn', dockSn.value);
    }
  });
  // 监听喊话器显示事件
  EventBus.on('toggle-megaphone', (megaphoneState) => {
    showMegaphone.value = megaphoneState;
  });
  // 监听关闭喊话器事件
  EventBus.on('closeMegaphone', () => {
    showMegaphone.value = false;
  });

  // 监听工具栏状态更新
  EventBus.on('recording-status', (status: boolean) => {
    isRecording.value = status
  })
  EventBus.on('flight-control-status', (status: boolean) => {
    isFlightControl.value = status
  })
  EventBus.on('task-status-change', (status: number) => {
    taskStatus.value = status
  })
  EventBus.on('trigger-toggle-control', onClickFightControl)
  EventBus.on('uav-status', (status: boolean) => {
    uavShow.value = status;
  });
  EventBus.on('cameraInfo', setCameraInfo );
  EventBus.on('cameraType', setCameraType );
  EventBus.on('trigger-update-live-type', updateLiveType);

  // 监听来自其他组件的触发 (如温度告警触发拍照/录像)
  EventBus.on('trigger-take-photo', takePhoto);
  EventBus.on('trigger-toggle-recording', toggleRecording);
  EventBus.on('trigger-start-recording', handleTriggerStartRecording);
  EventBus.on('trigger-return-home', returnHome);
  EventBus.on('trigger-toggle-mission', toggleMission);
  // 在 showTaskDetailsPC.vue 的 onMounted 内部增加
EventBus.on('ai-data-received', (data: any) => {
  if (!aiDetectionStatus.value.enabled) return;
  
  // 初始化计数器
  const counts = { [2]: 0, [3]: 0, [4]: 0, [128]: 0 };
  
  // 遍历解析出的 Group 进行统计
  data.groups?.forEach(group => {
    group.objects?.forEach(obj => {
      if (counts[obj.type] !== undefined) {
        counts[obj.type]++;
      }
    });
  });
  
  // 更新响应式状态，驱动 UI 显示
  aiDetectionStatus.value.typeCounts = counts;
});
  
  // 监听任务动态点击跳转
  EventBus.on('nav-to-task-log', async (row: any) => {
    console.log('接收到任务跳转请求:', row)
    // 1. 更新当前任务 ID
    taskId.value = row.id
    // 2. 显示任务日志面板，关闭任务动态和设备信息面板
    showTaskLog.value = true
    showTaskDynamic.value = false
    showDeviceInfo.value = false
    // 3. 切换素材标签为素材 (素材)
    activeAuxTab.value = 'live'
    // 4. 重置素材列表并重新加载
    images.value = []
    mp4Arr.value = []
    isLoadingImages.value = true
    if (timer1.value) clearInterval(timer1.value)
    // 5. 初始化任务详情和定时获取素材
    await initFun(row.id)
  })
  
  // 然后执行异步操作
  getIotUrl()
  if (route.query.taskId) {
    // 如果URL中有taskId参数，使用该taskId获取任务详情
    await initFun(route.query.taskId as string)
  }else{
    // 如果URL中没有taskId参数，获取最新的正在进行中的任务
    try {
      // 获取任务列表，查找正在进行中的任务
      const taskList = await TaskDetailApi.getTaskDetailPage({
        pageNo: 1,
        pageSize: 10,
        taskStatus: 2 // 假设2表示正在进行中的任务状态
      })
      
      if (taskList && taskList.list && taskList.list.length > 0) {
        // 找到第一个正在进行中的任务
        const latestTask = taskList.list.find(task => task.taskStatus === 2) || taskList.list[0]
        taskId.value = latestTask.id
        await initFun(latestTask.id)
      } else {
        // 如果没有正在进行中的任务，使用演示数据
        console.log('没有正在进行中的任务，使用演示数据')
        taskId.value = 349
        await initFun(349)
      }
    } catch (e) {
      console.error('获取最新任务失败:', e)
      // 出错时使用演示数据
      taskId.value = 349
      await initFun(349)
    }
  }
  
  // 自动显示任务日志
  showTaskLog.value = true
})


onUnmounted(() => {
  if (timer1.value) clearInterval(timer1.value);
  EventBus.off('toggle-megaphone');
  EventBus.off('requestDockSn');
  EventBus.off('closeMegaphone');
  EventBus.off("dockInfo", setDockInfo);
  EventBus.off('recording-status');
  EventBus.off('flight-control-status');
  EventBus.off('task-status-change');
  EventBus.off('trigger-toggle-control', onClickFightControl);
  EventBus.off('uav-status');
  EventBus.off('cameraInfo', setCameraInfo );
  EventBus.off('cameraType', setCameraType );
  EventBus.off('trigger-update-live-type', updateLiveType);
  EventBus.off('nav-to-task-log');
  EventBus.off('laser-ranging-status-update', handleLaserRangingStatusUpdate);
});

</script>

<style scoped lang="less">
.screen-wrapper {
  width: 100vw;
  height: 100vh;
  position: relative;
  overflow: hidden;
  background: #000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.layout-container {
  width: 1920px;
  height: 1080px;
  background-image: url('@/assets/imgs/images/bgscreen.png');
  background-size: cover;
  background-position: center;
  position: relative;
  z-index: 1;
  overflow: hidden;
}

.layout-content {
  display: flex;
  height: calc(1080px - 80px); /* 减去头部高度 80px */
  padding: 15px;
  box-sizing: border-box;
  position: relative;
}

.megaphone-overlay {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 3000;
  width: 45%;
  height: 70%;
  min-width: 320px;
  max-width: 560px;
  pointer-events: auto;
}

.left-section {
    display: flex;
    flex-direction: column;
  
    overflow: hidden;
    height: 100%;
    position: relative;

    .map-box, .aux-info-box {
        flex: none;
        transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1), height 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        position: relative;
        overflow: hidden;
        background: rgba(0, 0, 0, 0.3);
        border-radius: 4px;

      // 当处于拖拽状态时，立即禁用过渡动画以保证丝滑感
      .is-resizing-active & {
        transition: none !important;
      }
      
      &.full-height {
        height: 100% !important;
        transition: height 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
        z-index: 1000;
      }

      .module-controls {
        position: absolute;
        top: 0;
        left: 0;
        z-index: 2000; // 确保在最上层
        display: flex;
        gap: 6px;
        background: rgba(0, 0, 0, 0.6);
        padding: 4px;
        border-radius: 4px;
        backdrop-filter: blur(8px);
        border: 1px solid rgba(255, 255, 255, 0.2);
        pointer-events: auto;

        .control-btn {
          width: 28px;
          height: 28px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: rgba(255, 255, 255, 0.9);
          cursor: pointer;
          border-radius: 4px;
          transition: all 0.2s;
          pointer-events: auto;

          &:hover {
            background: rgba(115, 171, 161, 0.4);
            color: #73aba1;

            .custom-icon {
              filter: invert(65%) sepia(18%) saturate(579%) hue-rotate(120deg) brightness(92%) contrast(88%);
            }
          }

          .el-icon, .custom-icon {
            font-size: 18px;
          }
          .custom-icon {
            width: 18px;
            height: 18px;
          }
        }
      }
    }

    .aux-info-box {
      margin-top: 15px; // 手动添加间距
      padding: 0;
      display: flex;
      flex-direction: column;

      &.full-height {
        margin-top: 0;
      }

      .aux-tabs {
        flex: 1;
        display: flex;
        flex-direction: column;
        min-height: 0;
        
        :deep(.el-tabs__header) {
          margin: 0;
          background: rgba(0, 0, 0, 0.4);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          padding-left: 85px; // 增加间距以避开按钮
          height: 40px;
          flex-shrink: 0;
        }
        
        :deep(.el-tabs__nav-wrap) {
          height: 40px;
          &::after {
            display: none;
          }
        }
        
        :deep(.el-tabs__active-bar) {
          background-color: #73aba1;
          height: 2px;
        }
        
        :deep(.el-tabs__nav) {
          width: 100%;
          display: flex;
        }
        
        :deep(.el-tabs__item) {
          flex: 1;
          text-align: center;
          color: rgba(255, 255, 255, 0.7) !important; // 增加亮度
          font-weight: normal;
          font-size: 14px; // 增加字号
          padding: 0 15px !important;
          height: 40px;
          line-height: 40px;
          transition: all 0.3s;
          
          &.is-active {
            color: #73aba1 !important;
            font-weight: bold;
            background: rgba(115, 171, 161, 0.1);
          }
          
          &:hover {
            color: #73aba1 !important;
          }
        }
        
        :deep(.el-tabs__content) {
          flex: 1;
          overflow: hidden;
          
          .el-tab-pane {
            height: 100%;
            display: flex;
            flex-direction: column;
          }
        }
      }
      
      .no-data-placeholder, .loading-placeholder, .ai-algorithm-placeholder {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        color: rgba(255, 255, 255, 0.4);
        font-size: 14px;
        background: rgba(0, 0, 0, 0.2);
        gap: 10px;

        .el-icon {
          font-size: 24px;
          color: #73aba1;
        }

        :deep(.el-empty__description) {
          margin-top: 10px;
          p {
            color: rgba(255, 255, 255, 0.4);
            font-size: 14px;
          }
        }
      }

      .material-list-container {
        flex: 1;
        overflow-y: auto;
        padding: 10px;
        scrollbar-width: thin;
        scrollbar-color: rgba(115, 171, 161, 0.3) transparent;

        &::-webkit-scrollbar {
          width: 4px;
        }
        &::-webkit-scrollbar-thumb {
          background: rgba(115, 171, 161, 0.3);
          border-radius: 2px;
        }

        .material-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;

          .material-item {
            background: rgba(255, 255, 255, 0.05);
            border-radius: 6px;
            overflow: hidden;
            border: 1px solid rgba(255, 255, 255, 0.1);
            cursor: pointer;
            transition: all 0.2s;

            &:hover {
              border-color: #73aba1;
              transform: translateY(-2px);
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            }

            .el-image, .video-thumb {
              width: 100%;
              aspect-ratio: 16/9;
              display: block;
            }

            .video-thumb {
              position: relative;
              background: #000;
              
              video {
                width: 100%;
                height: 100%;
                object-fit: cover;
              }

              .play-icon {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                font-size: 24px;
                color: #fff;
                text-shadow: 0 0 10px rgba(0, 0, 0, 0.5);
                pointer-events: none;
              }
            }

            .item-info {
              padding: 6px 8px;
              font-size: 12px;
              color: rgba(255, 255, 255, 0.7);
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
              background: rgba(0, 0, 0, 0.3);
            }
          }
        }
      }
    }
  }

  /* 任务动态面板样式 */
  .task-dynamic-panel {
    width: 0;
    height: calc(100% - 30px); /* 减去 layout-content 的上下 padding */
    background: rgba(8, 20, 24, 0.98);
    overflow: hidden;
    transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    border-right: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    flex-direction: column;
    z-index: 2500; /* 确保悬浮在地图和控制按钮之上 */
    position: absolute;
    left: 15px;
    top: 15px;
    box-shadow: 10px 0 20px rgba(0, 0, 0, 0.5); /* 添加阴影增强悬浮感 */

    &.is-show {
      width: var(--panel-width, 650px);
    }

    .panel-content {
      display: flex;
      flex-direction: row;
      height: 100%;
      width: var(--panel-width, 650px); /* 保持固定宽度以防抖动 */
      
      .panel-column {
        flex: 1;
        height: 100%;
        overflow: hidden; /* 改为 hidden，由子组件处理内部滚动 */
        padding: 6px 2px;
        min-width: 0;
        display: flex;
        flex-direction: column; /* 防止内容撑开 */
        
        &::-webkit-scrollbar {
          display: none !important;
        }

        /* 内部组件样式微调 */
        :deep(.device-info-wrapper) {
          background: transparent !important;
          padding: 0 4px !important;
          width: 100% !important;
          height: 100% !important;
        }

        :deep(.flightLog) {
          background: transparent !important;
          padding: 0 !important;
          
          .info {
            margin-bottom: 10px !important;
            padding: 0 5px !important;
            display: flex;
            align-items: flex-start;
            .title {
              color: rgba(255, 255, 255, 0.6) !important;
              font-size: 13px !important;
              flex-shrink: 0;
              width: 70px;
            }
            .content {
              color: #fff !important;
              font-size: 13px !important;
              word-break: break-all;
            }
          }
          .el-timeline {
            padding-left: 5px !important;
            margin-top: 20px !important;
            .el-timeline-item__node {
              background-color: #73aba1 !important;
            }
            .el-timeline-item__timestamp {
              color: rgba(255, 255, 255, 0.5) !important;
              font-size: 12px !important;
            }
            .el-timeline-item__content {
              color: #fff !important;
              font-size: 13px !important;
              span {
                font-size: 13px !important;
              }
            }
          }
        }
      }
      
      .panel-divider {
        width: 1px;
        height: 90%;
        align-self: center;
        background: rgba(255, 255, 255, 0.1);
      }
    }
  }

.resize-handler {
  width: 12px;
  height: 100%;
  cursor: col-resize;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  margin: 0 -6px; /* 负边距使手柄重叠在两个区域之间，增加点击区域 */
  transition: all 0.3s;

  .handler-line {
    width: 2px;
    height: 30px;
    background: rgba(115, 171, 161, 0.3);
    border-radius: 1px;
    transition: all 0.3s;
  }

  &:hover, &.is-resizing {
    .handler-line {
      height: 60px;
      background: #73aba1;
      box-shadow: 0 0 8px rgba(115, 171, 161, 0.8);
    }
  }
}

.resize-handler-v {
  height: 12px;
  width: 100%;
  cursor: row-resize;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  margin: -6px 0;
  transition: all 0.3s;
  flex-shrink: 0;

  .is-resizing-active & {
    transition: none !important;
  }

  .handler-line {
    width: 30px;
    height: 2px;
    background: rgba(115, 171, 161, 0.3);
    border-radius: 1px;
    transition: all 0.3s;

    .is-resizing-active & {
      transition: none !important;
    }
  }

  &:hover, &.is-resizing {
    .handler-line {
      width: 60px;
      background: #73aba1;
      box-shadow: 0 0 8px rgba(115, 171, 161, 0.8);
    }
  }
}

.right-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0; /* 防止内容撑开 */
  position: relative;

  .resize-overlay-global {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 9999;
    background: transparent;
  }
}

.right-section {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.main-live-box {
    flex: 1;
    position: relative;
    overflow: hidden;
    background: #000;
    display: flex;
    flex-direction: row; /* 横向排列工具栏和直播 */

    /* 垂直工具栏样式 */
    .vertical-toolbar-placeholder {
      position: relative;
      width: 48px;
      height: 100%;
      background: rgba(8, 20, 24, 0.95);
      border-right: 1px solid rgba(255, 255, 255, 0.1);
      z-index: 1000;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 15px 0;
      gap: 12px;
      flex-shrink: 0;

      .toolbar-divider {
        width: 24px;
        height: 1px;
        background: rgba(255, 255, 255, 0.2);
        margin: 4px 0;
      }
      
      .placeholder-text {
        writing-mode: vertical-lr;
        color: rgba(255, 255, 255, 0.5);
        font-size: 13px;
        letter-spacing: 6px;
        margin-top: 20px;
        font-weight: bold;
      }

      /* 模拟按钮项样式 */
      :deep(.toolbar-item) {
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: rgba(255, 255, 255, 0.7);
        font-size: 18px;
        cursor: pointer;
        border-radius: 6px;
        transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.05);
        
        &:hover:not(.disabled) {
          background: rgba(115, 171, 161, 0.15);
          color: #73aba1;
          border-color: rgba(115, 171, 161, 0.3);
          transform: translateY(-1px);
        }

        &.active {
          background: #73aba1;
          color: #fff;
          border-color: #73aba1;
          box-shadow: 0 0 10px rgba(115, 171, 161, 0.4);
        }

        &.disabled {
          opacity: 0.3;
          cursor: not-allowed;
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.1);
          &:hover {
            transform: none;
            color: rgba(255, 255, 255, 0.7);
            border-color: rgba(255, 255, 255, 0.05);
          }
        }

        .el-icon {
          font-size: 20px;
        }

        .keyboard-icon {
          width: 20px;
          height: 20px;
          filter: brightness(0) invert(1);
          opacity: 0.85;
          transition: all 0.3s;
        }

        &:hover .keyboard-icon {
          opacity: 1;
          filter: brightness(0) invert(1) drop-shadow(0 0 2px rgba(255, 255, 255, 0.5));
        }

        .ar-icon-text {
          font-size: 12px;
          font-weight: bold;
          letter-spacing: 1px;
        }
      }

      .spacer {
        flex: 1;
      }
    }

    /* 直播内容容器 */
    .live-content-wrapper {
      flex: 1;
      position: relative;
      height: 100%;
      overflow: hidden;
      display: flex;
      flex-direction: column;

      .main-screen-controls {
        top: 15px;
        left: 15px;
        z-index: 3000;
        background: rgba(0, 0, 0, 0.6);
        padding: 6px;
        border-radius: 4px;
        backdrop-filter: blur(8px);
        border: 1px solid rgba(255, 255, 255, 0.2);

        .control-btn {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          cursor: pointer;
          border-radius: 4px;
          transition: all 0.2s;

          &:hover {
            background: rgba(115, 171, 161, 0.4);
            color: #73aba1;
          }

          .custom-icon {
            width: 20px;
            height: 20px;
          }
        }
      }

      .main-tabs {
        flex: 1;
        display: flex;
        flex-direction: column;
        min-height: 0;
        background: rgba(8, 20, 24, 0.9);

        :deep(.el-tabs__header) {
          order: 2; // Tab 放在底部
          margin: 0;
          background: rgba(0, 0, 0, 0.6);
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          border-bottom: none;
          height: 48px;
          flex-shrink: 0;
          display: flex;
          justify-content: center;
        }

        :deep(.el-tabs__nav-wrap) {
          height: 48px;
          width: 100%;
          &::after { display: none; }
        }

        :deep(.el-tabs__nav) {
          width: 100%;
          display: flex;
        }

        :deep(.el-tabs__content) {
          order: 1; // 内容在上方
          flex: 1;
          min-height: 0;
          padding: 0;
          display: flex;
          flex-direction: column;

          .el-tab-pane {
            height: 100%;
            display: flex;
            flex-direction: column;
            justify-content: center; // 垂直居中
            align-items: center;     // 水平居中
            overflow: hidden;

            // 针对机场直播组件的特殊处理，确保它撑满容器或保持比例居中
            .live-bar-one {
              width: 100%;
              height: 100%;
              display: flex;
              justify-content: center;
              align-items: center;
            }

            // 针对素材列表，如果不为空，则恢复正常布局
            .material-list-container {
              width: 100%;
              height: 100%;
              justify-content: flex-start;
              align-items: stretch;
              overflow-y: auto;
              padding: 20px;
              scrollbar-width: thin;
              scrollbar-color: rgba(115, 171, 161, 0.3) transparent;

              &::-webkit-scrollbar {
                width: 6px;
              }
              &::-webkit-scrollbar-thumb {
                background: rgba(115, 171, 161, 0.3);
                border-radius: 3px;
              }

              .material-grid {
                grid-template-columns: repeat(4, 1fr); // 主屏幕下显示4列
                gap: 20px;
              }
            }

            // 针对空状态和加载状态
            .no-live, .loading-placeholder, .ai-algorithm-placeholder {
              width: 100%;
              height: 100%;
              display: flex;
              flex-direction: column;
              justify-content: center;
              align-items: center;
              gap: 10px;
              color: rgba(255, 255, 255, 0.4);
              font-size: 14px;

              .el-icon {
                font-size: 24px;
                color: #73aba1;
              }
            }
          }
        }

        :deep(.el-tabs__item) {
          flex: 1; // 等分空间
          text-align: center; // 文字居中
          height: 48px;
          line-height: 48px;
          font-size: 16px;
          color: rgba(255, 255, 255, 0.6) !important;
          padding: 0 !important;
          transition: all 0.3s;
          
          &.is-active {
            color: #73aba1 !important;
            font-weight: bold;
            background: rgba(115, 171, 161, 0.1);
          }

          &:hover {
            color: #fff !important;
            background: rgba(255, 255, 255, 0.05);
          }
        }

        :deep(.el-tabs__active-bar) {
          top: 0; // 选中条在顶部
          background-color: #73aba1;
        }
      }

      .hud-overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 5000; // 降低HUD层级，确保弹窗在其之上
        .battery-hud {
          position: absolute;
          top: 25px;
          left: 50%;
          transform: translateX(-50%);
          width: 400px !important;
          pointer-events: none;
        }

        .live-camera-controls {
          position: absolute;
          top: 20px;
          left: 20px;
          z-index: 3000; /* 确保在最上层 */
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 12px;
          pointer-events: auto;

          .live-type-buttons, .live-quality-buttons {
            pointer-events: auto;
          }

          .live-type-buttons {
            display: flex;
            gap: 8px;
            
            .camera-btn {
              background: rgba(0, 0, 0, 0.85);
              border: 1px solid rgba(255, 255, 255, 0.5);
              color: #fff;
              padding: 4px 10px;
              border-radius: 4px;
              cursor: pointer;
              font-size: 12px;
              font-weight: 600;
              text-shadow: 0 1px 2px rgba(0, 0, 0, 0.8);
              transition: all 0.3s;

              &:hover {
                background: rgba(0, 0, 0, 0.95);
                border-color: rgba(255, 255, 255, 0.7);
              }

              &.active {
                background: #fff;
                color: #000;
                font-weight: bold;
                text-shadow: none;
                border-color: #fff;
                box-shadow: 0 0 8px rgba(255, 255, 255, 0.6);

                // 禁用状态下不显示白色发光效果，保持深色背景
                &.disabled {
                  background: rgba(0, 0, 0, 0.85);
                  color: rgba(255, 255, 255, 0.5);
                  border-color: rgba(255, 255, 255, 0.5);
                  box-shadow: none;
                }
              }

              &.disabled {
                border-color: rgba(255, 255, 255, 0.5);
                color: rgba(255, 255, 255, 0.5);
                cursor: not-allowed;

                &:hover {
                  background: rgba(0, 0, 0, 0.85);
                }
              }
            }
          }

          .live-quality-buttons {
            display: flex;
            flex-direction: column;
            gap: 4px;

            .quality-selector {
              position: relative;

              .quality-btn {
                background: rgba(255, 255, 255, 0.9);
                border: none;
                color: #333;
                padding: 4px 10px;
                cursor: pointer;
                font-size: 12px;
                transition: all 0.3s;
                text-align: center;
                min-width: 60px;

                &:hover {
                  background: #f0f0f0;
                }

                &.active {
                  background: #4a8c4a;
                  color: #fff;
                  font-weight: bold;
                  border-radius: 4px;
                }
              }

              .quality-dropdown {
                position: absolute;
                top: 100%;
                left: 0;
                margin-top: 4px;
                background: rgba(255, 255, 255, 0.95);
                border-radius: 4px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
                z-index: 3100;
                overflow: hidden;
                display: flex;
                flex-direction: row;

                .quality-btn {
                  display: block;
                  border: none;
                  background: transparent;
                  color: #333;
                  padding: 6px 10px;
                  text-align: center;
                  cursor: pointer;
                  font-size: 12px;

                  &:hover {
                    background: #f0f0f0;
                  }

                  &.active {
                    background: #4a8c4a;
                    color: #fff;
                  }
                }
              }
            }
          }
        }
      }

      .flight-control-hud {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        z-index: 200;
        width: 320px;
        background: rgba(8, 20, 24, 0.9);
        border: 1px solid rgba(30, 78, 89, 0.8);
        border-radius: 12px;
        padding: 10px;
        pointer-events: auto;
      }

      .remote-control-hud {
        position: absolute;
        bottom: 10px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 250;
        width: 600px;
        height: 180px;
        pointer-events: auto;
        display: flex;
        justify-content: center;
        align-items: flex-end;
        padding-bottom: 10px;
      }

      .no-live {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        font-size: 24px;
      }
    }
  }

.greenBorder {
  background: rgba(8, 20, 24, 0.8) !important;
  border: 2px solid rgba(30, 78, 89, 0.5) !important;
  border-radius: 12px !important;
  box-sizing: border-box !important;
}

/* 重置子组件内部大字体和间距 */
:deep(*) {
  font-size: 14px;
}

:deep(.el-tabs__item) {
  font-size: 14px !important;
  height: 35px;
  line-height: 35px;
}

:deep(.title-box) {
    height: 32px !important;
    line-height: 32px !important;
    background: linear-gradient(to right, #73aba1, #081418) !important;
    font-size: 14px !important;
    border: none !important;
    padding: 0 10px !important;
    margin-bottom: 10px !important;
    border-radius: 4px !important;
    display: flex !important;
    align-items: center !important;
    
    .title-content {
      font-size: 14px !important;
      line-height: 32px !important;
      font-weight: 500 !important;
      display: flex !important;
      align-items: center !important;
      
      &::before {
        content: "";
        display: inline-block;
        width: 16px;
        height: 16px;
        margin-right: 8px;
        background-image: url("@/assets/svgs/dtrw.svg"); // 默认使用任务动态图标，或者根据需要调整
        background-size: contain;
        background-repeat: no-repeat;
        filter: brightness(0) invert(1); // 使图标变白
      }
    }
  }

  :deep(.flight-compass-container) {
    padding: 10px;
    height: auto !important;
    font-size: 14px !important;
    overflow-y: auto;
    max-height: 800px;
    position: relative;

    .icon-box {
      position: absolute;
      top: 10px;
      right: 15px;
      z-index: 100;
      .svg-icon {
        width: 20px !important;
        height: 20px !important;
      }
    }

  .title {
    font-size: 14px !important;
    margin-bottom: 8px !important;
    color: rgba(235, 255, 253, 0.8) !important;
  }

  .mb-\[80px\] {
    margin-bottom: 12px !important;
  }
  
  .mb-\[40px\] {
    margin-bottom: 10px !important;
  }

  /* 直播质量单选按钮 */
  :deep(.el-radio-group) {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-bottom: 8px;
    width: 100%;
  }
  
  :deep(.el-radio-button) {
    flex: 1;
    min-width: 60px;
  }

  :deep(.el-radio-button__inner) {
    width: 100% !important;
    font-size: 12px !important;
    padding: 6px 4px !important;
    background: rgba(255, 255, 255, 0.05) !important;
    border-color: rgba(255, 255, 255, 0.1) !important;
    color: #ccc !important;
    border-radius: 4px !important;
    border-left: 1px solid rgba(255, 255, 255, 0.1) !important;
    margin: 0 !important;
    white-space: nowrap;
  }
  
  :deep(.el-radio-button:first-child .el-radio-button__inner) {
    border-left: 1px solid rgba(255, 255, 255, 0.1) !important;
  }

  :deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
    background-color: #73aba1 !important;
    color: #fff !important;
    border-color: #73aba1 !important;
    box-shadow: none !important;
  }

  /* 统一 Element Plus primary 颜色为绿色 */
  :deep(.el-button--primary) {
    background-color: #73aba1 !important;
    border-color: #73aba1 !important;
    color: #fff !important;
    &:hover, &:focus {
      background-color: #8dbcb4 !important;
      border-color: #8dbcb4 !important;
    }
  }

  :deep(.el-tag--primary) {
    background-color: rgba(115, 171, 161, 0.1) !important;
    border-color: rgba(115, 171, 161, 0.2) !important;
    color: #73aba1 !important;
    &.is-dark {
      background-color: #73aba1 !important;
      border-color: #73aba1 !important;
      color: #fff !important;
    }
  }

  :deep(.el-timeline-item__node--primary) {
    background-color: #73aba1 !important;
  }

  :deep(.el-dropdown-menu__item:hover) {
    background-color: rgba(115, 171, 161, 0.1) !important;
    color: #73aba1 !important;
  }

  /* 针对某些组件内部 hardcode 的蓝色进行覆盖 */
  :deep(.is-active) {
    color: #73aba1 !important;
  }

  /* 直播类型和负载控制按钮 */
  :deep(.el-button) {
    font-size: 12px !important;
    padding: 4px 10px !important;
    height: 28px !important;
    margin-left: 0 !important;
    margin-right: 6px !important;
    margin-bottom: 6px !important;
    border-radius: 4px !important;
  }

  .live-type-module, .payload-control-module {
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
  }

  /* 隐藏飞控模块内部的多余直播 */
  :deep(.flight-compass-container > div:nth-last-child(2)) {
    display: none !important;
  }

  /* 底部按钮布局 */
  :deep(.bottom-buttons) {
    position: relative !important;
    margin-top: 10px !important;
    width: 100% !important;
    display: flex;
    justify-content: space-between !important;
    gap: 5px;
    flex-wrap: nowrap;
    
    .el-button {
      margin-right: 0 !important;
      flex: 1;
      min-width: 0 !important;
      padding: 4px 2px !important;
      font-size: 11px !important;
      height: 26px !important;
    }
  }

  .icon-box {
    width: 30px !important;
    height: 30px !important;
    top: 10px !important;
    right: 10px !important;
    .svg-icon {
      width: 20px !important;
      height: 20px !important;
    }
  }
}

/* 分屏布局样式 */
.split-screen-layout {
  display: flex;
  width: 100%;
  height: 80%;
  gap: 10px;
  padding: 10px;
  box-sizing: border-box;
}

.split-screen-item {
  flex: 1;
  position: relative;
  background: rgba(0, 0, 0, 0.8);
  border-radius: 8px;
  overflow: hidden;
}

.split-screen-camera-controls {
  position: absolute;
  top: 10px;
  left: 10px;
  display: flex;
  gap: 8px;
  z-index: 10000; 
  pointer-events: auto;
  
  .camera-btn {
    background: rgba(0, 0, 0, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: #fff;
    padding: 4px 10px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
    transition: all 0.3s;

    &:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    &.active {
      background: #fff;
      color: #000;
      font-weight: bold;
    }
  }
}

.split-screen-label {
  position: absolute;
  top: 10px;
  left: 10px;
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  z-index: 100;
}

/* 远程控制 HUD 样式 (底部中央) */
.remote-control-hud {
  :deep(.flight-controller) {
    background: transparent !important;
    border: none !important;
    height: 160px !important;
    width: 100% !important;
    display: flex !important;
    flex-direction: row !important;
    align-items: center !important;
    justify-content: center !important;
    padding: 0 !important;
    gap: 30px !important;

    .controller-area {
      position: static !important;
      transform: none !important;
      margin: 0 !important;
    }

    .controller-horizontal {
      order: 1 !important;
    }

    .dashboard-compass-wrapper {
      order: 2 !important;
      position: relative !important;
      top: 0 !important;
      left: 0 !important;
      transform: scale(0.9) !important;
      margin: 0 20px !important;
    }

    .controller-vertical {
      order: 3 !important;
    }

    .hotkeys-card {
      background: rgba(0, 0, 0, 0.4) !important;
      border: 1px solid rgba(255, 255, 255, 0.1) !important;
      border-radius: 8px !important;
      padding: 5px !important;
      width: auto !important;
      display: flex !important;
      flex-direction: row !important;
      gap: 5px !important;

      &.bottom {
        margin-top: 5px !important;
      }

      .hotkey-item {
        height: auto !important;
        flex-direction: column !important;
        gap: 2px !important;
        
        .uranus-icon {
          font-size: 14px !important;
          color: rgba(255, 255, 255, 0.6) !important;
        }

        .hotkey-button {
          width: 32px !important;
          height: 32px !important;
          font-size: 14px !important;
          line-height: 32px !important;
          background: rgba(255, 255, 255, 0.1) !important;
          border: 1px solid rgba(255, 255, 255, 0.2) !important;
        }
      }
    }

    /* 左右摇杆布局调整 */
    .controller-horizontal {
      display: flex !important;
      flex-direction: column !important;
    }
    
    .controller-vertical {
      display: flex !important;
      flex-direction: column !important;
      .hotkeys-card {
        flex-direction: column !important;
      }
    }

    /* 状态文字和高度文字 */
    .text-wrapper {
      position: absolute !important;
      background: transparent !important;
      pointer-events: none !important;
      
      &.speed-text {
        left: -120px !important;
        top: 50% !important;
        transform: translateY(-50%) !important;
        width: auto !important;
        .main-status {
          font-size: 14px !important;
          color: #00ee8b !important;
        }
      }

      &.height-text {
        right: -120px !important;
        top: 50% !important;
        transform: translateY(-50%) !important;
        .main-number {
          font-size: 24px !important;
          color: #00ee8b !important;
        }
        .main-unit {
          font-size: 12px !important;
        }
      }
    }
  }
}

:deep(.flight-controller) {
  height: 300px !important;
  padding: 10px !important;
  transform: scale(1) !important;
  margin-top: 0 !important;
  justify-content: space-around !important;

  .controller-horizontal {
    margin-right: 0 !important;
  }

  .hotkeys-card {
    padding: 8px !important;
    gap: 8px !important;
    background: rgba(255, 255, 255, 0.05) !important;

    .hotkey-item {
      height: 80px !important;

      .uranus-icon {
        font-size: 20px !important;
      }

      .hotkey-button {
        width: 36px !important;
        height: 36px !important;
        font-size: 18px !important;
        line-height: 36px !important;
      }
    }
  }

  /* 罗盘仪表盘缩放 */
  .dashboard-compass-wrapper {
    transform: scale(0.7) !important;
    left: 0 !important;
    top: -20px !important;
  }

  /* 状态文字和高度文字 */
  .text-wrapper {
    font-size: 16px !important;
    line-height: 20px !important;
    
    &.speed-text {
      top: 10% !important;
    }
    &.height-text {
      top: 85% !important;
      right: 10% !important;
    }

    .main-number {
      font-size: 20px !important;
    }
    .main-unit {
      font-size: 12px !important;
      span {
        font-size: 10px !important;
      }
    }
  }
}

:deep(.battery-module) {
  .battery-bar-container {
    height: 12px;
  }
}

.hidden-modules {
  display: none;
}

.fullscreen-preview {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;

  .preview-image {
    max-width: 90%;
    max-height: 90%;
    object-fit: contain;
    border: 2px solid rgba(255, 255, 255, 0.2);
    box-shadow: 0 0 30px rgba(0, 0, 0, 0.5);
  }

  .preview-video {
    max-width: 90%;
    max-height: 90%;
    outline: none;
    border: 2px solid rgba(255, 255, 255, 0.2);
    box-shadow: 0 0 30px rgba(0, 0, 0, 0.5);
    background: #000;
  }
}

.close-button {
  position: fixed;
  right: 20px;
  top: 20px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(0,0,0,0.5);
  border: 1px solid rgba(255,255,255,0.2);
  color: white;
  font-size: 24px;
  line-height: 38px;
  cursor: pointer;
}

.nav-button {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.5);
  border: none;
  color: #000;
  font-size: 24px;
  cursor: pointer;
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.nav-button:hover {
  background-color: rgba(255, 255, 255, 0.8);
  transform: translateY(-50%) scale(1.1);
}

.nav-button:disabled {
  opacity: 0.3;
  cursor: not-allowed;
  transform: translateY(-50%) scale(1);
}

.prev-button {
  left: 1%;
}

.next-button {
  right: 1%;
  z-index: 99999;
}

.pagination-info {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background-color: rgba(0, 0, 0, 0.6);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 16px;
  z-index: 10000;
  display: flex;
  align-items: center;
  gap: 10px;
}

.pagination-info span {
  opacity: 0.8;
}

/* 操控说明气泡卡片样式 */
:deep(.keyboard-popover) {
  background: rgba(36, 36, 36, 0.95) !important;
  border: 1px solid rgba(255, 255, 255, 0.1) !important;
  padding: 10px !important;
  border-radius: 8px !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5) !important;
  z-index: 3000 !important;
  
  .el-popper__arrow::before {
    background: rgba(36, 36, 36, 0.95) !important;
    border: 1px solid rgba(255, 255, 255, 0.1) !important;
  }
}

.key-info-popover-content {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  
  .key-info-img-small {
    width: 100%;
    height: auto;
    border-radius: 4px;
    filter: brightness(1);
  }
}

/* 飞行控制按钮组样式 */
.flight-control-buttons {
  position: absolute;
  bottom: 20px;
  right: 20px;
  display: flex;
  gap: 8px;
  z-index: 3000;
  pointer-events: auto;
  
  .control-btn {
    background: rgba(0, 0, 0, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: #fff;
    padding: 6px 12px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
    transition: all 0.3s;
    white-space: nowrap;

    &:hover {
      background: rgba(255, 255, 255, 0.1);
    }

    &.active {
      background: #fff;
      color: #000;
      font-weight: bold;
    }
  }
}

/* 适配 PC 端的 TaskDialog 样式覆盖 */
:deep(.taskDialog) {
  width: 1000px !important;
  height: 90% !important; 
  padding: 25px 40px !important;
  border-radius: 8px !important;
  background: rgba(43, 86, 71, 0.95) !important;
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  overflow: hidden !important;

  .my-header {
    font-size: 28px !important; /* 稍微减小标题，为列表腾空间 */
    font-weight: bold;
    line-height: 1.2 !important;
    margin-bottom: 20px !important;
    color: #fff !important;
    flex-shrink: 0;
  }

  .titleClass {
    font-size: 28px !important;
    font-weight: bold !important;
  }

  .step-container {
    min-height: 0 !important;
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  /* 容器适配 */
  .step-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden !important;
    min-height: auto !important; /* 覆盖组件内的 min-height: 2000px */
  }

  /* 表单区域固定 */
  .el-form-item {
    margin-bottom: 4px !important; /* 极小间距 */
    display: flex;
    align-items: center;
    flex-shrink: 0;
    
    .el-form-item__label {
      font-size: 14px !important; /* 减小字体 */
      color: #fff !important;
      font-weight: normal !important;
      line-height: 20px !important;
      padding-right: 10px !important;
    }

    .el-form-item__content {
      font-size: 14px !important;
      color: #fff !important;
      line-height: 20px !important;
    }

    /* 指点飞行地图项 - 特指第3个表单项（地图项） */
    &:nth-child(3) {
      flex: 1;
      overflow-y: auto !important;
      display: block !important;
      margin-bottom: 0 !important; /* 地图项不需要底部边距 */
      
      &::-webkit-scrollbar {
        width: 6px;
      }
      &::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.2);
        border-radius: 3px;
      }

      .el-form-item__content {
        width: 100% !important;
        height: 100% !important;
      }
    }
  }

  /* 单选框样式定制 */
  .el-radio {
    margin-right: 20px !important;
    height: auto !important;
    
    .el-radio__label {
      font-size: 14px !important;
      color: #fff !important;
      padding-left: 6px !important;
    }

    .el-radio__inner {
      width: 16px !important;
      height: 16px !important;
      background-color: transparent !important;
      border: 2px solid #fff !important;
      
      &::after {
        width: 6px !important;
        height: 6px !important;
        background-color: #529b2e !important;
      }
    }
  }

  /* 表格区域滚动 - 优化以容纳10条 */
  .el-table {
    background: transparent !important;
    margin: 5px 0 !important; /* 减小表格上下边距 */
    flex: 1;
    height: 100% !important; /* 覆盖组件内的 height="2000" */
    overflow: hidden !important;
    display: flex;
    flex-direction: column;

    /* 内部滚动容器 */
    .el-table__body-wrapper {
      flex: 1;
      overflow-y: auto !important;
      
      &::-webkit-scrollbar {
        width: 6px;
      }
      &::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.2);
        border-radius: 3px;
      }
    }

    --el-table-border-color: rgba(255, 255, 255, 0.1);
    --el-table-header-bg-color: rgba(255, 255, 255, 0.1);
    
    tr {
      background: transparent !important;
      color: #fff !important;
      cursor: pointer;

      &:hover td {
        background: rgba(255, 255, 255, 0.1) !important;
      }

      &.current-row td {
        background: rgba(255, 255, 255, 0.2) !important;
      }
    }

    /* 缩小表头 */
    th {
      background: rgba(255, 255, 255, 0.15) !important;
      color: #fff !important;
      font-size: 11px !important; /* 进一步减小表头字体 */
      border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
      padding: 1px 0 !important; /* 更小内边距 */
      height: 18px !important; /* 更小高度 */
    }

    /* 调整单元格以容纳更多行 */
    td {
      border-bottom: 1px solid rgba(255, 255, 255, 0.05) !important;
      padding: 1px 0 !important; /* 更小行内边距 */
    }

    .cell {
      line-height: 1.0 !important; /* 更小行高倍数 */
      font-size: 11px !important; /* 进一步减小字体 */
      color: #fff !important;
      padding: 0 6px !important; /* 更小左右内边距 */
    }

    /* 针对单选框按钮在表格中的大小 */
    .el-radio__inner {
      width: 14px !important;
      height: 14px !important;
    }

    .h-380px { height: 50px !important; } /* 缩小表格内图片 */
    .w-380px { width: 50px !important; }

    /* 安全检查列表特定优化 */
    &:has(.el-icon-success), &:has(.el-icon-warning), &:has(.el-icon-error) {
      /* 进一步缩小第一列（图标列）宽度 */
      .el-table__header colgroup col:first-child,
      .el-table__body colgroup col:first-child {
        width: 30px !important;
      }

      /* 极限缩小图标与文字的间距 */
      th:nth-child(2) .cell,
      td:nth-child(2) .cell {
        text-align: left !important;
        padding-left: 2px !important; /* 极小左边距，紧贴图标 */
      }
      
      /* 图标列处理：让图标紧靠右侧 */
      td:first-child .cell {
        display: flex;
        justify-content: flex-end; /* 图标右对齐，靠近文字 */
        padding: 0 4px 0 0 !important;
        
        .el-icon {
          margin: 0 !important;
          font-size: 16px !important;
        }
      }
    }
  }

  /* 安全检查提示文字缩小 */
  .status-tip {
    font-size: 14px !important;
    padding: 8px 15px !important;
    margin: 5px 0 !important;
    border-radius: 4px !important;
    text-align: center;
    font-weight: bold;
    flex-shrink: 0;

    &.success {
      background: rgba(82, 155, 46, 0.15) !important;
      color: #71e06d !important;
      border: 1px solid rgba(82, 155, 46, 0.3);
    }

    &.warning {
      background: rgba(230, 162, 60, 0.15) !important;
      color: #e6a23c !important;
      border: 1px solid rgba(230, 162, 60, 0.3);
    }
  }

  /* 底部按钮固定 */
  .dialog-footer {
    margin-top: 10px !important;
    display: flex;
    justify-content: center;
    gap: 15px !important;
    padding-bottom: 2px;
    flex-shrink: 0;

    .el-button {
      min-width: 90px !important;
      height: 32px !important;
      font-size: 13px !important;
      border-radius: 4px !important;
      border: none !important;
      transition: all 0.3s;
      margin: 0 !important;
      padding: 0 15px !important;

      &:first-child {
        background: #fff !important;
        color: #555 !important;
      }

      &:last-child {
        background: #418357 !important;
        color: #fff !important;
      }
    }
  }

  .dict-tag .el-tag {
    font-size: 12px !important;
    height: 22px !important;
    line-height: 20px !important;
    min-width: 60px !important;
    padding: 0 8px !important;
  }
}
/* 激光准星居中样式 */
.laser-ranging-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none; // 确保不遮挡鼠标对视频的操作
  z-index: 5100;        // 确保在视频层之上
  display: flex;
  align-items: center;  // 垂直居中
  justify-content: center; // 水平居中

  .laser-target {
    position: relative;
    width: 80px;  // 准星大小
    height: 80px;

    .target-icon {
      width: 100%;
      height: 100%;
      // 如果 iconTarget 本身不是 45 度，可以手动旋转以匹配大疆视觉效果
      transform: rotate(45deg); 
    }

    .distance-value {
      position: absolute;
      top: 50%;
      left: 100%;      // 数值显示在准星右侧
      transform: translateY(-50%);
      margin-left: 15px;
      background: rgba(0, 0, 0, 0.5);
      color: #00ee8b;  // 使用激光测距特有的绿色
      padding: 4px 10px;
      border-radius: 4px;
      font-weight: bold;
      font-size: 18px;
      white-space: nowrap;
      border: 1px solid rgba(0, 238, 139, 0.3);
    }
  }
}

/* AI 容器层 */
.ai-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 5050;
  pointer-events: none;
}
</style>
