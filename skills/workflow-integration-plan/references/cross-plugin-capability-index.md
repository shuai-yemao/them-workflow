# 跨插件能力索引

> 维护在 THEM Workflow 插件内，供多轮对话复用。此索引是发现入口，不是运行时可用性证明。每次 Plan/Task 实际分配前，检查插件已安装/加载、Skill 路径存在且可读取；发现版本变化时先刷新本索引或记录当前来源。

索引核对日期：`2026-12-24`。六个 THEM 插件的 Skill 清单已按各仓当前 Skill map 同步。来源版本需在下次实际分配时重新核验。

## 来源插件

| 插件目录 | 规范插件 ID | 记录版本 | 无版本时的回退 | 能力范围 |
|---|---|---:|---|---|
| `them-architecture` | `them-architecture` | `1.1.1` | 来源仓库 commit SHA | 软件分层/模块架构、Platform/Impl/Service/Vendor 设计、MCU 固件实现、固件脚手架与架构规划 Skills |
| `them-delivery` | `them-delivery` | `1.1.1` | 来源仓库 commit SHA | 构建、链接、烧录、调试、串口/总线观测 Skills |
| `them-hardware` | `them-hardware` | `1.1.1` | 来源仓库 commit SHA | 芯片资料、资源检索、驱动手册、硬件方案、原理图和引脚分析 |
| `them-project-management` | `them-project-management` | `1.1.1` | 来源仓库 commit SHA | 项目规则、文档治理、变更报告、项目初始化、编码规范、需求文档与 Git 仓库操作 Skills |
| `them-verification` | `them-verification` | `1.1.1` | 来源仓库 commit SHA | 测试、质量门禁、静态分析、缺陷和内存分析、生产测试 Skills |
| `them-workflow` | `them-workflow` | `2.3.2` | 来源仓库 commit SHA | 需求路由、澄清、审查门禁、规划、任务拆解、执行、终审与验收反馈 Skills |

## Skill 能力清单

索引以每个插件 `plugin.json` 的版本为来源；执行前仍须打开对应 `SKILL.md` 核验当前存在和可用。

