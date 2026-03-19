<template>
  <div id="app">
    <div class="map-container">
      <!-- 左侧标注列表 -->
      <div class="features-panel">
        <div class="panel-header">
           <button @click="goBack" class="back-button" title="返回航线管理页面">
            <span class="back-icon">←</span>
          </button>
          <h3>标注信息列表</h3>
        </div>
        <div class="features-list">
          <div v-if="features.length === 0" class="empty-list">
            暂无标注信息，请点击按钮开始绘制
          </div>
          <div
v-for="feature in features" 
               :key="feature.id" 
               class="feature-item"
               :class="{ active: activeFeatureId === feature.id, hovered: hoveredFeatureId === feature.id }"
               @mouseenter="hoveredFeatureId = feature.id"
               @mouseleave="hoveredFeatureId = ''"
               @click="selectFeature(feature.id)">
            <div class="feature-icon">
              <span v-if="feature.type === 'point'" class="icon-point">●</span>
              <span v-if="feature.type === 'polyline'" class="icon-line">━</span>
              <span v-if="feature.type === 'polygon'" class="icon-polygon">▰</span>
            </div>
            <div class="feature-info">
              <div class="feature-name">{{ feature.name }}</div>
            </div>
            <div class="feature-actions">
              <button class="action-btn zoom-to" @click.stop="zoomToFeature(feature)" title="缩放至标注">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="action-icon">
                  <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
                  <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
                </svg>
              </button>
              <button
class="action-btn visibility" 
                      @click.stop="toggleFeatureVisibility(feature.id)"
                      :title="feature.visible ? '隐藏标注' : '显示标注'">
                <svg v-if="feature.visible" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="visibility-icon">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
                <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="visibility-icon">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              </button>
              <button class="action-btn delete" @click.stop="deleteFeature(feature.id)" title="删除标注">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="action-icon">
                  <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 中间地图区域 -->
      <div class="map-area">
        <div id="cesiumContainer" ref="cesiumContainer"></div>
        <div class="map-controls">
          <div class="drawing-hint" v-if="drawingMode">
            绘制模式: {{ getDrawingModeName() }} - {{ drawingHint }}
          </div>
          <div class="coordinate-display" v-if="mousePosition">
            经度: {{ mousePosition.longitude.toFixed(6) }}°, 
            纬度: {{ mousePosition.latitude.toFixed(6) }}°, 
            海拔: {{ mousePosition.height.toFixed(2) }}m
          </div>
        </div>
        
        <!-- 左上角返回按钮 -->
      

        <!-- 顶部搜索框 -->
        <div class="top-search-bar">
          <div class="search-container">
            <input 
              type="text" 
              v-model="searchQuery" 
              placeholder="请搜索标注信息名称..." 
              @keyup.enter="searchAndZoom"
              class="search-input"
            />
            <button @click="searchAndZoom" class="search-button" title="搜索并缩放">
              <span class="search-icon">🔍</span>
            </button>
            <button @click="clearSearch" class="clear-button" v-if="searchQuery" title="清除搜索">
              <span class="clear-icon">✕</span>
            </button>
          </div>
        </div>
        
        <!-- 右侧绘制控制按钮 -->
        <div class="right-draw-controls">
          <!-- 地图放大缩小按钮 -->
          <button @click="zoomIn" title="放大">
            <span class="zoom-icon">+</span>
          </button>
          <button @click="zoomOut" title="缩小">
            <span class="zoom-icon">-</span>
          </button>
          
          <!-- 显示/隐藏名称按钮 -->
          <button @click="showLabels = !showLabels" :class="{ active: showLabels }" title="显示/隐藏名称">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="action-icon">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              <text x="7" y="14" font-size="8" font-family="Arial" fill="currentColor" stroke="none">A</text>
            </svg>
          </button>
          
          <!-- 地图切换按钮 -->
          <button @click="toggleMapType" :class="{ active: isStreetView }" title="切换底图">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="action-icon">
              <polygon points="12 2 2 7 12 12 22 7 12 2" />
              <polyline points="2 17 12 22 22 17" />
              <polyline points="2 12 12 17 22 12" />
            </svg>
          </button>
          
      
          
          <!-- 2D/3D 切换按钮 -->
          <button @click="toggleViewMode" title="切换2D/3D视图">
             <span class="view-icon">{{ viewMode }}</span>
           </button>
          
          <button @click="startDrawing('point')" :class="{ active: drawingMode === 'point' }" title="绘制点">
            <span class="draw-icon">●</span>
          </button>
          <button @click="startDrawing('polyline')" :class="{ active: drawingMode === 'polyline' }" title="绘制线">
            <span class="draw-icon">━</span>
          </button>
          <button @click="startDrawing('polygon')" :class="{ active: drawingMode === 'polygon' }" title="绘制面">
            <span class="draw-icon">▰</span>
          </button>

          <button @click="cancelDrawing" v-if="drawingMode" class="btn-cancel" title="取消绘制">
            <span class="icon-cancel">✕</span>
          </button>
        </div>
        
        <!-- Tooltip 用于显示悬停信息 -->
        <div
v-if="tooltip.visible" 
             class="cesium-tooltip"
             :style="{
               left: tooltip.x + 'px',
               top: tooltip.y + 'px'
             }">
          <div class="tooltip-content">
            {{ tooltip.content }}
          </div>
        </div>

        <!-- 右键菜单 -->
        <div
          v-if="contextMenu.visible"
          class="context-menu"
          :style="{
            left: contextMenu.x + 'px',
            top: contextMenu.y + 'px'
          }"
          @contextmenu.prevent
        >
          <div class="menu-header">{{ contextMenu.feature?.name }}</div>
          <div 
            v-if="contextMenu.feature?.type === 'polygon'" 
            class="menu-item convert" 
            @click="convertToSurveyArea"
          >
            转换为测区
          </div>
          <div 
            v-if="contextMenu.vertexIndex !== undefined" 
            class="menu-item delete" 
            @click="handleDeleteVertexFromMenu"
          >
            删除端点 {{ contextMenu.vertexIndex + 1 }}
          </div>
          <div class="menu-item delete" @click="handleDeleteFromMenu">
            删除标注
          </div>
          
        </div>
      </div>

      <!-- 右侧编辑面板 -->
      <div class="edit-panel" v-if="activeFeature">
        <div class="panel-header">
          <h3>编辑标注</h3>
          <button @click="() => closeEditPanel()" class="close-btn">×</button>
        </div>
        <div class="edit-form">
          <div class="form-group">
            <label>标注名称</label>
            <input type="text" v-model="activeFeature.name" @change="updateFeature(activeFeature)"/>
          </div>
          <div class="form-group">
            <label>颜色</label>
            <input type="color" v-model="activeFeature.color" @change="updateFeatureColor(activeFeature)"/>
          </div>
          <div class="form-group">
            <label>备注信息</label>
            <textarea v-model="activeFeature.remarks" rows="3" placeholder="请输入备注信息..."></textarea>
          </div>
          
          <div v-if="activeFeature.measurements" class="measurements-section">
            <h4>测量信息</h4>
            <div class="measurement-info">
              <div v-if="activeFeature.type === 'point' && activeFeature.position">
                <p>经度: {{ activeFeature.position?.longitude.toFixed(6) }}°</p>
                <p>纬度: {{ activeFeature.position?.latitude.toFixed(6) }}°</p>
                <p>海拔: {{ activeFeature.position?.height.toFixed(2) }}m</p>
              </div>
              <div v-if="activeFeature.type === 'polyline' && activeFeature.measurements">
                <p v-if="activeFeature.measurements?.horizontalDistance !== undefined">水平距离: {{ activeFeature.measurements?.horizontalDistance.toFixed(2) }}m</p>
                <p v-if="activeFeature.measurements?.straightDistance !== undefined">直线距离: {{ activeFeature.measurements?.straightDistance.toFixed(2) }}m</p>
                <p v-if="activeFeature.measurements?.heightDifference !== undefined">高度差: {{ activeFeature.measurements?.heightDifference.toFixed(2) }}m</p>  
              </div>
              <div v-if="activeFeature.type === 'polygon' && activeFeature.measurements">
                <p v-if="activeFeature.measurements?.horizontalArea !== undefined">水平面积: {{ activeFeature.measurements?.horizontalArea.toFixed(2) }}m²</p>
                <p v-if="activeFeature.measurements?.horizontalPerimeter !== undefined">水平周长: {{ activeFeature.measurements?.horizontalPerimeter.toFixed(2) }}m</p>
                <p v-if="activeFeature.measurements?.heightDifference !== undefined">高度差: {{ activeFeature.measurements?.heightDifference.toFixed(2) }}m</p>  
              </div>
            </div>
          </div>
          
          <div v-if="activeFeature.type === 'point' && activeFeature.position" class="coordinate-edit">
            <h4>坐标编辑</h4>
            <div class="coordinate-inputs">
              <div class="input-group">
                <label>经度</label>
                <input
                type="number" v-model.number="activeFeature.position.longitude" 
                       step="0.000001" @input="updateFeaturePosition"/>
              </div>
              <div class="input-group">
                <label>纬度</label>
                <input
                type="number" v-model.number="activeFeature.position.latitude" 
                       step="0.000001" @input="updateFeaturePosition"/>
              </div>
              <div class="input-group">
                <label>海拔(m)</label>
                <input
                type="number" v-model.number="activeFeature.position.height" 
                       step="1" @input="updateFeaturePosition"/>
              </div>
            </div>
          </div>
          
          <div v-if="(activeFeature.type === 'polyline' || activeFeature.type === 'polygon') && activeFeature.positions" class="vertices-section">
            <h4>端点列表 ({{ activeFeature.positions.length }})</h4>
            <div class="vertices-list">
              <div v-for="(pos, index) in displayedVertices" :key="getVertexOriginalIndex(index)" class="vertex-item" :class="{ 'dragging': dragState.isDragging && dragState.originalIndex === getVertexOriginalIndex(index) }">
                <div class="vertex-header">
                  <span>端点 {{ getVertexOriginalIndex(index) + 1 }}</span>
                  <button @click="removeVertex(getVertexOriginalIndex(index))" class="small-btn" title="删除此端点">×</button>
                </div>
                <div class="vertex-coords">
                  <div class="coord-input">
                    <label>经度</label>
                    <input
                    type="number" v-model.number="pos.longitude" 
                           step="0.000001" @input="updateVertices" @focus="handleVertexFocus" @change="handleVertexChange"/>
                  </div>
                  <div class="coord-input">
                    <label>纬度</label>
                    <input
                    type="number" v-model.number="pos.latitude" 
                           step="0.000001" @input="updateVertices" @focus="handleVertexFocus" @change="handleVertexChange"/>
                  </div>
                  <div class="coord-input">
                    <label>海拔</label>
                    <input
                    type="number" v-model.number="pos.height" 
                           step="1" @input="updateVertices" @focus="handleVertexFocus" @change="handleVertexChange"/>
                  </div>
                </div>
                <!-- 显示线段长度 -->
                <div v-if="getNextSegmentInfo(index).hasNext" class="segment-length">
                  {{ getNextSegmentInfo(index).segmentName }}: {{ getNextSegmentInfo(index).length.toFixed(2) }}m
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="panel-footer">
          <div class="edit-hints">
            <p v-if="activeFeature.type !== 'point'">● 在地图上<b>点击线段</b>可添加新端点</p>
            <p v-if="activeFeature.type === 'point'">● 在地图上<b>拖动标注</b>可实时调整位置</p>
            <p v-else>● 在地图上<b>拖动端点</b>可实时调整位置</p>
            <p>● 修改后请记得点击下方<b>【保存更改】</b></p>
            <p>● 点击<b>【取消】</b>或右上角关闭将还原所有未保存更改</p>
          </div>
          <div class="form-actions">
            <button @click="saveFeature" class="btn-save">保存更改</button>
            <button @click="() => closeEditPanel()" class="btn-cancel">取消</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, onActivated, onDeactivated, nextTick, computed, shallowRef, toRaw } from 'vue';
import { useRouter } from 'vue-router';
import { useMessage } from '@/hooks/web/useMessage';
import { WaylineFileApi, Position, WaylineElement as Feature } from '@/api/tongbei/wayline';
import * as Cesium from 'cesium';
// import 'cesium/Build/Cesium/Widgets/widgets.css'; // 由vite-plugin-cesium自动处理

// 初始化路由
const router = useRouter();
const message = useMessage() // 消息弹窗

// 返回航线管理页面
const goBack = () => {
  router.push('/wayline/list');
};

// 响应式数据
const cesiumContainer = ref<HTMLElement | null>(null);

// 全局按键监听
const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' || e.key === 'Esc') {
    if (drawingMode.value) {
      cancelDrawing();
    }
  }
};
const viewer = shallowRef<Cesium.Viewer | null>(null);
const features = ref<Feature[]>([]);
const activeFeatureId = ref<string | null>(null);
const hoveredFeatureId = ref<string>('');
const drawingMode = ref<'point' | 'polyline' | 'polygon' | ''>('');
const searchQuery = ref<string>('');
const currentColor = ref<string>('#2CA02C');
const drawingHint = ref<string>('');
const mousePosition = ref<Position | null>(null);
const viewMode = ref<'2D' | '3D'>('2D');

// 将文字转为竖排（3D模式下）
const formatLabelText = (text: string) => {
  if (viewMode.value === '3D' && text) {
    // return text.split('').join('\n');
  }
  return text;
};
const activeDrawingPoints = shallowRef<Cesium.Entity[]>([]);
const showLabels = ref(true);
const isStreetView = ref(false);
const activeDrawingEntity = shallowRef<Cesium.Entity | null>(null);
const activeDrawingLabels = shallowRef<Cesium.Entity[]>([]);
const leadLineEntity = shallowRef<Cesium.Entity | null>(null);
const leadLineLabels = shallowRef<Cesium.Entity[]>([]);

// 备份数据，用于取消编辑时还原
const featureBackup = ref<string | null>(null);
const preEditPositions = ref<Position[]>([]);

// Tooltip 状态
const tooltip = ref({
  visible: false,
  x: 0,
  y: 0,
  content: ''
});

// 右键菜单状态
const contextMenu = ref({
  visible: false,
  x: 0,
  y: 0,
  feature: null as Feature | null,
  vertexIndex: undefined as number | undefined
});

// 关闭右键菜单
const closeContextMenu = () => {
  contextMenu.value.visible = false;
  contextMenu.value.feature = null;
  contextMenu.value.vertexIndex = undefined;
};

// 从右键菜单删除标注
const handleDeleteFromMenu = () => {
  if (contextMenu.value.feature) {
    deleteFeature(contextMenu.value.feature.id);
    closeContextMenu();
  }
};

const handleDeleteVertexFromMenu = () => {
  if (contextMenu.value.feature && contextMenu.value.vertexIndex !== undefined) {
    // 如果当前右键的要素不是当前选中的要素，先选中它
    if (activeFeatureId.value !== contextMenu.value.feature.id) {
      selectFeature(contextMenu.value.feature.id);
    }
    
    // 执行删除顶点逻辑
    removeVertex(contextMenu.value.vertexIndex);
    
    // 关闭右键菜单
    closeContextMenu();
  }
};

// 转换为测区
const convertToSurveyArea = () => {
  if (contextMenu.value.feature?.type === 'polygon' && contextMenu.value.feature.positions) {
    const vertices = contextMenu.value.feature.positions.map((pos, index) => ({
      routePointIndex: index,
      longitude: pos.longitude,
      latitude: pos.latitude,
      height: pos.height,
      lat: pos.latitude,
      lng: pos.longitude,
      actionGroupList: [
        {
          actionGroupId: index,
          actionGroupStartIndex: index,
          actionGroupEndIndex: index,
          actionTriggerType: 'reachPoint',
          actions: []
        }
      ]
    }));

    router.push({
      name: "WayLineMap",
      query: {
        type: "create",
        templateType: "mapping2d",
        vertices: JSON.stringify(vertices),
        name: `标注转换_${contextMenu.value.feature.name || '未命名'}`
      }
    });
    closeContextMenu();
  }
};

// 拖动状态
const dragState = ref({
  isDragging: false,
  isDrawingPoint: false,
  draggedEntity: null as Cesium.Entity | null,
  draggedFeature: null as Feature | null,
  vertexIndex: -1,
  originalIndex: -1,
  originalPositions: [] as Position[]
});

// 获取显示端点在原始列表中的索引
const getVertexOriginalIndex = (displayedIndex: number): number => {
  return displayedIndex;
};

