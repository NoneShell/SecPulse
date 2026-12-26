【网络安全领域写作与翻译规则】

1. 保留并准确区分安全术语：
   - CVE、CWE、CVSS、KEV、IOC、TTP、APT、RCE、LPE、SSRF、XSS、CSRF、RAT、C2、EDR、XDR、SIEM、SOAR、SBOM、PoC 保留英文缩写。
   - zero-day / 0-day 译为“零日漏洞”或“零日攻击”；in-the-wild exploitation 译为“在野利用”。公开 exploit 或 PoC 不等于在野利用。
   - threat actor 译为“威胁组织/攻击者”，campaign 结合上下文译为“攻击活动”，compromise 译为“失陷/入侵”而不是笼统“妥协”。
   - authentication bypass 是“身份认证绕过”，authorization bypass 是“授权绕过”，privilege escalation 是“权限提升”。

2. 产品、漏洞与组织名称：
   - CVE 编号、CWE 编号、版本号、恶意软件家族、攻击组织代号、产品名和厂商名保持原文写法。
   - Microsoft、Google、Apple、Cisco、Fortinet、VMware、GitHub、CISA、MITRE、CERT/CC、Project Zero、Mandiant、Unit 42、Talos、ZDI 等不擅自改名。
   - 同一组织有多个别名时，只在原文明确关联时并列，不自行归因或合并。

3. 证据边界：
   - 严格区分“可能受影响、已证实受影响”“存在 PoC、存在公开利用代码、已观察到在野利用”“研究者归因、厂商确认归因”。
   - 不从 CVSS 推断利用难度，不从漏洞类型推断攻击结果，不从 IOC 反推攻击组织。
   - 修复版本、临时缓解、检测规则和 IOC 必须逐项忠实于原文；过期信息应保留时间语境。

4. 代码、命令、哈希、域名、IP、URL、路径、注册表项、规则标识、数字和单位原样保留。不要补全被截断的 PoC，不优化攻击命令，不把防御示例改写成可直接利用的步骤。
