# CLI 上游测试承接表

来源固定为 `inkeep/open-knowledge@d167c0252601810781c408417c65b215ccee846f`。九个相关源文件的 185 个用例声明逐项列在下表；参数化方言声明覆盖四种方言。原文快照与结构化条目见 [JSON 清单](upstream-cases.json)。输入保留不表示承接 HTTP 或服务生命周期。适配依据为[独立 CLI 设计](../../../designs/completed/2026_09_23-01-OpenKnowledge独立CLI抽取设计.md)及[测试修订设计](../../../designs/completed/2026_09_23-04-CLI测试承接与独立安装验收修订设计.md)。

## 范围与检索依据

按生产抽取的 OKF、Frontmatter、匹配、原生配置与 seed 能力追查源测试；核对了函数名、规则 id 与文件名引用。该基线的 core Markdown lint 实现旁没有直接规则测试。服务 Schema 写出、前端问题分桶与装饰、缓存、自动修复、其他 Pack 的集成测试不构成当前执行能力。前端 useFrontmatterDiagnostics.okf 的已有输入用于核对 required/tags 语义，UI 分桶不移植。六组内置 Schema、正文边界与 MDX 独立规则的新增用例明确归为本地补充，不冒充上游用例。

## 逐案例去向

### packages/server/src/lint/markdownlint-discovery.test.ts

[固定原文](../../../upstream/open-knowledge/packages/server/src/lint/markdownlint-discovery.test.ts.txt)。用例按源文件顺序列出，suite 与行号保存在 JSON 清单。

| 上游用例 | 结论 | 目标文件与用例 | 理由 |
|---|---|---|---|
| returns null when no native file exists | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：returns null when no native file exists | 输入与预期保持；改用 node:test 和 node:assert。 |
| reads a .markdownlint.json file | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：reads a .markdownlint.json file | 输入与预期保持；改用 node:test 和 node:assert。 |
| reads a .markdownlint.yaml file | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：reads a .markdownlint.yaml file | 输入与预期保持；改用 node:test 和 node:assert。 |
| strips comments from a .markdownlint.jsonc file | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：strips comments from a .markdownlint.jsonc file | 输入与预期保持；改用 node:test 和 node:assert。 |
| strips the `$schema` meta key (never reaches the rules object) | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：strips the `$schema` meta key (never reaches the rules object) | 输入与预期保持；改用 node:test 和 node:assert。 |
| jsonc wins over json when both exist (precedence) | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：jsonc wins over json when both exist (precedence) | 输入与预期保持；改用 node:test 和 node:assert。 |
| a malformed file yields rules null + a loud problem, not silence | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：a malformed file yields rules null + a loud problem, not silence | 输入与预期保持；改用 node:test 和 node:assert。 |
| a malformed-file problem carries the parser detail, not just the verdict | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：a malformed-file problem carries the parser detail, not just the verdict | 输入与预期保持；改用 node:test 和 node:assert。 |
| tolerates trailing commas in .markdownlint.jsonc (full JSONC) | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：tolerates trailing commas in .markdownlint.jsonc (full JSONC) | 输入与预期保持；改用 node:test 和 node:assert。 |
| tolerates a leading BOM (jsonc-parser flags it as an error but parses fine) | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：tolerates a leading BOM (jsonc-parser flags it as an error but parses fine) | 输入与预期保持；改用 node:test 和 node:assert。 |
| rejects a half-parseable file rather than linting with a partial config | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：rejects a half-parseable file rather than linting with a partial config | 输入与预期保持；改用 node:test 和 node:assert。 |
| an executable config is detected, declined, and loudly reported | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：an executable config is detected, declined, and loudly reported | 输入与预期保持；改用 node:test 和 node:assert。 |
| flattens a relative-path extends chain, child keys winning | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：flattens a relative-path extends chain, child keys winning | 输入与预期保持；改用 node:test 和 node:assert。 |
| extends resolves relative to the extending FILE, transitively | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：extends resolves relative to the extending FILE, transitively | 输入与预期保持；改用 node:test 和 node:assert。 |
| declines a package-name extends with a loud problem, keeping own keys | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：declines a package-name extends with a loud problem, keeping own keys | 输入与预期保持；改用 node:test 和 node:assert。 |
| refuses an extends target that escapes the project root | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：refuses an extends target that escapes the project root | 输入与预期保持；改用 node:test 和 node:assert。 |
| breaks an extends cycle with a problem instead of hanging | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：breaks an extends cycle with a problem instead of hanging | 输入与预期保持；改用 node:test 和 node:assert。 |
| refuses an extends target whose SYMLINK realpath escapes the project | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：refuses an extends target whose SYMLINK realpath escapes the project | 输入与预期保持；改用 node:test 和 node:assert。 |
| a missing extends target is a problem, own keys survive | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：a missing extends target is a problem, own keys survive | 输入与预期保持；改用 node:test 和 node:assert。 |
| a cannot-read problem carries the underlying errno detail | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：a cannot-read problem carries the underlying errno detail | 输入与预期保持；改用 node:test 和 node:assert。 |
| extends: null means no inheritance (markdownlint semantics), not a problem | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：extends: null means no inheritance (markdownlint semantics), not a problem | 输入与预期保持；改用 node:test 和 node:assert。 |
| nearest file on the doc→root walk governs, WHOLESALE (no per-rule merge) | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：nearest file on the doc→root walk governs, WHOLESALE (no per-rule merge) | 输入与预期保持；改用 node:test 和 node:assert。 |
| falls back to the root file when no nearer file exists | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：falls back to the root file when no nearer file exists | 输入与预期保持；改用 node:test 和 node:assert。 |
| returns null when nothing governs (no upward search above the root) | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：returns null when nothing governs (no upward search above the root) | 输入与预期保持；改用 node:test 和 node:assert。 |
| a subfolder inherits the root config the native way: explicit extends | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：a subfolder inherits the root config the native way: explicit extends | 输入与预期保持；改用 node:test 和 node:assert。 |
| a docDir outside the root clamps to the root | 保留 | [markdown-config.test.ts](../../../../packages/cli/tests/markdown-config.test.ts)：a docDir outside the root clamps to the root | 输入与预期保持；改用 node:test 和 node:assert。 |
| returns null for a malformed file (write surface may rebuild it) | 不适用 | — | readOwnNativeRules 是未采用的配置写入界面，CLI 不调用该函数；只承接发现与继承。 |
| returns the raw bytes alongside the parsed keys | 不适用 | — | readOwnNativeRules 是未采用的配置写入界面，CLI 不调用该函数；只承接发现与继承。 |
| THROWS on a filesystem read failure — an unreadable file is not "no rules" | 不适用 | — | readOwnNativeRules 是未采用的配置写入界面，CLI 不调用该函数；只承接发现与继承。 |