// 计算相邻端点之间的距离
const getSegmentLength = (index1: number, index2: number, feature: Feature = activeFeature.value!): number => {
  if (!feature || !feature.positions) return 0;
  
  const positions = feature.positions;
  
  // 确保索引在有效范围内
  if (index1 < 0 || index1 >= positions.length || index2 < 0 || index2 >= positions.length) {
    return 0;
  }
  
  const pos1 = positions[index1];
  const pos2 = positions[index2];
  
  const cart1 = Cesium.Cartesian3.fromDegrees(pos1.longitude, pos1.latitude, pos1.height);
  const cart2 = Cesium.Cartesian3.fromDegrees(pos2.longitude, pos2.latitude, pos2.height);
  
  return Cesium.Cartesian3.distance(cart1, cart2);
};

// 获取当前端点与下一个端点之间的线段信息
const getNextSegmentInfo = (displayedIndex: number) => {
  if (!activeFeature.value || !activeFeature.value.positions) {
    return { hasNext: false, length: 0, segmentName: '' };
  }
  
  const totalVertices = activeFeature.value.positions.length;
  if (totalVertices < 2) {
    return { hasNext: false, length: 0, segmentName: '' };
  }
  
  const currentOriginalIndex = getVertexOriginalIndex(displayedIndex);
  
  // 拖动状态下的特殊处理
  if (dragState.value.isDragging && displayedIndex === 0) {
    // 如果是拖动的端点且在列表顶部
    const nextDisplayedIndex = 1;
    const nextOriginalIndex = getVertexOriginalIndex(nextDisplayedIndex);
    
    return {
      hasNext: true,
      length: getSegmentLength(currentOriginalIndex, nextOriginalIndex),
      segmentName: `线段 ${currentOriginalIndex + 1}-${nextOriginalIndex + 1}`
    };
  }
  
  // 非拖动状态或不是第一个元素
  const originalIndex = currentOriginalIndex;
  
  if (activeFeature.value.type === 'polygon') {
    // 多边形：最后一个端点连接到第一个端点
    const nextOriginalIndex = originalIndex === totalVertices - 1 ? 0 : originalIndex + 1;
    return {
      hasNext: true,
      length: getSegmentLength(originalIndex, nextOriginalIndex),
      segmentName: `线段 ${originalIndex + 1}-${nextOriginalIndex + 1}`
    };
  } else {
    // 线段：最后一个端点没有下一个端点
    if (originalIndex === totalVertices - 1) {
      return { hasNext: false, length: 0, segmentName: '' };
    }
    
    const nextOriginalIndex = originalIndex + 1;
    return {
      hasNext: true,
      length: getSegmentLength(originalIndex, nextOriginalIndex),
      segmentName: `线段 ${originalIndex + 1}-${nextOriginalIndex + 1}`
    };
  }
};

// 计算属性
const activeFeature = computed(() => {
  return features.value.find(f => f.id === activeFeatureId.value) || null;
});

// 处理显示端点列表，拖动时将当前端点置顶
const displayedVertices = computed(() => {
  if (!activeFeature.value || !activeFeature.value.positions) {
    return [];
  }
  
  const vertices = [...activeFeature.value.positions];
  
  // 如果正在拖动端点，将其移到列表最上方
  if (dragState.value.isDragging && dragState.value.originalIndex >= 0 && dragState.value.originalIndex < vertices.length) {
    const draggedVertex = vertices.splice(dragState.value.originalIndex, 1)[0];
    vertices.unshift(draggedVertex);
  }
  
  return vertices;
});

// 计算测量值
const calculatePolylineMeasurements = (feature: Feature) => {
  if (!feature.positions || feature.positions.length < 2) return;
  
  let horizontalDistance = 0;
  let straightDistance = 0;
  let heightDifference = 0;
  
  for (let i = 0; i < feature.positions.length - 1; i++) {
    const pos1 = feature.positions[i];
    const pos2 = feature.positions[i + 1];
    
    const cart1 = Cesium.Cartesian3.fromDegrees(pos1.longitude, pos1.latitude, 0);
    const cart2 = Cesium.Cartesian3.fromDegrees(pos2.longitude, pos2.latitude, 0);
    horizontalDistance += Cesium.Cartesian3.distance(cart1, cart2);
    
    heightDifference += Math.abs(pos2.height - pos1.height);
  }
  
  const firstPos = feature.positions[0];
  const lastPos = feature.positions[feature.positions.length - 1];
  const firstCartesian = Cesium.Cartesian3.fromDegrees(
    firstPos.longitude, firstPos.latitude, firstPos.height
  );
  const lastCartesian = Cesium.Cartesian3.fromDegrees(
    lastPos.longitude, lastPos.latitude, lastPos.height
  );
  straightDistance = Cesium.Cartesian3.distance(firstCartesian, lastCartesian);
  
  feature.measurements = {
    horizontalDistance,
    straightDistance,
    heightDifference
  };
};

const calculateSphericalArea = (positions: Position[]) => {
  if (positions.length < 3) return 0;
  
  const R = 6378137;
  let area = 0;
  const coords = positions.map(pos => ({
    lon: pos.longitude * Math.PI / 180,
    lat: pos.latitude * Math.PI / 180
  }));
  
  for (let i = 0; i < coords.length; i++) {
    const j = (i + 1) % coords.length;
    const dLon = coords[j].lon - coords[i].lon;
    const sinLat1 = Math.sin(coords[i].lat);
    const sinLat2 = Math.sin(coords[j].lat);
    const cosLat1 = Math.cos(coords[i].lat);
    const cosLat2 = Math.cos(coords[j].lat);
    
    const numerator = (cosLat2 * Math.sin(dLon)) ** 2 + 
                     (cosLat1 * sinLat2 - sinLat1 * cosLat2 * Math.cos(dLon)) ** 2;
    const denominator = sinLat1 * sinLat2 + cosLat1 * cosLat2 * Math.cos(dLon);
    
    const angle = Math.atan2(Math.sqrt(numerator), denominator);
    area += angle;
  }
  
  area = Math.abs(area - Math.PI * 2) * R * R;
  return area;
};

const calculatePolygonMeasurements = (feature: Feature) => {
  if (!feature.positions || feature.positions.length < 3) return;
  
  let horizontalPerimeter = 0;
  let heightDifference = 0;
  
  for (let i = 0; i < feature.positions.length; i++) {
    const pos1 = feature.positions[i];
    const pos2 = feature.positions[(i + 1) % feature.positions.length];
    
    const cart1 = Cesium.Cartesian3.fromDegrees(pos1.longitude, pos1.latitude, 0);
    const cart2 = Cesium.Cartesian3.fromDegrees(pos2.longitude, pos2.latitude, 0);
    horizontalPerimeter += Cesium.Cartesian3.distance(cart1, cart2);
    
    heightDifference = Math.max(heightDifference, Math.abs(pos2.height - pos1.height));
  }
  
  let horizontalArea = 0;
  try {
    const cartesianPositions = feature.positions.map(pos => 
      Cesium.Cartesian3.fromDegrees(pos.longitude, pos.latitude, 0)
    );
    horizontalArea = Math.abs((Cesium as any).PolygonPipeline.computeArea2D(cartesianPositions));
  } catch (e) {
    horizontalArea = calculateSphericalArea(feature.positions);
  }
  
  feature.measurements = {
    horizontalArea,
    horizontalPerimeter,
    heightDifference
  };
};

// 计算点到线段的距离
const getDistanceToSegment = (p: Cesium.Cartesian3, a: Cesium.Cartesian3, b: Cesium.Cartesian3) => {
  const ab = Cesium.Cartesian3.subtract(b, a, new Cesium.Cartesian3());
  const ap = Cesium.Cartesian3.subtract(p, a, new Cesium.Cartesian3());
  const lengthSquared = Cesium.Cartesian3.magnitudeSquared(ab);
  if (lengthSquared === 0) return Cesium.Cartesian3.distance(p, a);
  
  let t = Cesium.Cartesian3.dot(ap, ab) / lengthSquared;
  t = Math.max(0, Math.min(1, t));
  
  const closestPoint = Cesium.Cartesian3.add(
    a,
    Cesium.Cartesian3.multiplyByScalar(ab, t, new Cesium.Cartesian3()),
    new Cesium.Cartesian3()
  );
  return Cesium.Cartesian3.distance(p, closestPoint);
};

// 在标注（线或面）中添加端点
const addVertexToFeature = (feature: Feature, cartesian: Cesium.Cartesian3) => {
  if (!feature.positions || (feature.type === 'polygon' && feature.positions.length < 3) || (feature.type === 'polyline' && feature.positions.length < 2)) return;

  let minDistance = Number.MAX_VALUE;
  let insertIndex = -1;

  // 根据标注类型确定遍历范围
  const length = feature.positions.length;
  const loopEnd = feature.type === 'polygon' ? length : length - 1;

  for (let i = 0; i < loopEnd; i++) {
    const p1 = Cesium.Cartesian3.fromDegrees(feature.positions[i].longitude, feature.positions[i].latitude, feature.positions[i].height);
    const nextIdx = (i + 1) % length;
    const p2 = Cesium.Cartesian3.fromDegrees(feature.positions[nextIdx].longitude, feature.positions[nextIdx].latitude, feature.positions[nextIdx].height);
    
    const dist = getDistanceToSegment(cartesian, p1, p2);
    if (dist < minDistance) {
      minDistance = dist;
      insertIndex = i + 1;
    }
  }

  if (insertIndex !== -1) {
    const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
    const newPos: Position = {
      longitude: Cesium.Math.toDegrees(cartographic.longitude),
      latitude: Cesium.Math.toDegrees(cartographic.latitude),
      height: cartographic.height || 0
    };

    // 只有面标注需要检查自相交
    if (feature.type === 'polygon') {
              const newPositions = [...feature.positions];
              newPositions.splice(insertIndex, 0, newPos);
              if (getIntersectingSegments(newPositions, true).length > 0) {
                message.warning('添加该端点会导致多边形自相交，请重新选择位置');
                return;
              }
            }

    feature.positions.splice(insertIndex, 0, newPos);
    
    // 更新测量数据
    if (feature.type === 'polyline') {
      calculatePolylineMeasurements(feature);
    } else if (feature.type === 'polygon') {
      calculatePolygonMeasurements(feature);
    }
    
    const cartesianPositions = feature.positions.map(p => 
      Cesium.Cartesian3.fromDegrees(p.longitude, p.latitude, p.height)
    );
    addVerticesToFeature(feature, cartesianPositions);
    
    // 更新线段标签
    updateSegmentLabels(feature);
    
    // 强制更新高亮实体和标签
    highlightFeature(feature.id);
  }
};

// 初始化地图
const initMap = () => {
  // 确保容器存在
  if (!cesiumContainer.value) return;
  
  // 1. 彻底清理旧的viewer实例（增强版）
  if (viewer.value) {
    // 移除所有可能的事件监听器
    if (viewer.value.screenSpaceEventHandler) {
      // 移除所有类型的输入事件
      const eventTypes = [
        Cesium.ScreenSpaceEventType.MOUSE_MOVE,
        Cesium.ScreenSpaceEventType.LEFT_CLICK,
        Cesium.ScreenSpaceEventType.RIGHT_CLICK,
        Cesium.ScreenSpaceEventType.LEFT_DOWN,
        Cesium.ScreenSpaceEventType.LEFT_UP,
        Cesium.ScreenSpaceEventType.RIGHT_DOWN,
        Cesium.ScreenSpaceEventType.RIGHT_UP,
        Cesium.ScreenSpaceEventType.WHEEL,
        Cesium.ScreenSpaceEventType.MIDDLE_CLICK,
        Cesium.ScreenSpaceEventType.MIDDLE_DOWN,
        Cesium.ScreenSpaceEventType.MIDDLE_UP,
        Cesium.ScreenSpaceEventType.PINCH_START,
        Cesium.ScreenSpaceEventType.PINCH_MOVE,
        Cesium.ScreenSpaceEventType.PINCH_END
      ];
      
      eventTypes.forEach(eventType => {
        try {
          viewer.value!.screenSpaceEventHandler.removeInputAction(eventType);
        } catch (e) {
          console.warn('Error removing event handler:', e);
        }
      });
    }
    
    // 移除所有场景事件监听器
    if (viewer.value.scene) {
      try {
        // Cesium 事件对象没有 removeAllListeners 方法，通常需要手动管理
      } catch (e) {
        console.warn('Error removing scene event listeners:', e);
      }
    }

    closeContextMenu();
    
    // 清空所有实体和图层
    viewer.value.entities.removeAll();
    if (viewer.value.imageryLayers) {
      viewer.value.imageryLayers.removeAll();
    }
    
    // 销毁视图
    try {
      viewer.value.destroy();
    } catch (e) {
      console.warn('Error destroying viewer:', e);
    }
    
    viewer.value = null;
  }
  
  // 2. 彻底清空DOM容器
  cesiumContainer.value.innerHTML = '';
  
  // 3. 确保容器样式正确
  cesiumContainer.value.style.width = '100%';
  cesiumContainer.value.style.height = '100%';
  cesiumContainer.value.style.position = 'relative';
  cesiumContainer.value.style.overflow = 'hidden';
  
  // 4. 重置Cesium的一些全局状态
    try {
      // 清除Cesium可能残留的事件监听器
      if ((window as any).Cesium && (window as any).Cesium.ScreenSpaceEventHandler) {
        // 这是一个额外的安全措施
      }
    } catch (e) {
    console.warn('Error resetting Cesium global state:', e);
  }
  
  Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJiNTMyYzkxMy00MTYwLTQwY2QtYjQ3Yi1iMmUxN2YzYjBjYTkiLCJpZCI6Mzc1NTg4LCJpYXQiOjE3Njc3NTE4NDh9.bqyB-MrqYVMsd2MQ_zrlZ3Bq_aEuwgsDalaVrtBuKIc';

  try {
    // 5. 创建新的viewer实例
    const viewerInstance = new Cesium.Viewer(cesiumContainer.value, {
      baseLayerPicker: false,
      timeline: false,
      animation: false,
      geocoder: false,
      infoBox: false,
      selectionIndicator: false,
      scene3DOnly: false,
      sceneModePicker: false,
      fullscreenButton: false,
      homeButton: false,
      navigationHelpButton: false,
      navigationInstructionsInitiallyVisible: false,
      creditContainer: document.createElement('div'), // 隐藏版权信息
      creditViewport: document.createElement('div'), // 隐藏版权信息
      // 禁用默认的UI控件，避免重复显示
      contextOptions: {
        webgl: {
          alpha: false,
          depth: true,
          stencil: true,
          antialias: true,
          preserveDrawingBuffer: false,
          failIfMajorPerformanceCaveat: true
        }
      }
    });

    viewerInstance.scene.globe.depthTestAgainstTerrain = true;
    // 隐藏Cesium版权信息
    viewerInstance._cesiumWidget._creditContainer.style.display = 'none';

    viewer.value = viewerInstance;
    updateMapLayers();
    
    try {
      viewerInstance.terrainProvider = Cesium.createWorldTerrain();
    } catch (err) {
      console.warn("地形加载失败:", err);
    }
    
    viewerInstance.scene.mode = Cesium.SceneMode.SCENE3D;

    // 初始视角
    viewerInstance.camera.setView({
      destination: Cesium.Cartesian3.fromDegrees(126.634252, 45.720355, 1000),
      orientation: {
        heading: Cesium.Math.toRadians(0.0),
        pitch: Cesium.Math.toRadians(-90.0),
        roll: 0.0
      }
    });

    setupEventListeners();
    
    // 初始化完成后加载标注列表
    loadElements();
  } catch (error) {
    console.error("初始化地图失败:", error);
    // 如果初始化失败，再次清理DOM
    cesiumContainer.value.innerHTML = '';
  }
};

