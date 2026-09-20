/** Host-authored examples: stable module materials are copied separately and compared byte for byte. */
export const capabilitySamples = {
  subsystems: {
    name: 'report',
    en: `# Report subsystem

## Summary

Python callers and CLI users obtain the count and sum of integer lists. This module owns input validation and calculation, not persistence, networking or deployment.

## Table of Contents

- [Interfaces and guarantees](#interfaces)
- [Evidence and maintenance](#evidence)

<a id="interfaces"></a>

## Interfaces and guarantees

[report.py](../../report.py) declares summarize(values) and the stdin CLI. summarize accepts a list of integers, including negative values and an empty list. It rejects booleans, non-integer elements and non-list inputs with ValueError: expected a JSON list of integers. It returns a fresh dictionary with count and total and does not mutate the caller's list. Empty input returns both values as zero. Calculation is synchronous and has no resource-release or durability obligation. There is no plugin interface.

The CLI reads one JSON value from stdin. Valid input prints the JSON result and exits zero. Invalid JSON or invalid values produce a diagnostic on stderr, no result on stdout, and exit 2. Neither path writes project files; repeated execution recalculates from stdin without retained state. Callers own their inputs and subsequent use of the result.

<a id="evidence"></a>

## Evidence and maintenance

[Business tests](../../test_report.py) exercise ordinary, empty, boolean and non-list inputs. From the repository root with Python 3, run python3 -m unittest -v; CLI checks separately exercise stdin, stdout, stderr and exit status. The checks do not establish behavior for an untested Python platform. [Project rules](../../AGENTS.md) bind architecture and decision ownership. Follow [SCHEMA](SCHEMA.md) and reassess every new public behavior as well as changed excerpts. The root README owns navigation.

## Dev Note

None.
`,
    zh: `# 报表子系统

## 摘要

Python 调用者与 CLI 用户可以获得整数列表的数量及总和。本模块负责输入校验与计算，不负责持久化、网络或部署。

## 目录

- [接口与保证](#interfaces)
- [证据与维护](#evidence)

<a id="interfaces"></a>

## 接口与保证

[report.py](../../report.py)声明 summarize(values) 和 stdin CLI。summarize 接受整数列表，包括负数及空列表。布尔值、非整数元素和非列表输入触发 ValueError：expected a JSON list of integers。返回新的字典，包含 count 和 total，不修改调用者列表。空输入的两项值均为零。计算是同步的，没有资源释放或持久性义务，不提供插件接口。

CLI 从 stdin 读取一个 JSON 值。有效输入输出 JSON 结果并以零退出。非法 JSON 或非法值在 stderr 产生诊断，stdout 不输出结果，退出码为 2。两条路径都不写项目文件；重复执行从 stdin 重新计算，不保留状态。输入及结果后续使用归调用者负责。

<a id="evidence"></a>

## 证据与维护

[业务测试](../../test_report.py)覆盖普通、空、布尔值和非列表输入。使用 Python 3，从仓库根目录运行 python3 -m unittest -v；CLI 检查另外验证 stdin、stdout、stderr 及退出状态。这些检查不证明未经测试的 Python 平台行为。[项目规则](../../AGENTS.md)绑定架构与决定归属。遵循 [SCHEMA](SCHEMA.zh.md)，重新审查每项新增公开行为及变更摘录。根 README 负责导航。

## 开发备注

无。
`,
  },
  cookbook: {
    name: 'check-input',
    en: `# Check input rejection

## Summary

Verify integer-input rejection and recovery when maintaining the report CLI. This recipe is a development check for a disposable checkout; it does not migrate production data.

## Table of Contents

- [Starting conditions](#start)
- [Operations and observations](#operations)
- [Retry and maintenance](#retry)

<a id="start"></a>

## Starting conditions

Use Python 3 in the repository root containing [report.py](../../report.py) and [test_report.py](../../test_report.py). Begin with the unmodified valid implementation and no pending business edits. No credentials, external services or special data are required. These stdin inputs are literal values, not placeholders.

<a id="operations"></a>

## Operations and observations

1. Pipe invalid input to the real CLI:

\`\`\`sh
printf '[true]\\n' | python3 report.py
\`\`\`

Expect exit 2, stderr containing expected a JSON list of integers, and empty stdout. A shell pipeline reports the Python process status; do not call the nonzero result a tool failure without inspecting the diagnostic.

2. Correct the input and rerun:

\`\`\`sh
printf '[]\\n' | python3 report.py
\`\`\`

Expect exit zero and JSON count 0 and total 0. The rejected input is not retained.

3. Independently verify the final contract:

\`\`\`sh
python3 -m unittest -v
\`\`\`

Expect all business tests to pass. Compare project files before and after the CLI calls; neither CLI call writes files. The test command may create Python bytecode caches, which are disposable and ignored.

<a id="retry"></a>

## Retry and maintenance

Invalid input needs correction, not rollback. Repeating either CLI command produces the same result with no accumulated project state. If Python or the source file is unavailable, restore that prerequisite before continuing; a missing executable is not evidence of correct rejection. Retain the command, environment, status and observed output. Rerun affected steps after input, entry or diagnostic changes under [SCHEMA](SCHEMA.md). The root README owns navigation; the [project entry](../../AGENTS.md) binds language scope and checks. No remote platform coverage is claimed.

## Dev Note

None.
`,
    zh: `# 检查输入拒绝

## 摘要

维护报表 CLI 时验证整数输入拒绝与恢复。本配方是在可丢弃检出中执行的开发检查，不迁移生产数据。

## 目录

- [开始条件](#start)
- [操作与观察](#operations)
- [复跑与维护](#retry)

<a id="start"></a>

## 开始条件

使用 Python 3，在包含 [report.py](../../report.py) 和 [test_report.py](../../test_report.py) 的仓库根目录操作。从未修改的有效实现开始，不含待处理业务修改。无需凭据、外部服务或特殊数据。stdin 输入是字面值，不是占位符。

<a id="operations"></a>

## 操作与观察

1. 将非法输入传给真实 CLI：

\`\`\`sh
printf '[true]\\n' | python3 report.py
\`\`\`

预期退出码为 2，stderr 包含 expected a JSON list of integers，stdout 为空。shell 管道返回 Python 进程状态；未经诊断检查，不能将非零结果视为工具故障。

2. 修正输入并复跑：

\`\`\`sh
printf '[]\\n' | python3 report.py
\`\`\`

预期退出码为零，JSON 的 count 和 total 均为 0。被拒绝的输入不保留。

3. 独立验证最终契约：

\`\`\`sh
python3 -m unittest -v
\`\`\`

预期所有业务测试通过。比较 CLI 调用前后的项目文件；两次 CLI 调用都不写文件。测试命令可能创建 Python 字节码缓存，这些缓存可丢弃且已被忽略。

<a id="retry"></a>

## 复跑与维护

非法输入需要修正，无需回滚。重复任一 CLI 命令会产生相同结果，不累积项目状态。Python 或源码缺失时先恢复前提，再继续执行；可执行程序缺失不能证明正确拒绝。保留命令、环境、状态及观察输出。输入、入口或诊断变化时，按照 [SCHEMA](SCHEMA.zh.md) 重跑受影响步骤。根 README 负责导航，[项目入口](../../AGENTS.md)绑定语言范围与检查。不声称远端平台覆盖。

## 开发备注

无。
`,
  },
  postmortem: {
    name: 'boolean-exercise',
    en: `# Boolean validation exercise

## Summary

This isolated exercise injects a defect that accepts Python bool as int. A true value then contributes one to the total. Ordinary integer tests miss the distinction; an explicit boolean rejection test detects it. This is not a production incident or evidence of affected users.

## Table of Contents

- [Scope and timeline](#timeline)
- [Cause and missed defense](#cause)
- [Guardrail and limits](#guardrail)

<a id="timeline"></a>

## Scope and timeline

The evidence comes from this disposable Python 3 checkout, [source](../../report.py) and [tests](../../test_report.py); acceptance records capture the exact runtime and source hashes. First the unchanged suite passes. The exercise then replaces type(value) is not int with not isinstance(value, int) in summarize. The real CLI with [true] exits zero and prints count 1 and total 1. The ordinary integer test still passes; the boolean rejection test fails with ValueError not raised. Restoring the saved source makes the suite pass and the CLI reject [true] with exit 2.

<a id="cause"></a>

## Cause and missed defense

Python booleans are instances of int, so the broader predicate changes the input contract. The observed wrong output and missing exception follow that change. The source diff and before/after execution establish this cause; no network, timing or deployment hypothesis is needed. Only the disposable fixture was changed and no user data was written.

A test containing only ordinary integers cannot distinguish the predicates. Syntax compilation and documentation checks also pass with the defect; neither checks this business contract. No claim is made about a real CI pipeline or previously released artifact.

<a id="guardrail"></a>

## Guardrail and limits

ReportTests.test_reject_boolean is the implemented regression defense. It fails for the injected predicate and passes after restoring exact type validation; the real CLI is also exercised before and after restoration. The failure diagnostic must be ValueError not raised, not a missing Python executable, timeout or import error. Preserve incident-era observations when the current reference changes. [SCHEMA](SCHEMA.md) owns this report's requirements; [project rules](../../AGENTS.md) bind checks and decision ownership. These observations establish this defect and recovery, not exhaustive validation, remote platform behavior or elimination of all risk. No unexecuted improvement is presented as complete.

## Dev Note

None.
`,
    zh: `# 布尔值校验演练

## 摘要

本次隔离演练注入将 Python bool 当作 int 接受的缺陷，使 true 为总和贡献一。普通整数测试遗漏这个区别，显式布尔值拒绝测试能够发现。本记录不是真实生产事故，也不证明用户受影响。

## 目录

- [范围与时间线](#timeline)
- [原因与漏检](#cause)
- [防护与限制](#guardrail)

<a id="timeline"></a>

## 范围与时间线

证据来自当前可丢弃的 Python 3 检出、[源码](../../report.py)和[测试](../../test_report.py)；验收记录保存准确运行时与源码哈希。首先未修改的测试套件通过。演练随后将 summarize 中的 type(value) is not int 替换为 not isinstance(value, int)。真实 CLI 接收 [true] 后以零退出，输出 count 1 和 total 1。普通整数测试仍通过，布尔值拒绝测试报 ValueError not raised。恢复已保存源码后套件通过，CLI 以退出码 2 拒绝 [true]。

<a id="cause"></a>

## 原因与漏检

Python 布尔值是 int 的实例，因此更宽泛的谓词改变输入契约。观察到的错误输出与缺失异常由此产生。源码差异及变更前后执行确立原因，无需网络、时序或部署假设。仅修改可丢弃样例，没有写入用户数据。

仅包含普通整数的测试无法区分两种谓词。语法编译与文档检查在缺陷下也通过，它们都不检查这个业务契约。不声称真实 CI 流水线或既有发布产物有此问题。

<a id="guardrail"></a>

## 防护与限制

ReportTests.test_reject_boolean 是已实现回归防护。注入谓词时失败，恢复精确类型校验后通过；恢复前后也实际执行真实 CLI。失败诊断必须为 ValueError not raised，不能是 Python 程序缺失、超时或导入错误。当前参考变化时保留演练当时的观察。[SCHEMA](SCHEMA.zh.md)维护本报告要求，[项目规则](../../AGENTS.md)绑定检查与决定归属。这些观察证明特定缺陷与恢复，不证明穷尽校验、远端平台行为或全部风险消除。不把未执行改进写成已完成。

## 开发备注

无。
`,
  },
}
