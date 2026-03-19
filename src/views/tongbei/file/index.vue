<template>
  <div class="p-20px bg-gray-50 min-h-screen">
    <!-- 顶部统计卡片 -->
    <div class="grid grid-cols-4 gap-20px mb-20px">
      <!-- 卡片1：照片 -->
      <div class="bg-white p-20px rounded-4px shadow-sm flex flex-col justify-between h-100px relative overflow-hidden group hover:shadow-md transition-shadow">
        <div class="flex justify-between items-start">
          <div>
            <div class="text-14px text-gray-500 font-medium mb-4px">照片</div>
            <div class="text-24px font-bold text-gray-800">{{ storageStats.imageCount || 0 }} <span class="text-12px font-normal text-gray-400">文件</span></div>
          </div>
          <div class="w-40px h-40px rounded-8px bg-purple-100 flex items-center justify-center text-purple-500">
            <Icon icon="ep:picture-filled" class="text-24px" />
          </div>
        </div>
        <div class="text-12px text-gray-400 font-mono text-right mt-auto">{{ fileSizeFormatter(null, null, storageStats.imageSize || 0) }}</div>
      </div>

      <!-- 卡片2：视频 -->
      <div class="bg-white p-20px rounded-4px shadow-sm flex flex-col justify-between h-100px relative overflow-hidden group hover:shadow-md transition-shadow">
        <div class="flex justify-between items-start">
          <div>
            <div class="text-14px text-gray-500 font-medium mb-4px">视频</div>
            <div class="text-24px font-bold text-gray-800">{{ storageStats.videoCount || 0 }} <span class="text-12px font-normal text-gray-400">文件</span></div>
          </div>
          <div class="w-40px h-40px rounded-8px bg-yellow-100 flex items-center justify-center text-yellow-500">
            <Icon icon="ep:video-camera-filled" class="text-24px" />
          </div>
        </div>
        <div class="text-12px text-gray-400 font-mono text-right mt-auto">{{ fileSizeFormatter(null, null, storageStats.videoSize || 0) }}</div>
      </div>

      <!-- 卡片3：压缩文件 -->
      <div class="bg-white p-20px rounded-4px shadow-sm flex flex-col justify-between h-100px relative overflow-hidden group hover:shadow-md transition-shadow">
        <div class="flex justify-between items-start">
          <div>
            <div class="text-14px text-gray-500 font-medium mb-4px">压缩文件</div>
            <div class="text-24px font-bold text-gray-800">{{ storageStats.archiveCount || 0 }} <span class="text-12px font-normal text-gray-400">文件</span></div>
          </div>
          <div class="w-40px h-40px rounded-8px bg-red-50 flex items-center justify-center text-red-500 p-8px">
            <svg class="w-full h-full" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="17843">
              <path d="M878.149 268.832l-178.882-178.882c-22.36-22.36-44.721-27.95-72.67-27.95h-447.205c-33.54 0-55.9 22.36-55.9 55.9v788.198c0 27.95 22.36 55.9 55.9 55.9h665.218c27.95 0 55.9-27.95 55.9-55.9v-581.366c0-27.95-11.18-39.13-22.36-55.9v0zM257.653 771.938c0 22.36 0 39.13 27.95 39.13h234.782c27.95 0 33.54-16.77 33.54-39.13v-134.162c0-22.36-11.18-44.721-39.13-44.721h-111.802v-50.31h150.932v-55.9h-150.932v-55.9h150.932v-55.9h-150.932v-50.31h150.932v-55.9h-150.932v-55.9h150.932v-50.31h-150.932v-55.9h223.602v201.242c0 16.77 11.18 22.36 22.36 22.36h206.832v575.777c0 5.59-5.589 11.18-11.18 11.18h-665.218c-5.589 0-11.18-5.589-11.18-11.18v-788.198c0-5.59 5.59-11.18 11.18-11.18h78.261v55.9h145.342v50.31h-145.342v55.9h145.342v55.9h-145.342v50.31h145.342v55.9h-145.342v55.9h145.342v55.9h-145.342v229.192zM486.845 704.858v55.9h-162.112v-55.9h162.112zM827.838 291.192h-156.522v-162.112l156.522 162.112z" p-id="17844" fill="#F95F5D"/>
            </svg>
          </div>
        </div>
        <div class="text-12px text-gray-400 font-mono text-right mt-auto">{{ fileSizeFormatter(null, null, storageStats.archiveSize || 0) }}</div>
      </div>

      <!-- 卡片4：已使用空间 -->
      <div class="bg-white p-20px rounded-4px shadow-sm flex flex-col justify-between h-100px relative overflow-hidden group hover:shadow-md transition-shadow">
        <div class="flex justify-between items-start">
          <div>
            <div class="text-14px text-gray-500 font-medium mb-4px">已使用空间</div>
            <div class="text-24px font-bold text-gray-800">{{ fileSizeFormatter(null, null, storageStats.totalUsedSize || 0) }}</div>
          </div>
          <div class="w-40px h-40px rounded-8px bg-gray-100 flex items-center justify-center text-gray-500 p-8px">
            <svg class="w-full h-full" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
              <path d="M880.64 945.493333H143.36c-35.498667 0-64.853333-29.354667-64.853333-64.853333V144.042667c0-35.498667 29.354667-64.853333 64.853333-64.853334h613.717333l188.416 187.733334V880.64c0 35.498667-29.354667 64.853333-64.853333 64.853333zM143.36 120.149333c-12.970667 0-23.893333 10.922667-23.893333 23.893334V880.64c0 12.970667 10.922667 23.893333 23.893333 23.893333h737.28c12.970667 0 23.893333-10.922667 23.893333-23.893333V283.306667l-163.84-163.157334H143.36z" fill="currentColor" />
              <path d="M665.6 367.957333H357.717333c-27.306667 0-49.834667-22.528-49.834666-49.834666v-238.933334h407.552v238.933334c0 27.306667-22.528 49.834667-49.834667 49.834666zM348.842667 120.149333v197.973334c0 5.461333 4.778667 8.874667 8.874666 8.874666h307.882667c4.778667 0 8.874667-4.096 8.874667-8.874666v-197.973334H348.842667zM789.845333 944.810667H234.837333V548.181333c0-27.306667 22.528-49.834667 49.834667-49.834666h454.656c27.306667 0 50.517333 22.528 50.517333 49.834666v396.629334z m-514.048-40.96h473.088V548.181333c0-4.096-4.096-8.874667-9.557333-8.874666H284.672c-4.778667 0-8.874667 4.096-8.874667 8.874666v355.669334z" fill="currentColor" />
              <path d="M568.661333 99.669333h40.96v247.808h-40.96z" fill="currentColor" />
            </svg>
          </div>
        </div>
        <div class="text-12px text-transparent select-none mt-auto">spacer</div>
      </div>
    </div>

    <!-- 筛选工具栏 -->
    <div class="bg-white p-20px rounded-4px shadow-sm mb-20px">
      <!-- 第一行：日期、类型、负载、标签 -->
      <div class="flex flex-wrap gap-15px items-center justify-between">
        <div class="flex flex-wrap gap-15px items-center">
          <el-date-picker
            v-model="queryParams.createTime"
            type="daterange"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD HH:mm:ss"
            :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
            class="!w-240px"
            @change="handleQuery"
          />
          
          <el-select 
            v-model="queryParams.fileType" 
            placeholder="所有类型" 
            clearable 
            class="!w-160px"
            @change="handleQuery"
            :class="{'!border-green-500': queryParams.fileType}"
          >
            <el-option label="文件夹" :value="1" class="text-gray-700 font-medium" />
            <el-option label="广角图片" :value="2" />
            <el-option label="红外图片" :value="3" />
            <el-option label="变焦图片" :value="4" />
            <el-option label="全景图片" :value="5" />
            <el-option label="视频" :value="6" />
            <el-option label="附件文件" :value="7" />
            <el-option label="压缩包文件" :value="8" />
          </el-select>
          
          <el-select 
            v-model="queryParams.payload" 
            placeholder="所有负载" 
            clearable 
            class="!w-160px"
            @change="handleQuery"
          >
            <el-option
              v-for="item in allPayloads"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
          
          <el-select 
            v-model="queryParams.tags" 
            placeholder="标签筛选" 
            clearable 
            filterable
            allow-create
            default-first-option
            class="!w-160px"
            @change="handleQuery"
          >
            <el-option label="无标签" value="none" />
            <el-option
              v-for="tag in allTags"
              :key="tag"
              :label="tag"
              :value="tag"
            />
          </el-select>
        </div>
      </div>

      <!-- 第二行：复选框、搜索、视图切换 -->
      <div class="flex justify-between items-center mt-15px pt-15px border-t border-gray-100">
        <div class="flex gap-20px items-center">
          <el-checkbox v-model="queryParams.onMap" label="地图上加载的媒体文件" @change="handleQuery" />
        </div>
        
        <div class="flex gap-10px items-center">
          <el-input
            v-model="queryParams.fileName"
            placeholder="按文件名搜索"
            class="!w-260px"
            clearable
            @keyup.enter="handleQuery"
            @clear="handleQuery"
          >
            <template #suffix>
              <Icon icon="ep:search" class="cursor-pointer hover:text-blue-500" @click="handleQuery" />
            </template>
          </el-input>
          
          <el-tooltip content="刷新" placement="top">
            <el-button circle @click="resetQuery" class="!border-gray-200 hover:!border-blue-400">
              <Icon icon="ep:refresh" />
            </el-button>
          </el-tooltip>
          
          <!-- 视图切换按钮 -->
          <div class="flex border border-gray-200 rounded-4px ml-10px overflow-hidden bg-white">
            <div 
              class="px-10px py-6px cursor-pointer hover:bg-gray-50 flex items-center justify-center transition-colors border-r border-gray-200"
              :class="{'bg-blue-50 text-blue-600': viewType === 'list', 'text-gray-500': viewType !== 'list'}"
              @click="viewType = 'list'"
            >
              <Icon icon="ep:list" />
            </div>
            <div 
              class="px-10px py-6px cursor-pointer hover:bg-gray-50 flex items-center justify-center transition-colors"
              :class="{'bg-blue-50 text-blue-600': viewType === 'grid', 'text-gray-500': viewType !== 'grid'}"
              @click="viewType = 'grid'"
            >
              <Icon icon="ep:grid" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="bg-white p-20px rounded-4px shadow-sm min-h-[500px]">
      <!-- 列表头部：标题与操作 -->
      <div class="flex justify-between items-center mb-15px">
        <div class="flex items-center gap-10px">
          <!-- 面包屑导航 -->
          <el-breadcrumb separator="/" v-if="breadcrumbs.length > 0">
             <el-breadcrumb-item 
               v-for="(item, index) in breadcrumbs" 
               :key="item.id"
             >
               <span 
                 class="cursor-pointer hover:text-blue-500 font-medium" 
                 :class="{'text-gray-800': index === breadcrumbs.length - 1, 'text-gray-500': index !== breadcrumbs.length - 1}"
                 @click="handleBreadcrumbClick(item, index)"
               >
                 {{ item.name }}
               </span>
             </el-breadcrumb-item>
          </el-breadcrumb>
          <span v-else class="text-16px font-bold text-gray-800">全部文件</span>
          
          <span class="text-12px text-gray-500 bg-gray-100 px-8px py-2px rounded-10px">
            已选/全部: {{ selectedIds.length }}/{{ total }}
          </span>
        </div>
        <div class="flex gap-10px items-center">
          <div class="flex gap-10px">
            <el-button 
              type="primary" 
              plain
              @click="handleToImport"
            >
              <Icon icon="ep:upload" class="mr-5px" /> 上传文件
            </el-button>

            <el-button 
              type="primary" 
              plain 
              @click="openCreateFolder"
            >
              <Icon icon="ep:folder-add" class="mr-5px" /> 新建文件夹
            </el-button>
            
            <el-button 
              type="success" 
              plain 
              @click="handleBatchZipDownload" 
              :loading="isCompressing"
            >
              批量下载
            </el-button>
            <el-button 
              type="warning" 
              plain 
              @click="handleBatchZipOnly" 
              :loading="isCompressing"
            >
              批量压缩
            </el-button>
            <el-button 
              type="primary" 
              plain 
              @click="handleMove()" 
            >
              批量移动
            </el-button>
            <el-button 
              type="danger" 
              plain 
              @click="handleDelete(null)" 
            >
              批量删除
            </el-button>
          </div>
        </div>
      </div>

      <!-- 表格列表 -->
      <el-table 
        v-if="viewType === 'list'"
        v-loading="loading" 
        :data="list" 
        @selection-change="handleSelectionChange"
        :header-cell-style="{ background: '#f5f7fa', color: '#606266', fontWeight: '600' }"
        row-key="id"
        class="w-full"
      >
        <el-table-column type="selection" width="50" align="center" />
        
        <el-table-column label="文件名称" prop="fileName" min-width="250" sortable>
        <template #default="{ row }">
            <div 
              class="flex items-center gap-12px group" 
              :class="(row.isFolder || isImage(row) || isVideo(row)) ? 'cursor-pointer' : 'cursor-default'"
              @click="(row.isFolder || isImage(row) || isVideo(row)) ? handlePreview(row) : null"
            >
              <!-- 缩略图/图标区域 -->
              <el-tooltip :content="getFileTypeName(row.fileType)" placement="top" :show-after="500">
                <div class="flex-shrink-0 w-36px h-36px flex items-center justify-center rounded-4px overflow-hidden border border-gray-100 bg-gray-50 group-hover:border-blue-200 transition-colors">
                   <!-- 如果是文件夹，优先显示文件夹图标 -->
                   <template v-if="row.isFolder">
                     <!-- 如果是压缩包类型 (fileType === 8) -->
                     <template v-if="row.fileType === 8">
                      <svg class="w-24px h-24px" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="17843">
                        <path d="M878.149 268.832l-178.882-178.882c-22.36-22.36-44.721-27.95-72.67-27.95h-447.205c-33.54 0-55.9 22.36-55.9 55.9v788.198c0 27.95 22.36 55.9 55.9 55.9h665.218c27.95 0 55.9-27.95 55.9-55.9v-581.366c0-27.95-11.18-39.13-22.36-55.9v0zM257.653 771.938c0 22.36 0 39.13 27.95 39.13h234.782c27.95 0 33.54-16.77 33.54-39.13v-134.162c0-22.36-11.18-44.721-39.13-44.721h-111.802v-50.31h150.932v-55.9h-150.932v-55.9h150.932v-55.9h-150.932v-50.31h150.932v-55.9h-150.932v-55.9h150.932v-50.31h-150.932v-55.9h223.602v201.242c0 16.77 11.18 22.36 22.36 22.36h206.832v575.777c0 5.59-5.589 11.18-11.18 11.18h-665.218c-5.589 0-11.18-5.589-11.18-11.18v-788.198c0-5.59 5.59-11.18 11.18-11.18h78.261v55.9h145.342v50.31h-145.342v55.9h145.342v55.9h-145.342v50.31h145.342v55.9h-145.342v55.9h145.342v55.9h-145.342v229.192zM486.845 704.858v55.9h-162.112v-55.9h162.112zM827.838 291.192h-156.522v-162.112l156.522 162.112z" p-id="17844" fill="#F95F5D"/>
                      </svg>
                     </template>
                     <!-- 普通文件夹 -->
                     <template v-else>
                       <svg class="w-24px h-24px" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
                         <path d="M64 200.533333v473.6c0 46.933333 0 72.533333 8.533333 89.6 8.533333 14.933333 21.333333 27.733333 36.266667 36.266667 19.2 10.666667 44.8 10.666667 91.733333 10.666667h622.933334c46.933333 0 72.533333 0 89.6-8.533334 14.933333-8.533333 27.733333-21.333333 36.266666-36.266666 8.533333-19.2 8.533333-42.666667 8.533334-89.6V324.266667c0-46.933333 0-72.533333-8.533334-89.6-8.533333-14.933333-21.333333-27.733333-36.266666-36.266667-19.2-8.533333-42.666667-8.533333-89.6-8.533333h-153.6c-25.6 0-38.4 0-51.2-4.266667-10.666667-2.133333-19.2-8.533333-27.733334-14.933333-10.666667-8.533333-17.066667-19.2-32-40.533334l-6.4-8.533333c-14.933333-21.333333-23.466667-32-32-40.533333-8.533333-6.4-19.2-12.8-27.733333-14.933334-12.8-2.133333-25.6-2.133333-51.2-2.133333H200.533333C153.6 64 128 64 110.933333 72.533333c-14.933333 8.533333-27.733333 21.333333-36.266666 36.266667C64 128 64 153.6 64 200.533333z" fill="#FFBE32" />
                         <path d="M42.666667 407.466667C42.666667 360.533333 83.2 320 132.266667 320h759.466666c49.066667 0 89.6 40.533333 89.6 87.466667v462.933333c0 49.066667-40.533333 87.466667-89.6 87.466667H132.266667c-49.066667 2.133333-89.6-38.4-89.6-85.333334V407.466667z" fill="#FFCE61" />
                         <path d="M42.666667 405.333333c0-46.933333 40.533333-85.333333 89.6-85.333333h759.466666c49.066667 0 89.6 38.4 89.6 85.333333 0-40.533333-40.533333-72.533333-89.6-72.533333H132.266667C83.2 332.8 42.666667 364.8 42.666667 405.333333z" fill="#FFFFFF" />
                         <path d="M202.666667 725.333333h192c17.066667 0 32 14.933333 32 32s-14.933333 32-32 32h-192c-17.066667 0-32-14.933333-32-32S185.6 725.333333 202.666667 725.333333z" fill="#FFFFFF" />
                       </svg>
                     </template>
                   </template>
  
                   <!-- 如果是图片，显示缩略图并支持悬停预览 -->
                   <template v-else-if="isImage(row)">
                     <el-popover
                        placement="right"
                        :width="400"
                        trigger="hover"
                        :show-after="200"
                        :hide-after="0"
                        popper-class="!p-1 !bg-white !rounded-4px !shadow-xl !border-gray-200"
                        :teleported="true"
                     >
                        <template #reference>
                           <!-- 列表中的小图 -->
                           <div class="w-36px h-36px relative overflow-hidden flex items-center justify-center bg-gray-50" @click.stop="handlePreview(row)">
                             <el-image
                               v-if="row.thumUrl"
                               :src="row.thumUrl" 
                               class="w-full h-full" 
                               fit="cover"
                               lazy
                             >
                                <template #error>
                                  <div class="flex items-center justify-center w-full h-full text-gray-300">
                                    <Icon icon="ep:picture-filled" class="text-16px" />
                                  </div>
                                </template>
                             </el-image>
                             <div v-else class="flex items-center justify-center w-full h-full text-gray-300 cursor-pointer">
                                <Icon icon="ep:picture" class="text-20px" />
                             </div>
                           </div>
                        </template>
                        <!-- 悬停预览大图 -->
                        <div class="w-full h-full bg-gray-50 rounded-2px overflow-hidden flex items-center justify-center min-h-[200px] cursor-pointer" @click="handlePreview(row)">
                           <el-image 
                             :src="row.thumUrl || row.url" 
                             class="max-w-full max-h-[300px]" 
                             fit="contain"
                           >
                              <template #error>
                                <div class="flex flex-col items-center justify-center p-4 text-gray-400">
                                  <Icon icon="ep:picture-filled" class="text-32px mb-2" />
                                  <span class="text-12px">加载失败</span>
                                </div>
                              </template>
                           </el-image>
                        </div>
                     </el-popover>
                   </template>
                   
                   <!-- 如果是视频，显示视频封面并支持悬停自动播放 -->
                   <template v-else-if="isVideo(row)">
                     <el-popover
                        placement="right"
                        :width="400"
                        trigger="hover"
                        :show-after="200"
                        :hide-after="0"
                        popper-class="!p-1 !bg-white !rounded-4px !shadow-xl !border-gray-200"
                        :teleported="true"
                     >
                        <template #reference>
                           <!-- 列表中的小封面，优先使用缩略图 -->
                           <div class="w-full h-full relative flex items-center justify-center bg-black">
                             <el-image 
                               v-if="row.thumUrl"
                               :src="row.thumUrl"
                               class="w-full h-full"
                               fit="cover"
                             />
                             <video 
                               v-else
                               :src="row.url + '#t=0.1'" 
                               class="w-full h-full object-cover" 
                               muted 
                               preload="metadata"
                             ></video>
                             <!-- 播放图标遮罩 -->
                             <div class="absolute inset-0 flex items-center justify-center bg-black/20">
                               <Icon icon="ep:video-play" class="text-white text-16px opacity-80" />
                             </div>
                           </div>
                        </template>
                        <!-- 悬停预览窗口，自动播放 -->
                        <div class="w-full bg-black rounded-2px overflow-hidden flex items-center justify-center">
                           <video 
                             :src="row.url" 
                             class="w-full max-h-[300px] object-contain" 
                             autoplay 
                             muted 
                             loop
                             controls
                             playsinline
                             preload="auto"
                             style="width: 100%; height: auto; display: block;"
                             @error="(e) => console.error('Video Playback Error:', e)"
                           ></video>
                        </div>
                     </el-popover>
                   </template>
  
                   <!-- 其他文件显示图标 -->
                  <template v-else-if="row.fileType === 8">
                    <svg class="w-24px h-24px" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="17843">
                      <path d="M878.149 268.832l-178.882-178.882c-22.36-22.36-44.721-27.95-72.67-27.95h-447.205c-33.54 0-55.9 22.36-55.9 55.9v788.198c0 27.95 22.36 55.9 55.9 55.9h665.218c27.95 0 55.9-27.95 55.9-55.9v-581.366c0-27.95-11.18-39.13-22.36-55.9v0zM257.653 771.938c0 22.36 0 39.13 27.95 39.13h234.782c27.95 0 33.54-16.77 33.54-39.13v-134.162c0-22.36-11.18-44.721-39.13-44.721h-111.802v-50.31h150.932v-55.9h-150.932v-55.9h150.932v-55.9h-150.932v-50.31h150.932v-55.9h-150.932v-55.9h150.932v-50.31h-150.932v-55.9h223.602v201.242c0 16.77 11.18 22.36 22.36 22.36h206.832v575.777c0 5.59-5.589 11.18-11.18 11.18h-665.218c-5.589 0-11.18-5.589-11.18-11.18v-788.198c0-5.59 5.59-11.18 11.18-11.18h78.261v55.9h145.342v50.31h-145.342v55.9h145.342v55.9h-145.342v50.31h145.342v55.9h-145.342v55.9h145.342v55.9h-145.342v229.192zM486.845 704.858v55.9h-162.112v-55.9h162.112zM827.838 291.192h-156.522v-162.112l156.522 162.112z" p-id="17844" fill="#F95F5D"/>
                    </svg>
                  </template>
                  <template v-else-if="row.fileType === 7">
                    <svg class="w-24px h-24px text-gray-500" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
                      <path d="M924.672 126.976q36.864 36.864 54.784 82.432t17.92 93.696-17.92 93.696-54.784 82.432l-392.192 389.12q-36.864 36.864-90.624 61.44t-113.664 28.672-122.368-16.384-115.712-73.728q-52.224-52.224-72.704-113.152t-16.384-121.344 28.16-113.664 60.928-90.112l348.16-345.088q9.216-9.216 27.136-4.608t27.136 13.824q8.192 9.216 13.312 27.136t-4.096 27.136l-347.136 344.064q-27.648 27.648-46.08 64.512t-21.504 78.848 12.288 84.992 55.296 82.944q35.84 35.84 79.36 50.688t86.528 12.288 81.92-18.944 66.56-44.032l391.168-388.096q27.648-27.648 39.424-57.344t11.264-58.88-13.824-56.832-36.864-51.2q-44.032-43.008-98.816-40.448t-110.08 57.856l-353.28 351.232q-23.552 23.552-23.04 52.224t18.944 47.104q22.528 22.528 51.712 18.432t47.616-22.528l320.512-318.464q9.216-9.216 27.136-4.608t27.136 13.824 14.336 27.136-4.096 27.136l-321.536 318.464q-36.864 36.864-70.656 51.2t-63.488 12.8-55.296-15.872-47.104-34.816q-17.408-16.384-31.232-41.984t-15.872-56.32 10.752-65.536 49.664-70.656q18.432-18.432 32.768-33.792 12.288-13.312 23.04-23.552t11.776-11.264l285.696-284.672q36.864-36.864 80.384-57.856t88.576-24.064 88.576 12.288 80.384 52.224z" fill="currentColor" />
                    </svg>
                  </template>
                  <Icon 
                   v-else
                   icon="ep:document" 
                   class="text-20px text-blue-400" 
                  />
                </div>
              </el-tooltip>
              
              <!-- 只有在非编辑状态才显示文件名 -->
              <span v-if="!row.isEditing" class="truncate font-medium text-gray-700 group-hover:text-blue-600 transition-colors">{{ row.fileName }}</span>
              
              <!-- 编辑状态显示输入框 -->
              <el-input 
                v-else
                :id="'rename-input-' + row.id"
                v-model="row.editName"
                size="small"
                class="!w-200px"
                @blur="confirmRename(row)"
                @keyup.enter="confirmRename(row)"
                @click.stop
              />
              
              <!-- 重命名图标 (仅在hover且非编辑时显示) -->
              <span 
                v-if="!row.isEditing" 
                class="ml-auto cursor-pointer p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                @click.stop="startRename(row)"
              >
                <Icon 
                  icon="ep:edit" 
                  class="text-gray-400 hover:text-blue-500"
                />
              </span>
            </div>
        </template>
      </el-table-column>
        
      <el-table-column v-if="hasFilterActive" label="文件所在目录" prop="parentDirName" align="center" width="180" show-overflow-tooltip>
        <template #default="{ row }">
          <span class="text-gray-600 text-13px cursor-pointer hover:text-blue-500" @click="handleJumpToParent(row)">
            {{ row.parentDirName || '--' }}
          </span>
        </template>
      </el-table-column>
        
      <el-table-column label="拍摄负载" prop="payload" align="center" width="150" show-overflow-tooltip>
           <template #default="{ row }">
             <el-tag v-if="row.payload" size="small" type="info" effect="plain">{{ row.payload }}</el-tag>
             <span v-else class="text-gray-400">--</span>
        </template>
      </el-table-column>
        
        <el-table-column label="大小" prop="size" align="center" width="120" :formatter="fileSizeFormatter">
          <template #default="{ row }">
            <span class="text-gray-600 font-mono text-13px">{{ row.size ? fileSizeFormatter(null, null, row.size) : '--' }}</span>
          </template>
        </el-table-column>
        
        <el-table-column label="标签" min-width="150">
          <template #default="{ row }">
            <div class="flex flex-wrap gap-4px">
              <el-tag 
                v-for="tag in row.tags" 
                :key="tag" 
                size="small" 
                effect="plain"
                type="info"
              >
                {{ tag }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="创建时间" prop="createTime" align="center" width="200" sortable>
          <template #default="{ row }">
             <span class="text-gray-600 text-13px">{{ row.createTime ? formatDate(row.createTime) : '--' }}</span>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" align="center" width="160" fixed="right">
          <template #default="{ row }">
            <div class="flex justify-center items-center gap-8px opacity-80 hover:opacity-100">
              <!-- 下载 -->
              <el-tooltip content="下载" placement="top" :show-after="500">
                <div 
                  class="cursor-pointer w-28px h-28px flex items-center justify-center rounded hover:bg-blue-50 text-blue-500 transition-colors"
                  @click="openZipDialog(false, row)"
                >
                  <Icon icon="ep:download" class="text-16px" />
                </div>
              </el-tooltip>

              <!-- 模型重建 -->
              <el-tooltip content="模型重建" placement="top" :show-after="500">
                <div class="cursor-pointer w-28px h-28px flex items-center justify-center rounded hover:bg-blue-50 text-blue-500 transition-colors">
                  <Icon icon="ep:box" class="text-16px" /> 
                </div>
              </el-tooltip>
              
              <!-- 在地图上加载 -->
              <el-tooltip content="在地图上加载" placement="top" :show-after="500">
                <div 
                  class="cursor-pointer w-28px h-28px flex items-center justify-center rounded hover:bg-blue-50 text-blue-500 transition-colors"
                  @click="handleLoadOnMap(row)"
                >
                  <Icon icon="ep:map-location" class="text-16px" />
                </div>
              </el-tooltip>
              
              <!-- 更多操作 -->
              <el-dropdown trigger="click" @command="(cmd) => handleCommand(cmd, row)">
                <div class="cursor-pointer w-28px h-28px flex items-center justify-center rounded hover:bg-blue-50 text-blue-500 transition-colors">
                  <Icon icon="ep:more-filled" class="text-16px" />
                </div>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="share">
                      <Icon icon="ep:share" class="mr-2" />分享
                    </el-dropdown-item>
                    <el-dropdown-item command="move">
                      <Icon icon="ep:folder" class="mr-2" />移动
                    </el-dropdown-item>
                    <el-dropdown-item command="rename">
                      <Icon icon="ep:edit" class="mr-2" />重命名
                    </el-dropdown-item>
                    <el-dropdown-item command="delete" divided>
                      <span class="text-red-500 flex items-center">
                        <Icon icon="ep:delete" class="mr-2" />删除
                      </span>
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
        </template>
      </el-table-column>
    </el-table>
      
      <!-- 网格视图 -->
      <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-20px mt-10px">
        <div v-for="item in list" :key="item.id" class="group relative bg-white border border-gray-100 rounded-8px overflow-hidden hover:shadow-md transition-all duration-300 cursor-pointer hover:border-blue-200">
          <!-- 缩略图区域 -->
          <div 
            class="aspect-square bg-gray-50 flex items-center justify-center relative overflow-hidden" 
            :class="(item.isFolder || isImage(item) || isVideo(item)) ? 'cursor-pointer' : 'cursor-default'"
            @click="handleFileClick(item)"
          >
             <!-- 如果是文件夹，优先显示文件夹图标 -->
             <div v-if="item.isFolder" class="flex flex-col items-center justify-center w-full h-full p-20px">
                <div class="relative w-full h-full flex items-center justify-center">
                  <!-- 如果是压缩包类型 (fileType === 8) -->
                  <template v-if="item.fileType === 8">
                    <svg class="w-120px h-120px" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="17843">
                      <path d="M878.149 268.832l-178.882-178.882c-22.36-22.36-44.721-27.95-72.67-27.95h-447.205c-33.54 0-55.9 22.36-55.9 55.9v788.198c0 27.95 22.36 55.9 55.9 55.9h665.218c27.95 0 55.9-27.95 55.9-55.9v-581.366c0-27.95-11.18-39.13-22.36-55.9v0zM257.653 771.938c0 22.36 0 39.13 27.95 39.13h234.782c27.95 0 33.54-16.77 33.54-39.13v-134.162c0-22.36-11.18-44.721-39.13-44.721h-111.802v-50.31h150.932v-55.9h-150.932v-55.9h150.932v-55.9h-150.932v-50.31h150.932v-55.9h-150.932v-55.9h150.932v-50.31h-150.932v-55.9h223.602v201.242c0 16.77 11.18 22.36 22.36 22.36h206.832v575.777c0 5.59-5.589 11.18-11.18 11.18h-665.218c-5.589 0-11.18-5.589-11.18-11.18v-788.198c0-5.59 5.59-11.18 11.18-11.18h78.261v55.9h145.342v50.31h-145.342v55.9h145.342v55.9h-145.342v50.31h145.342v55.9h-145.342v55.9h145.342v55.9h-145.342v229.192zM486.845 704.858v55.9h-162.112v-55.9h162.112zM827.838 291.192h-156.522v-162.112l156.522 162.112z" p-id="17844" fill="#F95F5D"/>
                    </svg>
                  </template>
                  <!-- 普通文件夹 -->
                  <template v-else>
                    <svg class="w-120px h-120px" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
                      <path d="M64 200.533333v473.6c0 46.933333 0 72.533333 8.533333 89.6 8.533333 14.933333 21.333333 27.733333 36.266667 36.266667 19.2 10.666667 44.8 10.666667 91.733333 10.666667h622.933334c46.933333 0 72.533333 0 89.6-8.533334 14.933333-8.533333 27.733333-21.333333 36.266666-36.266666 8.533333-19.2 8.533333-42.666667 8.533334-89.6V324.266667c0-46.933333 0-72.533333-8.533334-89.6-8.533333-14.933333-21.333333-27.733333-36.266666-36.266667-19.2-8.533333-42.666667-8.533333-89.6-8.533333h-153.6c-25.6 0-38.4 0-51.2-4.266667-10.666667-2.133333-19.2-8.533333-27.733334-14.933333-10.666667-8.533333-17.066667-19.2-32-40.533334l-6.4-8.533333c-14.933333-21.333333-23.466667-32-32-40.533333-8.533333-6.4-19.2-12.8-27.733333-14.933334-12.8-2.133333-25.6-2.133333-51.2-2.133333H200.533333C153.6 64 128 64 110.933333 72.533333c-14.933333 8.533333-27.733333 21.333333-36.266666 36.266667C64 128 64 153.6 64 200.533333z" fill="#FFBE32" />
                      <path d="M42.666667 407.466667C42.666667 360.533333 83.2 320 132.266667 320h759.466666c49.066667 0 89.6 40.533333 89.6 87.466667v462.933333c0 49.066667-40.533333 87.466667-89.6 87.466667H132.266667c-49.066667 2.133333-89.6-38.4-89.6-85.333334V407.466667z" fill="#FFCE61" />
                      <path d="M42.666667 405.333333c0-46.933333 40.533333-85.333333 89.6-85.333333h759.466666c49.066667 0 89.6 38.4 89.6 85.333333 0-40.533333-40.533333-72.533333-89.6-72.533333H132.266667C83.2 332.8 42.666667 364.8 42.666667 405.333333z" fill="#FFFFFF" />
                      <path d="M202.666667 725.333333h192c17.066667 0 32 14.933333 32 32s-14.933333 32-32 32h-192c-17.066667 0-32-14.933333-32-32S185.6 725.333333 202.666667 725.333333z" fill="#FFFFFF" />
                    </svg>
                  </template>
                  <!-- 文件夹内部标识（可选，根据视频类型显示标识） -->
                  <div v-if="item.fileType !== 8 && isVideoFolder(item)" class="absolute inset-0 flex items-center justify-center pt-25px">
                    <Icon icon="ep:video-play" class="text-yellow-700 text-32px opacity-50" />
                  </div>
                </div>
             </div>
             
             <!-- 如果是图片，显示缩略图 -->
             <div v-else-if="isImage(item)" class="w-full h-full">
                 <el-image 
                   v-if="item.thumUrl"
                   :src="item.thumUrl" 
                   class="w-full h-full" 
                   fit="cover"
                   loading="lazy"
                 >
                   <template #error>
                     <div class="flex flex-col items-center justify-center text-gray-400 h-full w-full bg-gray-100">
                       <Icon icon="ep:picture-filled" class="text-48px" />
                       <span class="text-12px mt-2">加载失败</span>
                     </div>
                   </template>
                 </el-image>
                 <div v-else class="flex flex-col items-center justify-center text-gray-400 w-full h-full bg-gray-50 p-2">
                    <Icon icon="ep:picture" class="text-40px text-blue-200 mb-2" />
                    <span class="text-12px text-center text-gray-400">大图预览</span>
                 </div>
             </div>

             <!-- 如果是视频，显示缩略图 -->
             <div v-else-if="isVideo(item)" class="w-full h-full relative group/video">
                <!-- 优先尝试使用 thumUrl (如果API返回了缩略图) -->
                <el-image 
                  v-if="item.thumUrl"
                  :src="item.thumUrl" 
                  class="w-full h-full" 
                  fit="cover"
                  loading="lazy"
                />
                <!-- 否则尝试加载视频第一帧 -->
                <video 
                  v-else
                  :src="item.url + '#t=0.1'" 
                  class="w-full h-full object-cover" 
                  muted 
                  preload="metadata"
                  @error="(e) => (e.target as HTMLVideoElement).style.display = 'none'"
                ></video>
                
                <!-- 播放图标遮罩 -->
                <div class="absolute inset-0 flex items-center justify-center bg-black/20 group-hover/video:bg-black/30 transition-colors">
                  <Icon icon="ep:video-play" class="text-white text-48px opacity-90" />
                </div>

                <!-- 视频加载失败的后备显示 (当video标签隐藏时显示) -->
                <div class="absolute inset-0 -z-10 flex flex-col items-center justify-center bg-gray-100 text-gray-400">
                   <Icon icon="ep:video-camera-filled" class="text-60px mb-2" />
                   <span class="text-12px">视频文件</span>
                </div>
             </div>

             <!-- 其他文件显示图标 -->
             <div v-else class="flex flex-col items-center justify-center text-gray-400 w-full h-full p-20px">
               <template v-if="item.fileType === 8">
                <svg class="w-120px h-120px" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="17843">
                  <path d="M878.149 268.832l-178.882-178.882c-22.36-22.36-44.721-27.95-72.67-27.95h-447.205c-33.54 0-55.9 22.36-55.9 55.9v788.198c0 27.95 22.36 55.9 55.9 55.9h665.218c27.95 0 55.9-27.95 55.9-55.9v-581.366c0-27.95-11.18-39.13-22.36-55.9v0zM257.653 771.938c0 22.36 0 39.13 27.95 39.13h234.782c27.95 0 33.54-16.77 33.54-39.13v-134.162c0-22.36-11.18-44.721-39.13-44.721h-111.802v-50.31h150.932v-55.9h-150.932v-55.9h150.932v-55.9h-150.932v-50.31h150.932v-55.9h-150.932v-55.9h150.932v-50.31h-150.932v-55.9h223.602v201.242c0 16.77 11.18 22.36 22.36 22.36h206.832v575.777c0 5.59-5.589 11.18-11.18 11.18h-665.218c-5.589 0-11.18-5.589-11.18-11.18v-788.198c0-5.59 5.59-11.18 11.18-11.18h78.261v55.9h145.342v50.31h-145.342v55.9h145.342v55.9h-145.342v50.31h145.342v55.9h-145.342v55.9h145.342v55.9h-145.342v229.192zM486.845 704.858v55.9h-162.112v-55.9h162.112zM827.838 291.192h-156.522v-162.112l156.522 162.112z" p-id="17844" fill="#F95F5D"/>
                </svg>
              </template>
               <template v-else-if="item.fileType === 7">
                 <svg class="w-80px h-80px text-gray-500 mb-2" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg">
                   <path d="M924.672 126.976q36.864 36.864 54.784 82.432t17.92 93.696-17.92 93.696-54.784 82.432l-392.192 389.12q-36.864 36.864-90.624 61.44t-113.664 28.672-122.368-16.384-115.712-73.728q-52.224-52.224-72.704-113.152t-16.384-121.344 28.16-113.664 60.928-90.112l348.16-345.088q9.216-9.216 27.136-4.608t27.136 13.824q8.192 9.216 13.312 27.136t-4.096 27.136l-347.136 344.064q-27.648 27.648-46.08 64.512t-21.504 78.848 12.288 84.992 55.296 82.944q35.84 35.84 79.36 50.688t86.528 12.288 81.92-18.944 66.56-44.032l391.168-388.096q27.648-27.648 39.424-57.344t11.264-58.88-13.824-56.832-36.864-51.2q-44.032-43.008-98.816-40.448t-110.08 57.856l-353.28 351.232q-23.552 23.552-23.04 52.224t18.944 47.104q22.528 22.528 51.712 18.432t47.616-22.528l320.512-318.464q9.216-9.216 27.136-4.608t27.136 13.824 14.336 27.136-4.096 27.136l-321.536 318.464q-36.864 36.864-70.656 51.2t-63.488 12.8-55.296-15.872-47.104-34.816q-17.408-16.384-31.232-41.984t-15.872-56.32 10.752-65.536 49.664-70.656q18.432-18.432 32.768-33.792 12.288-13.312 23.04-23.552t11.776-11.264l285.696-284.672q36.864-36.864 80.384-57.856t88.576-24.064 88.576 12.288 80.384 52.224z" fill="currentColor" />
                 </svg>
               </template>
               <Icon 
                 v-else
                 icon="ep:document"
                 class="text-80px mb-2 text-blue-400"
               />
             </div>
             
             <!-- 悬停遮罩 (仅对媒体文件有效，排除文件夹和非媒体文件) -->
             <div v-if="isImage(item) || isVideo(item)" class="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100 gap-10px">
                <div class="bg-white/90 rounded-full p-2 shadow-sm text-blue-500 hover:text-blue-600 hover:scale-110 transition-all">
                   <Icon icon="ep:view" />
                </div>
                <div 
                   class="bg-white/90 rounded-full p-2 shadow-sm text-blue-500 hover:text-blue-600 hover:scale-110 transition-all"
                   @click.stop="openZipDialog(false, item)"
                >
                   <Icon icon="ep:download" />
                </div>
             </div>
          </div>
           
           <!-- 信息区域 -->
           <div class="p-10px">
              <div class="flex items-center justify-between gap-4px mb-4px">
                <div class="flex-1 truncate relative group/name" :title="item.fileName">
                  <!-- 非编辑状态 -->
                  <div v-if="!item.isEditing" class="text-13px font-medium text-gray-800 truncate cursor-pointer" @click="handleFileClick(item)">
                    {{ item.fileName }}
                  </div>
                  <!-- 编辑状态 -->
                  <el-input 
                    v-else
                    :id="'rename-input-' + item.id"
                    v-model="item.editName"
                    size="small"
                    @blur="confirmRename(item)"
                    @keyup.enter="confirmRename(item)"
                    @click.stop
                  />
                  <!-- 重命名图标 -->
                  <Icon 
                    v-if="!item.isEditing"
                    icon="ep:edit" 
                    class="absolute right-0 top-1/2 -translate-y-1/2 text-gray-400 hover:text-blue-500 opacity-0 group-hover/name:opacity-100 transition-opacity cursor-pointer bg-white"
                    @click.stop="startRename(item)"
                  />
                </div>
                
                <!-- 更多操作按钮 -->
                <el-dropdown trigger="click" @command="(cmd) => handleCommand(cmd, item)">
                  <div class="cursor-pointer p-2px rounded hover:bg-gray-100 text-gray-400 hover:text-blue-500 transition-colors">
                    <Icon icon="ep:more-filled" class="text-14px" />
                  </div>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="share">
                        <Icon icon="ep:share" class="mr-2" />分享
                      </el-dropdown-item>
                      <el-dropdown-item command="move">
                        <Icon icon="ep:folder" class="mr-2" />移动
                      </el-dropdown-item>
                      <el-dropdown-item command="rename">
                        <Icon icon="ep:edit" class="mr-2" />重命名
                      </el-dropdown-item>
                      <el-dropdown-item command="delete" divided>
                        <span class="text-red-500 flex items-center">
                          <Icon icon="ep:delete" class="mr-2" />删除
                        </span>
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
              <div class="flex justify-between items-center text-12px text-gray-400">
                 <span>{{ item.size ? fileSizeFormatter(null, null, item.size) : '' }}</span>
                 <span>{{ item.createTime ? formatDate(item.createTime, 'YYYY-MM-DD') : '' }}</span>
              </div>
              
              <!-- 新增：显示所属目录 (仅在筛选时) -->
              <div v-if="hasFilterActive" class="text-11px text-blue-500 truncate mt-4px flex items-center gap-2px hover:underline cursor-pointer" @click.stop="handleJumpToParent(item)">
                <Icon icon="ep:folder" class="text-10px" />
                <span :title="item.parentDirName">{{ item.parentDirName || '--' }}</span>
              </div>

              <!-- 新增：标签展示 -->
              <div v-if="item.tags && item.tags.length > 0" class="flex flex-wrap gap-4px mt-8px">
                <el-tag 
                  v-for="tag in item.tags" 
                  :key="tag" 
                  size="small" 
                  effect="plain" 
                  type="info"
                  class="!px-4px !h-18px !leading-16px text-10px"
                >
                  {{ tag }}
                </el-tag>
              </div>
           </div>
           
           <!-- 选中态（示例） -->
           <div v-if="selectedIds.includes(item.id)" class="absolute top-2 right-2 text-blue-500">
              <Icon icon="ep:success-filled" class="text-18px bg-white rounded-full" />
           </div>
        </div>
      </div>

    <!-- 分页 -->
    <Pagination
:total="total" v-model:page="queryParams.page" v-model:limit="queryParams.pageSize"
      @pagination="getList" />
    </div>

  <!-- 移动文件夹/文件弹窗 -->
  <el-dialog v-model="moveDialogVisible" title="移动到" width="500px">
    <div class="max-h-[400px] overflow-y-auto">
      <el-tree
        :data="folderTree"
        :props="{ label: 'fileName', children: 'children', isLeaf: 'leaf' }"
        node-key="id"
        lazy
        :load="getFolderTree"
        highlight-current
        @node-click="(data) => moveTargetFolderId = data.id"
      >
        <template #default="{ node, data }">
          <span class="custom-tree-node">
            <Icon :icon="data.isFolder ? 'ep:folder' : 'ep:document'" class="mr-5px" :class="data.isFolder ? 'text-yellow-500' : 'text-gray-400'" />
            <span>{{ node.label }}</span>
          </span>
        </template>
      </el-tree>
    </div>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="moveDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmMove">确定</el-button>
      </span>
    </template>
  </el-dialog>
  
  <!-- 压缩下载弹窗 -->
  <el-dialog
    v-model="zipDialogVisible"
    title="压缩"
    width="500px"
    :close-on-click-modal="false"
    :show-close="!isCompressing"
  >
    <div v-if="!isCompressing">
      <div class="mb-4 text-gray-500">
        批量下载会先进行压缩，后续请选择如下压缩包下载<br/>
        可在“根目录-压缩包文件夹”中查看压缩进度
      </div>
      <el-form label-position="left" label-width="100px">
        <el-form-item label="压缩包名称">
          <el-input v-model="customZipName" placeholder="请输入压缩包名称" />
        </el-form-item>
        <el-form-item label="照片下载选项">
          <el-radio-group v-model="photoDownloadType">
            <el-radio-button label="original">原照片</el-radio-button>
            <el-radio-button label="annotated" disabled>有涂鸦的照片</el-radio-button>
          </el-radio-group>
        </el-form-item>
      </el-form>
    </div>
    
    <div v-else class="py-8 text-center">
      <div v-if="zipStatus === 'exception'" class="flex flex-col items-center">
        <Icon icon="ep:circle-close-filled" class="text-50px text-red-500 mb-4" />
        <div class="text-16px font-medium text-red-500">压缩失败</div>
        <div class="mt-2 text-gray-500 text-12px">请重试或联系管理员</div>
      </div>
      
      <div v-else-if="zipStatus === 'success'" class="flex flex-col items-center">
        <Icon icon="ep:circle-check-filled" class="text-50px text-green-500 mb-4" />
        <div class="text-16px font-medium text-green-500">压缩完成</div>
        <div class="mt-2 text-gray-500 text-12px">正在自动下载，请稍候...</div>
      </div>
      
      <div v-else class="flex flex-col items-center">
        <div class="loading-icon mb-4">
          <Icon icon="ep:loading" class="text-40px text-blue-500 animate-spin" />
        </div>
        <div class="text-16px font-medium">正在服务器端压缩...</div>
        <div class="mt-2 text-gray-500 text-12px">
          文件较多时可能需要几分钟，请勿关闭页面<br/>
          完成后会自动触发下载
        </div>
      </div>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button v-if="!isCompressing" @click="zipDialogVisible = false">取消</el-button>
        <el-button 
          v-if="!isCompressing" 
          type="primary" 
          @click="confirmZipDownload"
        >
          确定
        </el-button>
        <el-button 
          v-if="isCompressing && (zipStatus === 'success' || zipStatus === 'exception')" 
          type="primary" 
          @click="zipDialogVisible = false"
        >
          关闭
        </el-button>
      </span>
    </template>
  </el-dialog>

  <!-- 图片预览 -->
    <PanoramaViewer 
       v-model="showPanoramaViewer" 
       :url="currentUrl" 
       :file-item="currentFile"
       :markers-data="imageMarkers"
       :show-tags="true"
       @tags-updated="handleTagsUpdated"
       @share="(item) => shareDialogRef.open(item, queryParams.groupId)"
       @update:url="(url) => {
         currentUrl = url
         const found = list.find(i => i.url === url)
         if (found) currentFile = found
       }"
     />

  <!-- 航线预览窗口/图标 -->
  <div