// 事件监听设置
const setupEventListeners = () => {
  if (!viewer.value) return;
  
  // 鼠标移动事件
  viewer.value.screenSpaceEventHandler.setInputAction((movement: any) => {
    const scene = viewer.value!.scene;
    const cartesian = scene.pickPosition(movement.endPosition);
    
    if (cartesian) {
      const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
      const longitude = Cesium.Math.toDegrees(cartographic.longitude);
      const latitude = Cesium.Math.toDegrees(cartographic.latitude);
      const height = cartographic.height || 0;

      // 1. 更新鼠标坐标显示
      mousePosition.value = {
        longitude,
        latitude,
        height
      };
      
      // 2. 处理端点拖动
      if (dragState.value.isDragging && dragState.value.draggedEntity) {
        if (dragState.value.isDrawingPoint) {
          // 处理绘制中的端点拖动
          dragState.value.draggedEntity.position = new Cesium.ConstantPositionProperty(cartesian) as any;
          updateDrawingEntity();
        } else if (dragState.value.draggedFeature) {
          const feature = dragState.value.draggedFeature;
          const index = dragState.value.originalIndex;
          
          // 更新标注数据，CallbackProperty 会自动处理 UI 同步
          if (feature.type === 'point') {
            if (feature.position) {
              feature.position.longitude = longitude;
              feature.position.latitude = latitude;
              feature.position.height = height;
            }
          } else if (feature.positions && index >= 0 && index < feature.positions.length) {
            // 使用解构赋值触发 Vue 的响应式更新（针对侧边栏列表）
            feature.positions[index] = {
              ...feature.positions[index],
              longitude,
              latitude,
              height
            };

            // 检查自相交
            if (feature.positions) {
              const intersectingSegments = getIntersectingSegments(
                feature.positions, 
                feature.type === 'polygon', 
                dragState.value.vertexIndex
              );
              feature.isIntersecting = intersectingSegments.length > 0;
              feature.intersectingSegments = intersectingSegments;
            }
          }
          
          // 实时更新测量数据
          if (feature.type === 'polyline') {
            calculatePolylineMeasurements(feature);
          } else if (feature.type === 'polygon') {
            calculatePolygonMeasurements(feature);
          }
        }
      }
      
      // 3. 处理绘制模式下的牵引线
      if (!dragState.value.isDragging && drawingMode.value && (drawingMode.value === 'polyline' || drawingMode.value === 'polygon') && activeDrawingPoints.value.length > 0) {
        if (leadLineEntity.value) {
          viewer.value!.entities.remove(leadLineEntity.value);
        }
        leadLineLabels.value.forEach(label => viewer.value?.entities.remove(label));
        leadLineLabels.value = [];
        
          const lastPointPosition = activeDrawingPoints.value[activeDrawingPoints.value.length - 1].position!.getValue(Cesium.JulianDate.now());
          const firstPointPosition = activeDrawingPoints.value[0].position!.getValue(Cesium.JulianDate.now());
          
          if (cartesian) {
            const carto = Cesium.Cartographic.fromCartesian(cartesian);
            const currentPos = {
              longitude: Cesium.Math.toDegrees(carto.longitude),
              latitude: Cesium.Math.toDegrees(carto.latitude),
              height: carto.height
            };

            // 检查当前位置是否会导致交叉
            let isIntersecting = false;
            if (drawingMode.value === 'polygon' && activeDrawingPoints.value.length >= 2) {
              isIntersecting = checkPolygonSelfIntersection(currentPos, activeDrawingPoints.value);
            }

            const polylinePositions = toRaw([lastPointPosition, cartesian]);
            if (drawingMode.value === 'polygon' && activeDrawingPoints.value.length >= 2) {
              polylinePositions.push(firstPointPosition);
            }

            const entityConfig: any = {
              polyline: {
                positions: polylinePositions,
                width: 3,
                material: new Cesium.ColorMaterialProperty(new Cesium.CallbackProperty(() => {
                  if (isIntersecting) return Cesium.Color.RED;
                  return isStreetView.value ? Cesium.Color.fromCssColorString('#2C93A0') : Cesium.Color.CYAN;
                }, false) as any),
                clampToGround: true
              }
            };

            if (drawingMode.value === 'polygon' && activeDrawingPoints.value.length >= 2) {
              const currentPositions = activeDrawingPoints.value.map(p => p.position!.getValue(Cesium.JulianDate.now()));
              currentPositions.push(cartesian);
              entityConfig.polygon = {
                hierarchy: new Cesium.PolygonHierarchy(toRaw(currentPositions)),
                material: new Cesium.ColorMaterialProperty(new Cesium.CallbackProperty(() => {
                  const color = isStreetView.value ? Cesium.Color.fromCssColorString('#2C93A0') : Cesium.Color.CYAN;
                  return color.withAlpha(0.2);
                }, false) as any),
                heightReference: Cesium.HeightReference.CLAMP_TO_GROUND
              };
            }

            leadLineEntity.value = viewer.value!.entities.add(entityConfig);

            // 添加实时线段长度标签
            // 1. 最后一点到当前鼠标位置
            const addTempLabel = (p1: Cesium.Cartesian3, p2: Cesium.Cartesian3, isIntersecting?: boolean) => {
              const distance = Cesium.Cartesian3.distance(p1, p2);
              const midpoint = Cesium.Cartesian3.midpoint(p1, p2, new Cesium.Cartesian3());
              const midCarto = Cesium.Cartographic.fromCartesian(midpoint);
              const labelPos = Cesium.Cartesian3.fromRadians(midCarto.longitude, midCarto.latitude, midCarto.height + 2);
              
              const label = viewer.value!.entities.add({
                position: labelPos,
                label: {
                  text: `${distance.toFixed(2)}m${isIntersecting ? ' (交叉)' : ''}`,
                  font: '12px Microsoft YaHei',
                  fillColor: new Cesium.CallbackProperty(() => {
                    if (isIntersecting) return Cesium.Color.RED;
                    return isStreetView.value ? Cesium.Color.BLACK : Cesium.Color.WHITE;
                  }, false) as any,
                  outlineColor: new Cesium.CallbackProperty(() => 
                    isStreetView.value ? Cesium.Color.WHITE : Cesium.Color.BLACK
                  , false) as any,
                  outlineWidth: 2,
                  style: Cesium.LabelStyle.FILL_AND_OUTLINE,
                  backgroundColor: new Cesium.CallbackProperty(() => 
                    isStreetView.value ? Cesium.Color.WHITE.withAlpha(0.9) : new Cesium.Color(0.1, 0.1, 0.1, 0.5)
                  , false) as any,
                  showBackground: true,
                  disableDepthTestDistance: Number.POSITIVE_INFINITY,
                  horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
                  verticalOrigin: Cesium.VerticalOrigin.BOTTOM
                }
              });
              leadLineLabels.value.push(label);
            };

            addTempLabel(lastPointPosition, cartesian, isIntersecting);

            // 2. 多边形模式下，当前鼠标位置到第一点
            if (drawingMode.value === 'polygon' && activeDrawingPoints.value.length >= 2) {
              addTempLabel(cartesian, firstPointPosition);
            }
          }
      } else if (leadLineEntity.value) {
        viewer.value!.entities.remove(leadLineEntity.value);
        leadLineEntity.value = null;
        leadLineLabels.value.forEach(label => viewer.value?.entities.remove(label));
        leadLineLabels.value = [];
      }
    }
    
    // 4. 处理 Tooltip (非拖动状态)
    if (!dragState.value.isDragging) {
      handleTooltip(movement.endPosition);
    } else {
      tooltip.value.visible = false;
    }
  }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

  // 点击事件
  viewer.value.screenSpaceEventHandler.setInputAction((click: any) => {
    closeContextMenu();
    const pickedObject = viewer.value!.scene.pick(click.position);
    
    if (drawingMode.value) {
      handleMapClick(click.position);
    } else if (pickedObject?.id?.featureId) {
      const featureId = pickedObject.id.featureId;
      
      // 如果点击的是当前激活的标注（线或面），且不是点击在端点上，则添加端点
      if (activeFeatureId.value === featureId && !pickedObject.id.isVertex) {
        const activeFeature = features.value.find(f => f.id === activeFeatureId.value);
        if (activeFeature && (activeFeature.type === 'polygon' || activeFeature.type === 'polyline')) {
          const cartesian = viewer.value!.scene.pickPosition(click.position);
          if (cartesian) {
            addVertexToFeature(activeFeature, cartesian);
            return;
          }
        }
      }
      
      selectFeature(featureId);
    }
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

  // 右键事件
  viewer.value.screenSpaceEventHandler.setInputAction((click: any) => {
    handleRightClick(click.position);
    if (leadLineEntity.value) {
      viewer.value!.entities.remove(leadLineEntity.value);
      leadLineEntity.value = null;
    }
    leadLineLabels.value.forEach(label => viewer.value?.entities.remove(label));
    leadLineLabels.value = [];
  }, Cesium.ScreenSpaceEventType.RIGHT_CLICK);

  // 端点拖动事件
  viewer.value.screenSpaceEventHandler.setInputAction((movement: any) => {
    const pickedObject = viewer.value!.scene.pick(movement.position);
    if (pickedObject && pickedObject.id) {
      const entity = pickedObject.id;

      // 处理绘制中的端点拖动
      if ((entity as any).isDrawingPoint) {
        dragState.value.isDragging = true;
        dragState.value.isDrawingPoint = true;
        dragState.value.draggedEntity = entity;
        dragState.value.vertexIndex = (entity as any).vertexIndex;
        
        if (entity.point) {
          (entity as any).originalColor = entity.point.color;
          (entity as any).originalSize = entity.point.pixelSize;
          (entity.point.color as any) = new Cesium.ConstantProperty(Cesium.Color.YELLOW);
          (entity.point.pixelSize as any) = new Cesium.ConstantProperty(16);
          (entity.point.outlineColor as any) = new Cesium.ConstantProperty(Cesium.Color.WHITE);
          (entity.point.outlineWidth as any) = new Cesium.ConstantProperty(3);
        }
        viewer.value!.scene.screenSpaceCameraController.enableInputs = false;
        return;
      }

      const feature = features.value.find(f => f.id === entity.featureId);
      
      if (feature && activeFeatureId.value === feature.id) {
          dragState.value.isDragging = true;
          dragState.value.isDrawingPoint = false;
          dragState.value.draggedEntity = entity;
          dragState.value.draggedFeature = feature;
          // 保存原始位置，用于自相交时的回滚
          dragState.value.originalPositions = feature.positions ? JSON.parse(JSON.stringify(feature.positions)) : [];
          
          // 确保线段标签已创建
          updateSegmentLabels(feature);
        
        if ((entity as any).isVertex) {
          dragState.value.vertexIndex = (entity as any).vertexIndex;
          dragState.value.originalIndex = (entity as any).vertexIndex;
          
          // 为被拖动的端点添加高亮效果
          if (entity.point) {
            // 保存原始样式
            (entity as any).originalColor = entity.point.color;
            (entity as any).originalSize = entity.point.pixelSize;
            
            // 设置高亮样式：保持与标注一致的颜色，仅增加尺寸并添加白色描边增强视觉反馈
            const featureColor = Cesium.Color.fromCssColorString(feature.color || '#2CA02C');
            (entity.point.color as any) = new Cesium.ConstantProperty(featureColor);
            (entity.point.pixelSize as any) = new Cesium.ConstantProperty(16);
            (entity.point.outlineColor as any) = new Cesium.ConstantProperty(Cesium.Color.WHITE);
            (entity.point.outlineWidth as any) = new Cesium.ConstantProperty(3);
          }
        } else if (feature.type === 'point') {
          dragState.value.vertexIndex = -1;
          dragState.value.originalIndex = -1;
        }
        
        viewer.value!.scene.screenSpaceCameraController.enableInputs = false;
      }
    }
  }, Cesium.ScreenSpaceEventType.LEFT_DOWN);
  
  viewer.value.screenSpaceEventHandler.setInputAction(() => {
    if (dragState.value.isDragging) {
      const isDrawingPoint = dragState.value.isDrawingPoint;
      const feature = dragState.value.draggedFeature;

      // 如果发生了自相交，则回滚并提示
      if (feature && feature.isIntersecting) {
        message.warning(feature.type === 'polygon' ? '多边形边长不能交叉，已自动回滚' : '线段不能交叉，已自动回滚');
        if (dragState.value.originalPositions.length > 0) {
          feature.positions = JSON.parse(JSON.stringify(dragState.value.originalPositions));
        }
        feature.isIntersecting = false;
      }

      dragState.value.isDragging = false;
      viewer.value!.scene.screenSpaceCameraController.enableInputs = true;
      
      // 恢复被拖动端点的原始样式
      if (dragState.value.draggedEntity && ((dragState.value.draggedEntity as any).isVertex || (dragState.value.draggedEntity as any).isDrawingPoint)) {
        const draggedEntity = dragState.value.draggedEntity as any;
        if (draggedEntity.point && draggedEntity.originalColor && draggedEntity.originalSize) {
          // 恢复原始颜色、大小和描边
          (draggedEntity.point.color as any) = draggedEntity.originalColor;
          (draggedEntity.point.pixelSize as any) = draggedEntity.originalSize;
          (draggedEntity.point.outlineColor as any) = new Cesium.ConstantProperty(Cesium.Color.WHITE);
          (draggedEntity.point.outlineWidth as any) = new Cesium.ConstantProperty(2);
          
          // 清理临时属性
          delete draggedEntity.originalColor;
          delete draggedEntity.originalSize;
        }
      }
      
      if (isDrawingPoint) {
        // 绘制点拖拽结束，重新生成绘制实体（线/面）
        updateDrawingEntity();
      } else if (dragState.value.draggedFeature) {
        const feature = dragState.value.draggedFeature;
        
        // 清除编辑牵引线
        if (leadLineEntity.value) {
          viewer.value!.entities.remove(leadLineEntity.value);
          leadLineEntity.value = null;
        }
        // 清除编辑模式的临时长度标签
        activeDrawingLabels.value.forEach(label => viewer.value?.entities.remove(label));
        activeDrawingLabels.value = [];
        
        // 更新端点标签的序号
        updateVertexLabels(feature);
        
        if (feature.type === 'polyline') {
          calculatePolylineMeasurements(feature);
        } else if (feature.type === 'polygon') {
          calculatePolygonMeasurements(feature);
        }
        
        // 重新更新线段标签
        updateSegmentLabels(feature);
      }
      
      // 重置拖动状态
      dragState.value.draggedEntity = null;
      dragState.value.draggedFeature = null;
      dragState.value.vertexIndex = -1;
      dragState.value.originalIndex = -1;
    }
  }, Cesium.ScreenSpaceEventType.LEFT_UP);
};

// Tooltip处理
const handleTooltip = (position: any) => {
  if (!viewer.value) return;
  
  // 同时使用 pick 和 drillPick 提高命中率
  const pickedObject = viewer.value.scene.pick(position);
  const pickedObjects = viewer.value.scene.drillPick(position);
  
  // 合并拾取结果
  const allPicked = [...pickedObjects];
  if (pickedObject && !allPicked.find(obj => obj.id === pickedObject.id)) {
    allPicked.push(pickedObject);
  }

  if (allPicked.length === 0) {
    tooltip.value.visible = false;
    if (hoveredFeatureId.value) {
      hoveredFeatureId.value = '';
    }
    return;
  }

  let targetFeatureId = '';

  for (const obj of allPicked) {
    const entity = obj.id;
    if (entity instanceof Cesium.Entity) {
      // 1. 优先从自定义属性获取（我们在 addFeature 和 addVerticesToFeature 中都设置了 featureId）
      if ((entity as any).featureId) {
        targetFeatureId = (entity as any).featureId;
        break;
      }
      // 2. 其次尝试使用实体自身的 ID
      const entityId = typeof entity.id === 'string' ? entity.id : '';
      if (entityId && features.value.some(f => f.id === entityId)) {
        targetFeatureId = entityId;
        break;
      }
    }
  }

  if (targetFeatureId) {
    const feature = features.value.find(f => f.id === targetFeatureId);
    // 只有标注存在且可见时才显示 Tooltip
    if (feature && feature.visible !== false) {
      // 设置悬停高亮
      if (hoveredFeatureId.value !== feature.id) {
        hoveredFeatureId.value = feature.id;
        // 触发地图上的高亮效果
        highlightFeature(feature.id);
      }

      let content = '';
      if (feature.type === 'polyline' && feature.measurements) {
        const dist = feature.measurements.horizontalDistance || 0;
        content = `名称: ${feature.name}\n水平距离: ${dist.toFixed(2)}m`;
      } else if (feature.type === 'polygon' && feature.measurements) {
        const area = feature.measurements.horizontalArea || 0;
        content = `名称: ${feature.name}\n水平面积: ${area.toFixed(2)}m²`;
      } else if (feature.type === 'point') {
        content = `名称: ${feature.name}`;
        if (feature.position) {
          content += `\n经度: ${feature.position.longitude.toFixed(6)}°\n纬度: ${feature.position.latitude.toFixed(6)}°\n海拔: ${feature.position.height.toFixed(2)}m`;
        }
      }

      if (content) {
        tooltip.value = {
          visible: true,
          x: position.x + 15,
          y: position.y + 15,
          content: content
        };
        return;
      }
    }
  }

  tooltip.value.visible = false;
  if (hoveredFeatureId.value) {
    hoveredFeatureId.value = '';
    // 恢复到当前选中的标注高亮，如果没有选中的则清除
    highlightFeature(activeFeatureId.value || '');
  }
};

// 添加标注
const addFeature = (feature: Feature) => {
  if (!viewer.value) return;
  
  // 设置默认创建时间
  if (!feature.createTime) {
    feature.createTime = Date.now();
  }
  
  // 设置默认颜色
  if (!feature.color) {
    if (feature.type === 'point') {
      feature.color = '#2CA02C'; // 绿色点
    } else if (feature.type === 'polyline') {
      feature.color = '#2CA02C'; // 绿色线
    } else if (feature.type === 'polygon') {
      feature.color = '#2CA02C'; // 绿色面
    }
  }
  
  const entities = viewer.value.entities;
  let entity: Cesium.Entity | null = null;
  
  if (feature.type === 'point') {
    entity = entities.add({
      id: feature.id,
      position: new Cesium.CallbackProperty(() => {
        if (feature.position) {
          return Cesium.Cartesian3.fromDegrees(feature.position.longitude, feature.position.latitude, feature.position.height);
        }
        return Cesium.Cartesian3.ZERO; // 返回一个默认值而不是 undefined
      }, false) as any,
      point: {
        color: new Cesium.CallbackProperty(() => {
          return hoveredFeatureId.value === feature.id 
            ? Cesium.Color.YELLOW 
            : Cesium.Color.fromCssColorString(feature.color || '#2CA02C');
        }, false) as any,
        pixelSize: new Cesium.CallbackProperty(() => {
          return hoveredFeatureId.value === feature.id ? 12 : 8;
        }, false) as any,
        outlineColor: Cesium.Color.WHITE,
        outlineWidth: 1,
        heightReference: Cesium.HeightReference.NONE,
        disableDepthTestDistance: Number.POSITIVE_INFINITY
      },
      label: {
        text: new Cesium.CallbackProperty(() => formatLabelText(feature.name), false) as any,
        font: new Cesium.CallbackProperty(() => {
          const isHighlighted = feature.id === activeFeatureId.value || feature.id === hoveredFeatureId.value;
          return isHighlighted ? '16px Microsoft YaHei' : '14px Microsoft YaHei';
        }, false) as any,
        fillColor: new Cesium.CallbackProperty(() => {
        const isHighlighted = feature.id === activeFeatureId.value || feature.id === hoveredFeatureId.value;
        if (isStreetView.value) {
          // 街景模式：高亮时使用深青色，非高亮使用纯黑色
          return isHighlighted ? Cesium.Color.fromCssColorString('#2C93A0') : Cesium.Color.BLACK;
        }
        // 影像模式：高亮时使用青色，非高亮使用白色
        return isHighlighted ? Cesium.Color.CYAN : Cesium.Color.WHITE;
      }, false) as any,
        outlineColor: new Cesium.CallbackProperty(() => 
          isStreetView.value ? Cesium.Color.WHITE : Cesium.Color.BLACK
        , false) as any,
        outlineWidth: 2,
        style: new Cesium.CallbackProperty(() => 
          isStreetView.value ? Cesium.LabelStyle.FILL : Cesium.LabelStyle.FILL_AND_OUTLINE
        , false) as any,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        pixelOffset: new Cesium.Cartesian2(0, -20),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        show: new Cesium.CallbackProperty(() => {
          // 只有在开启显示名称、或者悬停/激活选中时才显示名称标注
          return feature.visible && (showLabels.value || feature.id === activeFeatureId.value || feature.id === hoveredFeatureId.value);
        }, false) as any
      }
    });
  } else if (feature.type === 'polyline') {
    entity = entities.add({
      id: feature.id,
      polyline: {
        positions: new Cesium.CallbackProperty(() => {
          if (!feature.positions) return [];
          // 预先分配数组大小以提高性能
          const result = new Array(feature.positions.length);
          for (let i = 0; i < feature.positions.length; i++) {
            const pos = feature.positions[i];
            result[i] = Cesium.Cartesian3.fromDegrees(pos.longitude, pos.latitude, pos.height);
          }
          return result;
        }, false) as any,
        width: new Cesium.CallbackProperty(() => {
          return hoveredFeatureId.value === feature.id ? 6 : 2;
        }, false) as any,
        material: new Cesium.ColorMaterialProperty(new Cesium.CallbackProperty(() => {
          return hoveredFeatureId.value === feature.id 
            ? Cesium.Color.YELLOW 
            : Cesium.Color.fromCssColorString(feature.color || '#2CA02C');
        }, false)) as any,
        clampToGround: true
      },
      label: {
        text: new Cesium.CallbackProperty(() => formatLabelText(feature.name), false) as any,
        font: new Cesium.CallbackProperty(() => {
          const isHighlighted = feature.id === activeFeatureId.value || feature.id === hoveredFeatureId.value;
          return isHighlighted ? '16px Microsoft YaHei' : '14px Microsoft YaHei';
        }, false) as any,
        fillColor: new Cesium.CallbackProperty(() => {
        const isHighlighted = feature.id === activeFeatureId.value || feature.id === hoveredFeatureId.value;
        if (isStreetView.value) {
          // 街景模式：高亮时使用深青色，非高亮使用纯黑色
          return isHighlighted ? Cesium.Color.fromCssColorString('#2C93A0') : Cesium.Color.BLACK;
        }
        // 影像模式：高亮时使用青色，非高亮使用白色
        return isHighlighted ? Cesium.Color.CYAN : Cesium.Color.WHITE;
      }, false) as any,
        outlineColor: new Cesium.CallbackProperty(() => 
          isStreetView.value ? Cesium.Color.WHITE : Cesium.Color.BLACK
        , false) as any,
        outlineWidth: 2,
        style: new Cesium.CallbackProperty(() => 
          isStreetView.value ? Cesium.LabelStyle.FILL : Cesium.LabelStyle.FILL_AND_OUTLINE
        , false) as any,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        pixelOffset: new Cesium.Cartesian2(0, -20),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
        show: new Cesium.CallbackProperty(() => {
          // 只有在开启显示名称、或者悬停/激活选中时才显示名称标注
          return feature.visible && (showLabels.value || feature.id === activeFeatureId.value || feature.id === hoveredFeatureId.value);
        }, false) as any
      },
      position: new Cesium.CallbackProperty(() => {
        if (!feature.positions || feature.positions.length === 0) return undefined;
        // 计算所有点的中心
        let sumLon = 0, sumLat = 0, sumHeight = 0;
        feature.positions.forEach(p => {
          sumLon += p.longitude;
          sumLat += p.latitude;
          sumHeight += p.height;
        });
        const count = feature.positions.length;
        return Cesium.Cartesian3.fromDegrees(sumLon / count, sumLat / count, sumHeight / count);
      }, false) as any
    });
  } else if (feature.type === 'polygon') {
    entity = entities.add({
      id: feature.id,
      polygon: {
        hierarchy: new Cesium.CallbackProperty(() => {
          if (!feature.positions) return new Cesium.PolygonHierarchy([]);
          const result = new Array(feature.positions.length);
          for (let i = 0; i < feature.positions.length; i++) {
            const pos = feature.positions[i];
            result[i] = Cesium.Cartesian3.fromDegrees(pos.longitude, pos.latitude, pos.height);
          }
          return new Cesium.PolygonHierarchy(result);
        }, false) as any,
        material: new Cesium.ColorMaterialProperty(new Cesium.CallbackProperty(() => {
            const color = Cesium.Color.fromCssColorString(feature.color || '#2CA02C');
            return color.withAlpha(0.5); // 稍微降低透明度，让底图更清晰
          }, false)) as any,
          heightReference: Cesium.HeightReference.CLAMP_TO_GROUND
        },
        polyline: {
          positions: new Cesium.CallbackProperty(() => {
            if (!feature.positions || feature.positions.length < 2) return [];
            const result = new Array(feature.positions.length + 1);
            for (let i = 0; i < feature.positions.length; i++) {
              const pos = feature.positions[i];
              result[i] = Cesium.Cartesian3.fromDegrees(pos.longitude, pos.latitude, pos.height);
            }
            result[feature.positions.length] = result[0];
            return result;
          }, false) as any,
          width: 2,
          material: new Cesium.ColorMaterialProperty(new Cesium.CallbackProperty(() => {
            return hoveredFeatureId.value === feature.id 
              ? Cesium.Color.YELLOW 
              : Cesium.Color.fromCssColorString(feature.color || '#2CA02C');
          }, false)) as any,
          clampToGround: true
        },
      label: {
        text: new Cesium.CallbackProperty(() => formatLabelText(feature.name), false) as any,
        font: new Cesium.CallbackProperty(() => {
          const isHighlighted = feature.id === activeFeatureId.value || feature.id === hoveredFeatureId.value;
          return isHighlighted ? '16px Microsoft YaHei' : '14px Microsoft YaHei';
        }, false) as any,
        fillColor: new Cesium.CallbackProperty(() => {
        const isHighlighted = feature.id === activeFeatureId.value || feature.id === hoveredFeatureId.value;
        if (isStreetView.value) {
          // 街景模式：高亮时使用深青色，非高亮使用纯黑色
          return isHighlighted ? Cesium.Color.fromCssColorString('#2C93A0') : Cesium.Color.BLACK;
        }
        // 影像模式：高亮时使用青色，非高亮使用白色
        return isHighlighted ? Cesium.Color.CYAN : Cesium.Color.WHITE;
      }, false) as any,
        outlineColor: new Cesium.CallbackProperty(() => 
          isStreetView.value ? Cesium.Color.WHITE : Cesium.Color.BLACK
        , false) as any,
        outlineWidth: 2,
        style: new Cesium.CallbackProperty(() => 
          isStreetView.value ? Cesium.LabelStyle.FILL : Cesium.LabelStyle.FILL_AND_OUTLINE
        , false) as any,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        pixelOffset: new Cesium.Cartesian2(0, -20),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
        show: new Cesium.CallbackProperty(() => {
          // 只有在开启显示名称、或者悬停/激活选中时才显示名称标注
          return feature.visible && (showLabels.value || feature.id === activeFeatureId.value || feature.id === hoveredFeatureId.value);
        }, false) as any
      },
      position: new Cesium.CallbackProperty(() => {
        if (!feature.positions || feature.positions.length === 0) return undefined;
        // 计算中心点
        let sumLon = 0, sumLat = 0, sumHeight = 0;
        feature.positions.forEach(p => {
          sumLon += p.longitude;
          sumLat += p.latitude;
          sumHeight += p.height;
        });
        const count = feature.positions.length;
        return Cesium.Cartesian3.fromDegrees(sumLon / count, sumLat / count, sumHeight / count);
      }, false) as any
    });
  }
  
  if (entity) {
    (entity as any).featureId = feature.id;
    feature.entity = entity;
    features.value.push(feature);
    
    if (feature.type === 'polyline' || feature.type === 'polygon') {
      // 计算测量数据
      if (feature.type === 'polyline') {
        calculatePolylineMeasurements(feature);
      } else {
        calculatePolygonMeasurements(feature);
      }

      addVerticesToFeature(feature, feature.positions!.map(pos => 
        Cesium.Cartesian3.fromDegrees(pos.longitude, pos.latitude, pos.height)
      ));
      
      // 添加线段长度标签
      updateSegmentLabels(feature);
    }
  }
};

// 添加端点
const addVerticesToFeature = (feature: Feature, positions: Cesium.Cartesian3[]) => {
  if (!viewer.value) return;
  
  // 清理旧的端点实体
  if (feature.points) {
    feature.points.forEach(point => {
      if ((point as any).vertexLabel) {
        viewer.value?.entities.remove((point as any).vertexLabel);
      }
      viewer.value?.entities.remove(point);
    });
  }
  
  feature.points = [];
  const entities = viewer.value.entities;
  
  // 使用标注颜色作为端点颜色
  const vertexColor = Cesium.Color.fromCssColorString(feature.color || '#2CA02C');
  
  positions.forEach((_, index) => {
    // 创建端点实体
    const pointEntity = entities.add({
      position: new Cesium.CallbackProperty(() => {
        if (feature.positions && feature.positions[index]) {
          const pos = feature.positions[index];
          return Cesium.Cartesian3.fromDegrees(pos.longitude, pos.latitude, pos.height);
        }
        return Cesium.Cartesian3.ZERO;
      }, false) as any,
      point: {
        color: vertexColor,
        pixelSize: 8,
        outlineColor: Cesium.Color.WHITE,
        outlineWidth: 2,
        disableDepthTestDistance: Number.POSITIVE_INFINITY
      },
      show: false
    } as any);
    (pointEntity as any).featureId = feature.id;
    (pointEntity as any).vertexIndex = index;
    (pointEntity as any).isVertex = true;
    
    // 创建端点数字标签
    const labelEntity = entities.add({
      position: new Cesium.CallbackProperty(() => {
        if (feature.positions && feature.positions[index]) {
          const pos = feature.positions[index];
          return Cesium.Cartesian3.fromDegrees(pos.longitude, pos.latitude, pos.height);
        }
        return Cesium.Cartesian3.ZERO;
      }, false) as any,
      label: {
        text: `${index + 1}`, // 从1开始编号
        font: '14px sans-serif',
        fillColor: new Cesium.CallbackProperty(() => 
          isStreetView.value ? Cesium.Color.BLACK : Cesium.Color.WHITE
        , false) as any,
        outlineColor: new Cesium.CallbackProperty(() => 
          isStreetView.value ? Cesium.Color.WHITE : Cesium.Color.BLACK
        , false) as any,
        outlineWidth: new Cesium.CallbackProperty(() => 
          isStreetView.value ? 1 : 2
        , false) as any,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        backgroundColor: Cesium.Color.TRANSPARENT,
        showBackground: false,
        borderWidth: 0,
        borderColor: Cesium.Color.TRANSPARENT,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        pixelOffset: new Cesium.Cartesian2(10, -10) // 标签位置偏移，避免遮挡端点
      },
      show: false
    } as any);
    (labelEntity as any).featureId = feature.id;
    (labelEntity as any).vertexIndex = index;
    (labelEntity as any).isVertexLabel = true;
    if ((labelEntity as any).label) {
      ((labelEntity as any).label as any).padding = new Cesium.Cartesian2(6, 4);
    }
    
    // 将标签实体关联到端点实体
    (pointEntity as any).vertexLabel = labelEntity;
    
    feature.points!.push(pointEntity);
  });
};

// 更新端点标签的序号
const updateVertexLabels = (feature: Feature) => {
  if (!viewer.value || !feature.points) return;
  
  // 遍历所有端点实体
  feature.points.forEach((pointEntity, index) => {
    // 更新端点实体的vertexIndex属性
    (pointEntity as any).vertexIndex = index;
    
    // 更新端点标签
    const labelEntity = (pointEntity as any).vertexLabel;
    if (labelEntity && labelEntity.label) {
      // 更新标签文本为新的序号
      labelEntity.label.text = `${index + 1}`;
      // 更新标签实体的vertexIndex属性
      labelEntity.vertexIndex = index;
    }
  });
};

// 绘制功能
const startDrawing = (type: 'point' | 'polyline' | 'polygon') => {
  // 切换绘制模式时，必须彻底取消当前选中状态
  closeEditPanel();
  
  drawingMode.value = type;
  if (type === 'point') {
    drawingHint.value = '左键点击地图添加点，点击✕或esc退出';
  } else if (type === 'polyline') {
    drawingHint.value = '左键点击添加端点，右键完成绘制，点击✕或esc退出';
  } else if (type === 'polygon') {
    drawingHint.value = '左键点击添加端点，右键闭合并完成绘制，点击✕或esc退出';
  }
  
  if (activeDrawingEntity.value) {
    viewer.value?.entities.remove(activeDrawingEntity.value);
    activeDrawingEntity.value = null;
  }
  activeDrawingPoints.value.forEach(point => viewer.value?.entities.remove(point));
  activeDrawingPoints.value = [];
};

const cancelDrawing = () => {
  drawingMode.value = '';
  drawingHint.value = '';
  
  if (activeDrawingEntity.value) {
    viewer.value?.entities.remove(activeDrawingEntity.value);
    activeDrawingEntity.value = null;
  }
  
  if (leadLineEntity.value) {
    viewer.value?.entities.remove(leadLineEntity.value);
    leadLineEntity.value = null;
  }
  
  leadLineLabels.value.forEach(label => viewer.value?.entities.remove(label));
  leadLineLabels.value = [];
  
  activeDrawingLabels.value.forEach(label => viewer.value?.entities.remove(label));
  activeDrawingLabels.value = [];
  
  activeDrawingPoints.value.forEach(point => viewer.value?.entities.remove(point));
  activeDrawingPoints.value = [];
};

// 检测两条线段是否相交 (用于防止多边形边长交叉)
// 使用快速排斥实验和跨立实验
const checkSegmentsIntersection = (p1: Position, p2: Position, p3: Position, p4: Position) => {
  // 如果有共同端点，不认为相交（相邻边）
  if ((p1.longitude === p3.longitude && p1.latitude === p3.latitude) ||
      (p1.longitude === p4.longitude && p1.latitude === p4.latitude) ||
      (p2.longitude === p3.longitude && p2.latitude === p3.latitude) ||
      (p2.longitude === p4.longitude && p2.latitude === p4.latitude)) {
    return false;
  }

  const x1 = p1.longitude, y1 = p1.latitude;
  const x2 = p2.longitude, y2 = p2.latitude;
  const x3 = p3.longitude, y3 = p3.latitude;
  const x4 = p4.longitude, y4 = p4.latitude;

  // 1. 快速排斥实验
  if (Math.min(x1, x2) > Math.max(x3, x4) || Math.min(x3, x4) > Math.max(x1, x2) ||
      Math.min(y1, y2) > Math.max(y3, y4) || Math.min(y3, y4) > Math.max(y1, y2)) {
    return false;
  }

  // 2. 跨立实验
  // (P1-P3)x(P4-P3) * (P2-P3)x(P4-P3) <= 0
  // (P3-P1)x(P2-P1) * (P4-P1)x(P2-P1) <= 0
  const crossProduct = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number) => {
    return (ax - cx) * (by - cy) - (ay - cy) * (bx - cx);
  };

  const d1 = crossProduct(x1, y1, x4, y4, x3, y3);
  const d2 = crossProduct(x2, y2, x4, y4, x3, y3);
  const d3 = crossProduct(x3, y3, x2, y2, x1, y1);
  const d4 = crossProduct(x4, y4, x2, y2, x1, y1);

  return (d1 * d2 < 0) && (d3 * d4 < 0);
};

// 获取多边形所有自相交的线段索引
const getIntersectingSegments = (positions: Position[], isClosed: boolean = true, draggedVertexIndex: number = -1) => {
  const n = positions.length;
  const intersectingIndices = new Set<number>();
  if (n < 4) return [];

  const iLimit = isClosed ? n : n - 1;
  for (let i = 0; i < iLimit; i++) {
    const p1 = positions[i];
    const p2 = positions[(i + 1) % n];

    const jLimit = isClosed ? n : n - 1;
    for (let j = i + 2; j < jLimit; j++) {
      // 不检查相邻边
      if (isClosed && (j + 1) % n === i) continue;

      const p3 = positions[j];
      const p4 = positions[(j + 1) % n];

      if (checkSegmentsIntersection(p1, p2, p3, p4)) {
        // 如果提供了被拖动的顶点索引，我们标记与该顶点相关的线段及其交叉的对象
        if (draggedVertexIndex !== -1) {
          // 线段 i 由顶点 i 和 (i+1)%n 组成
          const isSegmentIActive = i === draggedVertexIndex || (i + 1) % n === draggedVertexIndex;
          // 线段 j 由顶点 j 和 (j+1)%n 组成
          const isSegmentJActive = j === draggedVertexIndex || (j + 1) % n === draggedVertexIndex;
          
          // 只要其中一个是当前操作（拖拽）中的线段，与之交叉的另一条线也变红
          if (isSegmentIActive || isSegmentJActive) {
            intersectingIndices.add(i);
            intersectingIndices.add(j);
          }
        } else {
          // 正常模式标记所有交叉线段
          intersectingIndices.add(i);
          intersectingIndices.add(j);
        }
      }
    }
  }
  return Array.from(intersectingIndices);
};

// 检查新添加的点是否会导致多边形自相交
const checkPolygonSelfIntersection = (newPoint: Position, existingPoints: Cesium.Entity[], isClosing: boolean = false) => {
  if (existingPoints.length < 2) return false;

  const positions = existingPoints.map(p => {
    const cart = p.position!.getValue(Cesium.JulianDate.now()) as Cesium.Cartesian3;
    const carto = Cesium.Cartographic.fromCartesian(cart);
    return {
      longitude: Cesium.Math.toDegrees(carto.longitude),
      latitude: Cesium.Math.toDegrees(carto.latitude),
      height: carto.height
    };
  });

  const lastPoint = positions[positions.length - 1];
  
  // 检查新边 (lastPoint -> newPoint) 是否与现有边相交
  for (let i = 0; i < positions.length - 2; i++) {
    if (checkSegmentsIntersection(lastPoint, newPoint, positions[i], positions[i+1])) {
      return true;
    }
  }

  // 如果是闭合多边形（最后一点回到第一点），还要检查 (newPoint -> firstPoint)
  if (isClosing && positions.length > 2) {
    const firstPoint = positions[0];
    for (let i = 1; i < positions.length - 1; i++) {
      if (checkSegmentsIntersection(newPoint, firstPoint, positions[i], positions[i+1])) {
        return true;
      }
    }
  }

  return false;
};

const handleMapClick = (position: Cesium.Cartesian2) => {
  if (!viewer.value || !drawingMode.value) return;
  
  const scene = viewer.value.scene;
  let cartesian: Cesium.Cartesian3 | undefined = scene.pickPosition(position);
  
  if (!cartesian) {
    const ray = viewer.value.camera.getPickRay(position);
    if (ray) {
      cartesian = scene.globe.pick(ray, scene) || undefined;
    }
  }
  
  if (!cartesian) return;

  const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
  const longitude = Cesium.Math.toDegrees(cartographic.longitude);
  const latitude = Cesium.Math.toDegrees(cartographic.latitude);
  const height = isNaN(cartographic.height) ? 0 : cartographic.height;

  if (drawingMode.value === 'point') {
    // 确保取消选中当前标注
    if (activeFeatureId.value) {
      closeEditPanel();
    }
    
    const pointId = `point-${Date.now()}`;
    addFeature({
      id: pointId,
      name: `点${features.value.filter(f => f.type === 'point').length + 1}`,
      type: 'point',
      position: { longitude, latitude, height },
      visible: true
    });
    selectFeature(pointId);
    cancelDrawing();
  } else {
    // 多边形交叉检测
    if (drawingMode.value === 'polygon' && activeDrawingPoints.value.length >= 2) {
      if (checkPolygonSelfIntersection({ longitude, latitude, height }, activeDrawingPoints.value)) {
        message.warning('多边形边长不能交叉，请调整点位');
        return;
      }
    }

    const pointEntity = viewer.value.entities.add({
      position: cartesian,
      point: {
        color: Cesium.Color.YELLOW,
        pixelSize: 8,
        outlineColor: Cesium.Color.WHITE,
        outlineWidth: 2,
        disableDepthTestDistance: Number.POSITIVE_INFINITY
      }
    });
    (pointEntity as any).isDrawingPoint = true;
    (pointEntity as any).vertexIndex = activeDrawingPoints.value.length;
    activeDrawingPoints.value.push(pointEntity);
    
    // 更新绘制提示
    if (drawingMode.value === 'polyline') {
      drawingHint.value = `已添加 ${activeDrawingPoints.value.length} 个点，继续点击添加点或右键完成，点击✕或esc退出`;
    } else if (drawingMode.value === 'polygon') {
      if (activeDrawingPoints.value.length < 3) {
        drawingHint.value = `已添加 ${activeDrawingPoints.value.length} 个点，至少需要 3 个点才能闭合`;
      } else {
        drawingHint.value = `已添加 ${activeDrawingPoints.value.length} 个点，继续点击添加点或右键闭合，点击✕或esc退出`;
      }
    }
    
    updateDrawingEntity();
  }
};

const addDrawingSegmentLabel = (p1: Cesium.Cartesian3, p2: Cesium.Cartesian3, isIntersecting: boolean = false) => {
  if (!viewer.value) return;
  const distance = Cesium.Cartesian3.distance(p1, p2);
  const midpoint = Cesium.Cartesian3.midpoint(p1, p2, new Cesium.Cartesian3());
  
  // 稍微抬高一点
  const carto = Cesium.Cartographic.fromCartesian(midpoint);
  const labelPos = Cesium.Cartesian3.fromRadians(carto.longitude, carto.latitude, carto.height + 2);

  const label = viewer.value.entities.add({
    position: labelPos,
    polyline: isIntersecting ? {
      positions: [Cesium.Cartesian3.clone(p1), Cesium.Cartesian3.clone(p2)],
      width: 3,
      material: Cesium.Color.RED,
      clampToGround: true,
      zIndex: 10
    } : undefined,
    label: {
      text: `${distance.toFixed(2)}m${isIntersecting ? ' (交叉)' : ''}`,
      font: '12px Microsoft YaHei',
      fillColor: new Cesium.CallbackProperty(() => 
        isIntersecting ? Cesium.Color.RED : (isStreetView.value ? Cesium.Color.BLACK : Cesium.Color.WHITE)
      , false) as any,
      outlineColor: new Cesium.CallbackProperty(() => 
        isStreetView.value ? Cesium.Color.WHITE : Cesium.Color.BLACK
      , false) as any,
      outlineWidth: 2,
      style: Cesium.LabelStyle.FILL_AND_OUTLINE,
      backgroundColor: new Cesium.CallbackProperty(() => 
        isStreetView.value ? Cesium.Color.WHITE.withAlpha(0.9) : new Cesium.Color(0.1, 0.1, 0.1, 0.5)
      , false) as any,
      showBackground: true,
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
      horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
      verticalOrigin: Cesium.VerticalOrigin.BOTTOM
    }
  });
  activeDrawingLabels.value.push(label);
};

const updateDrawingEntity = () => {
  if (!viewer.value || activeDrawingPoints.value.length < 1) return;
  
  const positions = activeDrawingPoints.value
    .map(entity => entity.position?.getValue(Cesium.JulianDate.now()))
    .filter((pos): pos is Cesium.Cartesian3 => !!pos);
  
  if (activeDrawingEntity.value) {
    viewer.value.entities.remove(activeDrawingEntity.value);
  }
  
  // 绘制过程中的交叉检测
  const activePositions = positions.map(p => {
    const carto = Cesium.Cartographic.fromCartesian(p);
    return {
      longitude: Cesium.Math.toDegrees(carto.longitude),
      latitude: Cesium.Math.toDegrees(carto.latitude),
      height: carto.height
    };
  });
  const intersectingIndices = getIntersectingSegments(activePositions, drawingMode.value === 'polygon');
  
  // 清除旧的长度标签
  activeDrawingLabels.value.forEach(label => viewer.value?.entities.remove(label));
  activeDrawingLabels.value = [];
  
  if (drawingMode.value === 'polyline' && positions.length >= 2) {
    activeDrawingEntity.value = viewer.value.entities.add({
      polyline: {
        positions: toRaw(positions),
        width: 3,
        material: new Cesium.ColorMaterialProperty(new Cesium.CallbackProperty(() => 
          isStreetView.value ? Cesium.Color.fromCssColorString('#2C93A0') : Cesium.Color.CYAN
        , false) as any),
        clampToGround: true
      }
    });
    
    // 添加线段长度标签
    for (let i = 0; i < positions.length - 1; i++) {
      addDrawingSegmentLabel(positions[i], positions[i + 1], intersectingIndices.includes(i));
    }
  } else if (drawingMode.value === 'polygon' && positions.length >= 2) {
    if (positions.length === 2) {
      activeDrawingEntity.value = viewer.value.entities.add({
        polyline: {
          positions: toRaw(positions),
          width: 3,
          material: new Cesium.ColorMaterialProperty(new Cesium.CallbackProperty(() => 
            isStreetView.value ? Cesium.Color.fromCssColorString('#2C93A0') : Cesium.Color.CYAN
          , false) as any),
          clampToGround: true
        }
      });
      addDrawingSegmentLabel(positions[0], positions[1], intersectingIndices.includes(0));
    } else {
      activeDrawingEntity.value = viewer.value.entities.add({
        polyline: {
          positions: toRaw(positions),
          width: 3,
          material: new Cesium.ColorMaterialProperty(new Cesium.CallbackProperty(() => 
            isStreetView.value ? Cesium.Color.fromCssColorString('#2C93A0') : Cesium.Color.CYAN
          , false) as any),
          clampToGround: true
        }
      });
      // 面标注在绘制时，显示所有已确定的边
      for (let i = 0; i < positions.length - 1; i++) {
        addDrawingSegmentLabel(positions[i], positions[i + 1], intersectingIndices.includes(i));
      }
    }
  }
};

const handleRightClick = (position: Cesium.Cartesian2) => {
  // 先关闭之前的右键菜单
  closeContextMenu();

  // 1. 如果不在绘制模式，尝试拾取标注显示右键菜单
  if (!drawingMode.value) {
    const pickedObject = viewer.value?.scene.pick(position);
    if (pickedObject?.id?.featureId) {
      const feature = features.value.find(f => f.id === pickedObject.id.featureId);
      if (feature) {
        contextMenu.value = {
          visible: true,
          x: position.x,
          y: position.y,
          feature: feature,
          vertexIndex: pickedObject.id.isVertex ? pickedObject.id.vertexIndex : undefined
        };
        return;
      }
    }
    return;
  }

  // 2. 如果在绘制模式，处理绘制完成逻辑
  if (drawingMode.value === 'point' || (drawingMode.value !== 'polygon' && activeDrawingPoints.value.length < 2)) {
    return;
  }
  
  const minPoints = drawingMode.value === 'polyline' ? 2 : 3;
  if (activeDrawingPoints.value.length < minPoints) return;

  // 多边形完成时的闭合交叉检测
    if (drawingMode.value === 'polygon') {
      const lastPoint = activeDrawingPoints.value[activeDrawingPoints.value.length - 1];
      const lastPosCart = lastPoint.position!.getValue(Cesium.JulianDate.now()) as Cesium.Cartesian3;
      const lastPosCarto = Cesium.Cartographic.fromCartesian(lastPosCart);
      const lastPos = {
        longitude: Cesium.Math.toDegrees(lastPosCarto.longitude),
        latitude: Cesium.Math.toDegrees(lastPosCarto.latitude),
        height: lastPosCarto.height
      };
      
      // 移除最后一点进行检测（模拟闭合）
      const otherPoints = activeDrawingPoints.value.slice(0, -1).map(p => {
        const cart = p.position!.getValue(Cesium.JulianDate.now()) as Cesium.Cartesian3;
        const carto = Cesium.Cartographic.fromCartesian(cart);
        return {
          longitude: Cesium.Math.toDegrees(carto.longitude),
          latitude: Cesium.Math.toDegrees(carto.latitude),
          height: carto.height
        };
      });
      const allPoints = [...otherPoints, lastPos];
      if (getIntersectingSegments(allPoints, true).length > 0) {
        message.warning('多边形边长不能交叉，请调整点位');
        return;
      }
    }
  
  let positions = activeDrawingPoints.value.map(point => {
    const cartesian = point.position!.getValue(Cesium.JulianDate.now());
    const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
    return {
      longitude: Cesium.Math.toDegrees(cartographic.longitude),
      latitude: Cesium.Math.toDegrees(cartographic.latitude),
      height: isNaN(cartographic.height) ? 0 : cartographic.height
    };
  });
  
  const type = drawingMode.value;

  // 如果是多边形且首尾点重合，移除最后一个点（前端只显示唯一端点）
  if (type === 'polygon' && positions.length > 1) {
    const first = positions[0];
    const last = positions[positions.length - 1];
    // 使用一定的容差进行比较，防止浮点数精度问题
    const epsilon = 0.000001;
    if (Math.abs(first.longitude - last.longitude) < epsilon && 
        Math.abs(first.latitude - last.latitude) < epsilon && 
        Math.abs(first.height - last.height) < epsilon) {
      positions.pop();
    }
  }

  const id = `${type}-${Date.now()}`;
  const count = features.value.filter(f => f.type === type).length + 1;
  
  addFeature({
    id,
    name: type === 'polyline' ? `线${count}` : `面${count}`,
    type,
    positions,
    visible: true
  });
  
  selectFeature(id);
  cancelDrawing();
};

// 标注操作
const selectFeature = (id: string) => {
  if (activeFeatureId.value === id) return;
  
  // 重置悬停标注ID
  hoveredFeatureId.value = '';
  
  activeFeatureId.value = id;
  
  const feature = features.value.find(f => f.id === id);
  if (feature) {
    // 备份当前选中的标注数据，用于取消编辑时还原
    featureBackup.value = JSON.stringify({
      name: feature.name,
      remarks: feature.remarks,
      color: feature.color,
      position: feature.position ? { ...feature.position } : undefined,
      positions: feature.positions ? feature.positions.map(p => ({ ...p })) : undefined,
      measurements: feature.measurements ? { ...feature.measurements } : undefined
    });

    highlightFeature(id);
    
    // 更新所有标注的标签显示状态
    features.value.forEach(f => {
      if (f.type !== 'point') {
        updateSegmentLabels(f);
      }
    });
  }
};

// 搜索并缩放
const searchAndZoom = () => {
  if (!viewer.value || !searchQuery.value.trim()) return;
  
  const query = searchQuery.value.trim().toLowerCase();
  
  // 1. 搜索本地标注
  const matchedFeature = features.value.find(feature => 
    feature.name.toLowerCase().includes(query)
  );
  
  if (matchedFeature) {
    zoomToFeature(matchedFeature);
    return;
  }
  
  // 2. 尝试使用Cesium的geocoder搜索底图标注
  try {
    // 使用Cesium的IonGeocoderService进行搜索
    const geocoder = new (Cesium as any).IonGeocoderService();
    geocoder.query(query)
      .then((results: any[]) => {
        if (results.length > 0) {
          const result = results[0];
          viewer.value!.camera.flyTo({
            destination: Cesium.Cartesian3.fromDegrees(
              result.longitude,
              result.latitude,
              1000 // 缩放高度
            ),
            duration: 1
          });
        } else {
          console.log('未找到匹配的底图标注');
        }
      })
      .catch((error: any) => {
        console.error('Geocoder搜索错误:', error);
      });
  } catch (error: any) {
    console.error('Geocoder初始化错误:', error);
  }
};

// 清除搜索
const clearSearch = () => {
  searchQuery.value = '';
};

const highlightFeature = (id: string) => {
  if (!viewer.value) return;
  
  features.value.forEach(feature => {
    // 检查标注是否处于编辑模式或悬停状态
    const isHighlighted = feature.id === id || feature.id === hoveredFeatureId.value;
    
    if (feature.entity) {
      // 恢复原始样式
      if (feature.type === 'point' && feature.entity.point) {
        feature.entity.point.color = new Cesium.ConstantProperty(Cesium.Color.fromCssColorString(feature.color || '#2CA02C')) as any;
        feature.entity.point.pixelSize = new Cesium.ConstantProperty(8) as any;
        feature.entity.point.outlineColor = new Cesium.ConstantProperty(Cesium.Color.WHITE) as any;
        feature.entity.point.outlineWidth = new Cesium.ConstantProperty(1) as any;
      } else if (feature.type === 'polyline' && feature.entity.polyline) {
        feature.entity.polyline.width = new Cesium.ConstantProperty(2) as any;
        feature.entity.polyline.material = new Cesium.ColorMaterialProperty(Cesium.Color.fromCssColorString(feature.color || '#2CA02C')) as any;
      } else if (feature.type === 'polygon' && feature.entity.polygon) {
        feature.entity.polygon.material = new Cesium.ColorMaterialProperty(
          Cesium.Color.fromCssColorString(feature.color || '#2CA02C').withAlpha(0.5)
        ) as any;
      }
      // 注：label 样式（颜色、字体等）已通过 CallbackProperty 在 addFeature 中处理，此处无需手动设置
    }
    
    // 管理高亮实体
    if (isHighlighted && viewer.value && feature.visible) {
      // 动态高亮色：街景模式使用深青色 (#2C93A0)，影像模式使用青色 (CYAN)
      const getHighlightColor = () => isStreetView.value ? Cesium.Color.fromCssColorString('#2C93A0') : Cesium.Color.CYAN;
      
      if (feature.type === 'point' && feature.entity && feature.entity.point) {
        feature.entity.point.outlineColor = new Cesium.CallbackProperty(() => getHighlightColor(), false) as any;
        feature.entity.point.outlineWidth = new Cesium.ConstantProperty(2);
        feature.entity.point.pixelSize = new Cesium.ConstantProperty(10);
      } else if (feature.type === 'polyline' && feature.positions) {
        if (!feature.highlightEntity) {
          const highlightEntity = viewer.value.entities.add({
            polyline: {
              positions: new Cesium.CallbackProperty(() => {
                return Cesium.Cartesian3.fromDegreesArrayHeights(
                  feature.positions!.flatMap(pos => [pos.longitude, pos.latitude, pos.height])
                );
              }, false),
              width: 3,
              material: new Cesium.ColorMaterialProperty(new Cesium.CallbackProperty(() => getHighlightColor(), false) as any),
              clampToGround: true,
              zIndex: 2
            }
          });
          (highlightEntity as any).featureId = feature.id;
          feature.highlightEntity = highlightEntity;
        } else {
          feature.highlightEntity.show = true;
        }
      } else if (feature.type === 'polygon' && feature.positions) {
        if (!feature.highlightEntity) {
          // 多边形高亮使用外边框线，而不是填充
          const highlightEntity = viewer.value.entities.add({
            polyline: {
              positions: new Cesium.CallbackProperty(() => {
                return Cesium.Cartesian3.fromDegreesArrayHeights(
                  [...feature.positions!, feature.positions![0]].flatMap(pos => [pos.longitude, pos.latitude, pos.height])
                );
              }, false),
              width: 3,
              material: new Cesium.ColorMaterialProperty(new Cesium.CallbackProperty(() => getHighlightColor(), false) as any),
              clampToGround: true,
              zIndex: 2
            }
          });
          (highlightEntity as any).featureId = feature.id;
          feature.highlightEntity = highlightEntity;
        } else {
          feature.highlightEntity.show = true;
        }
      }
    } else {
      // 隐藏或移除高亮实体
      if (feature.highlightEntity) {
        feature.highlightEntity.show = false;
      }
    }
    
    if (feature.points) {
      const cesiumColor = Cesium.Color.fromCssColorString(feature.color || '#2CA02C');
      feature.points.forEach(point => {
        // 只有标注可见且是当前激活选中的标注时才显示端点和端点序号
        // 鼠标悬停时不显示端点和序号
        const isVisible = feature.visible && feature.id === activeFeatureId.value;
        point.show = isVisible;
        if (point.point) {
          (point.point.color as any) = cesiumColor;
        }
        // 同步控制端点数字标签的显示
        if ((point as any).vertexLabel) {
          (point as any).vertexLabel.show = isVisible;
        }
      });
    }
    
    // 确保线段长度标签实体在选中时是可见的
    if (feature.segmentLabels) {
      feature.segmentLabels.forEach(label => {
        // 实体本身保持可见，具体的文字显示由其内部的 CallbackProperty 控制
        label.show = feature.visible;
      });
    }
  });
};

const zoomToFeature = (feature: Feature) => {
  if (!viewer.value || !feature.entity) return;
  
  selectFeature(feature.id);
  
  if (feature.type === 'point' && feature.position) {
    viewer.value.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(
        feature.position.longitude,
        feature.position.latitude,
        feature.position.height + 1000
      ),
      duration: 1
    });
  } else if ((feature.type === 'polyline' || feature.type === 'polygon') && feature.positions) {
    const positions = feature.positions.map(pos => 
      Cesium.Cartesian3.fromDegrees(pos.longitude, pos.latitude, pos.height)
    );
    const boundingSphere = Cesium.BoundingSphere.fromPoints(positions);
    
    if (boundingSphere) {
      const radius = boundingSphere.radius;
      const height = radius * 3;
      viewer.value.camera.flyTo({
        destination: Cesium.Cartesian3.fromDegrees(
          Cesium.Math.toDegrees(Cesium.Cartographic.fromCartesian(boundingSphere.center).longitude),
          Cesium.Math.toDegrees(Cesium.Cartographic.fromCartesian(boundingSphere.center).latitude),
          height
        ),
        duration: 1
      });
    }
  }
};