| Skill ID | 能力摘要 | 来源路径 | 插件版本 | 规范插件 ID |
|---|---|---|---:|---|
| `app-architecture` | 设计嵌入式 APP 的 main、Manager、Task、Logic、UI 与 Profile 边界和启动流程；App 只调 Service，不碰 HAL/Impl/Vendor（D8）。 | `them-architecture/skills/app-architecture/SKILL.md` | `1.1.1` | `them-architecture` |
| `platform_mcu` | 面向嵌入式工程设计和审查 Platform MCU 能力契约；根据目标工程证据选择扁平逻辑资源 API 或对象/Ops API，保持公共接口不泄漏芯片、HAL、RTOS、Vendor 和外部器件协议。 | `them-architecture/skills/platform_mcu/SKILL.md` | `1.1.1` | `them-architecture` |
| `platform_os` | Platform OS：定义不泄漏 RTOS 原生类型的 OS 能力契约，并根据目标工程证据识别直接后端或显式 Impl 桥接。用户提到 OSAL、任务/队列/同步/Timer/heap、公共句柄、超时单位、ISR 或 OS 分层时使用本 Skill。 | `them-architecture/skills/platform_os/SKILL.md` | `1.1.1` | `them-architecture` |
| `platform_bsp` | Platform 纯定义：板级器件能力接口（board/display/touch/imu/storage/temp_humi…）与设备模型协议，零实现不绑芯片；当前不生成 BSP Wrapper。 | `them-architecture/skills/platform_bsp/SKILL.md` | `1.1.1` | `them-architecture` |
| `platform_common` | 基于目标工程真实文件设计和审查 Platform 公共类型、错误码、对象模型、直接生命周期回调、设备/服务注册管理器与版本查询；不绑定芯片、HAL、RTOS 或 Vendor。 | `them-architecture/skills/platform_common/SKILL.md` | `1.1.1` | `them-architecture` |
| `platform_middleware` | Platform 中间件 API：每个中间件默认只提供一个稳定公共头和固定后端实现；LVGL 以唯一 platform_gui.h 暴露契约，具体 API 由 Impl Adapter 落地，不绑定 Vendor/HAL/RTOS。 | `them-architecture/skills/platform_middleware/SKILL.md` | `1.1.1` | `them-architecture` |
| `impl_os` | Impl 落地：具体 RTOS（尤其 FreeRTOS）或裸机的 impl_os_*() 后端实现、配置审查、调度诊断和迁移验收。用户提到 OSAL、任务/队列/同步、Timer、heap、FreeRTOSConfig、FromISR、tick、临界区或 RTOS Port 时使用本 Skill。 | `them-architecture/skills/impl_os/SKILL.md` | `1.1.1` | `them-architecture` |
| `impl_mcu` | Impl MCU：把 Platform MCU 能力绑定到具体 MCU、HAL/LL、CMSIS、SDK 和生成工程；支持同名 flat `plat_*` 实现与注入 Ops 两种 profile，不承载器件协议、业务策略或 RTOS 任务。 | `them-architecture/skills/impl_mcu/SKILL.md` | `1.1.1` | `them-architecture` |
| `impl_board` | Impl 落地：板级组合根——构造实例、注入 Ops、资源绑定（board_resource_config + board_bsp_register）。 | `them-architecture/skills/impl_board/SKILL.md` | `1.1.1` | `them-architecture` |
| `impl_bsp` | Impl 落地：器件 Driver 协议子层 + 同类 Driver Handle 机制子层（多实例/生命周期/缓存/重试），隔离 HAL/RTOS/板级绑定。 | `them-architecture/skills/impl_bsp/SKILL.md` | `1.1.1` | `them-architecture` |
| `impl_middleware` | Impl 中间件接入：默认提供 Platform 直接调用的 impl_xxx.c/.h Adapter；必要时拆出 Vendor Port，隔离 EasyLogger、RTT、FatFs、Crypto、LVGL 或通信 Vendor；绑定目标工程 05_Vendor 中按需保留的中间件/算法内容。 | `them-architecture/skills/impl_middleware/SKILL.md` | `1.1.1` | `them-architecture` |
| `service_system` | Service 系统业务：Bootloader、低功耗、看门狗、固件安全和跨层系统能力（带业务策略）。 | `them-architecture/skills/service_system/SKILL.md` | `1.1.1` | `them-architecture` |
| `service_battery` | Service 业务服务：电量计算、电压/充电状态、低电量告警策略（带业务策略，非驱动封装）。 | `them-architecture/skills/service_battery/SKILL.md` | `1.1.1` | `them-architecture` |
| `service_backlight` | Service 业务服务：亮度调节、自动亮度/超时策略（带业务策略，非驱动封装）。 | `them-architecture/skills/service_backlight/SKILL.md` | `1.1.1` | `them-architecture` |
| `service_calendar` | Service 业务服务：时间管理、闹钟、日程策略（带业务策略，非驱动封装）。 | `them-architecture/skills/service_calendar/SKILL.md` | `1.1.1` | `them-architecture` |
| `service_diagnosis` | Service 业务服务：故障码管理、自检、诊断报告（带业务策略，非驱动封装）。 | `them-architecture/skills/service_diagnosis/SKILL.md` | `1.1.1` | `them-architecture` |
| `service_log` | Service 业务服务：分级日志与业务过滤策略（可选环形缓冲/导出），以 service 对象管理生命周期，非驱动或 Vendor 封装。 | `them-architecture/skills/service_log/SKILL.md` | `1.1.1` | `them-architecture` |
| `service_ota` | Service 业务服务：固件下载、校验、跳转、回滚策略（带业务策略，非驱动封装）。 | `them-architecture/skills/service_ota/SKILL.md` | `1.1.1` | `them-architecture` |
| `service_power` | Service 业务服务：待机/休眠/唤醒、功耗档位策略（带业务策略，非驱动封装）。 | `them-architecture/skills/service_power/SKILL.md` | `1.1.1` | `them-architecture` |
| `service_sensor` | Service 业务服务：多传感器汇聚、滤波、单位转换、上报策略（带业务策略，非驱动封装）。 | `them-architecture/skills/service_sensor/SKILL.md` | `1.1.1` | `them-architecture` |
| `service_storage` | Service 业务服务：参数存取、KV、分区管理、掉电安全（带业务策略，非驱动封装）。 | `them-architecture/skills/service_storage/SKILL.md` | `1.1.1` | `them-architecture` |
| `service_watchdog` | Service 业务服务：喂狗策略、任务存活监控、复位诊断（带业务策略，非驱动封装）。 | `them-architecture/skills/service_watchdog/SKILL.md` | `1.1.1` | `them-architecture` |
| `vendor_mcu` | Vendor MCU 能力底座：完整保留 STM32、AT32、ESP32 官方 SDK、生成工程、Startup/System、HAL/LL/CMSIS 与工程配置。 | `them-architecture/skills/vendor_mcu/SKILL.md` | `1.1.1` | `them-architecture` |
| `vendor_rtos` | Vendor RTOS 能力底座：完整保留项目选定的 FreeRTOS、RT-Thread 等 RTOS 源码、移植层、配置和版本证据。 | `them-architecture/skills/vendor_rtos/SKILL.md` | `1.1.1` | `them-architecture` |
| `vendor_lvgl` | Vendor 底座登记：按项目锁定的 LVGL 版本维护 GUI 源码底座与集成知识（显示/输入接入、OS 协作、运行时性能验证）。 | `them-architecture/skills/vendor_lvgl/SKILL.md` | `1.1.1` | `them-architecture` |
| `vendor_stack` | Vendor 底座登记：MQTT、BLE、CAN、Modbus、WiFi、蜂窝、LoRa、GPS 和 USB 等通信协议栈源码与知识。 | `them-architecture/skills/vendor_stack/SKILL.md` | `1.1.1` | `them-architecture` |
| `vendor_fatfs` | Vendor 底座登记：FatFs、SFUD、Flash 存储、磨损处理和文件系统源码与知识。 | `them-architecture/skills/vendor_fatfs/SKILL.md` | `1.1.1` | `them-architecture` |
| `vendor_fal` | Vendor 底座登记：FAL（Flash Abstraction Layer）源码与知识——分区表、Flash 设备 ops 注册、相对偏移寻址；当用户提到 FAL、flash 分区、分区表、fal_cfg.h、fal_partition_find、FlashDB/FatFs 底层分区、Flash 抽象层时使用。 | `them-architecture/skills/vendor_fal/SKILL.md` | `1.1.1` | `them-architecture` |
| `vendor_flashdb` | Vendor 底座登记：FlashDB 嵌入式 KV/TS 数据库源码与知识，基于 FAL 分区提供掉电安全的键值与时序存储；当用户提到 FlashDB、KVDB、TSDB、fdb_kv_set、fdb_kv_get、blob 读写、掉电持久化、键值存储、时序存储、Flash 数据库时使用。 | `them-architecture/skills/vendor_flashdb/SKILL.md` | `1.1.1` | `them-architecture` |
| `vendor_letter_shell` | Vendor 底座登记：letter_shell 嵌入式串口命令行 shell 源码与知识，支持命令段导出、参数解析、历史、Tab 补全与变量导出；当用户提到 letter_shell、嵌入式 shell、命令行、SHELL_EXPORT_CMD、串口命令、shellPrint、串口调试命令时使用。 | `them-architecture/skills/vendor_letter_shell/SKILL.md` | `1.1.1` | `them-architecture` |
| `vendor_algorithm` | Vendor 算法底座：按需保留 Ring Buffer、FFT、DSP 及其他确定性算法实现与知识。 | `them-architecture/skills/vendor_algorithm/SKILL.md` | `1.1.1` | `them-architecture` |
| `vendor-minimal-firmware` | Create minimal MCU firmware projects only by copying and trimming official vendor example projects, SDK demos, EVTs, or bundled chip-company source trees. Us... | `them-architecture/skills/vendor-minimal-firmware/SKILL.md` | `1.1.1` | `them-architecture` |
| `embedded-architecture-planner` | Design and refactor embedded/MCU firmware software architecture from user requirements and existing project code. Use when Codex needs to analyze STM32, ESP3... | `them-architecture/skills/embedded-architecture-planner/SKILL.md` | `1.1.1` | `them-architecture` |
| `embedded-project-scaffold` | 基于厂商 datasheet、reference manual、SDK 示例、板级原理图、启动文件、链接脚本、HAL/LL 驱动、寄存器头文件和工具链说明，构建最小嵌入式固件项目脚手架。用于 Codex 需要为 MCU、RTOS、bare-metal、bootloader、外设 bring-up、传感器/IC 驱... | `them-architecture/skills/embedded-project-scaffold/SKILL.md` | `1.1.1` | `them-architecture` |
| `linker-layout-analysis` | 对照芯片内存、链接脚本与 map 分析区域和段布局。 用户请求内存布局分析时使用。 | `them-delivery/skills/linker-layout-analysis/SKILL.md` | `1.1.1` | `them-delivery` |
| `linker-script-authoring` | 依据明确约束设计或修改 GCC .ld、Keil .sct、IAR .icf。 用户请求链接脚本编写时使用。 | `them-delivery/skills/linker-script-authoring/SKILL.md` | `1.1.1` | `them-delivery` |
| `linker-error-diagnosis` | 分析链接日志及 map 线索，定位溢出、符号及段冲突。 用户请求链接错误诊断时使用。 | `them-delivery/skills/linker-error-diagnosis/SKILL.md` | `1.1.1` | `them-delivery` |
| `build-preflight` | 在执行嵌入式构建前识别工程类型、工具链、配置入口和缺失前置条件，并选择合适的构建 Skill 时使用。 | `them-delivery/skills/build-preflight/SKILL.md` | `1.1.1` | `them-delivery` |
| `build-failure-diagnosis` | 分析嵌入式工程配置、编译或链接失败，定位首个有效根因并形成可复现诊断记录时使用。 | `them-delivery/skills/build-failure-diagnosis/SKILL.md` | `1.1.1` | `them-delivery` |
| `build-cmake` | 当需要配置或构建基于 CMake 的嵌入式固件工程，调用自带脚本执行构建并定位固件产物时使用。 | `them-delivery/skills/build-cmake/SKILL.md` | `1.1.1` | `them-delivery` |
| `build-iar` | 当需要通过 IAR Embedded Workbench 命令行编译嵌入式工程，调用自带脚本解析工程文件、执行构建并定位固件产物时使用。 | `them-delivery/skills/build-iar/SKILL.md` | `1.1.1` | `them-delivery` |
| `build-idf` | 当需要配置或构建基于 ESP-IDF 的固件工程，调用自带脚本执行 idf.py build 并定位固件产物时使用。 | `them-delivery/skills/build-idf/SKILL.md` | `1.1.1` | `them-delivery` |
| `build-keil` | 当需要通过 Keil MDK 命令行编译嵌入式工程，调用自带脚本解析工程文件、执行构建并定位固件产物时使用。 | `them-delivery/skills/build-keil/SKILL.md` | `1.1.1` | `them-delivery` |
| `build-makefile` | 当需要编译基于裸 Makefile 的嵌入式固件工程（无 CMake/IDE），调用自带脚本解析 Makefile、执行 make 并定位固件产物时使用。 | `them-delivery/skills/build-makefile/SKILL.md` | `1.1.1` | `them-delivery` |
| `build-platformio` | 当需要通过 PlatformIO 命令行编译嵌入式工程，调用自带脚本解析环境配置、执行构建并定位固件产物时使用。 | `them-delivery/skills/build-platformio/SKILL.md` | `1.1.1` | `them-delivery` |
| `flash-preflight` | 在固件烧录前核对目标芯片、固件格式、探针、接口、供电和写入参数，并判断是否具备安全执行条件时使用。 | `them-delivery/skills/flash-preflight/SKILL.md` | `1.1.1` | `them-delivery` |
| `flash-batch` | 规划或执行多台设备的批量/量产烧录，管理设备队列、单台结果、失败重试和汇总记录时使用。 | `them-delivery/skills/flash-batch/SKILL.md` | `1.1.1` | `them-delivery` |
| `flash-algorithm` | 为外部 Flash 或特殊存储器准备、审查和验证下载算法及器件/目标配置时使用。 | `them-delivery/skills/flash-algorithm/SKILL.md` | `1.1.1` | `them-delivery` |
| `flash-idf` | 当需要通过 ESP-IDF 工具链烧录固件到 ESP32 系列芯片，或启动调试会话时使用。 | `them-delivery/skills/flash-idf/SKILL.md` | `1.1.1` | `them-delivery` |
| `flash-jlink` | 当需要使用 SEGGER J-Link 探针烧录固件，或启动 RTT 日志捕获时使用。 | `them-delivery/skills/flash-jlink/SKILL.md` | `1.1.1` | `them-delivery` |
| `flash-keil` | 当需要通过 Keil MDK 内置调试器烧录固件到目标板时使用，利用工程中已配置的调试器和 Flash 算法执行下载。 | `them-delivery/skills/flash-keil/SKILL.md` | `1.1.1` | `them-delivery` |
| `flash-openocd` | 当需要使用已探测或显式指定的产物与探针配置，调用自带脚本通过 OpenOCD 烧录嵌入式固件时使用。 | `them-delivery/skills/flash-openocd/SKILL.md` | `1.1.1` | `them-delivery` |
| `flash-platformio` | 当需要通过 PlatformIO 烧录固件到目标板时使用，利用 platformio.ini 中的上传配置自动完成烧录。 | `them-delivery/skills/flash-platformio/SKILL.md` | `1.1.1` | `them-delivery` |
| `embedded-build-flash-debug` | Build, flash, and debug an embedded firmware project through local entry scripts (build.ps1/.sh, flash.ps1/.sh, debug.ps1/.sh, plus OpenOCD/J-Link/ST-LINK/py... | `them-delivery/skills/embedded-build-flash-debug/SKILL.md` | `1.1.1` | `them-delivery` |
| `debug-triage` | 根据嵌入式故障现象和现有证据，选择日志观测、在线调试、静态质量检查或项目验证路径时使用。 | `them-delivery/skills/debug-triage/SKILL.md` | `1.1.1` | `them-delivery` |
| `debug-evidence-diagnosis` | 汇集并分析嵌入式崩溃、HardFault、死锁或栈异常的符号、寄存器、栈和运行日志证据，建立可复现根因结论时使用。 | `them-delivery/skills/debug-evidence-diagnosis/SKILL.md` | `1.1.1` | `them-delivery` |
| `runtime-log-integrity` | 配置并审查嵌入式运行日志的时间戳、采集过滤、缓冲容量、丢包和溢出证据，确保日志可用于时序分析时使用。 | `them-delivery/skills/runtime-log-integrity/SKILL.md` | `1.1.1` | `them-delivery` |
| `runtime-task-tracing` | 配置或分析嵌入式 RTOS 任务、中断和调度时序追踪，定位阻塞、抢占、延迟及实时性问题时使用。 | `them-delivery/skills/runtime-task-tracing/SKILL.md` | `1.1.1` | `them-delivery` |
| `debug-gdb-openocd` | 当需要通过 OpenOCD 启动或附着 GDB 会话，调用自带脚本完成固件下载、在线调试或崩溃现场检查时使用。 | `them-delivery/skills/debug-gdb-openocd/SKILL.md` | `1.1.1` | `them-delivery` |
| `debug-jlink` | 当需要通过 J-Link GDB Server 启动或附着 GDB 会话，完成固件下载、在线调试或崩溃现场检查时使用。 | `them-delivery/skills/debug-jlink/SKILL.md` | `1.1.1` | `them-delivery` |
| `debug-platformio` | 当需要通过 PlatformIO 内置调试功能对目标板进行 GDB 调试时使用，支持下载暂停、附加和崩溃现场分析。 | `them-delivery/skills/debug-platformio/SKILL.md` | `1.1.1` | `them-delivery` |
| `logic-analyzer` | 当需要用 Saleae 逻辑分析仪在线采集数字波形并解码 I2C/SPI/UART/CAN 时使用，通过 Logic 2 自动化服务驱动硬件采集、添加协议解码器并导出数据。 | `them-delivery/skills/logic-analyzer/SKILL.md` | `1.1.1` | `them-delivery` |
| `rtos-debug` | 当需要进行 FreeRTOS/RT-Thread/Zephyr 的线程感知调试，查看任务列表、栈水位或死锁检测时使用。 | `them-delivery/skills/rtos-debug/SKILL.md` | `1.1.1` | `them-delivery` |
| `serial-monitor` | 当需要识别正确串口、调用自带脚本抓取日志，并分析嵌入式固件运行状态时使用。 | `them-delivery/skills/serial-monitor/SKILL.md` | `1.1.1` | `them-delivery` |
| `serial-shell` | 当需要通过串口与嵌入式设备建立交互式 Shell 会话、执行单条命令或批量脚本时使用。 | `them-delivery/skills/serial-shell/SKILL.md` | `1.1.1` | `them-delivery` |
| `can-debug` | 当需要调试 CAN 总线通信时使用，支持通过 USB-CAN 适配器监听、发送 CAN 帧和扫描节点。 | `them-delivery/skills/can-debug/SKILL.md` | `1.1.1` | `them-delivery` |
| `modbus-debug` | 当需要调试 Modbus RTU（串口）或 Modbus TCP（网络）设备通信时使用，支持寄存器读写、从站扫描和持续监控。 | `them-delivery/skills/modbus-debug/SKILL.md` | `1.1.1` | `them-delivery` |
| `visa-debug` | 当需要调试 GPIB/USB/TCP/Serial VISA 仪器通信时使用，支持 SCPI 命令收发、波形捕获、截图和持续监控。 | `them-delivery/skills/visa-debug/SKILL.md` | `1.1.1` | `them-delivery` |
| `embed-ai-tool` | 嵌入式开发技能集的总控入口。负责两类任务：(1) 用户请求安装本仓库 skill 时，引导选择全部或按需安装；(2) 用户发出模糊指令（如"烧录"、"编译"、"调试"）且无法自动判断应使用哪个具体 skill 时，列出同分类下的候选 skill 供用户选择。 | `them-delivery/skills/embed-ai-tool/SKILL.md` | `1.1.1` | `them-delivery` |
| `chip-driver-manual` | 从芯片 datasheet、reference manual、programming manual、厂商 SDK 示例和寄存器头文件中提取并核验嵌入式驱动开发参数，覆盖 MCU 外设、外部存储器、传感器、电源 IC、接口芯片、模拟/混合信号器件、显示/触控/音频控制器以及无线/RF 芯片等类型。用于 Codex ... | `them-hardware/skills/chip-driver-manual/SKILL.md` | `1.1.1` | `them-hardware` |
| `chip-resource-finder` | Find, verify, and organize embedded chip development resources from a chip model or chip family. Use when the user asks for datasheet, reference manual, SDK,... | `them-hardware/skills/chip-resource-finder/SKILL.md` | `1.1.1` | `them-hardware` |
| `prd-to-hardware-solution` | 把 PRD 转换成完整硬件方案文档，适用于智能硬件、IoT、嵌入式设备、USB 外设、无线音频产品、传感器、键盘、可穿戴和联网实体产品。适用于用户要求从 PRD 生成硬件架构、器件选型、候选 IC 对比、采购链接、价格评估、系统框图、接口规划、电源预算、BOM 估算、PCB/结构约束、风险清单和验证计划。涉及具体... | `them-hardware/skills/prd-to-hardware-solution/SKILL.md` | `1.1.1` | `them-hardware` |
| `schematic-pinmap-analyzer` | 分析嵌入式硬件原理图 PDF、原理图截图、图片或导出的电路图，并输出用于嵌入式软件开发的功能引脚文件。适用于需要从原理图中提取电源架构、MCU 型号与资源、时钟/复位/启动/下载调试电路、完整 MCU IO 分配、外设驱动逻辑、输入输出电平、默认状态、驱动方式和写驱动代码前必须确认事项的场景。适合 MCU、IoT... | `them-hardware/skills/schematic-pinmap-analyzer/SKILL.md` | `1.1.1` | `them-hardware` |
| `parsed-chip-datasheet` | 高效回答已解析芯片 datasheet bundle 中的问题；bundle 通常包含原始 PDF、提取出的 Markdown、JSON layout/content 文件和图片。用于 agent 需要从包含 full.md、layout.json、*_content_list.json、*_content_li... | `them-hardware/skills/parsed-chip-datasheet/SKILL.md` | `1.1.1` | `them-hardware` |
| `hardware-solution` | Use when the user needs embedded hardware architecture, MCU/SoC selection, power tree design, interface planning, sensor/actuator selection, RF/connectivity,... | `them-hardware/skills/hardware-solution/SKILL.md` | `1.1.1` | `them-hardware` |
| `embedded-team-sync` | 用于嵌入式团队协作开发时维护轻量级项目共享状态。适用于用户想初始化或更新 `.ai/` 协作文件、统一嵌入式团队开发规则、带明确编辑边界启动任务、在任务完成时记录变更文件和验证状态、维护共享 skill registry，或为嵌入式固件项目创建简洁交接快照。重点维护 TEAM_RULES.md、PROJECT_S... | `them-project-management/skills/embedded-team-sync/SKILL.md` | `1.1.1` | `them-project-management` |
| `embedded-project-workflow` | 作为嵌入式产品项目的统一入口，识别新项目开发或既有项目接手，安排阶段顺序、关键确认门禁和 Project Management Skills 交接。适用于用户要求从零建立产品/固件项目、接手已有代码库或询问项目下一步流程。它只负责项目内流程，不代替 them-workflow 的需求路由、Challenge、Sp... | `them-project-management/skills/embedded-project-workflow/SKILL.md` | `1.1.1` | `them-project-management` |
| `embedded-project-governance` | 管理嵌入式产品和固件项目的正式文档类型、格式、归档映射、索引、来源与生命周期；审计既有项目文档并维护 README 的读者快速概览规则。适用于初始化新项目文档规范、接手旧项目时盘点文档、记录设计/需求/验证资料，或按用户确认更新项目 README。团队状态、代码风格和 AI 编辑边界分别交给对应 Skill。 | `them-project-management/skills/embedded-project-governance/SKILL.md` | `1.1.1` | `them-project-management` |
| `embedded-project-plan` | 编写或更新嵌入式产品/固件项目的正式项目计划书。适用于新项目规划、接手项目补齐计划基线或用户要求调整目标、范围、里程碑、资源和风险；不替代软件任务计划、研发执行清单或动态项目状态。 | `them-project-management/skills/embedded-project-plan/SKILL.md` | `1.1.1` | `them-project-management` |
| `embedded-change-report` | 用于为嵌入式固件、单片机、RTOS、BSP、外设驱动、通信协议、硬件验证或版本发布生成规范的工程变更报告。适用于用户要求编写或生成变更报告、发布报告、固件修改摘要、缺陷修复报告、验证报告、交付说明、commit 影响分析、工程变更记录，或面向评审的嵌入式项目变更说明。该 skill 会从 Git diff、com... | `them-project-management/skills/embedded-change-report/SKILL.md` | `1.1.1` | `them-project-management` |
| `embedded-llm-guardrails` | 用于在已有嵌入式产品、单片机、RTOS、驱动、板级工程中使用 LLM 辅助开发时建立安全边界。适用于防止误改启动文件、BSP、外设驱动、主循环、ISR、已上板验证代码，并强制采用项目边界配置、修改前确认、最小可验证补丁和硬件验证闭环。 | `them-project-management/skills/embedded-llm-guardrails/SKILL.md` | `1.1.1` | `them-project-management` |
| `embedded-project-intake` | Two-stage embedded project intake: analyze a firmware / embedded codebase (ESP-IDF, STM32, FreeRTOS/RTOS, Zephyr, etc.) and produce an evidence-backed handof... | `them-project-management/skills/embedded-project-intake/SKILL.md` | `1.1.1` | `them-project-management` |
| `market-mrd-analyst` | 把产品想法、创业方向、功能概念或业务机会通过闸门式流程转换成市场需求文档（MRD）。先做 intake gate 确认产品边界、起步人群、地区、场景和资源约束，再做 discovery、market brief、证据实时性检查、机会点对齐、red-team，最后才输出 full MRD。覆盖 TAM/SAM/SO... | `them-project-management/skills/market-mrd-analyst/SKILL.md` | `1.1.1` | `them-project-management` |
| `embedded-coding-standard` | 嵌入式 C/C++ 编码规范查阅、本地规范符合性检查与第三方标准代码审查。当用户要初始化、查阅或对齐工程 `.ai/coding-standard.md` 本地规范，或要求按 MISRA C、CERT C、BARR-C、华为 C 语言编程规范、FreeRTOS 官方约束等外部标准审查 firmware、drive... | `them-project-management/skills/embedded-coding-standard/SKILL.md` | `1.1.1` | `them-project-management` |
| `embedded-minimal-project-builder` | Create and organize the product-level repository for a new embedded project using the `embedded-product-project` template by default. Use when Codex needs to... | `them-project-management/skills/embedded-minimal-project-builder/SKILL.md` | `1.1.1` | `them-project-management` |
| `embedded-prd-to-logic` | Convert a customer requirement, PRD, feature concept, issue, or change request into application-logic implementation design for an embedded product: user-vis... | `them-project-management/skills/embedded-prd-to-logic/SKILL.md` | `1.1.1` | `them-project-management` |
| `embedded-software-requirements` | 编写或更新嵌入式产品的软件需求规格（SRS），把已确认的 PRD 产品需求分解为有唯一 ID、来源、优先级和验收条件的软件需求。适用于固件/软件范围基线、接口约束、功能与适用的非功能需求追踪；不代写 PRD、应用逻辑、软件设计或测试正文。 | `them-project-management/skills/embedded-software-requirements/SKILL.md` | `1.1.1` | `them-project-management` |
| `embedded-user-manual` | 编写或更新嵌入式产品的一份正式用户手册，并按受众合并用户操作与必要的部署、配置、维护和故障恢复说明。适用于产品交付或运维移交；不替代工程构建、烧录、调试 Runbook。 | `them-project-management/skills/embedded-user-manual/SKILL.md` | `1.1.1` | `them-project-management` |
| `mrd-to-prd` | 把 MRD、市场需求笔记、产品 brief、机会分析或业务需求草稿转换成中文优先的 PRD。适用于用户要求从 MRD 生成 PRD、把市场需求细化为可实现的产品需求、从市场机会推导用户故事和验收标准，或创建 MVP 版、完整版、研发交付版 PRD。也适用于智能硬件、IoT、可穿戴、嵌入式设备、键盘、传感器和软硬结... | `them-project-management/skills/mrd-to-prd/SKILL.md` | `1.1.1` | `them-project-management` |
| `git-repository-audit` | 识别仓库根、分支、worktree、工作区状态和子模块。 用户请求仓库状态审计时使用。 | `them-project-management/skills/git-repository-audit/SKILL.md` | `1.1.1` | `them-project-management` |
| `git-branch-worktree` | 检查和规划分支及 worktree 生命周期。 用户请求分支与 worktree 管理时使用。 | `them-project-management/skills/git-branch-worktree/SKILL.md` | `1.1.1` | `them-project-management` |
| `git-change-commit` | 审阅差异、精确选择暂存范围并准备提交。 用户请求变更审阅与提交时使用。 | `them-project-management/skills/git-change-commit/SKILL.md` | `1.1.1` | `them-project-management` |
| `git-integration` | 检查分支分叉、合并/变基风险和冲突线索。 用户请求分支集成时使用。 | `them-project-management/skills/git-integration/SKILL.md` | `1.1.1` | `them-project-management` |
| `git-remote-sync` | 检查远端配置、跟踪分支和本地已知同步差异。 用户请求远端同步时使用。 | `them-project-management/skills/git-remote-sync/SKILL.md` | `1.1.1` | `them-project-management` |
| `git-tags` | 审阅版本标签及其目标提交。 用户请求版本标签管理时使用。 | `them-project-management/skills/git-tags/SKILL.md` | `1.1.1` | `them-project-management` |
| `git-recovery` | 从 reflog 和仓库状态识别候选恢复点。 用户请求受控恢复时使用。 | `them-project-management/skills/git-recovery/SKILL.md` | `1.1.1` | `them-project-management` |
| `embedded-unit-test-generator` | 用于为嵌入式 C/C++ 固件、单片机模块、RTOS 任务、BSP/驱动、协议栈、算法模块或 bugfix diff 生成规范的单元测试计划、测试用例矩阵、Unity/Ceedling/CppUTest/GoogleTest 测试骨架和 mock/stub 建议。适用于用户要求为嵌入式固件代码生成 unit te... | `them-verification/skills/embedded-unit-test-generator/SKILL.md` | `1.1.1` | `them-verification` |
| `static-analysis` | 当需要对嵌入式 C/C++ 代码运行 cppcheck、clang-tidy 或 GCC analyzer 静态分析，或进行 MISRA-C 合规检查时使用。 | `them-verification/skills/static-analysis/SKILL.md` | `1.1.1` | `them-verification` |
| `embedded-bug-hunter` | 用于在已有嵌入式固件工程中发现深层缺陷、可疑模式和不合理设计风险。适用于用户要求检查或审计 C/C++ 固件、STM32/ESP-IDF/RTOS/BSP/驱动/协议/存储代码，排查隐藏 bug，评审高风险模块，识别竞态、状态机缺陷、ISR/RTOS/DMA/Flash/协议问题，或在修改代码前输出聚焦的 bug... | `them-verification/skills/embedded-bug-hunter/SKILL.md` | `1.1.1` | `them-verification` |
| `memory-analysis` | 当需要解析 .map 文件或 ELF 获取固件内存使用报告、符号大小排名或版本对比时使用。 | `them-verification/skills/memory-analysis/SKILL.md` | `1.1.1` | `them-verification` |
| `embedded-production-test-tool` | Generate a generic Windows desktop application scaffold for embedded debug or internal engineering tools. Use when Codex/Claude should bootstrap a PySide6 de... | `them-verification/skills/embedded-production-test-tool/SKILL.md` | `1.1.1` | `them-verification` |
| `embedded-test-documentation` | 编写或更新嵌入式产品的系统、集成和产品验收级测试计划、用例、执行记录及测试报告。适用于跨模块/软硬件集成或交付验收；单元测试计划与用例交给 embedded-unit-test-generator，产线桌面工具不属于本 Skill。 | `them-verification/skills/embedded-test-documentation/SKILL.md` | `1.1.1` | `them-verification` |
| `workflow-requirements-router` | 作为插件首个需求处理入口，先读取项目证据与可用 RCP，按风险选择最短充分流程；主动识别高影响缺口并交给 workflow-requirements-challenge 逐题澄清，再由 workflow-review-gate 生成带摘要的 Spec 并审查放行；极小改动可走有记录的快路径。 | `them-workflow/skills/workflow-requirements-router/SKILL.md` | `2.3.2` | `them-workflow` |
| `workflow-requirements-challenge` | 需求约束后的澄清、目的与可行性质疑：先读取仓库规则、项目证据和已有 RCP，每次只问一个高影响问题，收到回答后回放并确认理解，再继续；输出可审查的需求约束交给 workflow-review-gate。不得生成代码或直接分发实现 Skill。 | `them-workflow/skills/workflow-requirements-challenge/SKILL.md` | `2.3.2` | `them-workflow` |
| `workflow-review-gate` | 代码前审查与门禁：依据用户确认的需求和项目证据反猜测审查，按风险和规模选最短充分 Spec 力度；关键需求确认后生成带快速审查摘要的 Spec，写入项目 .ai/spec-workflow-docs 并判定放行/阻塞。 | `them-workflow/skills/workflow-review-gate/SKILL.md` | `2.3.2` | `them-workflow` |
| `workflow-integration-plan` | Spec 放行后的协作规划与分发：先读取用户初始方案（如有）并优化；否则引导用户梳理方案。只在存在重要真实取舍时给出备选。按最小充分流程审查 Plan，分配能力并声明里程碑后交给 Task Breakdown 和 Task Execution。 | `them-workflow/skills/workflow-integration-plan/SKILL.md` | `2.3.2` | `them-workflow` |
| `workflow-task-breakdown` | 将已审查通过的 Plan 结合真实项目文件拆成最小充分、依赖清晰且可验证的任务；依据共享能力索引核对任务执行 Skill，生成 task.md 和计划内提交切片，不新增范围。 | `them-workflow/skills/workflow-task-breakdown/SKILL.md` | `2.3.2` | `them-workflow` |
| `workflow-task-execution` | 按批准的 Task 以最小充分范围连续实施；调用 Skill 前核验共享能力索引，修改代码前遵循项目风格，改动既有行为前先通知并等待，记录时间/路径/diff/版本/功能，并在批准里程碑通过 them-project-management/git-change-commit 本地提交。 | `them-workflow/skills/workflow-task-execution/SKILL.md` | `2.3.2` | `them-workflow` |
| `workflow-final-review` | 在最终代码、补丁或 git diff 就绪后执行 Spec 优先的独立代码审查，作为输出前的最后一层门禁；重新读取 Spec 实际路径，逐条核对范围、业务规则和验收标准，运行测试、类型检查和构建，并汇总 Project Management 编码规范、Verification 静态分析与缺陷审查及项目验证证据，形... | `them-workflow/skills/workflow-final-review/SKILL.md` | `2.3.2` | `them-workflow` |
| `workflow-acceptance-feedback` | 在最终 Verify 与 Review 通过后生成与 Spec 同目录的任务反馈文档，汇总实际修改、Spec 验收证据、用户手工测验步骤和结果，并将反馈回流到当前 Spec 或下一轮需求。 | `them-workflow/skills/workflow-acceptance-feedback/SKILL.md` | `2.3.2` | `them-workflow` |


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
