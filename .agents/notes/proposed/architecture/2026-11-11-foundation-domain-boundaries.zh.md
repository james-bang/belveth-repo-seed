# Agent Note: Foundation 领域边界

Status: proposed

[English](2026-11-11-foundation-domain-boundaries.md) | 中文

## 问题

已实施的 foundation 将较小的技术目录与较大能力并列。仅减少目录数量会把共享文件摊开，却无法解释职责。现有配置加载混合宿主访问、Wiki 政策和初始化默认值；材料适配修改双语记录，配对 Git 工具则同时处理通用对象访问与快照保留。机械归组即使保持文件导入无环，也可能保留隐藏政策耦合或形成领域循环。

## 提案

[领域重构方案](../../../../docs/designs/2026-11-11-foundation-domain-refactor.zh.md)将 formats、OKF、i18n 和项目检查作为能力，将 workspace 与 adoption 作为支撑。公共结果保持为小型交换约定。按对象、规则和变化原因组织，而非按文件数量组织；继续使用普通函数并保留现有包、CLI 和宿主配置。

formats 提供通用语法与调用方传入的 Frontmatter Schema 校验，具体 OKF Schema 留在 OKF，宿主 Schema 保留宿主归属。Markdownlint 发现与执行归 checks，避免 formats 依赖 workspace。workspace 读取宿主输入，不接管 Wiki 约束或双语快照政策。adoption 调用 i18n 的纯记录适配，避免维护另一套记录格式实现。

允许依赖为 formats 到公共结果，workspace/OKF 到 formats，i18n/checks 到 workspace/formats，adoption 到 i18n/workspace/formats；各组都可使用公共结果。执行器聚合传入函数，不导入领域或模块。CLI 负责标志解析和固定组合。随包交付的 Git driver 是外部协议适配器，不代表领域核心导入 CLI。

六组职责已经确认，源码布局和迁移仍为提案。本提案细化[已实施基础决定](../../implemented/architecture/2026-11-11-document-foundation-refactor.zh.md)的内部归属，其配置、解析、持久性、宿主保护及交付义务继续有效。[统一 CLI 组合](../../implemented/architecture/2026-11-09-unified-knowledge-cli.zh.md)、[诊断位置](../../implemented/bug-fix/2026-11-10-diagnostic-locations.zh.md)、[测试归属](../../implemented/testing/2026-11-10-test-maintenance-scope.zh.md)及 [Notes/i18n 独立性](../../implemented/process/2026-09-22-notes-i18n-decoupling.zh.md)继续拥有各自规则。没有完全替代任何已实施 Note，也不归档、删除或拒绝任何记录。

formats 与公共结果已采用目标归属。Frontmatter 边界/定位及 Schema 执行相邻，格式原生诊断保留自己的坐标；其他职责遵循既定领域边界。

workspace 已拥有共享宿主路径、发现、配置读取及 Git 对象访问。Wiki 拥有字段 Schema 与内容路径约束，CLI 按原校验顺序组合根配置校验和初始化默认值；配对仍拥有快照 refs 和合并专属输入选择。

项目检查已通过统一入口拥有 Markdownlint 配置/执行、文档政策及 Skills 元数据。下层文档政策参考继续拥有自身契约和历史入站引用，上层入口通过链接导航而不复制规则。执行器保持中立，Wiki 保留默认规则与选择，现有检查行为和测试断言继续保持。

i18n 已接收明确的配对、简报和合并请求。CLI 请求选择与入口相邻，使边界组合可以直接测试，无须导入进程入口；它不转发领域操作。领域检查保持只读，只有显式选择确认、apply 或合并时才执行相应写入。

明确请求也修复了已复现的只读缺口：基线将 CLI 选项分隔符后的字面 `--write` 再解释为确认，导致 check 改写 sidecar 与快照 refs。字面配对参数保持为路径，只有显式 confirm 命令选择确认；真实 Git 回归验证 sidecar、索引与 refs 不变。

adoption 已拥有交付树读取、安装链接适配、共享配置计划及缺失文件写入。它把保留文本布局的配对记录适配交给 i18n，模块资源选择继续留在 foundation 外，初始化保留宿主已有文件与配置。

## 考虑过的替代方案

**平铺路径、发现和哈希文件：**减少一个目录，却隐藏了访问选定宿主内容的共同责任。workspace 提供明确归属，无须建立通用仓库框架。

**按 init 命令组织并将接入并入 workspace：**遮蔽材料适配，并让 workspace 依赖已经使用它的 i18n。保留 adoption 作为宿主访问和领域适配的调用方。

**将所有 Markdown 相关代码归 formats：**原生 Markdownlint 配置发现需要读取项目路径，形成 formats/workspace 循环。通用语法归 formats，配置化 Markdownlint 归 checks。

**统一解析器或用规范化渲染替换 sidecar 更新：**会在职责重构中改变语法或材料字节。保留解析差异、注释、顺序、换行与持久格式。

## 验收标准

每个现有源文件及交付附属材料都有归属。运行时/类型导入遵守目标关系并保持无环，包含有效负对照。每批实施通过相关检查和独立 Fresh Review 后按范围提交。最终未过滤验收保留场景身份、公开行为、安装材料及全部受保护基线字节/refs。设计拥有批次细节，并区分现有静态/示例验证与尚未实施的迁移验收。

## 风险

导入图无法识别字符串、Git 命令、记录格式和初始化默认值中的政策。抽取即使通过类型检查，也可能改变校验时机、输入版本、原文位置或安装路径。保留根字段校验触发条件与独立 i18n 读取、显式写入范围、源码/bundle 定位、严格记录、两种诊断坐标和冻结历史。源码路径变更需要核对已知消费者，不代表承诺通用库 API 稳定。