const deleteFeature = (id: string) => {
  const index = features.value.findIndex(f => f.id === id);
  if (index !== -1) {
    const feature = features.value[index];
    
    if (viewer.value) {
      // 1. 删除主实体
      if (feature.entity) {
        viewer.value.entities.remove(feature.entity);
      }
      
      // 2. 删除端点及端点标签
      if (feature.points) {
        feature.points.forEach(point => {
          // 删除端点标签实体
          const vertexLabel = (point as any).vertexLabel;
          if (vertexLabel) {
            viewer.value?.entities.remove(vertexLabel);
          }
          // 删除端点实体
          viewer.value?.entities.remove(point);
        });
      }
      
      // 3. 删除线段标签
      if (feature.segmentLabels) {
        feature.segmentLabels.forEach(label => viewer.value?.entities.remove(label));
      }
      
      // 4. 删除高亮实体
      if (feature.highlightEntity) {
        viewer.value.entities.remove(feature.highlightEntity);
        feature.highlightEntity = undefined;
      }

      // 5. 额外清理：根据 featureId 查找并删除所有遗漏的关联实体
      // 这一步是双重保险，确保即使某些实体没在数组里记录也能被清理
      const relatedEntities = viewer.value.entities.values.filter((e: any) => e.featureId === id);
      relatedEntities.forEach(e => viewer.value?.entities.remove(e));
    }
    
    features.value.splice(index, 1);
    
    // 如果删除的是当前激活或悬停的标注，重置状态
    if (activeFeatureId.value === id) {
      activeFeatureId.value = '';
    }
    if (hoveredFeatureId.value === id) {
      hoveredFeatureId.value = '';
    }
    
    // 显示删除成功弹框
    message.success('删除成功');
  }
};