v-show="previewVisible" 
       ref="previewContainerRef"
       class="fixed z-[2000] shadow-[0_0_15px_rgba(0,0,0,0.15)] transition-all duration-300 ease-in-out bg-white border border-gray-300"
       :class="[
         isMinimized ? 'bottom-8 right-8 w-12 h-12 rounded-full cursor-pointer hover:scale-110 flex items-center justify-center overflow-hidden hover:shadow-[0_0_20px_rgba(0,0,0,0.25)] hover:border-blue-400' : (isMaximized ? 'bottom-5 right-5 w-[800px] h-[600px] rounded-lg flex flex-col overflow-hidden' : 'bottom-5 right-5 w-[400px] h-[300px] rounded-lg flex flex-col overflow-hidden')
       ]"
       @click="isMinimized ? toggleMinimize() : null"
       title="点击展开预览"
  >
  </div>

  <!-- 分享弹窗 -->
  <ShareDialog ref="shareDialogRef" />

  </div>
</template>
<script lang="ts" setup>
import { useRouter, useRoute } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { useGlobalWebSocket } from '@/hooks/useGlobalWebSocket'
import { EBizCode } from '@/types/enums'
import { fileSizeFormatter } from '@/utils'
import { dateFormatter } from '@/utils/formatTime'
import * as FileApi from '@/api/infra/file'
import * as ConfigApi from '@/api/infra/config'
import { MediaApi } from '@/api/tongbei/media'
import PanoramaViewer from './components/Panorama/PanoramaViewer.vue'
import type { PanoramaMarker } from './components/Panorama/types'
import { formatDate } from '@/utils/formatTime'
import ShareDialog from './components/ShareDialog.vue'