### packages/server/src/lint/frontmatter-schemas.test.ts

[固定原文](../../../upstream/open-knowledge/packages/server/src/lint/frontmatter-schemas.test.ts.txt)。用例按源文件顺序列出，suite 与行号保存在 JSON 清单。

| 上游用例 | 结论 | 目标文件与用例 | 理由 |
|---|---|---|---|
| loads a good schema with content + canonical key | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：schema paths are project-relative, all symlinks and escapes are refused | 从服务加载结果改为 CLI 可观察状态；Schema 可放项目任意目录，content.dir 不改变解析基准。 |
| schemas can live anywhere in the project, not only .ok/schemas/ | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：schema paths are project-relative, all symlinks and escapes are refused | 从服务加载结果改为 CLI 可观察状态；Schema 可放项目任意目录，content.dir 不改变解析基准。 |
| a broken file mapped disabled-then-enabled still reports once | 不适用 | — | 未交付插件或逐 mapping enabled 开关；不迁入服务插件配置。 |
| a broken file mapped by two enabled mappings is not double-reported | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：schema loader failures stop before checking documents and never become warnings | 上游记录问题后继续；CLI 按抽取设计退出 2、无已完成文档；重复坏映射在首次失败时停止。disabled 部分不适用。 |
| a broken file mapped only by a disabled mapping stays silent | 不适用 | — | 未交付插件或逐 mapping enabled 开关；不迁入服务插件配置。 |
| a missing file is a schemaError problem; the entry stays content-less with a key | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：project Schema matches extensionless paths, combines constraints and fails for missing or invalid resources | 缺失 Schema 由 warning 改为执行失败；预检查失败不产生文档诊断或服务聚合缓存。 |
| malformed JSON is a problem, never a throw | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：schema loader failures stop before checking documents and never become warnings | 上游记录问题后继续；CLI 按抽取设计退出 2、无已完成文档；重复坏映射在首次失败时停止。disabled 部分不适用。 |
| non-object JSON is a problem | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：schema loader failures stop before checking documents and never become warnings | 上游记录问题后继续；CLI 按抽取设计退出 2、无已完成文档；重复坏映射在首次失败时停止。disabled 部分不适用。 |
| a %s schema loads cleanly | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：all schema dialects and negated mappings reach CLI diagnostics with one-based positions | 抽出 Schema 行为；四种方言、内部引用、排除映射和位置经 CLI 验证；默认方言另见 rules.test.ts 的 draft-06 用例。 |
| a schema with no $schema loads (absent means the default dialect) | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：all schema dialects and negated mappings reach CLI diagnostics with one-based positions | 抽出 Schema 行为；四种方言、内部引用、排除映射和位置经 CLI 验证；默认方言另见 rules.test.ts 的 draft-06 用例。 |
| an unsupported dialect is skipped with a problem naming what is supported | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：schema loader failures stop before checking documents and never become warnings | 上游记录问题后继续；CLI 按抽取设计退出 2、无已完成文档；重复坏映射在首次失败时停止。disabled 部分不适用。 |
| a schema ajv refuses is a problem | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：schema loader failures stop before checking documents and never become warnings | 上游记录问题后继续；CLI 按抽取设计退出 2、无已完成文档；重复坏映射在首次失败时停止。disabled 部分不适用。 |
| an invalid appliesTo glob surfaces as a problem while the schema still loads | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：invalid globs and zero-match mappings are execution failures | CLI 将非法模式和整个映射零匹配视为执行失败；不逐子模式生成服务 advisory。 |
| a suspicious glob surfaces an advisory problem; disabled mappings stay silent | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：schema loader failures stop before checking documents and never become warnings | 上游记录问题后继续；CLI 按抽取设计退出 2、无已完成文档；重复坏映射在首次失败时停止。disabled 部分不适用。 |
| a .. path is refused lexically, even when the target exists | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：schema paths are project-relative, all symlinks and escapes are refused | 外部路径仍拒绝；CLI 拒绝所有 Schema 符号链接，包括上游允许的内部链接。 |
| a symlink pointing outside the project is refused | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：schema paths are project-relative, all symlinks and escapes are refused | 外部路径仍拒绝；CLI 拒绝所有 Schema 符号链接，包括上游允许的内部链接。 |
| a symlink resolving inside the project is fine (realpath identity) | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：schema paths are project-relative, all symlinks and escapes are refused | 外部路径仍拒绝；CLI 拒绝所有 Schema 符号链接，包括上游允许的内部链接。 |
| an unreadable file is a cannot-read problem | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：an unreadable schema is an execution failure before lint runs | 读取错误从服务 problem 改为退出 2；仅非 root Linux 执行，否则未覆盖。 |
| ./-spelled duplicates of one file share a canonical key and read once | 不适用 | — | 服务 canonical-key 去重和 audit 预组合缓存未移植；目标按配置读取并叠加约束。叠加行为见 two matching schemas 用例。 |
| distinct files with identical content keep distinct keys | 不适用 | — | 服务 canonical-key 去重和 audit 预组合缓存未移植；目标按配置读取并叠加约束。叠加行为见 two matching schemas 用例。 |
| injects loaded content into the effective slice | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：schema paths are project-relative, all symlinks and escapes are refused | 从服务加载结果改为 CLI 可观察状态；Schema 可放项目任意目录，content.dir 不改变解析基准。 |
| disabled slice or zero mappings skip the disk entirely | 不适用 | — | 未交付插件或逐 mapping enabled 开关；不迁入服务插件配置。 |
| already-resolved entries pass through without re-reading (audit precompose) | 不适用 | — | 服务 canonical-key 去重和 audit 预组合缓存未移植；目标按配置读取并叠加约束。叠加行为见 two matching schemas 用例。 |
| projectDir resolution holds when contentDir is a subfolder (content.dir) | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：schema paths are project-relative, all symlinks and escapes are refused | 从服务加载结果改为 CLI 可观察状态；Schema 可放项目任意目录，content.dir 不改变解析基准。 |
| enumerates .ok/schemas/*.json as project-relative paths, sorted | 不适用 | — | 未交付编辑器 Schema 文件选择器和 listing API。 |
| missing .ok/schemas/ is an empty list, not an error | 不适用 | — | 未交付编辑器 Schema 文件选择器和 listing API。 |
| reports enabled mappings whose authored globs match zero docs | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：invalid globs and zero-match mappings are execution failures | CLI 将非法模式和整个映射零匹配视为执行失败；不逐子模式生成服务 advisory。 |
| disabled mappings stay silent | 不适用 | — | 未交付插件或逐 mapping enabled 开关；不迁入服务插件配置。 |
| mappings without appliesTo (implicit every doc) report nothing | 不适用 | — | CLI 的 mapping 必须显式填写 appliesTo；上游可省略字段的配置格式未采用。 |

### packages/app/tests/integration/frontmatter-lint-http.test.ts

[固定原文](../../../upstream/open-knowledge/packages/app/tests/integration/frontmatter-lint-http.test.ts.txt)。用例按源文件顺序列出，suite 与行号保存在 JSON 清单。

| 上游用例 | 结论 | 目标文件与用例 | 理由 |
|---|---|---|---|
| a matching doc reports the worked-example diagnostics | 适配 | [rules.test.ts](../../../../packages/cli/tests/rules.test.ts)：a matching doc reports the worked-example diagnostics | 保留纯校验输入、missing 字段元数据与位置；HTTP wire 不适用，CLI 不公开 frontmatterProperty。 |
| a missing-required diagnostic carries frontmatterProperty across the wire | 适配 | [rules.test.ts](../../../../packages/cli/tests/rules.test.ts)：a matching doc reports the worked-example diagnostics | 保留纯校验输入、missing 字段元数据与位置；HTTP wire 不适用，CLI 不公开 frontmatterProperty。 |
| a doc excluded by the negated glob gets no frontmatter diagnostics | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：all schema dialects and negated mappings reach CLI diagnostics with one-based positions | 抽出 Schema 行为；四种方言、内部引用、排除映射和位置经 CLI 验证；默认方言另见 rules.test.ts 的 draft-06 用例。 |
| a 2020-12 schema validates, including $defs/$ref and prefixItems | 适配 | [rules.test.ts](../../../../packages/cli/tests/rules.test.ts)：a 2020-12 schema validates, including $defs/$ref and prefixItems | 保留原输入与校验断言，移除 HTTP 与全局无关的缺失 Schema fixture。 |
| a 2019-09 schema validates, including $defs/$ref and dependentRequired | 适配 | [rules.test.ts](../../../../packages/cli/tests/rules.test.ts)：a 2019-09 schema validates, including $defs/$ref and dependentRequired | 保留原输入与校验断言，移除 HTTP 与全局无关的缺失 Schema fixture。 |
| single-doc responses carry the schemaError on the additive warnings channel, never per-doc | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：project Schema matches extensionless paths, combines constraints and fails for missing or invalid resources | 缺失 Schema 由 warning 改为执行失败；预检查失败不产生文档诊断或服务聚合缓存。 |
| audit aggregates frontmatter diagnostics and dedupes schemaErrors into warnings | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：project Schema matches extensionless paths, combines constraints and fails for missing or invalid resources | 缺失 Schema 由 warning 改为执行失败；预检查失败不产生文档诊断或服务聚合缓存。 |
| a schemaError reaches warnings when no content fix is available | 不适用 | — | 自动修复和 fix API 未交付。 |
| the effective config inlines loaded schema content + configProblems | 不适用 | — | 浏览器 effective config API 未交付。 |
| a violating write lands AND returns frontmatter lint-violation advisories | 不适用 | — | 服务 agent-write API 未交付。 |
| a per-field edit routes to disk and returns the recomputed effective config | 不适用 | — | Schema 编辑、创建或删除 HTTP API 未交付；CLI lint 只读。 |
| a field-less request takes the create-empty branch and is idempotent | 不适用 | — | Schema 编辑、创建或删除 HTTP API 未交付；CLI lint 只读。 |
| a project-root-escaping path is refused with 409, not written | 不适用 | — | Schema 编辑、创建或删除 HTTP API 未交付；CLI lint 只读。 |
| a delete request removes a tool-managed schema file and is idempotent | 不适用 | — | Schema 编辑、创建或删除 HTTP API 未交付；CLI lint 只读。 |
| a delete of a *.schema.json anywhere succeeds; unconventional json is refused | 不适用 | — | Schema 编辑、创建或删除 HTTP API 未交付；CLI lint 只读。 |
| removeField and renameTo shapes edit the file over HTTP | 不适用 | — | Schema 编辑、创建或删除 HTTP API 未交付；CLI lint 只读。 |
| parentPath addresses a nested object property over HTTP | 不适用 | — | Schema 编辑、创建或删除 HTTP API 未交付；CLI lint 只读。 |
| an {items: true} parentPath segment edits an array element schema over HTTP | 不适用 | — | Schema 编辑、创建或删除 HTTP API 未交付；CLI lint 只读。 |
| a bare field, and removeField without field, are rejected as malformed | 不适用 | — | Schema 编辑、创建或删除 HTTP API 未交付；CLI lint 只读。 |
| mixing delete with a field edit is rejected as malformed | 不适用 | — | Schema 编辑、创建或删除 HTTP API 未交付；CLI lint 只读。 |
| schema writes resolve from projectDir when contentDir is nested | 不适用 | — | Schema 编辑、创建或删除 HTTP API 未交付；CLI lint 只读。 |
| discovers *.schema.json files anywhere in the project | 不适用 | — | 未交付编辑器 Schema 文件选择器和 listing API。 |
| lists the project .ok/schemas/*.json files as project-relative paths | 不适用 | — | 未交付编辑器 Schema 文件选择器和 listing API。 |

### packages/cli/src/content/lint-runner.test.ts

[固定原文](../../../upstream/open-knowledge/packages/cli/src/content/lint-runner.test.ts.txt)。用例按源文件顺序列出，suite 与行号保存在 JSON 清单。

| 上游用例 | 结论 | 目标文件与用例 | 理由 |
|---|---|---|---|
| reports the same selected families as the server lint path | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：empty, MDX-only and selected scopes report actual execution coverage | 服务对照改为 CLI 固定检查族、完成数量和选定范围；不要求服务作为测试依赖。 |
| the walk skips hidden segments; an explicit hidden file target still lints | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：hidden explicit files remain excluded and Markdownlint cascade reaches the CLI | 与上游允许显式隐藏目标不同，CLI 显式目标和扫描采用相同排除规则。 |
| lints every in-scope doc and counts problems | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：empty, MDX-only and selected scopes report actual execution coverage | 服务对照改为 CLI 固定检查族、完成数量和选定范围；不要求服务作为测试依赖。 |
| does not flag OK non-HTML superset syntax | 适配 | [rules.test.ts](../../../../packages/cli/tests/rules.test.ts)：wiki link precise position | 上游 Markdownlint 单独不报 Wiki 链接；CLI 始终启用 OKF，报告 no-wiki-links，不把上游单插件通过作为整体通过。 |
| skips files under ignored/.ok and non-doc files | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：hidden explicit files remain excluded and Markdownlint cascade reaches the CLI | 与上游允许显式隐藏目标不同，CLI 显式目标和扫描采用相同排除规则。 |
| the native .markdownlint.json disables a rule project-wide | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：hidden explicit files remain excluded and Markdownlint cascade reaches the CLI | 继承最近原生配置覆盖；文档补齐本地始终启用的 OKF type。 |
| scopes to a single folder | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：empty, MDX-only and selected scopes report actual execution coverage | 服务对照改为 CLI 固定检查族、完成数量和选定范围；不要求服务作为测试依赖。 |
| scopes to a single file | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：empty, MDX-only and selected scopes report actual execution coverage | 服务对照改为 CLI 固定检查族、完成数量和选定范围；不要求服务作为测试依赖。 |
| rewrites fixable issues in place and reports residual | 不适用 | — | 自动修复未交付；CLI 不接受 --fix，现有参数用例验证拒绝。 |
| does not write when there is nothing to fix | 不适用 | — | 自动修复未交付；CLI 不接受 --fix，现有参数用例验证拒绝。 |
| the nearest .markdownlint.json governs its subtree wholesale | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：hidden explicit files remain excluded and Markdownlint cascade reaches the CLI | 继承最近原生配置覆盖；文档补齐本地始终启用的 OKF type。 |
| a malformed native file surfaces a loud warning, not silence | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：text and JSON agree on pass, findings, configuration failure and exact positions | 畸形配置从 warning 改为退出 2，文本和 JSON 同结论。 |
| matching docs report frontmatter diagnostics with server-identical anchors | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：all schema dialects and negated mappings reach CLI diagnostics with one-based positions | 抽出 Schema 行为；四种方言、内部引用、排除映射和位置经 CLI 验证；默认方言另见 rules.test.ts 的 draft-06 用例。 |
| a 2020-12 schema validates through the CLI path too | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：all schema dialects and negated mappings reach CLI diagnostics with one-based positions | 抽出 Schema 行为；四种方言、内部引用、排除映射和位置经 CLI 验证；默认方言另见 rules.test.ts 的 draft-06 用例。 |
| schemaError surfaces as a report warning and never flips diagnostics | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：project Schema matches extensionless paths, combines constraints and fails for missing or invalid resources | 缺失 Schema 由 warning 改为执行失败；预检查失败不产生文档诊断或服务聚合缓存。 |
| --fix leaves frontmatter diagnostics untouched while fixing markdownlint issues | 不适用 | — | 自动修复未交付；CLI 不接受 --fix，现有参数用例验证拒绝。 |

### packages/server/src/seed/plan.test.ts

[固定原文](../../../upstream/open-knowledge/packages/server/src/seed/plan.test.ts.txt)。用例按源文件顺序列出，suite 与行号保存在 JSON 清单。

| 上游用例 | 结论 | 目标文件与用例 | 理由 |
|---|---|---|---|
| throws SeedPrerequisiteError when .ok/config.yml is absent | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | CLI 不要求 ok init 或已发现的编辑器，指定 Pack 可初始化；默认单一 .agents/skills 位置。dry-run 不落盘。 |
| throws SeedPrerequisiteError when .ok/ exists but config.yml is absent | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | CLI 不要求 ok init 或已发现的编辑器，指定 Pack 可初始化；默认单一 .agents/skills 位置。dry-run 不落盘。 |
| skipPrerequisite bypasses the gate — previews an all-created plan in a bare dir | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | CLI 不要求 ok init 或已发现的编辑器，指定 Pack 可初始化；默认单一 .agents/skills 位置。dry-run 不落盘。 |
| plans every starter folder + nested .ok/ + frontmatter.yml + templates/<name>.md | 不适用 | — | 该用例断言 knowledge-base 专属目录、注册模板或素材；本轮只交付 codebase-wiki，其文件资源另行验收。 |
| plan has no configEdits field — folders[] write path retired (FR8 / D19) | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed plans exact resource paths, preserves config and restores a deleted whole Skill | 旧 template id/目录条目改为实际文件路径；配置保持，重复计划 action=preserve；整目录删除后可重建。 |
| frontmatter.yml + template entries carry their template id for apply() | 不适用 | — | 该用例断言 knowledge-base 专属目录、注册模板或素材；本轮只交付 codebase-wiki，其文件资源另行验收。 |
| skips entries that already exist on disk | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed plans exact resource paths, preserves config and restores a deleted whole Skill | 旧 template id/目录条目改为实际文件路径；配置保持，重复计划 action=preserve；整目录删除后可重建。 |
| rootDir scopes the scaffold under a subfolder | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | rootDir 参数改为 content.dir，保留已有目录、根目录和多次切换内容目录行为；原 Pack 素材改为 codebase-wiki。 |
| rootDir rejects absolute paths | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | 路径通过配置/Skills 位置进入 CLI 而非用户提供内部计划；验证越界、NUL 和符号链接拒绝、失败前无写入。 |
| rootDir rejects path traversal | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | 路径通过配置/Skills 位置进入 CLI 而非用户提供内部计划；验证越界、NUL 和符号链接拒绝、失败前无写入。 |
| no agent folder: pack skills are not pending, and the plan says why | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | CLI 不要求 ok init 或已发现的编辑器，指定 Pack 可初始化；默认单一 .agents/skills 位置。dry-run 不落盘。 |
| with an adopted agent folder, an absent pack skill is pending | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | CLI 不要求 ok init 或已发现的编辑器，指定 Pack 可初始化；默认单一 .agents/skills 位置。dry-run 不落盘。 |
| an agent folder symlinked outside the project refuses with home-escapes-project | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | 路径通过配置/Skills 位置进入 CLI 而非用户提供内部计划；验证越界、NUL 和符号链接拒绝、失败前无写入。 |
| plans nested folder + .ok/frontmatter.yml + template entries with slash-bearing template ids | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed plans exact resource paths, preserves config and restores a deleted whole Skill | 旧 template id/目录条目改为实际文件路径；配置保持，重复计划 action=preserve；整目录删除后可重建。 |
| plans wiki/-prefixed rootFiles at their nested paths | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed plans exact resource paths, preserves config and restores a deleted whole Skill | 旧 template id/目录条目改为实际文件路径；配置保持，重复计划 action=preserve；整目录删除后可重建。 |
| a pack skill installed under its old name reads as present, not pending, not conflicted | 不适用 | — | 未采用上游旧 Skill 名、skills.sh 更新/锁定标记、来源识别与编辑器多宿主迁移机制。 |
| an updated legacy install (no metadata.pack) is still ours, via its old lock key | 不适用 | — | 未采用上游旧 Skill 名、skills.sh 更新/锁定标记、来源识别与编辑器多宿主迁移机制。 |

### packages/server/src/seed/path-safety.test.ts

[固定原文](../../../upstream/open-knowledge/packages/server/src/seed/path-safety.test.ts.txt)。用例按源文件顺序列出，suite 与行号保存在 JSON 清单。

| 上游用例 | 结论 | 目标文件与用例 | 理由 |
|---|---|---|---|
| rejects entries with `..` segments without writing | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | 路径通过配置/Skills 位置进入 CLI 而非用户提供内部计划；验证越界、NUL 和符号链接拒绝、失败前无写入。 |
| rejects absolute path entries without writing | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | 路径通过配置/Skills 位置进入 CLI 而非用户提供内部计划；验证越界、NUL 和符号链接拒绝、失败前无写入。 |
| rejects entries containing null bytes | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | 路径通过配置/Skills 位置进入 CLI 而非用户提供内部计划；验证越界、NUL 和符号链接拒绝、失败前无写入。 |
| rejects symlink-escape: folder entry that resolves outside projectDir via symlink | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | 路径通过配置/Skills 位置进入 CLI 而非用户提供内部计划；验证越界、NUL 和符号链接拒绝、失败前无写入。 |
| rejects symlink-escape: file entry whose ancestor is a symlink to outside | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | 路径通过配置/Skills 位置进入 CLI 而非用户提供内部计划；验证越界、NUL 和符号链接拒绝、失败前无写入。 |
| mixed plan: rejects bad entries, keeps benign ones | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed validates all target conflicts before writing | 上游逐条拒绝坏计划但写好条目；CLI 先验证完整计划，计划冲突时零写入。运行时权限错误仍可部分写入。 |
| rootDir that points at a pre-existing symlink-to-outside is rejected | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | 路径通过配置/Skills 位置进入 CLI 而非用户提供内部计划；验证越界、NUL 和符号链接拒绝、失败前无写入。 |
| rootDir whose ancestor is a symlink-to-outside is rejected | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | 路径通过配置/Skills 位置进入 CLI 而非用户提供内部计划；验证越界、NUL 和符号链接拒绝、失败前无写入。 |
| rootDir following an internal symlink (within projectDir) is allowed | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed rejects internal symlinks and escaping Skills paths before creating files | 与上游允许内部链接不同，当前项目路径约定拒绝全部符号链接。 |
| writeFileSync attempts via symlinked rootDir would fail apply too (defense-in-depth) | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | 路径通过配置/Skills 位置进入 CLI 而非用户提供内部计划；验证越界、NUL 和符号链接拒绝、失败前无写入。 |
| symlink to a path within projectDir but pointing outside via realpath gets rejected | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | 路径通过配置/Skills 位置进入 CLI 而非用户提供内部计划；验证越界、NUL 和符号链接拒绝、失败前无写入。 |

### packages/server/src/seed/apply.test.ts

[固定原文](../../../upstream/open-knowledge/packages/server/src/seed/apply.test.ts.txt)。用例按源文件顺序列出，suite 与行号保存在 JSON 清单。

| 上游用例 | 结论 | 目标文件与用例 | 理由 |
|---|---|---|---|
| writes every starter folder + nested .ok/frontmatter.yml + starter template | 不适用 | — | 该用例断言 knowledge-base 专属目录、注册模板或素材；本轮只交付 codebase-wiki，其文件资源另行验收。 |
| refuses to write through a committed dangling symlinked leaf (no write-through) | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：project escape and dangling symlinks are rejected without outside writes | 目标在写前检查全部路径及祖先；悬空链接不能写穿。 |
| frontmatter.yml carries the folder defaults verbatim from STARTER_FOLDERS | 不适用 | — | 该用例断言 knowledge-base 专属目录、注册模板或素材；本轮只交付 codebase-wiki，其文件资源另行验收。 |
| starter template files contain the registered STARTER_TEMPLATES body verbatim | 不适用 | — | 该用例断言 knowledge-base 专属目录、注册模板或素材；本轮只交付 codebase-wiki，其文件资源另行验收。 |
| log.md gets the LOG_MD_TEMPLATE content verbatim | 不适用 | — | 该用例断言 knowledge-base 专属目录、注册模板或素材；本轮只交付 codebase-wiki，其文件资源另行验收。 |
| rerunning seed is idempotent — existing files are skipped, no errors | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | 保留已有文件与同名 Skill 整目录；上游 foreign Skill conflict 改为 preserve，不更新、不比较所有权。frontmatter 另见 partial writes 用例。 |
| user-edited frontmatter.yml is preserved across reseed | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | 保留已有文件与同名 Skill 整目录；上游 foreign Skill conflict 改为 preserve，不更新、不比较所有权。frontmatter 另见 partial writes 用例。 |
| rootDir scopes apply under a subfolder | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | rootDir 参数改为 content.dir，保留已有目录、根目录和多次切换内容目录行为；原 Pack 素材改为 codebase-wiki。 |
| no adopted agent host: pack skills are skipped cleanly, not reported as errors | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | 上游需要已采用编辑器才安装；CLI 默认交付到 .agents/skills，不做编辑器发现。 |
| an adopted agent host receives the pack skills | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | 上游需要已采用编辑器才安装；CLI 默认交付到 .agents/skills，不做编辑器发现。 |
| reports an error for unknown template ids without crashing | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：Pack reader preserves hidden paths and exact bytes and rejects missing, unreadable or symlinked resources | 不使用模板注册表，资源缺失由文件读取失败报告；不得从空模板继续。 |
| writes every nested wiki/<section> with .ok/frontmatter.yml + template and no errors | 适配 | [package-acceptance.mjs](../../../../packages/cli/tests/wiki-package-acceptance.mjs)：installed executable dry-run and seed deliver hidden Pack resources and complete Skills byte-for-byte | codebase-wiki 的 .ok 改为 .belveth；注册表改为文件树。真实安装资源与生成文件逐字节比对。 |
| nested frontmatter.yml resolves to the folder defaults (resolver tolerates the slash) | 适配 | [package-acceptance.mjs](../../../../packages/cli/tests/wiki-package-acceptance.mjs)：installed executable dry-run and seed deliver hidden Pack resources and complete Skills byte-for-byte | codebase-wiki 的 .ok 改为 .belveth；注册表改为文件树。真实安装资源与生成文件逐字节比对。 |
| template bodies resolve verbatim for nested folder paths | 适配 | [package-acceptance.mjs](../../../../packages/cli/tests/wiki-package-acceptance.mjs)：installed executable dry-run and seed deliver hidden Pack resources and complete Skills byte-for-byte | codebase-wiki 的 .ok 改为 .belveth；注册表改为文件树。真实安装资源与生成文件逐字节比对。 |
| wiki/-prefixed rootFiles land at wiki/OVERVIEW.md + wiki/log.md with verbatim content | 适配 | [package-acceptance.mjs](../../../../packages/cli/tests/wiki-package-acceptance.mjs)：installed executable dry-run and seed deliver hidden Pack resources and complete Skills byte-for-byte | codebase-wiki 的 .ok 改为 .belveth；注册表改为文件树。真实安装资源与生成文件逐字节比对。 |
| turns the plugin back on even when the user had switched it off | 不适用 | — | 未交付 Pack requiredPlugins 启用与配置改写。 |
| leaves the rest of the user config standing | 不适用 | — | 未交付 Pack requiredPlugins 启用与配置改写。 |
| re-seeding an already-enabled project writes nothing | 不适用 | — | 未交付 Pack requiredPlugins 启用与配置改写。 |
| a pack with no requirement reports none | 不适用 | — | 未交付 Pack requiredPlugins 启用与配置改写。 |

### packages/cli/src/commands/seed.test.ts

[固定原文](../../../upstream/open-knowledge/packages/cli/src/commands/seed.test.ts.txt)。用例按源文件顺序列出，suite 与行号保存在 JSON 清单。

| 上游用例 | 结论 | 目标文件与用例 | 理由 |
|---|---|---|---|
| applies plan with --yes flag | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | CLI 不要求 ok init 或已发现的编辑器，指定 Pack 可初始化；默认单一 .agents/skills 位置。dry-run 不落盘。 |
| applies plan when user confirms Y via stream | 不适用 | — | CLI 不提供交互确认、--yes 或取消流；用户通过 dry-run 自行预览。 |
| cancels when user responds n | 不适用 | — | CLI 不提供交互确认、--yes 或取消流；用户通过 dry-run 自行预览。 |
| prints plan but does not write | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | 保留计划只读行为；计划返回结构改为 CLI entries。 |
| surfaces the pack rationale (per-folder why) + anti-clone note for inspiration | 不适用 | — | 上游交互 Pack rationale 展示未移植；素材说明由 Pack 文件和方法负责。 |
| previews in an uninitialized dir without requiring `ok init` | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | CLI 不要求 ok init 或已发现的编辑器，指定 Pack 可初始化；默认单一 .agents/skills 位置。dry-run 不落盘。 |
| returns no-op (not dry-run) when the directory is already fully seeded | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed plans exact resource paths, preserves config and restores a deleted whole Skill | 旧 template id/目录条目改为实际文件路径；配置保持，重复计划 action=preserve；整目录删除后可重建。 |
| reports already-seeded on re-run | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | 保留已有文件与同名 Skill 整目录；上游 foreign Skill conflict 改为 preserve，不更新、不比较所有权。frontmatter 另见 partial writes 用例。 |
| is NOT a no-op when a pack skill was deleted from a project that has an agent folder | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed plans exact resource paths, preserves config and restores a deleted whole Skill | 旧 template id/目录条目改为实际文件路径；配置保持，重复计划 action=preserve；整目录删除后可重建。 |
| with no agent folder, pack skills are not pending and re-runs stay a no-op | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | CLI 不要求 ok init 或已发现的编辑器，指定 Pack 可初始化；默认单一 .agents/skills 位置。dry-run 不落盘。 |
| an agent folder symlinked outside the project gets the symlink-specific guidance | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | 路径通过配置/Skills 位置进入 CLI 而非用户提供内部计划；验证越界、NUL 和符号链接拒绝、失败前无写入。 |
| exits 1 when .ok/ is absent | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | CLI 不要求 ok init 或已发现的编辑器，指定 Pack 可初始化；默认单一 .agents/skills 位置。dry-run 不落盘。 |
| scaffolds the starter pack inside a new subfolder | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | rootDir 参数改为 content.dir，保留已有目录、根目录和多次切换内容目录行为；原 Pack 素材改为 codebase-wiki。 |
| reuses an existing subfolder without error | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | rootDir 参数改为 content.dir，保留已有目录、根目录和多次切换内容目录行为；原 Pack 素材改为 codebase-wiki。 |
| root "." matches default project-root behavior | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | rootDir 参数改为 content.dir，保留已有目录、根目录和多次切换内容目录行为；原 Pack 素材改为 codebase-wiki。 |
| re-running with the same root is a no-op | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | rootDir 参数改为 content.dir，保留已有目录、根目录和多次切换内容目录行为；原 Pack 素材改为 codebase-wiki。 |
| two distinct roots coexist | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | rootDir 参数改为 content.dir，保留已有目录、根目录和多次切换内容目录行为；原 Pack 素材改为 codebase-wiki。 |
| rejects absolute root paths with a failed status | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | 路径通过配置/Skills 位置进入 CLI 而非用户提供内部计划；验证越界、NUL 和符号链接拒绝、失败前无写入。 |
| operates on explicit path rather than cwd | 适配 | [package-acceptance.mjs](../../../../packages/cli/tests/wiki-package-acceptance.mjs)：installed executable dry-run and seed deliver hidden Pack resources and complete Skills byte-for-byte | 从临时工作目录调用真实安装 bv，通过 --project 定位独立宿主。 |

### packages/server/src/seed/install-pack-skill.test.ts

[固定原文](../../../upstream/open-knowledge/packages/server/src/seed/install-pack-skill.test.ts.txt)。用例按源文件顺序列出，suite 与行号保存在 JSON 清单。

| 上游用例 | 结论 | 目标文件与用例 | 理由 |
|---|---|---|---|
| published Knowledge Base and OKF skill IDs stay stable for skills.sh updates | 不适用 | — | 未采用上游旧 Skill 名、skills.sh 更新/锁定标记、来源识别与编辑器多宿主迁移机制。 |
| on-demand install reports a newly-authored OKF skill | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | CLI 不要求 ok init 或已发现的编辑器，指定 Pack 可初始化；默认单一 .agents/skills 位置。dry-run 不落盘。 |
| on-demand install recognizes and preserves an existing same-name skill | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | 保留已有文件与同名 Skill 整目录；上游 foreign Skill conflict 改为 preserve，不更新、不比较所有权。frontmatter 另见 partial writes 用例。 |
| authors the pack skill IN PLACE at the default home (store retirement) | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | CLI 不要求 ok init 或已发现的编辑器，指定 Pack 可初始化；默认单一 .agents/skills 位置。dry-run 不落盘。 |
| records skills.sh provenance in .ok/skills-lock.json for reimport | 不适用 | — | 未采用上游旧 Skill 名、skills.sh 更新/锁定标记、来源识别与编辑器多宿主迁移机制。 |
| installs for every set-up editor (claude + cursor + codex) | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | CLI 不要求 ok init 或已发现的编辑器，指定 Pack 可初始化；默认单一 .agents/skills 位置。dry-run 不落盘。 |
| installs the codebase-wiki pack skill from the source assets | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | CLI 不要求 ok init 或已发现的编辑器，指定 Pack 可初始化；默认单一 .agents/skills 位置。dry-run 不落盘。 |
| a decomposed pack installs its root skill plus every member skill | 不适用 | — | software-lifecycle 分解 Pack 未交付。 |
| no editor set up: skips skill materialization without creating a host root | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | CLI 不要求 ok init 或已发现的编辑器，指定 Pack 可初始化；默认单一 .agents/skills 位置。dry-run 不落盘。 |
| no-op for a pack that ships no skill | 不适用 | — | 无 Skill Pack 的成功 no-op 不适用；唯一 codebase-wiki Pack 之外的名称由配置拒绝。 |
| re-seed preserves a user-edited pack skill (no rm+cp clobber) | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | 保留已有文件与同名 Skill 整目录；上游 foreign Skill conflict 改为 preserve，不更新、不比较所有权。frontmatter 另见 partial writes 用例。 |
| a user-owned same-named skill is a reported conflict, never clobbered | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：dry-run checks resources without creating paths; seed preserves edited files and complete Skills | 保留已有文件与同名 Skill 整目录；上游 foreign Skill conflict 改为 preserve，不更新、不比较所有权。frontmatter 另见 partial writes 用例。 |
| refuses to install through an editor dir that symlinks outside the project | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：seed path constraints preserve existing roots and reject external, null and symlink targets | 路径通过配置/Skills 位置进入 CLI 而非用户提供内部计划；验证越界、NUL 和符号链接拒绝、失败前无写入。 |
| no duplicate is authored beside it, and no conflict is reported | 不适用 | — | 未采用上游旧 Skill 名、skills.sh 更新/锁定标记、来源识别与编辑器多宿主迁移机制。 |
| still fans out into an editor set up after it was installed | 不适用 | — | 未采用上游旧 Skill 名、skills.sh 更新/锁定标记、来源识别与编辑器多宿主迁移机制。 |
| no lock entry but matching metadata.pack reads as ours | 不适用 | — | 未采用上游旧 Skill 名、skills.sh 更新/锁定标记、来源识别与编辑器多宿主迁移机制。 |
| another pack's id in the frontmatter is not ours | 不适用 | — | 未采用上游旧 Skill 名、skills.sh 更新/锁定标记、来源识别与编辑器多宿主迁移机制。 |
| an unreadable or absent bundle is undecidable, never ours | 不适用 | — | 未采用上游旧 Skill 名、skills.sh 更新/锁定标记、来源识别与编辑器多宿主迁移机制。 |
| a skills.sh URL naming the OK skills repo still reads as ours | 不适用 | — | 未采用上游旧 Skill 名、skills.sh 更新/锁定标记、来源识别与编辑器多宿主迁移机制。 |
| a genuinely foreign import source is still the user's | 不适用 | — | 未采用上游旧 Skill 名、skills.sh 更新/锁定标记、来源识别与编辑器多宿主迁移机制。 |
| a pack id in the body, not the frontmatter, is not ours | 不适用 | — | 未采用上游旧 Skill 名、skills.sh 更新/锁定标记、来源识别与编辑器多宿主迁移机制。 |
| rolls the partial tree back so a later seed retries instead of reading it as present | 适配 | [cli.test.ts](../../../../packages/cli/tests/cli.test.ts)：a partial Skill copy leaves no adopted directory and the next seed retries | 上游 mock copy 故障改为测试构建注入真实 seed 的 copy 步骤；验证临时树清理、退出 2 和重试。 |

## 本地补充用例

[rules.test.ts](../../../../packages/cli/tests/rules.test.ts) 的 metadata 与 bodyCases 表逐项命名六组 Schema、Wiki 链接位置、日志日历与排序、索引、保留文件名、MDX、匹配和 draft-06 边界；[cli.test.ts](../../../../packages/cli/tests/cli.test.ts) 补充实际覆盖、部分失败、异常到退出码、文本／JSON 一致与当前配置约定。[独立安装入口](../../../../packages/cli/tests/wiki-package-acceptance.mjs) 验证真实 tarball，不复用开发依赖链接。具体断言由测试维护，不在此复抄。