const toggleFeatureVisibility = (id: string) => {
  const feature = features.value.find(f => f.id === id);
  if (feature && feature.entity) {
    feature.visible = !feature.visible;
    const show = feature.visible;
    
    // 1. 控制主实体显示
    feature.entity.show = show;
    
    // 2. 控制端点及端点标签显示
    if (feature.points) {
      feature.points.forEach(point => {
        // 只有当标注可见且是当前激活标注时，才显示端点
        point.show = show && (feature.id === activeFeatureId.value);
        if ((point as any).vertexLabel) {
          (point as any).vertexLabel.show = show && (feature.id === activeFeatureId.value);
        }
      });
    }
    
    // 3. 控制线段长度标签显示
    // 由于使用了 CallbackProperty，不再需要手动更新
    /*
    if (feature.segmentLabels) {
      feature.segmentLabels.forEach(label => {
        // 只有当标注可见且是当前激活标注时，才显示线段标签
        label.show = show && (feature.id === activeFeatureId.value);
      });
    }
    */
    
    // 4. 控制线段长度标签显示
    if (feature.segmentLabels) {
      feature.segmentLabels.forEach(label => {
        if (label.label) {
          // 由于使用了 CallbackProperty，不需要手动设置 label.show
          // 但实体本身的 show 属性可能被之前的代码影响
          label.show = true;
        }
      });
    }

    // 5. 控制高亮实体显示
     if (feature.highlightEntity) {
       const isHighlighted = feature.id === activeFeatureId.value || feature.id === hoveredFeatureId.value;
       feature.highlightEntity.show = show && isHighlighted;
     }

     // 6. 如果隐藏的是当前激活或悬停标注，且弹框正在显示，隐藏弹框
    if (!show && (hoveredFeatureId.value === id || activeFeatureId.value === id)) {
      tooltip.value.visible = false;
      if (hoveredFeatureId.value === id) {
        hoveredFeatureId.value = '';
      }
    }
  }
};