defineOptions({ name: 'InfraFile' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化
const route = useRoute() // 路由
const router = useRouter() // 路由

const shareDialogRef = ref() // 分享弹窗引用
const showPanoramaViewer = ref(false)
const currentUrl = ref('')
const currentFile = ref<any>(null)
const viewType = ref('list') // list or grid
const selectedIds = ref<number[]>([])
const selection = ref<any[]>([])

const zipProgress = ref(0)
const zipStatus = ref('')
const { registerMessageHandler, removeMessageHandler, initWebSocket } = useGlobalWebSocket('iot')

// 轮询检查压缩包是否生成
let checkZipInterval: any = null

const startCheckZip = () => {
  stopCheckZip()
  let retryCount = 0
  const maxRetries = 20 // 最多轮询 20 次 (约 40 秒)
  
  checkZipInterval = setInterval(async () => {
    retryCount++
    if (retryCount > maxRetries) {
      stopCheckZip()
      isCompressing.value = false
      return
    }

    await getList()
    const zipName = preparedZipName.value
    if (zipName) {
      // 移除 .zip 后缀进行匹配，防止后端在后缀后又追加了内容
      const baseName = zipName.replace(/\.zip$/i, '')
      
      // 1. 尝试精确匹配 (完全相等)
      let file = list.value.find(item => item.fileName === zipName)
      
      // 2. 尝试包含匹配
      if (!file) {
         // 查找包含 baseName 且是压缩包类型的文件
         file = list.value.find(item => {
            const name = item.fileName || ''
            // 必须包含用户输入的核心名称
            if (!name.includes(baseName)) return false
            
            // 必须是压缩包：fileType 为 8，或者文件名包含 .zip
            // 注意：不强制 endsWith('.zip')，因为后端可能生成 name.zip_timestamp 这种格式
            const isZip = item.fileType === 8 || name.toLowerCase().includes('.zip')
            return isZip
         })
      }

      // 3. 如果当前列表没找到 (可能因为筛选条件)，尝试后台单独查询
      if (!file) {
        try {
          const res = await MediaApi.getMediaFilePage({
            workspace_id: queryParams.groupId,
            parentId: queryParams.parentId,
            fileName: baseName, // 精确搜索
            page: 1,
            pageSize: 10
          })
          if (res && res.list && res.list.length > 0) {
             const found = res.list.find((item: any) => {
                const name = item.fileName || ''
                return name.includes(baseName) && (item.fileType === 8 || name.toLowerCase().includes('.zip'))
             })
             
             if (found) {
               // 需要构造 URL (参考 getList 逻辑)
               let url = ''
               if (found.objectKey) {
                 if (found.objectKey.startsWith('http')) {
                   url = found.objectKey
                 } else {
                   const baseUrl = iotUrl.value.replace(/\/$/, '')
                   const key = found.objectKey.replace(/^\//, '')
                   if (key.startsWith('tongbei/')) {
                      url = `${baseUrl}/${key}`
                   } else {
                      url = `${baseUrl}/tongbei/${key}`
                   }
                 }
               }
               file = { ...found, url }
             }
          }
        } catch (e) {
          console.error('Background check failed', e)
        }
      }

      if (file && file.url) {
        if (!isOnlyZip.value) {
          message.success('打包完成，开始下载')
          handleDownload(file.url)
        } else {
          message.success('压缩完成')
        }
        
        zipStatus.value = 'success'
        zipProgress.value = 100
        stopCheckZip()
        getStats()
        
        // 延迟关闭弹窗
        setTimeout(() => {
           zipDialogVisible.value = false
           isCompressing.value = false
        }, 2000)
      }
    }
  }, 2000)
}

const stopCheckZip = () => {
  if (checkZipInterval) {
    clearInterval(checkZipInterval)
    checkZipInterval = null
  }
}

// 监听压缩进度
onMounted(() => {
  initWebSocket()
  registerMessageHandler('zip_progress', (data: any) => {
    // 1. 处理直接返回 URL 字符串的情况
    if (typeof data === 'string' && data.startsWith('http')) {
      if (!isOnlyZip.value) {
        message.success('打包完成，开始下载')
        handleDownload(data)
      } else {
        message.success('压缩完成')
      }
      zipStatus.value = 'success'
      isCompressing.value = false
      stopCheckZip() // 停止轮询
      getStats()
      return
    }

    // 2. 处理对象格式的消息
    if (data && typeof data === 'object') {
      if (data.progress !== undefined) {
        zipProgress.value = data.progress
      }
      
      // 如果打包完成且有下载链接，自动触发下载
      if (data.progress === 100 || data.status === 'success' || data.url) {
        if (!isOnlyZip.value) {
          message.success('打包完成，开始下载')
        } else {
          message.success('压缩完成')
        }
        
        zipStatus.value = 'success'
        // isCompressing.value = false // 暂时不关闭，等延迟
        stopCheckZip() // 停止轮询
        getStats()
        
        if (data.url) {
          if (!isOnlyZip.value) {
            handleDownload(data.url)
          }
          // 延迟关闭弹窗
          setTimeout(() => {
             zipDialogVisible.value = false
             isCompressing.value = false
          }, 2000)
        } else {
          // 如果没有 URL，刷新列表让用户看到新生成的文件
          getList()
          // 尝试查找刚生成的压缩包并下载
          setTimeout(() => {
            const zipName = preparedZipName.value
            if (zipName) {
              // 移除 .zip 后缀进行匹配
              const baseName = zipName.replace(/\.zip$/i, '')
              let file = list.value.find(item => item.fileName === zipName)
              
              if (!file) {
                 file = list.value.find(item => {
                    const name = item.fileName || ''
                    if (!name.includes(baseName)) return false
                    return item.fileType === 8 || name.toLowerCase().includes('.zip')
                 })
              }

              if (file && file.url) {
                if (!isOnlyZip.value) {
                  handleDownload(file.url)
                }
                zipStatus.value = 'success'
                setTimeout(() => {
                   zipDialogVisible.value = false
                   isCompressing.value = false
                }, 2000)
              }
            }
          }, 1000)
        }
      }
      
      if (data.status === 'failed' || data.status === 'error') {
        message.error(data.message || '打包失败')
        zipStatus.value = 'exception'
        isCompressing.value = false
        stopCheckZip() // 停止轮询
      }
    }
  })
})

onUnmounted(() => {
  removeMessageHandler('zip_progress')
  stopCheckZip()
})

// 所有可用标签列表，用于筛选下拉框
const allTags = ref<string[]>([])
// 所有可用负载列表，用于筛选下拉框
const allPayloads = ref<string[]>([])

/** 提取并更新所有可用负载 (增量更新) */
const updateAllPayloads = (dataList: any[]) => {
  if (!dataList || !Array.isArray(dataList)) return
  
  // 性能优化：根据传入数据量处理，上限 5000 条，避免阻塞主线程
  const processList = dataList.length > 5000 ? dataList.slice(0, 5000) : dataList
  
  const payloadSet = new Set<string>(allPayloads.value)
  let payloadsChanged = false
  
  processList.forEach(item => {
    // 兼容多种负载字段名
    const payload = item.payload || item.filePayload || item.devicePayload
    if (payload && !payloadSet.has(payload)) {
      payloadSet.add(payload)
      payloadsChanged = true
    }
  })
  
  if (payloadsChanged) {
    allPayloads.value = Array.from(payloadSet).sort((a, b) => a.localeCompare(b))
  }
}

/** 提取并更新所有可用标签 (增量更新) */
const updateAllTags = (dataList: any[]) => {
  if (!dataList || !Array.isArray(dataList)) return
  
  // 性能优化：根据传入数据量处理，上限 5000 条，避免阻塞主线程
  const processList = dataList.length > 5000 ? dataList.slice(0, 5000) : dataList
  
  const tagSet = new Set<string>(allTags.value)
  let tagsChanged = false
  
  processList.forEach(item => {
    // 兼容多种标签字段名
    const rawTags = item.tags || item.fileTags || item.file_tags
    
    // 兼容数组格式和字符串格式（如 "标签1,标签2"）
    let tags: string[] = []
    if (Array.isArray(rawTags)) {
      tags = rawTags
    } else if (typeof rawTags === 'string' && rawTags) {
      tags = rawTags.split(',').map(t => t.trim())
    }
    
    tags.forEach(tag => {
      // 过滤掉 'none' 和后端可能返回的 '内置' 标签
      if (tag && tag !== 'none' && tag !== '内置' && !tagSet.has(tag)) {
        tagSet.add(tag)
        tagsChanged = true
      }
    })
  })
  
  if (tagsChanged) {
    allTags.value = Array.from(tagSet).sort((a, b) => a.localeCompare(b))
  }
}

// 存储统计数据
const storageStats = reactive({
  imageCount: 0,
  imageSize: 0,
  videoCount: 0,
  videoSize: 0,
  archiveCount: 0,
  archiveSize: 0,
  totalUsedSize: 0,
  totalCapacity: 500 * 1024 * 1024 * 1024 // 假设总容量为 500GB
})

/** 获取项目空间统计数据 */
const getStats = async () => {
  try {
    const data = await MediaApi.getStorageStats(queryParams.groupId)
    if (data) {
      Object.assign(storageStats, data)
    }
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// 面包屑导航
const breadcrumbs = ref<{id: number, name: string}[]>([
  { id: 0, name: '全部文件' }
])

// 预览相关变量 (保留原有逻辑)
const previewVisible = ref(false)
const isMinimized = ref(true)
const isMaximized = ref(false)
const previewContainerRef = ref()
const toggleMinimize = () => { isMinimized.value = !isMinimized.value }


const handlePreview = (row: any) => {
  if (row.isFolder) {
    // 进入文件夹
    queryParams.parentId = row.id
    queryParams.page = 1 // 重置页码
    breadcrumbs.value.push({ id: row.id, name: row.fileName })
    getList()
    return
  }

  // 仅允许图片和视频预览
  if (!isImage(row) && !isVideo(row)) {
    return
  }

  const url = row.url
  currentUrl.value = url
  currentFile.value = row
  
  // 统一使用 PanoramaViewer 预览所有图片
  showPanoramaViewer.value = true
}

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const list = ref<any[]>([]) // 列表的数据

// 计算当前列表中的所有图片标记
const imageMarkers = computed<PanoramaMarker[]>(() => {
  return list.value
    .filter(item => isImage(item))
    .map(item => {
      let exif: any = {}
      try {
        if (item.exifInfo) {
          if (typeof item.exifInfo === 'string') {
            const exifStr = item.exifInfo.trim()
            if (exifStr.startsWith('{') && exifStr.includes('=')) {
              // 处理非标准 JSON 格式: "{key=value, key=value}"
              const content = exifStr.replace(/^\{|\}$/g, '')
              const pairs = content.split(',')
              pairs.forEach((pair: string) => {
                const parts = pair.split('=')
                if (parts.length === 2) {
                  const key = parts[0].trim()
                  const value = parts[1].trim()
                  const numValue = parseFloat(value)
                  exif[key] = isNaN(numValue) ? value : numValue
                }
              })
            } else {
              // 尝试标准 JSON 解析
              exif = JSON.parse(exifStr)
            }
          } else if (typeof item.exifInfo === 'object') {
            exif = item.exifInfo
          }
        }
      } catch (e) {
        console.warn('Failed to parse exifInfo', e)
      }

      return {
        id: item.id,
        url: item.url,
        thumbnailUrl: item.thumUrl || item.url,
        fileName: item.fileName,
        latitude: exif?.latitude,
        longitude: exif?.longitude,
        altitude: exif?.altitude ?? exif?.absoluteAltitude ?? exif?.relativeAltitude,
        yaw: exif?.gimbalYawDegree
      }
    })
})
const queryParams = reactive({
  page: 1,
  pageSize: 10,
  groupId: 2222,
  parentId: 0,
  fileName: undefined,
  fileType: undefined,
  path: undefined,
  createTime: [],
  payload: undefined,
  tags: undefined,
  onMap: false,
  shared: false
})
const queryFormRef = ref() // 搜索的表单

const isCompressing = ref(false)
const preparedZipBlob = ref<Blob | null>(null)
const preparedZipName = ref('')

// 压缩下载弹窗相关
const zipDialogVisible = ref(false)
const customZipName = ref('')
const photoDownloadType = ref('original')
const isOnlyZip = ref(false) // 新增状态：是否仅压缩

const hasFilterActive = computed(() => {
  return !!(queryParams.fileName || 
         queryParams.fileType || 
         (queryParams.createTime && queryParams.createTime.length > 0) || 
         queryParams.payload || 
         (queryParams.tags && queryParams.tags !== 'none') || 
         queryParams.onMap)
})

const handleBatchZipDownload = () => {
  openZipDialog(false)
}

const handleBatchZipOnly = () => {
  openZipDialog(true)
}

const handleToImport = () => {
  const currentFolder = breadcrumbs.value[breadcrumbs.value.length - 1]
  router.push({
    name: 'ImportMedia',
    query: {
      groupId: queryParams.groupId,
      parentId: queryParams.parentId,
      pathName: currentFolder?.name || '全部文件'
    }
  })
}

const openZipDialog = (onlyZip: boolean, item?: any) => {
  // 如果提供了单个 item，则只处理该 item；否则处理当前的 selection
  const targets = item ? [item] : selection.value
  
  if (targets.length === 0) {
    message.warning('请选择要操作的文件')
    return
  }
  
  // 单个文件直接下载 (非文件夹) 且不是仅压缩模式
  if (!onlyZip && targets.length === 1 && !targets[0].isFolder) {
    handleDownload(targets[0].url, targets[0].fileName)
    return
  }

  // 记录要压缩的文件 IDs
  selectedIds.value = targets.map(i => i.id)
  isOnlyZip.value = onlyZip

  // 生成默认名称
  const currentFolderName = breadcrumbs.value[breadcrumbs.value.length - 1]?.name || 'download'
  const timeStr = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)
  let prefix = currentFolderName.replace(/[\\/:*?"<>|]/g, '_') || 'download'
  
  customZipName.value = `${prefix}_${timeStr}.zip`
  zipProgress.value = 0
  zipStatus.value = ''
  zipDialogVisible.value = true
}

const confirmZipDownload = async () => {
  if (!customZipName.value) return message.warning('请输入压缩包名称')
  
  let zipName = customZipName.value
  if (!zipName.toLowerCase().endsWith('.zip')) zipName += '.zip'

  try {
    isCompressing.value = true
    zipProgress.value = 0
    zipStatus.value = ''
    preparedZipName.value = zipName
    
    const response = await MediaApi.downloadFolderZip(queryParams.groupId, {
      ids: selectedIds.value,
      parentId: queryParams.parentId,
      zipFileName: zipName
    })
    
    // 如果返回的是 Blob，说明后端直接返回了二进制流
    if (response instanceof Blob) {
      if (!isOnlyZip.value) {
        await handleDownload(response, zipName)
        message.success('下载已开始')
      } else {
        message.success('压缩完成')
      }
      zipProgress.value = 100
      zipStatus.value = 'success'
      await getList()
      await getStats()
      setTimeout(() => {
        zipDialogVisible.value = false
        isCompressing.value = false
      }, 2000)
    } else {
      // 异步任务处理逻辑 (返回的是 JSON 对象)
      const res = response as any
      // 兼容后端返回的 0 或 200 成功状态码
      if (res?.code === 0 || res?.code === 200) {
        // 异步任务开始，显示后端返回的成功消息
        const successMsg = res?.msg || res?.message || '打包任务已开始'
        message.success(successMsg)
        startCheckZip()
      } else {
        console.error('Download response error:', response)
        const msg = res?.msg || res?.message || '下载失败：未获取到文件流'
        message.error(msg)
        zipStatus.value = 'exception'
        isCompressing.value = false
      }
    }
  } catch (error) {
    console.error('Download error:', error)
    message.error('下载失败，请重试')
    zipStatus.value = 'exception'
    isCompressing.value = false
  }
}

const isImage = (file: any) => {
  if (!file || !file.fileName) return false
  const ext = file.fileName.substring(file.fileName.lastIndexOf('.')).toLowerCase()
  return ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'].includes(ext)
}

const isVideo = (file: any) => {
  if (!file || !file.fileName) return false
  const ext = file.fileName.substring(file.fileName.lastIndexOf('.')).toLowerCase()
  return ['.mp4', '.mov', '.avi', '.wmv', '.mkv'].includes(ext)
}

const getFileTypeName = (type: number) => {
  const map: Record<number, string> = {
    1: '文件夹',
    2: '广角图片',
    3: '红外图片',
    4: '变焦图片',
    5: '全景图片',
    6: '视频',
    7: '附件文件',
    8: '压缩包文件'
  }
  return map[type] || '未知类型'
}

const handleSelectionChange = (val: any[]) => {
  selection.value = val
  selectedIds.value = val.map(item => item.id)
}

const baseUrl = localStorage.getItem('baseUrl') ||''

const iotUrl = ref(localStorage.getItem('iotUrl') || '')

const getIotUrl = async () => { 
  const data = await ConfigApi.getConfigKey('minioIot')
  if (data && data.length > 0) {
    iotUrl.value = data
    localStorage.setItem('iotUrl', iotUrl.value)
  }
} 

/** 获取全局筛选选项 (从根目录获取所有文件以提取负载和标签) */
const fetchGlobalFilters = async () => {
  try {
    // 💡 关键：为了触发后端的递归搜索以获取所有子文件夹中的标签，
    // 我们需要提供一个筛选条件（如 fileType），否则 parentId: 0 可能只返回根目录内容。
    const allData = await MediaApi.getMediaFilePage({
      workspace_id: queryParams.groupId,
      parentId: 0,
      page: 1,
      pageSize: 5000,
      // 传入除文件夹(1)和压缩包(8)以外的所有媒体类型，强制后端进行全局递归搜索
      fileType: ['2', '3', '4', '5', '6', '7']
    })
    if (allData && allData.list) {
      updateAllTags(allData.list)
      updateAllPayloads(allData.list)
    }
  } catch (err) {
    console.error('获取全局筛选选项失败:', err)
  }
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const paramsToSend: any = { ...queryParams }
    
    // 适配新版 API 参数
    if (paramsToSend.groupId) {
      paramsToSend.workspace_id = paramsToSend.groupId
    }
    
    // 过滤并转换参数
    if (paramsToSend.createTime && (paramsToSend.createTime.length === 0 || !paramsToSend.createTime)) {
      delete paramsToSend.createTime
    }
    if (!paramsToSend.fileName) delete paramsToSend.fileName
    
    // fileType 适配为数组
    if (paramsToSend.fileType) {
      paramsToSend.fileType = [String(paramsToSend.fileType)]
    } else {
      delete paramsToSend.fileType
    }
    
    if (!paramsToSend.payload) delete paramsToSend.payload
    
    // tags 适配：不再发送 tags 字段，仅使用 fileTags
    if (paramsToSend.tags && paramsToSend.tags !== 'none') {
      paramsToSend.fileTags = [paramsToSend.tags]
      delete paramsToSend.tags
    } else if (paramsToSend.tags === 'none') {
      paramsToSend.fileTags = [] // 某些后端约定空数组表示“无标签”
      delete paramsToSend.tags
    } else {
      delete paramsToSend.tags
      delete paramsToSend.fileTags
    }

    // 💡 优化：当进行负载或标签筛选时，自动排除文件夹（fileType: 1）和压缩包（fileType: 8），仅显示媒体文件
    const isPayloadOrTagSearch = !!(paramsToSend.payload || paramsToSend.fileTags)
    if (isPayloadOrTagSearch && !paramsToSend.fileType) {
      // 排除文件夹 (1) 和压缩包 (8)，仅包含图片、视频和附件 (2-7)
      paramsToSend.fileType = ['2', '3', '4', '5', '6', '7']
    }

    // 当进行全局属性筛选（文件名、负载、标签、类型）时，为了实现真正的全局搜索，
    // 我们将 parentId 设置为 0 (根目录)，让后端从根开始进行全局/递归筛选。
    // 如果没有筛选条件，则保持当前的 parentId。
    const isSearching = !!(paramsToSend.fileName || paramsToSend.payload || paramsToSend.fileTags || paramsToSend.fileType)
    if (isSearching) {
      paramsToSend.parentId = 0
    }
    
    // 确保必填参数存在
    if (paramsToSend.parentId === undefined) paramsToSend.parentId = 0
    if (!paramsToSend.page) paramsToSend.page = 1
    if (!paramsToSend.pageSize) paramsToSend.pageSize = 10
    
    const data = await MediaApi.getMediaFilePage(paramsToSend)
    
    // 1. 处理面包屑导航 (使用 ancestors)
    if (data.ancestors) {
      breadcrumbs.value = [
        { id: 0, name: '全部文件' },
        ...data.ancestors.map((item: any) => ({
          id: item.id,
          name: item.fileName
        }))
      ]
    } else if (queryParams.parentId === 0) {
      breadcrumbs.value = [{ id: 0, name: '全部文件' }]
    }

    // 2. 处理列表数据
    list.value = processFileList(data.list || [])
    
    // 3. 处理分页 (兼容 pagination.total 和直接 total)
    if (data.pagination) {
      total.value = data.pagination.total
    } else if (typeof data.total === 'number') {
      total.value = data.total
    } else {
      total.value = (data.list || []).length
    }
    
    // 4. 后台提取标签和负载信息 (增量更新筛选选项)
    updateAllTags(list.value)
    updateAllPayloads(list.value)
  } catch(e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

/** 统一处理文件列表数据转换 */
const processFileList = (rawList: any[]) => {
  if (!rawList) return []
  return rawList.map((item: any) => {
      // 修正文件夹判断：优先用 folder 字段，其次用 fileType === 1
      let isFolder = item.folder === true || item.fileType === 1
      
      // 额外纠错：如果被标记为文件夹，但文件名包含明确的媒体后缀，则强制视为文件并修正类型
      if (isFolder && item.fileName && item.fileName.includes('.')) {
        const ext = item.fileName.substring(item.fileName.lastIndexOf('.')).toLowerCase()
        const mediaExts = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.mp4', '.mov', '.avi', '.wmv', '.mkv', '.mrk', '.nav', '.obs', '.rtk', '.bin', '.zip', '.rar', '.7z']
        
        if (mediaExts.includes(ext)) {
          isFolder = false
          
          // 尝试根据文件名推断正确的 fileType
          const name = item.fileName.toUpperCase()
          const imgExts = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp']
          
          if (imgExts.includes(ext)) {
            if (name.includes('_T')) {
              item.fileType = 3 // 红外图片
            } else if (name.includes('_Z')) {
              item.fileType = 4 // 变焦图片
            } else if (name.includes('_W')) {
              item.fileType = 2 // 广角图片
            } else if (name.includes('_V')) {
              item.fileType = 5 // 全景图片 (项目约定)
            } else {
              item.fileType = 2 // 默认为广角
            }
          } else if (['.mp4', '.mov', '.avi', '.wmv', '.mkv'].includes(ext)) {
            item.fileType = 6 // 视频
          } else if (['.mrk', '.nav', '.obs', '.rtk', '.bin'].includes(ext)) {
            item.fileType = 7 // 附件文件
          } else if (['.zip', '.rar', '.7z'].includes(ext)) {
            item.fileType = 8 // 压缩包
          }
        }
      }

      let url = ''
      let thumUrl = ''
      const baseUrl = iotUrl.value.replace(/\/$/, '')

      if (!isFolder) {
        // 处理主文件 URL
        if (item.objectKey) {
          if (item.objectKey.startsWith('http')) {
            url = item.objectKey
          } else {
            const key = item.objectKey.replace(/^\//, '')
            if (key.startsWith('tongbei/')) {
               url = `${baseUrl}/${key}`
            } else {
               url = `${baseUrl}/tongbei/${key}`
            }
          }
        }

        // 处理缩略图 URL
        // 优先检查 item.thumUrl 或 item.thumbUrl
        const rawThum = item.thumUrl || item.thumbUrl
        if (rawThum) {
          if (rawThum.startsWith('http')) {
            thumUrl = rawThum
          } else {
            const key = rawThum.replace(/^\//, '')
            if (key.startsWith('tongbei/')) {
               thumUrl = `${baseUrl}/${key}`
            } else {
               thumUrl = `${baseUrl}/tongbei/${key}`
            }
          }
        }
      }

      return {
        ...item,
        isFolder,
        url,
        // 如果有明确的缩略图则使用，否则仅在文件较小（<2MB）时才使用原图作为缩略图，避免加载大图导致卡顿
        thumUrl: thumUrl || ((item.size && Number(item.size) < 2 * 1024 * 1024) ? url : ''), 
        isEditing: false,
        editName: ''
      }
    })
}

const handleBreadcrumbClick = (item: any, index: number) => {
  if (index === breadcrumbs.value.length - 1) return
  
  breadcrumbs.value = breadcrumbs.value.slice(0, index + 1)
  
  queryParams.parentId = item.id
  queryParams.page = 1
  getList()
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.page = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 复制到剪贴板方法 */
const copyToClipboard = (text: string) => {
  navigator.clipboard.writeText(text).then(() => {
    message.success('复制成功')
  })
}

/** 删除按钮操作 */
const handleDelete = async (id: number | null) => {
  try {
    const ids = id ? [id] : selectedIds.value
    if (ids.length === 0) {
      message.warning('请选择要删除的文件')
      return
    }
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await MediaApi.deleteMediaFiles(queryParams.groupId, ids)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
    await getStats()
    // 清空选择
    selection.value = []
    selectedIds.value = []
  } catch (err: any) {
    if (err === 'cancel') return
    const backendMsg = err?.response?.data?.msg || err?.response?.data?.message
    const msg =
      (typeof backendMsg === 'string' && backendMsg) ||
      (typeof err === 'string' && err) ||
      (typeof err?.message === 'string' && err.message) ||
      '删除失败'
    message.error(msg)
  }
}

// 下载文件
const handleDownload = async (input: string | Blob, fileName?: string) => {
  if (!input) return
  
  let blobUrl = ''
  let shouldRevoke = false

  try {
    if (input instanceof Blob) {
      blobUrl = window.URL.createObjectURL(input)
      shouldRevoke = true
    } else {
      // 尝试通过 fetch 获取 blob 以强制下载
      const response = await fetch(input)
      const blob = await response.blob()
      blobUrl = window.URL.createObjectURL(blob)
      shouldRevoke = true
    }

    const link = document.createElement('a')
    link.href = blobUrl
    if (fileName) {
      link.download = fileName
    } else if (typeof input === 'string') {
      const urlParts = input.split('/')
      link.download = urlParts[urlParts.length - 1] || '下载文件'
    }
    
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    if (shouldRevoke) {
      window.URL.revokeObjectURL(blobUrl)
    }
  } catch (error) {
    console.warn('Download failed, falling back to original method:', error)
    if (typeof input === 'string') {
      const link = document.createElement('a')
      link.href = input
      link.target = '_blank'
      if (fileName) link.download = fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }
}

const handleLoadOnMap = (row: any) => {
  if (isImage(row) || isVideo(row)) {
    ElMessageBox.confirm(
      '是否在地图上加载？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    ).then(async () => {
      try {
        await MediaApi.updateFileAttributes(queryParams.groupId, {
          ids: [row.id],
          showOnMap: true
        })
        message.success('设置成功')
        getList()
      } catch (error) {
        console.error(error)
      }
    }).catch(() => {})
  } else {
    ElMessageBox.alert('该文件不可在地图上加载', '提示', {
      confirmButtonText: '确定'
    })
  }
}

const handleFileClick = (item: any) => {
  if (item.isEditing) return
  
  if (item.isFolder) {
    handleFolderClick(item)
  } else if (isImage(item) || isVideo(item)) {
    // 预览图片或视频
    previewFile(item)
  } else {
    // 其他文件尝试下载
    openZipDialog(false, item)
  }
}

const handleFolderClick = (item: any) => {
  breadcrumbs.value.push({ id: item.id, name: item.fileName })
  queryParams.parentId = item.id
  queryParams.page = 1
  getList()
}

/** 跳转到所在目录 */
const handleJumpToParent = async (row: any) => {
  if (!row.parentId && row.parentId !== 0) return
  
  // 清除所有搜索条件，以便能看到该目录下的所有文件
  queryParams.fileName = undefined
  queryParams.fileType = undefined
  queryParams.payload = undefined
  queryParams.tags = undefined
  queryParams.createTime = []
  queryParams.onMap = false
  
  // 设置新的 parentId
  queryParams.parentId = row.parentId
  queryParams.page = 1
  
  // 注意：这里需要刷新面包屑
  // 如果 parentId 是 0，重置面包屑为“全部文件”
  if (row.parentId === 0) {
    breadcrumbs.value = [{ id: 0, name: '全部文件' }]
  } else {
    // 否则我们需要尝试获取祖先节点来更新面包屑
    // 最简单的方法是直接调用 getList，它内部会处理 ancestors
  }
  
  await getList()
}

const previewFile = (item: any) => {
  if (isImage(item) || isVideo(item)) {
    handlePreview(item)
  }
}

// 补充缺失的方法
const isVideoFolder = (row: any) => {
  return false
}

const handleCommand = (command: string, row: any) => {
  if (command === 'download') {
    openZipDialog(false, row)
  } else if (command === 'delete') {
    handleDelete(row.id)
  } else if (command === 'move') {
    handleMove(row)
  } else if (command === 'share') {
    shareDialogRef.value.open(row, queryParams.groupId)
  } else if (command === 'rename') {
    startRename(row)
  }
}

// 重命名相关逻辑
const nameInputRef = ref()
const gridNameInputRef = ref()

const startRename = (row: any) => {
  // 先重置其他可能正在编辑的行
  list.value.forEach(item => {
    item.isEditing = false
  })
  
  row.isEditing = true
  row.editName = row.fileName
  
  nextTick(() => {
    // 尝试获取输入框焦点 (使用 ID 选择器)
    const input = document.getElementById('rename-input-' + row.id)
    if (input) {
      input.focus()
    }
  })
}

const confirmRename = async (row: any) => {
  if (!row.isEditing) return
  
  const newName = row.editName ? row.editName.trim() : ''
  
  // 如果名称没变或为空，取消编辑
  if (!newName || newName === row.fileName) {
    row.isEditing = false
    return
  }

  try {
    await MediaApi.updateFileAttributes(queryParams.groupId, {
      ids: [row.id],
      fileName: newName,
      showOnMap: row.showOnMap || false, // 保持原状或默认 false
      fileTags: row.fileTags || row.tags || [] // 改用 fileTags
    })
    
    message.success('重命名成功')
    row.fileName = newName
    row.isEditing = false
  } catch (err) {
    console.error('重命名失败', err)
    // 保持编辑状态以便重试，或者也可以关闭
    // row.isEditing = false 
  }
}

// 移动文件夹/文件相关
const moveDialogVisible = ref(false)
const moveTargetFolderId = ref<number | null>(null)
const movingFileIds = ref<number[]>([])
const folderTree = ref<any[]>([])

// 获取文件夹树
const getFolderTree = async (node?: any, resolve?: any) => {
  try {
    // 根节点加载 (id=0)
    const parentId = node ? node.data.id : 0
    const res = await MediaApi.getMediaFolderTree(queryParams.groupId, parentId)
    
    // 转换数据结构适配 el-tree (如果后端返回格式不一致)
    // 过滤掉非文件夹项，只显示目标文件夹
    const treeData = (res || [])
      .filter((item: any) => {
        let isFolder = item.folder === true || item.fileType === 1
        // 纠错逻辑：如果包含媒体后缀，则不视为文件夹
        if (isFolder && item.fileName && item.fileName.includes('.')) {
          const ext = item.fileName.substring(item.fileName.lastIndexOf('.')).toLowerCase()
          const mediaExts = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.mp4', '.mov', '.avi', '.wmv', '.mkv', '.mrk', '.nav', '.obs', '.rtk', '.bin', '.zip', '.rar', '.7z']
          if (mediaExts.includes(ext)) {
            isFolder = false
          }
        }
        return isFolder
      })
      .map((item: any) => ({
        id: item.id,
        fileName: item.fileName,
        isFolder: true,
        leaf: item.hasChildren === false
      }))

    if (resolve) {
      resolve(treeData)
    } else {
      folderTree.value = [{ id: 0, fileName: '全部文件', isFolder: true, children: [], leaf: false }]
      // 默认不展开根节点下的子节点，等待用户点击
    }
  } catch (err) {
    console.error('获取文件夹树失败', err)
    if (resolve) resolve([])
  }
}

const handleMove = async (row?: any) => {
  if (row) {
    movingFileIds.value = [row.id]
  } else {
    if (selectedIds.value.length === 0) {
      message.warning('请选择要移动的文件')
      return
    }
    movingFileIds.value = [...selectedIds.value]
  }
  
  await getFolderTree()
  moveDialogVisible.value = true
  moveTargetFolderId.value = null
}

const confirmMove = async () => {
  // moveTargetFolderId.value 为 null 时表示根目录 (parentId = 0)，允许移动到根目录
  const targetId = moveTargetFolderId.value === null ? 0 : moveTargetFolderId.value
  
  // 检查是否移动到自己所在的目录
  if (targetId === queryParams.parentId) {
     message.warning('文件已在该目录下')
     return
  }

  try {
    await MediaApi.moveFiles(queryParams.groupId, {
      ids: movingFileIds.value,
      parentId: targetId
    })
    message.success('移动成功')
    moveDialogVisible.value = false
    getList()
  } catch (err) {
    console.error('移动失败', err)
    message.error('移动失败，请重试')
  }
}

const handleTagsUpdated = () => {
  fetchGlobalFilters() // 刷新标签选项
  getList()
}

// 创建文件夹相关
const openCreateFolder = () => {
  ElMessageBox.prompt('请输入文件夹名称', '新建文件夹', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /^[^\\/:*?"<>|]+$/,
    inputErrorMessage: '文件夹名称不能包含特殊字符'
  }).then(async ({ value }) => {
    try {
      await MediaApi.createFolder(queryParams.groupId, {
        name: value, // 尝试将 fileName 改为 name
        fileName: value, // 保留 fileName 以防万一
        parentId: queryParams.parentId,
        fileType: 1
      })
      message.success('创建成功')
      getList()
    } catch (err) {
      console.error(err)
    }
  }).catch(() => {})
}

/** 初始化 **/
onMounted(async () => {
  // 从路由获取 groupId 或 workspaceId
  if (route.query.groupId) {
    queryParams.groupId = Number(route.query.groupId)
  } else if (route.query.workspaceId) {
    queryParams.groupId = Number(route.query.workspaceId)
  }
  
  await getIotUrl()
  await fetchGlobalFilters()
  getList()
  getStats()
})

defineExpose({
  hasFilterActive,
  handleJumpToParent
})
</script>

