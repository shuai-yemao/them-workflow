# 跨插件能力索引

> 维护在 THEM Workflow 插件内，供多轮对话复用。此索引是发现入口，不是运行时可用性证明。每次 Plan/Task 实际分配前，检查插件已安装/加载、Skill 路径存在且可读取；发现版本变化时先刷新本索引或记录当前来源。

索引核对日期：`2026-12-04`。them-delivery Skill 清单已按该插件当前 Skill map 同步（47 项）。来源版本需在下次实际分配时重新核验。

## 来源插件

| 插件目录 | 规范插件 ID | 记录版本 | 无版本时的回退 | 能力范围 |
|---|---|---:|---|---|
| `them-architecture` | `them-architecture` | `1.0.0` | 来源仓库 commit SHA | 软件分层/模块架构、Platform/Impl/Service/Vendor 设计与 MCU 固件实现 Skills |
| `them-delivery` | `them-delivery` | `1.0.0` | 来源仓库 commit SHA | 构建、链接、烧录、Git、发布、调试、串口/总线观测 Skills |
| `them-hardware` | `them-hardware` | `1.0.0` | 来源仓库 commit SHA | 芯片资料、资源检索、驱动手册、硬件方案、原理图和引脚分析 |
| `them-observability` | `mcu-workbench-observability` | `1.0.0` | 来源仓库 commit SHA | 运行时指标、日志/追踪和调试观测插件；当前未注册独立 Skills |
| `them-project-management` | `them-project-management` | `1.0.0` | 来源仓库 commit SHA | 项目规则、文档上下文、变更报告、项目初始化/脚手架、编码规范与需求文档 Skills |
| `them-verification` | `them-verification` | `1.0.0` | 来源仓库 commit SHA | 测试、质量门禁、静态分析、缺陷和内存分析、生产测试 Skills |

## Skill 能力清单

索引以每个插件 `plugin.json` 的版本为来源；执行前仍须打开对应 `SKILL.md` 核验当前存在和可用。