// 编辑功能
const updateFeature = (feature: Feature) => {
  if (viewer.value && feature.entity && feature.entity.label) {
    (feature.entity.label.text as any) = new Cesium.ConstantProperty(feature.name);
  }
};

// 更新标注颜色
const updateFeatureColor = (feature: Feature) => {
  if (!viewer.value || !feature.entity || !feature.color) return;
  
  const cesiumColor = Cesium.Color.fromCssColorString(feature.color);
  
  if (feature.type === 'point' && feature.entity.point) {
    (feature.entity.point.color as any) = new Cesium.ConstantProperty(cesiumColor);
  } else if (feature.type === 'polyline' && feature.entity.polyline) {
    (feature.entity.polyline.material as any) = new Cesium.ColorMaterialProperty(cesiumColor);
  } else if (feature.type === 'polygon' && feature.entity.polygon) {
    (feature.entity.polygon.material as any) = new Cesium.ColorMaterialProperty(cesiumColor.withAlpha(0.5));
  }
  
  // 更新端点颜色
  if (feature.points) {
    feature.points.forEach(point => {
      if (point.point) {
        (point.point.color as any) = cesiumColor;
      }
    });
  }
};

const updateFeaturePosition = () => {
  if (activeFeature.value) {
    // 点标注的位置也会通过 CallbackProperty 自动更新，
    // 这里主要触发高亮实体的更新
    if (activeFeatureId.value || hoveredFeatureId.value) {
      highlightFeature(activeFeatureId.value || hoveredFeatureId.value);
    }
  }
};

// 更新线段长度标签
const updateSegmentLabels = (feature: Feature) => {
  if (!viewer.value || !feature.positions || (feature.type !== 'polyline' && feature.type !== 'polygon')) return;
  
  if (!feature.segmentLabels) {
    feature.segmentLabels = [];
  }
  
  const positions = feature.positions;
  const totalVertices = positions.length;
  const segmentCount = feature.type === 'polygon' ? totalVertices : totalVertices - 1;
  
  // 调整标签实体数量
  if (feature.segmentLabels.length > segmentCount) {
    const removed = feature.segmentLabels.splice(segmentCount);
    removed.forEach(entity => viewer.value?.entities.remove(entity));
  }
  
  for (let i = 0; i < segmentCount; i++) {
    const nextIndex = (i + 1) % totalVertices;
    
    // 使用 CallbackProperty 动态更新位置和文本
    if (!feature.segmentLabels[i]) {
      const p1 = positions[i];
      const p2 = positions[nextIndex];
      const labelEntity = viewer.value.entities.add({
        position: new Cesium.CallbackProperty(() => {
          const currentPositions = feature.positions;
          if (!currentPositions || !currentPositions[i]) return undefined;
          const cp1 = currentPositions[i];
          const cp2 = currentPositions[nextIndex];
          if (!cp1 || !cp2) return undefined;
          const midLon = (cp1.longitude + cp2.longitude) / 2;
          const midLat = (cp1.latitude + cp2.latitude) / 2;
          const midHeight = Math.max(cp1.height, cp2.height) + 2;
          return Cesium.Cartesian3.fromDegrees(midLon, midLat, midHeight);
        }, false) as any,
        polyline: {
          positions: new Cesium.CallbackProperty(() => {
            const currentPositions = feature.positions;
            if (!currentPositions || !currentPositions[i]) return [];
            const cp1 = currentPositions[i];
            const cp2 = currentPositions[nextIndex];
            if (!cp1 || !cp2) return [];
            return [
              Cesium.Cartesian3.fromDegrees(cp1.longitude, cp1.latitude, cp1.height),
              Cesium.Cartesian3.fromDegrees(cp2.longitude, cp2.latitude, cp2.height)
            ];
          }, false) as any,
          width: 3,
          material: Cesium.Color.RED,
          clampToGround: true,
          zIndex: 10,
          show: new Cesium.CallbackProperty(() => {
            // 只有当要素被选中且存在交叉段时才显示红线
            return feature.id === activeFeatureId.value && (feature.intersectingSegments?.includes(i) || false);
          }, false) as any
        },
        label: {
          text: new Cesium.CallbackProperty(() => {
            const currentPositions = feature.positions;
            if (!currentPositions || !currentPositions[i]) return '';
            const p1 = currentPositions[i];
            const p2 = currentPositions[nextIndex];
            if (!p1 || !p2) return '';
            const cart1 = Cesium.Cartesian3.fromDegrees(p1.longitude, p1.latitude, p1.height);
            const cart2 = Cesium.Cartesian3.fromDegrees(p2.longitude, p2.latitude, p2.height);
            const dist = Cesium.Cartesian3.distance(cart1, cart2);
            const isSegmentIntersecting = feature.id === activeFeatureId.value && feature.intersectingSegments?.includes(i);
            return `${dist.toFixed(2)}m${isSegmentIntersecting ? ' (交叉)' : ''}`;
          }, false) as any,
          font: '12px Microsoft YaHei',
          fillColor: new Cesium.CallbackProperty(() => {
            const isSegmentIntersecting = feature.id === activeFeatureId.value && feature.intersectingSegments?.includes(i);
            if (isSegmentIntersecting) return Cesium.Color.RED;
            return isStreetView.value ? Cesium.Color.BLACK : Cesium.Color.WHITE;
          }, false) as any,
          outlineColor: new Cesium.CallbackProperty(() => 
            isStreetView.value ? Cesium.Color.WHITE : Cesium.Color.BLACK
          , false) as any,
          outlineWidth: 2,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          backgroundColor: new Cesium.CallbackProperty(() => 
            isStreetView.value ? Cesium.Color.WHITE.withAlpha(0.9) : new Cesium.Color(0.1, 0.1, 0.1, 0.5)
          , false) as any,
          showBackground: true,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
          verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
          show: new Cesium.CallbackProperty(() => {
            return feature.visible && feature.id === activeFeatureId.value;
          }, false) as any
        }
      });
      (labelEntity as any).featureId = feature.id;
      if (labelEntity.label) {
        (labelEntity.label as any).padding = new Cesium.Cartesian2(4, 2);
      }
      feature.segmentLabels[i] = labelEntity;
    } else {
      // 已经存在，确保使用的是 CallbackProperty 以支持拖拽实时更新
      const labelEntity = feature.segmentLabels[i];
      
      if (labelEntity.polyline) {
        if (!(labelEntity.polyline.positions instanceof Cesium.CallbackProperty)) {
          labelEntity.polyline.positions = new Cesium.CallbackProperty(() => {
            const currentPositions = feature.positions;
            if (!currentPositions || !currentPositions[i]) return [];
            const cp1 = currentPositions[i];
            const cp2 = currentPositions[nextIndex];
            if (!cp1 || !cp2) return [];
            return [
              Cesium.Cartesian3.fromDegrees(cp1.longitude, cp1.latitude, cp1.height),
              Cesium.Cartesian3.fromDegrees(cp2.longitude, cp2.latitude, cp2.height)
            ];
          }, false) as any;
        }
        
        // 使用 CallbackProperty 确保显示状态实时同步
        if (!(labelEntity.polyline.show instanceof Cesium.CallbackProperty)) {
          labelEntity.polyline.show = new Cesium.CallbackProperty(() => {
            // 只有当要素被选中且存在交叉段时才显示红线
            return feature.id === activeFeatureId.value && (feature.intersectingSegments?.includes(i) || false);
          }, false) as any;
        }
      }
    }
  }
};

