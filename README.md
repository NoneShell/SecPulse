# SecPulse / 安全脉搏

SecPulse 是面向个人研究与防御实践的网络安全情报日报。它持续收集漏洞公告、在野利用、威胁情报、安全事件、IoT/固件研究和安全工具，使用模型完成相关性预筛、独立评分、事件归并和中文摘要，并通过网页、RSS、公开 API 与 MCP 提供结果。

项目基于 [AIHOT](https://github.com/KKKKhazix/AIHOT) 的 MIT 开源引擎维护。本站品牌、行业知识、信源和筛选标准位于 `site/` 与 `industry/`；通用引擎更新通过 `upstream` 远端持续同步。

## 内容范围

- 漏洞披露、补丁和缓解措施
- 在野利用、零日攻击和攻击活动
- 攻击组织、恶意软件、IOC 与 TTP
- Web、身份、云、容器和软件供应链安全
- IoT、固件、移动终端与工控安全
- 安全研究、检测方法、工具与工程实践
- arXiv、IACR 与安全顶会论文
- 数据泄露、事件响应、政策与监管

公开 PoC 不会自动判定为在野利用；CVE、受影响版本、利用状态、IOC、归因和修复信息必须有原文支持。

## 目录边界

| 目录 | 作用 |
| --- | --- |
| `site/` | SecPulse 名称、页面文案、品牌、模型入口和公开接口描述 |
| `industry/` | 安全分类、主题、信源、提示词、评分与门槛 |
| `modules/` | 只属于 SecPulse 的扩展功能；第一版保持为空 |
| `apps/`、`packages/` | 上游引擎；除通用修复外不做站点定制 |

目前唯一的核心引擎差异是让搜索索引从动态行业配置读取公开分类，避免写死 AI 示例分类。

## 模型

生产环境通过 LocalServices NewAPI 调用 DGX Spark：

```dotenv
LLM_BASE_URL=http://localservices_newapi:3000/v1
LLM_MODEL=deepseek-v4.1-flash-1214
LLM_API_KEY=<SecPulse 专用 Token>
LLM_EXTRA_JSON={}
```

该模型已经验证兼容 OpenAI Chat Completions 和 `response_format: {"type":"json_object"}`。模型密钥只保存在部署仓库的 mode-600 `.env`，不进入本仓库。

## 本地检查

需要 Node.js 24+ 与 PostgreSQL 17：

```bash
npm ci --no-audit --no-fund
npm run typecheck
DATABASE_URL=postgres://127.0.0.1:5432/secpulse_test npm test
npm run build -w @aihot/web
npx playwright install chromium webkit
npm run test:web
```

容器部署与数据库迁移沿用上游机制：`setup` 先执行迁移和初始信源导入，然后启动 `api` 与 `worker`。生产部署由 LocalServices 单独管理，不使用本仓库 Compose 中的 Caddy。

## 信源原则

- `T1`：CISA、厂商安全公告和官方协调机构。
- `T1_5`：厂商安全研究团队、可信研究实验室和事件响应报告。
- `T2`：专业安全媒体与中文安全社区。
- 自部署实例允许网页和全文 RSS 展示已抓取的完整正文；仍保留原文链接与来源信息。
- `industry/sources.json` 只负责首次导入；已经存在的信源不会被文件覆盖或删除。

当前信源均经过 HTTP 可用性与解析检查；本地 RSSHub 提供安全公众号聚合与 CISA KEV 今日漏洞源。官方安全通告覆盖 Cisco、Palo Alto Networks、Ubuntu、Debian、Red Hat、CISA ICS、CERT/CC、JPCERT/CC、Siemens ProductCERT、SonicWall、AWS、Google Cloud、Kubernetes、GitLab 和 Jenkins；厂商研究源覆盖 CrowdStrike、SentinelLabs、Check Point Research、Google Threat Intelligence、Cloudflare Security、Securelist、ESET、Malwarebytes Labs、PortSwigger Research 和 SANS ISC。新增信源只回填近期内容，避免大型历史 Feed 淹没精选队列。

论文发现源包括 arXiv `cs.CR`、IACR Cryptology ePrint，以及 USENIX Security 和 NDSS 官方论文页。预印本先经过摘要筛选，正式会议论文以同行评审信源单独标记；IEEE S&P 与 ACM CCS 要等官方逐篇论文链接/PDF 出现后再接入，避免把会议录标题误当论文。PDF 深度解析只面向后续入选论文。

## 上游维护

详细流程见 [docs/upstream-maintenance.md](docs/upstream-maintenance.md)。生产只部署通过测试的 `main` 提交，不直接跟随上游移动分支。

## 论文深度阅读模块

`modules/papers/` 提供独立的 `/papers` 论文库、预印本/同行评审筛选、版本映射、论文精选 RSS、MCP 搜索和 PDF 深度解读。公开论文元数据存放在模块自己的 PostgreSQL 表；PDF 与提取文本存放在 `AIHOT_DATA_DIR/papers/`。

精选论文自动进入深度解析，其他论文可在详情页手动触发。PDF 由部署侧独立的 `paper-parser` 容器使用 Poppler 解析；该容器无外网、只读根文件系统、无 Linux capabilities，并限制 CPU、内存、进程数和临时空间。模型调用继续通过引擎的回执与预算机制，使用模型步骤 `papers`（环境变量 `PAPERS_MODEL` 可覆盖默认模型）。

## 许可与内容边界

源码遵循上游 MIT License。第三方文章、公告和图片版权归各来源所有。SecPulse 只用于合法的安全研究、防御和信息整理，不授权对未经许可的系统进行扫描、利用或访问。
