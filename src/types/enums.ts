export enum ERouterName {
    ELEMENT = 'element',
    PROJECT = 'project',
    HOME = 'home',
    TSA = 'tsa',
    LAYER = 'layer',
    MEDIA = 'media',
    WAYLINE = 'wayline',
    LIVESTREAM = 'livestream',
    LIVING = 'living',
    WORKSPACE = 'workspace',
    MEMBERS = 'members',
    DEVICES = 'devices',
    TASK = 'task',
    CREATE_PLAN = 'create-plan',
    SELECT_PLAN = 'select-plan',
    FIRMWARES = 'firmwares',
    FLIGHT_AREA = 'flight-area',

    PILOT = 'pilot-login',
    PILOT_HOME = 'pilot-home',
    PILOT_MEDIA = 'pilot-media',
    PILOT_LIVESHARE = 'pilot-liveshare',
    PILOT_BIND = 'pilot-bind'
}

export enum EStorageKey {
    LANG_CODE = 'DJI_CREATE_VITE_H5_APP:lang_code',
    TEST_TOOLS_POSITION_STORAGE_KEY = 'DJI_CREATE_VITE_H5_APP:test_tools_position',
    SESSION_ID = 'DJI_CREATE_VITE_H5_APP:sess'
}

export enum EStatusValue {
    CONNECTED = 'Connected',
    DISCONNECT = 'Disconnect',
    LIVING = 'Living'
}

export enum ELiveStatusValue {
    DISCONNECT,
    CONNECTED,
    LIVING
}

export enum EComponentName {
    Thing = 'thing',
    Liveshare = 'liveshare',
    Api = 'api',
    Ws = 'ws',
    Map = 'map',
    Tsa = 'tsa',
    Media = 'media',
    Mission = 'mission'
}

export enum ELocalStorageKey {
    Username = 'username',
    WorkspaceId = 'workspace_id',
    Token = 'x-auth-token',
    PlatformName = 'platform_name',
    WorkspaceName = 'workspace_name',
    WorkspaceDesc = 'workspace_desc',
    Flag = 'flag',
    UserId = 'user_id',
    Device = 'device',
    GatewayOnline = 'gateway_online',
}

export enum EPhotoType {
    Original = 0,
    Preview = 1,
    Unknown = -1
}

export enum EDownloadOwner {
    Mine = 0,
    Others = 1,
    Unknown = -1
}

export enum EUserType {
    Web = 1,
    Pilot = 2,
}

export enum EBizCode {
    GatewayOsd = 'gateway_osd', // 网关osd
    DeviceOsd = 'device_osd', // 飞行器osd
    DockOsd = 'dock_osd', // 机场osd
    MapElementCreate = 'map_element_create',
    MapElementUpdate = 'map_element_update',
    MapElementDelete = 'map_element_delete',
    DeviceOnline = 'device_online',
    DeviceOffline = 'device_offline',
    DeviceHms = 'device_hms',

    // 机场任务
    FlightTaskProgress = 'flighttask_progress', // 机场任务执行进度
    FlightTaskMediaProgress = 'file_upload_callback', // 机场任务媒体上传进度
    FlightTaskMediaHighestPriority = 'highest_priority_upload_flighttask_media', // 机场任务媒体优先级上报

    // 设备指令
    DeviceReboot = 'device_reboot', // 机场重启
    DroneOpen = 'drone_open', // 飞行器开机
    DroneClose = 'drone_close', // 飞行器关机
    DeviceFormat = 'device_format', // 机场数据格式化
    DroneFormat = 'drone_format', // 飞行器数据格式化
    CoverOpen = 'cover_open', // 打开舱盖
    CoverClose = 'cover_close', // 关闭舱盖
    PutterOpen = 'putter_open', // 推杆展开
    PutterClose = 'putter_close', // 推杆闭合
    ChargeOpen = 'charge_open', // 打开充电
    ChargeClose = 'charge_close', // 关闭充电

    // 11.29 补充的命令
    AirConditionerModeSwitch = 'air_conditioner_mode_switch', // 空调模式切换
    AlarmStateSwitch = 'alarm_state_switch', // 报警状态切换
    RtkCalibration = 'rtk_calibration', // RTK校准 一键标定结果
    SdrWorkModeSwitch = 'sdr_workmode_switch', // SDR工作模式切换 增强图传开关
    BatteryStoreModeSwitch = 'battery_store_mode_switch', // 电池运行模式切换
    DroneBatteryModeSwitch = 'battery_maintenance_switch', // 电池保养状态切换  ？？ 啥意思
    SupplementLightClose = 'supplement_light_close', // 补充光灯关闭
    SupplementLightOpen = 'supplement_light_open', // 补充光灯打开

    // sim卡相关
    EsimOperatorSwitch = 'esim_operator_switch', // sim卡运营商切换
    EsimActivate = 'esim_activate', // eSIM 激活进度
    EsimDeactivate = 'esim_deactivate', // eSIM 和 SIM 切换

    // 设备升级
    DeviceUpgrade = 'ota_progress', // 设备升级

    // 设备日志
    DeviceLogUploadProgress = 'fileupload_progress', // 设备日志上传

    // 飞行指令消息
    ControlSourceChange = 'control_source_change', // 控制权更新
    FlyToPointProgress = 'fly_to_point_progress', // 飞向目标点
    TakeoffToPointProgress = 'takeoff_to_point_progress', // 一键起飞
    JoystickInvalidNotify = 'joystick_invalid_notify', // 设备端退出drc模式
    DrcStatusNotify = 'drc_status_notify', // 飞行控制模式状态

    // custom flight area
    FlightAreasSyncProgress = 'flight_areas_sync_progress',
    FlightAreasDroneLocation = 'flight_areas_drone_location',
    FlightAreasUpdate = 'flight_areas_update',
}

export enum EDeviceTypeName {
    Aircraft = 0,
    Gateway = 2,
    Dock = 3,
}

export enum EHmsLevel {
    NOTICE,
    CAUTION,
    WARN,
}

export enum EAirConditionerState {
    IDLE = 0, // 空闲模式(无制冷、制热、除湿等)
    COOLING = 1, // 制冷模式
    HEATING = 2, // 制热模式
    DEHUMIDIFYING = 3, // 除湿模式
    COOLING_EXIT = 4, // 制冷退出模式
    HEATING_EXIT = 5, // 制热退出模式
    DEHUMIDIFYING_EXIT = 6, // 除湿退出模式
    COOLING_PREPARE = 7, // 制冷准备模式
    HEATING_PREPARE = 8, // 制热准备模式
    DEHUMIDIFYING_PREPARE = 9, // 除湿准备模式
    FAN_COOLING_PREPARE = 10, // 风冷准备中
    FAN_COOLING = 11, // 风冷中
    FAN_COOLING_EXIT = 12, // 风冷退出中
    DEFOGGING_PREPARE = 13, // 除雾准备中
    DEFOGGING = 14, // 除雾中
    DEFOGGING_EXIT = 15, // 除雾退出中
}