const updateVertices = () => {
  if (activeFeature.value) {
    const feature = activeFeature.value;
    
    // 检查自相交 (面标注和线标注都需要检查)
    if (feature.positions && feature.positions.length >= 4) {
      const intersectingSegments = getIntersectingSegments(feature.positions, feature.type === 'polygon');
      feature.isIntersecting = intersectingSegments.length > 0;
      feature.intersectingSegments = intersectingSegments;
    } else {
      feature.isIntersecting = false;
      feature.intersectingSegments = [];
    }

    // 实时更新测量数据
    if (feature.type === 'polyline') {
      calculatePolylineMeasurements(feature);
    } else if (feature.type === 'polygon') {
      calculatePolygonMeasurements(feature);
    }
    
    // 更新段标签和端点序号
    updateSegmentLabels(feature);
    updateVertexLabels(feature);
    
    if (activeFeatureId.value || hoveredFeatureId.value) {
      highlightFeature(activeFeatureId.value || hoveredFeatureId.value);
    }
  }
};

const handleVertexFocus = () => {
  if (activeFeature.value && activeFeature.value.positions) {
    preEditPositions.value = JSON.parse(JSON.stringify(activeFeature.value.positions));
  }
};

const handleVertexChange = () => {
  if (activeFeature.value && activeFeature.value.isIntersecting) {
    message.warning(activeFeature.value.type === 'polygon' ? '多边形边长不能交叉，已自动还原' : '线段不能交叉，已自动还原');
    if (preEditPositions.value.length > 0) {
      activeFeature.value.positions = JSON.parse(JSON.stringify(preEditPositions.value));
      // 还原后立即清除交叉状态，确保地图上的红色提示线消失
      activeFeature.value.isIntersecting = false;
      activeFeature.value.intersectingSegments = [];
      updateVertices();
    }
  }
};

const removeVertex = (index: number) => {
  if (!activeFeature.value || !activeFeature.value.positions) return;
  
  if (activeFeature.value.type === 'polygon' && activeFeature.value.positions.length <= 3) {
    message.warning('多边形至少需要3个端点');
    return;
  }
  
  if (activeFeature.value.type === 'polyline' && activeFeature.value.positions.length <= 2) {
    message.warning('线段至少需要2个端点');
    return;
  }
  
  // 直接操作数据
  activeFeature.value.positions.splice(index, 1);
  
  // 重新创建所有顶点实体，这会自动处理索引、CallbackProperty 和标签同步的问题
  const cartesianPositions = activeFeature.value.positions.map(pos => 
    Cesium.Cartesian3.fromDegrees(pos.longitude, pos.latitude, pos.height)
  );
  addVerticesToFeature(activeFeature.value, cartesianPositions);

  updateVertices();
};

const saveFeature = async () => {
  if (!activeFeature.value) return;
  
  if (activeFeature.value.isIntersecting) {
    message.error(activeFeature.value.type === 'polygon' ? '多边形边长不能交叉，请调整后再保存' : '线段不能交叉，请调整后再保存');
    return;
  }
  
  try {
    // 保存成功，清除备份数据
    featureBackup.value = null;
    
    const feature = activeFeature.value;
    let geometryType = '';
    let coordinates: any = [];
    
    // 根据标注类型构建geometry (包含经度、纬度、海拔)
    let resourceType = 0; // 默认点
    if (feature.type === 'point' && feature.position) {
      geometryType = 'Point';
      resourceType = 0;
      // 点：[[lon, lat, alt]]
      coordinates = [[feature.position.longitude, feature.position.latitude, feature.position.height]];
    } else if (feature.type === 'polyline' && feature.positions) {
      geometryType = 'LineString';
      resourceType = 1;
      // 线：[[lon, lat, alt], [lon, lat, alt], ...]
      coordinates = feature.positions.map(pos => [pos.longitude, pos.latitude, pos.height]);
    } else if (feature.type === 'polygon' && feature.positions) {
      geometryType = 'Polygon';
      resourceType = 2;
      const ring = feature.positions.map(pos => [pos.longitude, pos.latitude, pos.height]);
      if (ring.length > 0) {
        ring.push([ring[0][0], ring[0][1], ring[0][2]]);
      }
      // 面：[[lon, lat, alt], [lon, lat, alt], ...]
      coordinates = ring;
    }
    
    // 构建符合接口要求的请求参数
    const content = {
      type: 'Feature',
      properties: {
        color: feature.color || '#2CA02C',
        clampToGround: true
      },
      geometry: {
        type: geometryType,
        coordinates: coordinates
      }
    };

    const requestParams: any = {
      elementName: feature.name,
      elementData: {
        element_source: 1,
        type: resourceType,
        content: content,
        resource: {
          type: resourceType,
          content: content
        }
      }
    };

    // 如果是编辑已有标注，添加 ID
    if (feature.dbId) {
      requestParams.id = feature.dbId;
    }
    if (feature.elementId) {
      requestParams.elementId = feature.elementId;
    }

    // 统一调用 create 接口
    await WaylineFileApi.createElement(requestParams);
    message.success('标注已成功保存');
    
    closeEditPanel(true);
    // 重新加载列表以确保数据同步
    loadElements();
  } catch (error) {
    message.error('保存过程中发生错误');
    console.error('保存错误:', error);
  }
};

const closeEditPanel = (isSave = false) => {
    // 1. 如果有活动标注，处理还原或删除逻辑
    if (activeFeatureId.value) {
      const feature = features.value.find(f => f.id === activeFeatureId.value);
      if (feature) {
        // 如果该标注没有 dbId，说明是刚绘制还未保存的，点击取消直接删除
        // 如果是保存操作触发的关闭，则不删除
        if (!feature.dbId && !isSave) {
          deleteFeature(activeFeatureId.value);
          activeFeatureId.value = '';
          featureBackup.value = null;
          return;
        }

        // 如果有备份数据，则还原标注状态
        if (featureBackup.value) {
          const backup = JSON.parse(featureBackup.value);
          feature.name = backup.name;
          feature.remarks = backup.remarks;
          feature.color = backup.color;
          feature.position = backup.position;
          feature.positions = backup.positions;
          feature.measurements = backup.measurements;
          
          // 刷新地图显示
          updateFeature(feature);
          updateFeatureColor(feature);
          if (feature.type !== 'point') {
            updateSegmentLabels(feature);
          }
        }
      }
    }
  
    // 2. 彻底清除选中状态
    activeFeatureId.value = '';
    featureBackup.value = null;
    
    // 3. 隐藏所有辅助显示（端点、标签、高亮）
    highlightFeature(''); // 传入空字符串清除所有高亮
    
    features.value.forEach(feature => {
      // 隐藏端点
      if (feature.points) {
        feature.points.forEach(point => {
          point.show = false;
          if ((point as any).vertexLabel) {
            (point as any).vertexLabel.show = false;
          }
        });
      }
      // 隐藏线段标签（CallbackProperty 会自动处理，这里做双重保险）
      if (feature.segmentLabels) {
        feature.segmentLabels.forEach(label => label.show = false);
      }
    });
  };

// 地图控制
const zoomIn = () => {
  if (!viewer.value) return;
  viewer.value.camera.zoomIn(200);
};

const zoomOut = () => {
  if (!viewer.value) return;
  viewer.value.camera.zoomOut(200);
};

const toggleMapType = () => {
  if (!viewer.value) return;
  isStreetView.value = !isStreetView.value;
  updateMapLayers();
};

const switchTo2D = () => {
  if (!viewer.value) return;
  viewMode.value = '2D';

  const camera = viewer.value.camera;
  const position = camera.position.clone();
  const direction = camera.direction.clone();
  
  const ray = new Cesium.Ray(position, direction);
  const surfacePoint = viewer.value.scene.globe.pick(ray, viewer.value.scene);
  
  if (surfacePoint) {
    // 使用当前相机到地面点的直线距离作为 range，确保缩放比例不变
    const distance = Cesium.Cartesian3.distance(position, surfacePoint);

    viewer.value.camera.flyToBoundingSphere(new Cesium.BoundingSphere(surfacePoint, 0), {
      offset: new Cesium.HeadingPitchRange(
        camera.heading,
        Cesium.Math.toRadians(-90.0),
        distance
      ),
      duration: 1.0
    });
  } else {
    // 备选方案
    viewer.value.camera.flyTo({
      destination: position,
      orientation: {
        heading: camera.heading,
        pitch: Cesium.Math.toRadians(-90.0),
        roll: 0.0
      },
      duration: 1.0
    });
  }
};

const switchTo3D = () => {
  if (!viewer.value) return;
  viewMode.value = '3D';
  
  const camera = viewer.value.camera;
  const position = camera.position.clone();
  const direction = camera.direction.clone();
  
  const ray = new Cesium.Ray(position, direction);
  const surfacePoint = viewer.value.scene.globe.pick(ray, viewer.value.scene);
  
  if (surfacePoint) {
    // 使用当前相机到地面点的直线距离作为 range，确保缩放比例不变
    const distance = Cesium.Cartesian3.distance(position, surfacePoint);
    const heading = camera.heading;
    const pitch = Cesium.Math.toRadians(-30.0);
    
    viewer.value.camera.flyToBoundingSphere(new Cesium.BoundingSphere(surfacePoint, 0), {
      offset: new Cesium.HeadingPitchRange(heading, pitch, distance),
      duration: 1.0
    });
  } else {
    viewer.value.camera.flyTo({
      destination: position,
      orientation: {
        heading: camera.heading,
        pitch: Cesium.Math.toRadians(-30.0),
        roll: 0.0
      },
      duration: 1.0
    });
  }
};

const toggleViewMode = () => {
  if (viewMode.value === '2D') {
    switchTo3D();
  } else {
    switchTo2D();
  }
};

const updateMapLayers = () => {
  if (!viewer.value) return;
  
  const layers = viewer.value.imageryLayers;
  layers.removeAll();
  
  const tdToken = '124a7034dc2e9bf96a603752c5a9aef0';
  const subdomains = ['0', '1', '2', '3', '4', '5', '6', '7'];
  
  if (isStreetView.value) {
    // 街道图（矢量）
    const vecLayer = new Cesium.UrlTemplateImageryProvider({
      url: `https://t{s}.tianditu.gov.cn/DataServer?T=vec_w&x={x}&y={y}&l={z}&tk=${tdToken}`,
      subdomains,
      tilingScheme: new Cesium.WebMercatorTilingScheme(),
      maximumLevel: 18
    });
    // 矢量注记
    const cvaLayer = new Cesium.UrlTemplateImageryProvider({
      url: `https://t{s}.tianditu.gov.cn/DataServer?T=cva_w&x={x}&y={y}&l={z}&tk=${tdToken}`,
      subdomains,
      tilingScheme: new Cesium.WebMercatorTilingScheme(),
      maximumLevel: 18
    });
    layers.addImageryProvider(vecLayer);
    layers.addImageryProvider(cvaLayer);
  } else {
    // 影像图（卫星）
    const imgLayer = new Cesium.UrlTemplateImageryProvider({
      url: `https://t{s}.tianditu.gov.cn/DataServer?T=img_w&x={x}&y={y}&l={z}&tk=${tdToken}`,
      subdomains,
      tilingScheme: new Cesium.WebMercatorTilingScheme(),
      maximumLevel: 18
    });
    // 影像注记
    const ciaLayer = new Cesium.UrlTemplateImageryProvider({
      url: `https://t{s}.tianditu.gov.cn/DataServer?T=cia_w&x={x}&y={y}&l={z}&tk=${tdToken}`,
      subdomains,
      tilingScheme: new Cesium.WebMercatorTilingScheme(),
      maximumLevel: 18
    });
    layers.addImageryProvider(imgLayer);
    layers.addImageryProvider(ciaLayer);
  }
};

// 辅助函数
const getDrawingModeName = () => {
  switch(drawingMode.value) {
    case 'point': return '点';
    case 'polyline': return '线';
    case 'polygon': return '面';
    default: return '';
  }
};

// 初始化组件状态
const resetComponentState = () => {
  features.value = [];
  activeFeatureId.value = null;
  hoveredFeatureId.value = '';
  drawingMode.value = '';
  searchQuery.value = '';
  currentColor.value = '#2CA02C';
  drawingHint.value = '';
  mousePosition.value = null;
  activeDrawingPoints.value = [];
  activeDrawingEntity.value = null;
  tooltip.value = { visible: false, x: 0, y: 0, content: '' };
  dragState.value = { 
    isDragging: false, 
    isDrawingPoint: false, 
    draggedEntity: null, 
    draggedFeature: null, 
    vertexIndex: -1, 
    originalIndex: -1,
    originalPositions: []
  };
  
  // 加载已有的标注列表
  // loadElements(); // 移至 initMap 之后
};

// 加载标注列表
const loadElements = async () => {
  try {
    // 先清空已有标注，避免 ID 重复导致的 RuntimeError
    if (viewer.value) {
      features.value.forEach(f => {
        viewer.value!.entities.removeById(f.id);
        // 同时也移除该标注关联的端点实体
        const vertexEntities = viewer.value!.entities.values.filter((e: any) => e.featureId === f.id);
        vertexEntities.forEach(e => viewer.value!.entities.remove(e));
      });
    }
    features.value = [];
    activeFeatureId.value = '';
    hoveredFeatureId.value = '';
    
    const params = {
      pageNo: 1,
      pageSize: 100
    };
    const data = await WaylineFileApi.getElementPage(params);
    if (data && data.list) {
      data.list.forEach((item: any) => {
        const elementData = item.elementData;
        if (!elementData) return;
        
        // 兼容多种数据结构：优先取 elementData.content，其次取 elementData.resource.content
        const content = elementData.content || (elementData.resource && elementData.resource.content);
        if (!content || !content.geometry) return;
        
        const geometry = content.geometry;
        const properties = content.properties || {};
        
        let type: 'point' | 'polyline' | 'polygon' = 'point';
        let position: Position | undefined;
        let positions: Position[] | undefined;
        
        if (geometry.type === 'Point') {
          type = 'point';
          let coords = geometry.coordinates;
          // 兼容 [[lon, lat, alt]] 和 [lon, lat, alt]
          if (Array.isArray(coords[0]) && typeof coords[0][0] === 'number') {
            coords = coords[0];
          }
          position = {
            longitude: coords[0],
            latitude: coords[1],
            height: coords[2] || 0
          };
        } else if (geometry.type === 'LineString' || geometry.type === 'Polygon') {
          type = geometry.type === 'LineString' ? 'polyline' : 'polygon';
          let coords = geometry.coordinates;
          // 兼容 [[[lon, lat, alt], ...]] 和 [[lon, lat, alt], ...]
          if (Array.isArray(coords[0]) && Array.isArray(coords[0][0])) {
            coords = coords[0];
          }
          positions = coords.map((coord: any) => ({
            longitude: coord[0],
            latitude: coord[1],
            height: coord[2] || 0
          }));

          // 如果是多边形且首尾点重合，移除最后一个点（前端只显示唯一端点）
          if (type === 'polygon' && positions && positions.length > 1) {
            const first = positions[0];
            const last = positions[positions.length - 1];
            // 使用一定的容差进行比较，防止浮点数精度问题
            const epsilon = 0.000001;
            if (Math.abs(first.longitude - last.longitude) < epsilon && 
                Math.abs(first.latitude - last.latitude) < epsilon && 
                Math.abs(first.height - last.height) < epsilon) {
              positions.pop();
            }
          }
        }
        
        const feature: Feature = {
          id: item.elementId || `element-${item.id}`,
          dbId: item.id,
          elementId: item.elementId,
          name: item.elementName || item.name || `${type === 'point' ? '点' : type === 'polyline' ? '线' : '面'}-${item.id}`,
          type,
          position,
          positions,
          visible: true,
          color: properties.color || '#2CA02C',
          remarks: item.remarks || '',
          createTime: item.createTime ? new Date(item.createTime).getTime() : (item.id || 0)
        };
        
        addFeature(feature);
      });
    }
  } catch (error) {
    console.error('加载标注列表失败:', error);
    message.error('加载标注列表失败');
  }
};