| Skill ID | 能力摘要 | 来源路径 | 插件版本 | 规范插件 ID |
|---|---|---|---:|---|
| `app-architecture` | 设计嵌入式 APP 的 main、Manager、Task、Logic、UI 与 Profile 边界和启动流程；App 只调 Service，不碰 HAL/Impl/Vendor（D8）。 | `them-architecture/skills/app-architecture/SKILL.md` | `1.0.0` | `them-architecture` |
| `impl_board` | Impl 落地：板级组合根——构造实例、注入 Ops、资源绑定（board_resource_config + board_bsp_register）。 | `them-architecture/skills/impl_board/SKILL.md` | `1.0.0` | `them-architecture` |
| `impl_bsp` | Impl 落地：器件 Driver 协议子层 + 同类 Driver Handle 机制子层（多实例/生命周期/缓存/重试），隔离 HAL/RTOS/板级绑定。 | `them-architecture/skills/impl_bsp/SKILL.md` | `1.0.0` | `them-architecture` |
| `impl_mcu` | Impl MCU：把 Platform MCU 能力绑定到具体 MCU、HAL/LL、CMSIS、SDK 和生成工程；支持同名 flat plat_* 实现与注入 Ops 两种 profile，不承载器件协议、业务策略或 RTOS 任务。 | `them-architecture/skills/impl_mcu/SKILL.md` | `1.0.0` | `them-architecture` |
| `impl_middleware` | Impl 中间件接入：默认提供 Platform 直接调用的 impl_xxx.c/.h Adapter；必要时拆出 Vendor Port，隔离 EasyLogger、RTT、FatFs、Crypto、LVGL 或通信 Vendor；绑定目标工程 05_Vend... | `them-architecture/skills/impl_middleware/SKILL.md` | `1.0.0` | `them-architecture` |
| `impl_os` | Impl 落地：具体 RTOS（尤其 FreeRTOS）或裸机的 impl_os_*() 后端实现、配置审查、调度诊断和迁移验收。用户提到 OSAL、任务/队列/同步、Timer、heap、FreeRTOSConfig、FromISR、tick、临界区或 RTOS... | `them-architecture/skills/impl_os/SKILL.md` | `1.0.0` | `them-architecture` |
| `platform_bsp` | Platform 纯定义：板级器件能力接口（board/display/touch/imu/storage/temp_humi…）与设备模型协议，零实现不绑芯片；当前不生成 BSP Wrapper。 | `them-architecture/skills/platform_bsp/SKILL.md` | `1.0.0` | `them-architecture` |
| `platform_common` | 基于目标工程真实文件设计和审查 Platform 公共类型、错误码、对象模型、直接生命周期回调、设备/服务注册管理器与版本查询；不绑定芯片、HAL、RTOS 或 Vendor。 | `them-architecture/skills/platform_common/SKILL.md` | `1.0.0` | `them-architecture` |
| `platform_mcu` | 面向嵌入式工程设计和审查 Platform MCU 能力契约；根据目标工程证据选择扁平逻辑资源 API 或对象/Ops API，保持公共接口不泄漏芯片、HAL、RTOS、Vendor 和外部器件协议。 | `them-architecture/skills/platform_mcu/SKILL.md` | `1.0.0` | `them-architecture` |
| `platform_middleware` | Platform 中间件 API：每个中间件默认只提供一个稳定公共头和固定后端实现；LVGL 以唯一 platform_gui.h 暴露契约，具体 API 由 Impl Adapter 落地，不绑定 Vendor/HAL/RTOS。 | `them-architecture/skills/platform_middleware/SKILL.md` | `1.0.0` | `them-architecture` |
| `platform_os` | Platform OS：定义不泄漏 RTOS 原生类型的 OS 能力契约，并根据目标工程证据识别直接后端或显式 Impl 桥接。用户提到 OSAL、任务/队列/同步/Timer/heap、公共句柄、超时单位、ISR 或 OS 分层时使用本 Skill。 | `them-architecture/skills/platform_os/SKILL.md` | `1.0.0` | `them-architecture` |
| `service_backlight` | Service 业务服务：亮度调节、自动亮度/超时策略（带业务策略，非驱动封装）。 | `them-architecture/skills/service_backlight/SKILL.md` | `1.0.0` | `them-architecture` |
| `service_battery` | Service 业务服务：电量计算、电压/充电状态、低电量告警策略（带业务策略，非驱动封装）。 | `them-architecture/skills/service_battery/SKILL.md` | `1.0.0` | `them-architecture` |
| `service_calendar` | Service 业务服务：时间管理、闹钟、日程策略（带业务策略，非驱动封装）。 | `them-architecture/skills/service_calendar/SKILL.md` | `1.0.0` | `them-architecture` |
| `service_diagnosis` | Service 业务服务：故障码管理、自检、诊断报告（带业务策略，非驱动封装）。 | `them-architecture/skills/service_diagnosis/SKILL.md` | `1.0.0` | `them-architecture` |
| `service_log` | Service 业务服务：分级日志与业务过滤策略（可选环形缓冲/导出），以 service 对象管理生命周期，非驱动或 Vendor 封装。 | `them-architecture/skills/service_log/SKILL.md` | `1.0.0` | `them-architecture` |
| `service_ota` | Service 业务服务：固件下载、校验、跳转、回滚策略（带业务策略，非驱动封装）。 | `them-architecture/skills/service_ota/SKILL.md` | `1.0.0` | `them-architecture` |
| `service_power` | Service 业务服务：待机/休眠/唤醒、功耗档位策略（带业务策略，非驱动封装）。 | `them-architecture/skills/service_power/SKILL.md` | `1.0.0` | `them-architecture` |
| `service_sensor` | Service 业务服务：多传感器汇聚、滤波、单位转换、上报策略（带业务策略，非驱动封装）。 | `them-architecture/skills/service_sensor/SKILL.md` | `1.0.0` | `them-architecture` |
| `service_storage` | Service 业务服务：参数存取、KV、分区管理、掉电安全（带业务策略，非驱动封装）。 | `them-architecture/skills/service_storage/SKILL.md` | `1.0.0` | `them-architecture` |
| `service_system` | Service 系统业务：Bootloader、低功耗、看门狗、固件安全和跨层系统能力（带业务策略）。 | `them-architecture/skills/service_system/SKILL.md` | `1.0.0` | `them-architecture` |
| `service_watchdog` | Service 业务服务：喂狗策略、任务存活监控、复位诊断（带业务策略，非驱动封装）。 | `them-architecture/skills/service_watchdog/SKILL.md` | `1.0.0` | `them-architecture` |
| `vendor_algorithm` | Vendor 算法底座：按需保留 Ring Buffer、FFT、DSP 及其他确定性算法实现与知识。 | `them-architecture/skills/vendor_algorithm/SKILL.md` | `1.0.0` | `them-architecture` |
| `vendor_fal` | Vendor 底座登记：FAL（Flash Abstraction Layer）源码与知识——分区表、Flash 设备 ops 注册、相对偏移寻址；当用户提到 FAL、flash 分区、分区表、fal_cfg.h、fal_partition_find、FlashD... | `them-architecture/skills/vendor_fal/SKILL.md` | `1.0.0` | `them-architecture` |
| `vendor_fatfs` | Vendor 底座登记：FatFs、SFUD、Flash 存储、磨损处理和文件系统源码与知识。 | `them-architecture/skills/vendor_fatfs/SKILL.md` | `1.0.0` | `them-architecture` |
| `vendor_flashdb` | Vendor 底座登记：FlashDB 嵌入式 KV/TS 数据库源码与知识，基于 FAL 分区提供掉电安全的键值与时序存储；当用户提到 FlashDB、KVDB、TSDB、fdb_kv_set、fdb_kv_get、blob 读写、掉电持久化、键值存储、时序存储... | `them-architecture/skills/vendor_flashdb/SKILL.md` | `1.0.0` | `them-architecture` |
| `vendor_letter_shell` | Vendor 底座登记：letter_shell 嵌入式串口命令行 shell 源码与知识，支持命令段导出、参数解析、历史、Tab 补全与变量导出；当用户提到 letter_shell、嵌入式 shell、命令行、SHELL_EXPORT_CMD、串口命令、she... | `them-architecture/skills/vendor_letter_shell/SKILL.md` | `1.0.0` | `them-architecture` |
| `vendor_lvgl` | Vendor 底座登记：按项目锁定的 LVGL 版本维护 GUI 源码底座与集成知识（显示/输入接入、OS 协作、运行时性能验证）。 | `them-architecture/skills/vendor_lvgl/SKILL.md` | `1.0.0` | `them-architecture` |
| `vendor_mcu` | Vendor MCU 能力底座：完整保留 STM32、AT32、ESP32 官方 SDK、生成工程、Startup/System、HAL/LL/CMSIS 与工程配置。 | `them-architecture/skills/vendor_mcu/SKILL.md` | `1.0.0` | `them-architecture` |
| `vendor_rtos` | Vendor RTOS 能力底座：完整保留项目选定的 FreeRTOS、RT-Thread 等 RTOS 源码、移植层、配置和版本证据。 | `them-architecture/skills/vendor_rtos/SKILL.md` | `1.0.0` | `them-architecture` |
| `vendor_stack` | Vendor 底座登记：MQTT、BLE、CAN、Modbus、WiFi、蜂窝、LoRa、GPS 和 USB 等通信协议栈源码与知识。 | `them-architecture/skills/vendor_stack/SKILL.md` | `1.0.0` | `them-architecture` |
| `vendor-minimal-firmware` | Create minimal MCU firmware projects only by copying and trimming official vendor example projects, SDK demos, EVTs, or bundled chip... | `them-architecture/skills/vendor-minimal-firmware/SKILL.md` | `1.0.0` | `them-architecture` |
| `git-repository-audit` | 识别仓库根、分支、worktree、工作区状态和子模块。 用户请求仓库状态审计时使用。 | `them-delivery/skills/git-repository-audit/SKILL.md` | `1.0.0` | `them-delivery` |
| `git-branch-worktree` | 检查和规划分支及 worktree 生命周期。 用户请求分支与 worktree 管理时使用。 | `them-delivery/skills/git-branch-worktree/SKILL.md` | `1.0.0` | `them-delivery` |
| `git-change-commit` | 审阅差异、精确选择暂存范围并准备提交。 用户请求变更审阅与提交时使用。 | `them-delivery/skills/git-change-commit/SKILL.md` | `1.0.0` | `them-delivery` |
| `git-integration` | 检查分支分叉、合并/变基风险和冲突线索。 用户请求分支集成时使用。 | `them-delivery/skills/git-integration/SKILL.md` | `1.0.0` | `them-delivery` |
| `git-remote-sync` | 检查远端配置、跟踪分支和本地已知同步差异。 用户请求远端同步时使用。 | `them-delivery/skills/git-remote-sync/SKILL.md` | `1.0.0` | `them-delivery` |
| `git-tags` | 审阅版本标签及其目标提交。 用户请求版本标签管理时使用。 | `them-delivery/skills/git-tags/SKILL.md` | `1.0.0` | `them-delivery` |
| `git-recovery` | 从 reflog 和仓库状态识别候选恢复点。 用户请求受控恢复时使用。 | `them-delivery/skills/git-recovery/SKILL.md` | `1.0.0` | `them-delivery` |
| `linker-layout-analysis` | 对照芯片内存、链接脚本与 map 分析区域和段布局。 用户请求内存布局分析时使用。 | `them-delivery/skills/linker-layout-analysis/SKILL.md` | `1.0.0` | `them-delivery` |
| `linker-script-authoring` | 依据明确约束设计或修改 GCC .ld、Keil .sct、IAR .icf。 用户请求链接脚本编写时使用。 | `them-delivery/skills/linker-script-authoring/SKILL.md` | `1.0.0` | `them-delivery` |
| `linker-error-diagnosis` | 分析链接日志及 map 线索，定位溢出、符号及段冲突。 用户请求链接错误诊断时使用。 | `them-delivery/skills/linker-error-diagnosis/SKILL.md` | `1.0.0` | `them-delivery` |
| `release-ota-package` | 从已验证固件生成或检查完整、差分及分片升级包。 用户请求OTA 包生成时使用。 | `them-delivery/skills/release-ota-package/SKILL.md` | `1.0.0` | `them-delivery` |
| `release-version-management` | 检查版本元数据、硬件兼容约束和升级/回退路径。 用户请求版本兼容管理时使用。 | `them-delivery/skills/release-version-management/SKILL.md` | `1.0.0` | `them-delivery` |
| `release-ota-architecture` | 设计下载、校验、切换、确认和回滚状态机。 用户请求OTA 架构设计时使用。 | `them-delivery/skills/release-ota-architecture/SKILL.md` | `1.0.0` | `them-delivery` |
| `release-ota-deployment` | 规划分组、灰度比例、健康门槛和暂停条件。 用户请求灰度部署计划时使用。 | `them-delivery/skills/release-ota-deployment/SKILL.md` | `1.0.0` | `them-delivery` |
| `release-ota-recovery` | 定义回滚路径并检查 OTA 故障恢复测试覆盖。 用户请求失败恢复验收时使用。 | `them-delivery/skills/release-ota-recovery/SKILL.md` | `1.0.0` | `them-delivery` |
| `build-preflight` | 在执行嵌入式构建前识别工程类型、工具链、配置入口和缺失前置条件，并选择合适的构建 Skill 时使用。 | `them-delivery/skills/build-preflight/SKILL.md` | `1.0.0` | `them-delivery` |
| `build-failure-diagnosis` | 分析嵌入式工程配置、编译或链接失败，定位首个有效根因并形成可复现诊断记录时使用。 | `them-delivery/skills/build-failure-diagnosis/SKILL.md` | `1.0.0` | `them-delivery` |
| `build-cmake` | 当需要配置或构建基于 CMake 的嵌入式固件工程，调用自带脚本执行构建并定位固件产物时使用。 | `them-delivery/skills/build-cmake/SKILL.md` | `1.0.0` | `them-delivery` |
| `build-iar` | 当需要通过 IAR Embedded Workbench 命令行编译嵌入式工程，调用自带脚本解析工程文件、执行构建并定位固件产物时使用。 | `them-delivery/skills/build-iar/SKILL.md` | `1.0.0` | `them-delivery` |
| `build-idf` | 当需要配置或构建基于 ESP-IDF 的固件工程，调用自带脚本执行 idf.py build 并定位固件产物时使用。 | `them-delivery/skills/build-idf/SKILL.md` | `1.0.0` | `them-delivery` |
| `build-keil` | 当需要通过 Keil MDK 命令行编译嵌入式工程，调用自带脚本解析工程文件、执行构建并定位固件产物时使用。 | `them-delivery/skills/build-keil/SKILL.md` | `1.0.0` | `them-delivery` |
| `build-makefile` | 当需要编译基于裸 Makefile 的嵌入式固件工程（无 CMake/IDE），调用自带脚本解析 Makefile、执行 make 并定位固件产物时使用。 | `them-delivery/skills/build-makefile/SKILL.md` | `1.0.0` | `them-delivery` |
| `build-platformio` | 当需要通过 PlatformIO 命令行编译嵌入式工程，调用自带脚本解析环境配置、执行构建并定位固件产物时使用。 | `them-delivery/skills/build-platformio/SKILL.md` | `1.0.0` | `them-delivery` |
| `flash-preflight` | 在固件烧录前核对目标芯片、固件格式、探针、接口、供电和写入参数，并判断是否具备安全执行条件时使用。 | `them-delivery/skills/flash-preflight/SKILL.md` | `1.0.0` | `them-delivery` |
| `flash-batch` | 规划或执行多台设备的批量/量产烧录，管理设备队列、单台结果、失败重试和汇总记录时使用。 | `them-delivery/skills/flash-batch/SKILL.md` | `1.0.0` | `them-delivery` |
| `flash-algorithm` | 为外部 Flash 或特殊存储器准备、审查和验证下载算法及器件/目标配置时使用。 | `them-delivery/skills/flash-algorithm/SKILL.md` | `1.0.0` | `them-delivery` |
| `flash-idf` | 当需要通过 ESP-IDF 工具链烧录固件到 ESP32 系列芯片，或启动调试会话时使用。 | `them-delivery/skills/flash-idf/SKILL.md` | `1.0.0` | `them-delivery` |
| `flash-jlink` | 当需要使用 SEGGER J-Link 探针烧录固件，或启动 RTT 日志捕获时使用。 | `them-delivery/skills/flash-jlink/SKILL.md` | `1.0.0` | `them-delivery` |
| `flash-keil` | 当需要通过 Keil MDK 内置调试器烧录固件到目标板时使用，利用工程中已配置的调试器和 Flash 算法执行下载。 | `them-delivery/skills/flash-keil/SKILL.md` | `1.0.0` | `them-delivery` |
| `flash-openocd` | 当需要使用已探测或显式指定的产物与探针配置，调用自带脚本通过 OpenOCD 烧录嵌入式固件时使用。 | `them-delivery/skills/flash-openocd/SKILL.md` | `1.0.0` | `them-delivery` |
| `flash-platformio` | 当需要通过 PlatformIO 烧录固件到目标板时使用，利用 platformio.ini 中的上传配置自动完成烧录。 | `them-delivery/skills/flash-platformio/SKILL.md` | `1.0.0` | `them-delivery` |
| `embedded-build-flash-debug` | Build, flash, and debug an embedded firmware project through local entry scripts (build.ps1/.sh, flash.ps1/.sh, debug.ps1/.sh, plus OpenOCD/J-Link/ST-LINK/pyOCD/GDB command files). Two modes: (1) Quick Run — when the user says 编译/build/编一下, 烧录/flash/下载/烧一下, 调试/debug/调一下, or invokes the skill with such a keyword, find and execute the matching script in scripts/ immediately; if no script exists, fall through to (2) Generate — create new build/flash/debug entry scripts for an existing project. Use when creating, reviewing, repairing, or running local build/flash/debug entry scripts. Not for pure toolchain/MCU selection advice, and not for generating a complete project scaffold. | `them-delivery/skills/embedded-build-flash-debug/SKILL.md` | `1.0.0` | `them-delivery` |
| `debug-triage` | 根据嵌入式故障现象和现有证据，选择日志观测、在线调试、静态质量检查或项目验证路径时使用。 | `them-delivery/skills/debug-triage/SKILL.md` | `1.0.0` | `them-delivery` |
| `debug-evidence-diagnosis` | 汇集并分析嵌入式崩溃、HardFault、死锁或栈异常的符号、寄存器、栈和运行日志证据，建立可复现根因结论时使用。 | `them-delivery/skills/debug-evidence-diagnosis/SKILL.md` | `1.0.0` | `them-delivery` |
| `runtime-log-integrity` | 配置并审查嵌入式运行日志的时间戳、采集过滤、缓冲容量、丢包和溢出证据，确保日志可用于时序分析时使用。 | `them-delivery/skills/runtime-log-integrity/SKILL.md` | `1.0.0` | `them-delivery` |
| `runtime-task-tracing` | 配置或分析嵌入式 RTOS 任务、中断和调度时序追踪，定位阻塞、抢占、延迟及实时性问题时使用。 | `them-delivery/skills/runtime-task-tracing/SKILL.md` | `1.0.0` | `them-delivery` |
| `debug-gdb-openocd` | 当需要通过 OpenOCD 启动或附着 GDB 会话，调用自带脚本完成固件下载、在线调试或崩溃现场检查时使用。 | `them-delivery/skills/debug-gdb-openocd/SKILL.md` | `1.0.0` | `them-delivery` |
| `debug-jlink` | 当需要通过 J-Link GDB Server 启动或附着 GDB 会话，完成固件下载、在线调试或崩溃现场检查时使用。 | `them-delivery/skills/debug-jlink/SKILL.md` | `1.0.0` | `them-delivery` |
| `debug-platformio` | 当需要通过 PlatformIO 内置调试功能对目标板进行 GDB 调试时使用，支持下载暂停、附加和崩溃现场分析。 | `them-delivery/skills/debug-platformio/SKILL.md` | `1.0.0` | `them-delivery` |
| `logic-analyzer` | 当需要用 Saleae 逻辑分析仪在线采集数字波形并解码 I2C/SPI/UART/CAN 时使用，通过 Logic 2 自动化服务驱动硬件采集、添加协议解码器并导出数据。 | `them-delivery/skills/logic-analyzer/SKILL.md` | `1.0.0` | `them-delivery` |
| `rtos-debug` | 当需要进行 FreeRTOS/RT-Thread/Zephyr 的线程感知调试，查看任务列表、栈水位或死锁检测时使用。 | `them-delivery/skills/rtos-debug/SKILL.md` | `1.0.0` | `them-delivery` |
| `serial-monitor` | 当需要识别正确串口、调用自带脚本抓取日志，并分析嵌入式固件运行状态时使用。 | `them-delivery/skills/serial-monitor/SKILL.md` | `1.0.0` | `them-delivery` |
| `serial-shell` | 当需要通过串口与嵌入式设备建立交互式 Shell 会话、执行单条命令或批量脚本时使用。 | `them-delivery/skills/serial-shell/SKILL.md` | `1.0.0` | `them-delivery` |
| `can-debug` | 当需要调试 CAN 总线通信时使用，支持通过 USB-CAN 适配器监听、发送 CAN 帧和扫描节点。 | `them-delivery/skills/can-debug/SKILL.md` | `1.0.0` | `them-delivery` |
| `modbus-debug` | 当需要调试 Modbus RTU（串口）或 Modbus TCP（网络）设备通信时使用，支持寄存器读写、从站扫描和持续监控。 | `them-delivery/skills/modbus-debug/SKILL.md` | `1.0.0` | `them-delivery` |
| `visa-debug` | 当需要调试 GPIB/USB/TCP/Serial VISA 仪器通信时使用，支持 SCPI 命令收发、波形捕获、截图和持续监控。 | `them-delivery/skills/visa-debug/SKILL.md` | `1.0.0` | `them-delivery` |
| `embed-ai-tool` | 嵌入式开发技能集的总控入口。负责两类任务：(1) 用户请求安装本仓库 skill 时，引导选择全部或按需安装；(2) 用户发出模糊指令（如"烧录"、"编译"、"调试"）且无法自动判断应使用哪个具体 skill 时，列出同分类下的候选 skill 供用户选择。 | `them-delivery/skills/embed-ai-tool/SKILL.md` | `1.0.0` | `them-delivery` |
| `chip-driver-manual` | >- | `them-hardware/skills/chip-driver-manual/SKILL.md` | `1.0.0` | `them-hardware` |
| `chip-resource-finder` | Find, verify, and organize embedded chip development resources from a chip model or chip family. Use when the user asks for datashee... | `them-hardware/skills/chip-resource-finder/SKILL.md` | `1.0.0` | `them-hardware` |
| `parsed-chip-datasheet` | >- | `them-hardware/skills/parsed-chip-datasheet/SKILL.md` | `1.0.0` | `them-hardware` |
| `prd-to-hardware-solution` | >- | `them-hardware/skills/prd-to-hardware-solution/SKILL.md` | `1.0.0` | `them-hardware` |
| `schematic-pinmap-analyzer` | 分析嵌入式硬件原理图 PDF、原理图截图、图片或导出的电路图，并输出用于嵌入式软件开发的功能引脚文件。适用于需要从原理图中提取电源架构、MCU 型号与资源、时钟/复位/启动/下载调试电路、完整 MCU IO 分配、外设驱动逻辑、输入输出电平、默认状态、驱动方式和写... | `them-hardware/skills/schematic-pinmap-analyzer/SKILL.md` | `1.0.0` | `them-hardware` |
| `embedded-architecture-planner` | / | `them-project-management/skills/embedded-architecture-planner/SKILL.md` | `1.0.0` | `them-project-management` |
| `embedded-change-report` | >- | `them-project-management/skills/embedded-change-report/SKILL.md` | `1.0.0` | `them-project-management` |
| `embedded-coding-standard` | >- | `them-project-management/skills/embedded-coding-standard/SKILL.md` | `1.0.0` | `them-project-management` |
| `embedded-llm-guardrails` | 用于在已有嵌入式产品、单片机、RTOS、驱动、板级工程中使用 LLM 辅助开发时建立安全边界。适用于防止误改启动文件、BSP、外设驱动、主循环、ISR、已上板验证代码，并强制采用项目边界配置、修改前确认、最小可验证补丁和硬件验证闭环。 | `them-project-management/skills/embedded-llm-guardrails/SKILL.md` | `1.0.0` | `them-project-management` |
| `embedded-minimal-project-builder` | >- | `them-project-management/skills/embedded-minimal-project-builder/SKILL.md` | `1.0.0` | `them-project-management` |
| `embedded-prd-to-logic` | >- | `them-project-management/skills/embedded-prd-to-logic/SKILL.md` | `1.0.0` | `them-project-management` |
| `embedded-project-intake` | >- | `them-project-management/skills/embedded-project-intake/SKILL.md` | `1.0.0` | `them-project-management` |
| `embedded-project-scaffold` | >- | `them-project-management/skills/embedded-project-scaffold/SKILL.md` | `1.0.0` | `them-project-management` |
| `embedded-team-sync` | >- | `them-project-management/skills/embedded-team-sync/SKILL.md` | `1.0.0` | `them-project-management` |
| `market-mrd-analyst` | 把产品想法、创业方向、功能概念或业务机会通过闸门式流程转换成市场需求文档（MRD）。先做 intake gate 确认产品边界、起步人群、地区、场景和资源约束，再做 discovery、market brief、证据实时性检查、机会点对齐、red-team，最后才... | `them-project-management/skills/market-mrd-analyst/SKILL.md` | `1.0.0` | `them-project-management` |
| `mrd-to-prd` | >- | `them-project-management/skills/mrd-to-prd/SKILL.md` | `1.0.0` | `them-project-management` |
| `workflow-document-context` | 管理嵌入式项目中由多个需求和多个对话产生的 README、文档索引、上下文快照、版本关系和交接状态。当用户提到项目文档过多、README 分层说明、多个对话上下文污染、文档登记、文档漂移、会话交接、文档归档或需要为下一个 Workflow 阶段生成最小上下文时使用... | `them-project-management/skills/workflow-document-context/SKILL.md` | `1.0.0` | `them-project-management` |
| `embedded-bug-hunter` | >- | `them-verification/skills/embedded-bug-hunter/SKILL.md` | `1.0.0` | `them-verification` |
| `embedded-production-test-tool` | >- | `them-verification/skills/embedded-production-test-tool/SKILL.md` | `1.0.0` | `them-verification` |
| `embedded-unit-test-generator` | >- | `them-verification/skills/embedded-unit-test-generator/SKILL.md` | `1.0.0` | `them-verification` |
| `memory-analysis` | 当需要解析 .map 文件或 ELF 获取固件内存使用报告、符号大小排名或版本对比时使用。 | `them-verification/skills/memory-analysis/SKILL.md` | `1.0.0` | `them-verification` |
| `static-analysis` | 当需要对嵌入式 C/C++ 代码运行 cppcheck、clang-tidy 或 GCC analyzer 静态分析，或进行 MISRA-C 合规检查时使用。 | `them-verification/skills/static-analysis/SKILL.md` | `1.0.0` | `them-verification` |
| `tools-quality` | 负责嵌入式项目的代码质量检查与最终质量出口：必要注释、公开 API Doxygen、格式检查、代码审查、Cppcheck、MISRA 和静态质量报告。支持 advisory 阶段检查与 final-gate 最终门禁；项目级验证、Map/RAM/ROM/栈分析与 ... | `them-verification/skills/tools-quality/SKILL.md` | `1.0.0` | `them-verification` |
| `tools-verification` | 负责嵌入式项目级验证：链接 Map 文件、Flash/RAM/ROM/栈占用分析、Unity/Fake 主机测试、测试矩阵和静态/构建/目标板证据编排。代码注释、格式、Cppcheck、MISRA 和代码审查交给 tools-quality。 | `them-verification/skills/tools-verification/SKILL.md` | `1.0.0` | `them-verification` |

## 执行前核验与分配记录

Plan 与 Task 至少记录：

```text
plugin_id: <canonical ID>
plugin_version: <installed version, or null>
source_commit: <required if plugin_version is absent>
skill_id: <canonical Skill ID>
skill_path: <currently readable path>
availability: <verified | unavailable>
checked_at: <ISO-8601 timestamp with timezone>
capability_fit: <why this Skill matches the task>
```

插件/Skill 不可用或来源无法确认时，不得虚构已分配；改由当前可用能力承担或将任务标记阻塞，并说明缺口。索引版本变化时记录新来源版本和核对日期，不保存整份 Skill 内容副本。