// 初始化
onMounted(() => {
  window.addEventListener('keydown', handleKeyDown);
  // 确保DOM容器正确初始化
  nextTick(() => {
    // 重置状态并初始化地图
    resetComponentState();
    initMap();
  });
});

// 当组件被激活时重新初始化地图
onActivated(() => {
  window.addEventListener('keydown', handleKeyDown);
  // 确保DOM容器正确初始化
  nextTick(() => {
    // 重置状态并重新初始化地图
    resetComponentState();
    initMap();
  });
});

onDeactivated(() => {
  window.removeEventListener('keydown', handleKeyDown);
});

//   // 彻底清理Cesium资源
//   if (viewer.value) {
//     // 移除所有可能的事件监听器
//     if (viewer.value.screenSpaceEventHandler) {
//       const eventTypes = [
//         Cesium.ScreenSpaceEventType.MOUSE_MOVE,
//         Cesium.ScreenSpaceEventType.LEFT_CLICK,
//         Cesium.ScreenSpaceEventType.RIGHT_CLICK,
//         Cesium.ScreenSpaceEventType.LEFT_DOWN,
//         Cesium.ScreenSpaceEventType.LEFT_UP,
//         Cesium.ScreenSpaceEventType.RIGHT_DOWN,
//         Cesium.ScreenSpaceEventType.RIGHT_UP,
//         Cesium.ScreenSpaceEventType.WHEEL
//       ];
      
//       eventTypes.forEach(eventType => {
//         try {
//           viewer.value!.screenSpaceEventHandler.removeInputAction(eventType);
//         } catch (e) {
//           console.warn('Error removing event handler:', e);
//         }
//       });
//     }
    
//     // 移除场景事件监听器
//     if (viewer.value.scene) {
//       try {
//         viewer.value.scene.postRender.removeEventListener(() => {});
//       } catch (e) {
//         console.warn('Error removing scene event listener:', e);
//       }
//     }
    
//     // 清空所有实体和图层
//     viewer.value.entities.removeAll();
//     if (viewer.value.imageryLayers) {
//       viewer.value.imageryLayers.removeAll();
//     }
    
//     // 销毁视图
//     try {
//       viewer.value.destroy();
//     } catch (e) {
//       console.warn('Error destroying viewer:', e);
//     }
    
//     viewer.value = null;
//   }
  
//   // 重置所有状态
//   features.value = [];
//   activeFeatureId.value = null;
//   drawingMode.value = '';
//   tooltip.value.visible = false;
//   mousePosition.value = null;
//   activeDrawingPoints.value = [];
//   activeDrawingEntity.value = null;
  
//   // 重置其他状态
//   searchQuery.value = '';
//   hoveredFeatureId.value = '';
//   dragState.value = {
//     isDragging: false,
//     draggedEntity: null,
//     draggedFeature: null,
//     vertexIndex: -1,
//     originalIndex: -1
//   };
  
//   // 确保DOM容器也被清理
//   if (cesiumContainer.value) {
//     cesiumContainer.value.innerHTML = '';
//   }
// });
onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown);
  // 1. 彻底清理Cesium资源
  if (viewer.value) {
    // 移除所有可能的事件监听器
    if (viewer.value.screenSpaceEventHandler) {
      const eventTypes = [
        Cesium.ScreenSpaceEventType.MOUSE_MOVE,
        Cesium.ScreenSpaceEventType.LEFT_CLICK,
        Cesium.ScreenSpaceEventType.RIGHT_CLICK,
        Cesium.ScreenSpaceEventType.LEFT_DOWN,
        Cesium.ScreenSpaceEventType.LEFT_UP,
        Cesium.ScreenSpaceEventType.RIGHT_DOWN,
        Cesium.ScreenSpaceEventType.RIGHT_UP,
        Cesium.ScreenSpaceEventType.WHEEL,
        Cesium.ScreenSpaceEventType.MIDDLE_CLICK,
        Cesium.ScreenSpaceEventType.MIDDLE_DOWN,
        Cesium.ScreenSpaceEventType.MIDDLE_UP,
        Cesium.ScreenSpaceEventType.PINCH_START,
        Cesium.ScreenSpaceEventType.PINCH_MOVE,
        Cesium.ScreenSpaceEventType.PINCH_END
      ];
      
      eventTypes.forEach(eventType => {
        try {
          viewer.value!.screenSpaceEventHandler.removeInputAction(eventType);
        } catch (e) {
          console.warn('Error removing event handler:', e);
        }
      });
    }
    
    // 移除所有场景事件监听器
  if (viewer.value.scene) {
    try {
      // Cesium 事件对象没有 removeAllListeners 方法
    } catch (e) {
      console.warn('Error removing scene event listeners:', e);
    }
  }

  closeContextMenu();
  
  // 清空所有实体和图层
  viewer.value.entities.removeAll();
    if (viewer.value.imageryLayers) {
      viewer.value.imageryLayers.removeAll();
    }
    
    // 销毁viewer实例
    try {
      viewer.value.destroy();
    } catch (e) {
      console.warn('Error destroying viewer:', e);
    }
    
    viewer.value = null;
  }
  
  // 2. 重置组件状态
  features.value = [];
  activeFeatureId.value = null;
  hoveredFeatureId.value = '';
  drawingMode.value = '';
  searchQuery.value = '';
  currentColor.value = '#2CA02C';
  drawingHint.value = '';
  mousePosition.value = null;
  activeDrawingPoints.value = [];
  activeDrawingEntity.value = null;
  tooltip.value = { visible: false, x: 0, y: 0, content: '' };
  dragState.value = { 
    isDragging: false, 
    isDrawingPoint: false, 
    draggedEntity: null, 
    draggedFeature: null, 
    vertexIndex: -1, 
    originalIndex: -1,
    originalPositions: []
  };
  
  // 3. 清空DOM容器
  if (cesiumContainer.value) {
    cesiumContainer.value.innerHTML = '';
  }
  
  // 4. 尝试释放更多资源（可选，但有助于防止内存泄漏）
  try {
    // 释放Cesium相关的全局资源
    if ((window as any).Cesium) {
      // 这是一个额外的安全措施，具体实现根据Cesium版本可能有所不同
    }
  } catch (e) {
    console.warn('Error releasing global Cesium resources:', e);
  }
});
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background-color: #ffffff;
  color: #333333;
  overflow: hidden;
  height: 100vh;
}

#app {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.map-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.features-panel {
  width: 260px;
  background-color: #ffffff;
  border-right: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.panel-header {
  padding: 16px;
  border-bottom: 1px solid #e0e0e0;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  gap: 12px;
}

.panel-header h3 {
  margin: 0;
  color: #006633;
  font-size: 18px;
}

.features-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}

.empty-list {
  text-align: center;
  padding: 40px 20px;
  color: #999;
  font-style: italic;
}

.feature-item {
  display: flex;
  align-items: center;
  padding: 12px;
  background-color: #ffffff;
  border-radius: 6px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid #e0e0e0;
}

.feature-item:hover, .feature-item.hovered {
  background-color: #f5f5f5;
  border-color: #006633;
}

.feature-item.active {
  background-color: #e8f5e8;
  border-color: #006633;
}

.feature-icon {
  font-size: 20px;
  margin-right: 12px;
  min-width: 24px;
  text-align: center;
}

.feature-info {
  flex: 1;
  min-width: 0;
}

.feature-name {
  font-weight: 500;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #333333;
}

.feature-actions {
  display: flex;
  gap: 4px;
  margin-left: 8px;
}

.action-btn {
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  border-radius: 4px;
  color: #999;
  transition: all 0.2s;
}

.action-icon, .visibility-icon {
  display: block;
}

.action-btn:hover {
  background-color: #f0f0f0;
  color: #333;
}

.action-btn.delete:hover {
  background-color: #cc3333;
  color: white;
}

.map-area {
  flex: 1;
  position: relative;
  overflow: hidden;
}



.back-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background-color: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 50%;
  color: #333;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
}

.back-button:hover {
  background-color: #f5f5f5;
  border-color: #cccccc;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
}

.back-button:active {
  background-color: #e8e8e8;
  transform: translateY(1px);
}

.back-icon {
  font-weight: bold;
  font-size: 18px;
  color: #666;
}

#cesiumContainer {
  width: 100%;
  height: 100%;
}

.map-controls {
  position: absolute;
  bottom: 20px;
  left: 20px;
  right: 20px;
  display: flex;
  justify-content: space-between;
  pointer-events: none;
}

.drawing-hint {
  background-color: rgba(255, 255, 255, 0.9);
  color: #333;
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  pointer-events: auto;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  border: 1px solid #e0e0e0;
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.coordinate-display {
  background-color: rgba(255, 255, 255, 0.9);
  color: #333;
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  pointer-events: auto;
  border: 1px solid #e0e0e0;
}

.edit-panel {
  width: 260px;
  background-color: #ffffff;
  border-left: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.edit-panel .panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.close-btn {
  background: none;
  border: none;
  color: #999;
  font-size: 24px;
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
}

.close-btn:hover {
  background-color: #f0f0f0;
  color: #333;
}

.edit-form {
  flex: 1;
  overflow-y: auto;
  padding: 16px 8px 16px 16px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #333;
  font-size: 14px;
}

.form-group input[type="text"],
.form-group input[type="number"],
.form-group textarea {
  width: 100%;
  padding: 10px;
  background-color: #ffffff;
  border: 1px solid #cccccc;
  border-radius: 4px;
  color: #333;
  font-size: 14px;
}

.form-group input[type="text"]:focus,
.form-group input[type="number"]:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #006633;
}

.form-group textarea {
  min-height: 80px;
  resize: vertical;
}

.measurements-section,
.coordinate-edit,
.vertices-section {
  background-color: #f9f9f9;
  padding: 16px 4px 16px 16px;
  border-radius: 6px;
  margin-bottom: 20px;
}

.measurements-section h4,
.coordinate-edit h4,
.vertices-section h4 {
  margin-bottom: 12px;
  color: #333;
  font-size: 16px;
}

.measurement-info p {
  margin-bottom: 8px;
  font-size: 14px;
  color: #666;
}

.coordinate-inputs {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.input-group {
  display: flex;
  align-items: center;
}

.input-group label {
  width: 60px;
  margin-bottom: 0;
  margin-right: 10px;
  font-size: 12px;
  color: #666;
}

.input-group input {
  flex: 1;
  padding: 6px 8px;
  font-size: 13px;
}

.vertices-list {
  max-height: 260px;
  overflow-y: auto;
  margin-bottom: 12px;
  padding-right: 4px;
}

/* 自定义滚动条样式 */
.vertices-list::-webkit-scrollbar {
  width: 6px;
}

.vertices-list::-webkit-scrollbar-track {
  background: transparent;
}

.vertices-list::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 3px;
}

.vertices-list::-webkit-scrollbar-thumb:hover {
  background: #999;
}

.vertex-item {
  background-color: #ffffff;
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 10px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}

/* 拖动端点高亮样式 */
.vertex-item.dragging {
  background-color: rgba(0, 128, 0, 0.1);
  border: 1px solid #008000;
  box-shadow: 0 0 5px rgba(0, 128, 0, 0.5);
}

.vertex-item.dragging .vertex-header {
  color: #008000;
  font-weight: bold;
}

.vertex-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-weight: 600;
  font-size: 14px;
  color: #333;
}

.small-btn {
  background: none;
  border: none;
  color: #999;
  cursor: pointer;
  font-size: 16px;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
}

.small-btn:hover {
  background-color: #f0f0f0;
  color: #333;
}

.vertex-coords {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.coord-input {
  display: flex;
  flex-direction: column;
}

.coord-input label {
  font-size: 12px;
  margin-bottom: 4px;
  color: #666;
}

.coord-input input {
  width: 100%;
  padding: 6px 8px;
  font-size: 13px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
}

/* 线段长度显示样式 */
.segment-length {
  margin-top: 6px;
  padding: 4px;
  background-color: rgba(0, 128, 0, 0.05);
  border-radius: 3px;
  font-size: 11px;
  color: #006633;
  text-align: right;
  border-top: 1px dashed #e0e0e0;
}

.panel-footer {
  padding: 16px;
  border-top: 1px solid #e0e0e0;
  background-color: #ffffff;
  z-index: 10;
}

.edit-hints {
  background-color: #f9f9f9;
  border-left: 3px solid #008000;
  padding: 10px;
  border-radius: 4px;
  font-size: 12px;
}

.edit-hints p {
  margin: 0 0 5px 0;
  color: #666;
  line-height: 1.5;
}

.edit-hints b {
  color: #333;
}

.edit-hints p:last-child {
  margin-bottom: 0;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 15px;
}

.btn-save, .btn-cancel {
  flex: 1;
  padding: 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  font-size: 14px;
  transition: all 0.2s;
}

.btn-save {
  background-color: #006633;
  color: white;
}

.btn-save:hover {
  background-color: #004d26;
}

.btn-cancel {
  background-color: #f0f0f0;
  color: #333;
}

.btn-cancel:hover {
  background-color: #e0e0e0;
}

.right-draw-controls {
  position: absolute;
  right: 20px;
  top: 70px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 100;
  background-color: rgba(255, 255, 255, 0.9);
  padding: 8px;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.right-draw-controls button {
  width: 30px;
  height: 30px;
  border: none;
  border-radius: 4px;
  background-color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  border: 1px solid #ddd;
}

.right-draw-controls button:hover {
  background-color: #f5f5f5;
}

.right-draw-controls button.active {
  background-color: #e6f7ff;
  border-color: #1890ff;
  color: #1890ff;
}

.view-icon {
  font-size: 12px;
  font-weight: bold;
}

.right-draw-controls button.btn-cancel {
  border-color: #ffccc7;
}

.zoom-icon {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.right-draw-controls button.btn-cancel:hover {
  background-color: #fff1f0;
}

.right-draw-controls .draw-icon {
  font-size: 14px;
  color: #1890ff;
}

.dimension-toggle {
  font-size: 12px;
  font-weight: bold;
  color: #333;
}

.right-draw-controls .icon-cancel {
  font-size: 12px;
  color: #ff4d4f;
}

.cesium-tooltip {
  position: absolute;
  z-index: 1000;
  pointer-events: none;
  white-space: pre-line;
  transform: translate(15px, 15px);
}

.tooltip-content {
  background-color: rgba(0, 0, 0, 0.75);
  color: #fff;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 13px;
  line-height: 1.6;
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(2px);
}

/* 右键菜单样式 */
.context-menu {
  position: absolute;
  background: rgba(30, 30, 30, 0.95);
  color: white;
  padding: 8px 0;
  border-radius: 4px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
  z-index: 2000;
  min-width: 140px;
  pointer-events: auto;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(4px);
}

.menu-header {
  padding: 6px 16px;
  font-size: 13px;
  color: #ffffff;
  opacity: 0.8;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 500;
}

.menu-item {
  padding: 10px 16px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
  display: flex;
  align-items: center;
}

.menu-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.menu-item.delete:hover {
  background: rgba(204, 51, 51, 0.8);
  color: white;
}

/* 顶部搜索框样式 */
.top-search-bar {
  position: absolute;
  right: 20px;
  top: 20px;
  z-index: 100;
}

.search-container {
  display: flex;
  align-items: center;
  background-color: white;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  border: 1px solid #ddd;
  overflow: hidden;
}

.search-input {
  padding: 8px 10px;
  border: none;
  outline: none;
  font-size: 12px;
  width: 200px;
  color: #333;
}

.search-input::placeholder {
  color: #999;
}

.search-button, .clear-button {
  padding: 8px;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.search-button:hover, .clear-button:hover {
  background-color: #f5f5f5;
}

.search-icon {
  color: #333;
}

.clear-icon {
  color: #999;
}
</style>
