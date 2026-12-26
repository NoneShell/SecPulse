// SecPulse 的网络安全分类、标签、主体和事件归组配置。
// 类别 key、实体 id 和主题 slug 会进入公开 URL；上线后保持稳定。

export const CATEGORIES = [
  { key: "vulnerabilities", tagColor: "red", label: "漏洞", feedLabel: "漏洞与补丁", section: "漏洞与补丁", guide: "新披露或实质更新的漏洞、安全公告、受影响版本、补丁和缓解措施。只有产品更新而没有安全影响的不归入这里。" },
  { key: "active-threats", tagColor: "orange", label: "活跃威胁", feedLabel: "在野利用与攻击活动", section: "活跃威胁", guide: "已观察到的在野利用、零日攻击、攻击链、勒索活动和应急处置；必须有可信来源支持，不能把公开 PoC 自动写成在野利用。" },
  { key: "threat-intelligence", tagColor: "purple", label: "威胁情报", feedLabel: "威胁情报", section: "威胁情报", guide: "攻击组织、恶意软件家族、基础设施、技战术和可核验 IOC 的研究与更新。" },
  { key: "application-cloud", tagColor: "blue", label: "应用与云", feedLabel: "应用、云与供应链安全", section: "安全工程", guide: "Web、身份、云、容器、Kubernetes、开发安全和软件供应链的漏洞、攻击与防御实践。" },
  { key: "iot-ot-firmware", tagColor: "turquoise", label: "IoT 与固件", feedLabel: "IoT、固件与工控安全", section: "IoT、固件与工控", guide: "路由器、嵌入式设备、固件、移动终端、物联网和工控系统的安全研究、漏洞与攻击。" },
  { key: "papers", tagColor: "violet", label: "安全论文", feedLabel: "网络安全论文", section: "论文与学术研究", guide: "以论文、预印本或正式会议录为主要载体，提出新的安全问题、方法、系统、测量或实验结论。厂商研究博客、漏洞分析和工具发布不因技术深入而归入论文。" },
  { key: "research-tools", tagColor: "green", label: "研究与工具", feedLabel: "安全研究与工具", section: "研究与实践", guide: "论文之外，有可复用方法或新发现的漏洞研究、检测方法、开源工具和高质量技术实践。", commentary: true },
  { key: "incidents-policy", tagColor: "gray", label: "事件与政策", feedLabel: "安全事件与政策", section: "事件与政策", guide: "数据泄露、供应链事故、执法行动、行业变化、法律法规和安全政策；单纯市场营销或泛科技新闻不收。" },
] as const satisfies ReadonlyArray<{ key: string; tagColor: string; label: string; feedLabel?: string; section: string; guide: string; commentary?: true }>;

export const RELEASE: { category: string; tag: string; unit: string; leadCategory?: string } | null = {
  category: "vulnerabilities",
  tag: "漏洞披露",
  unit: "个重要漏洞",
  leadCategory: "active-threats",
};

export const PLAIN_TERMS: readonly string[] = ["cve", "cwe", "cvss", "kev", "ioc", "ttp", "apt", "rce", "0day", "0-day", "poc", "psirt", "cert"];

export const ITEM_TYPES = [
  "vulnerability_advisory",
  "active_exploitation",
  "threat_report",
  "security_tool",
  "research_paper",
  "incident_policy",
  "tutorial_analysis",
] as const;

export const CATEGORY_TAGS = [
  "漏洞披露", "在野利用", "威胁情报", "恶意软件", "安全工具", "论文/研究", "教程/实践", "事件响应", "行业动态", "政策/监管", "其他",
] as const;

export const TOPIC_TAGS = [
  "RCE", "权限提升", "身份认证", "Web安全", "云原生", "供应链", "IoT/固件", "工控/OT", "移动安全", "Windows", "Linux", "macOS", "开源生态", "漏洞利用", "防御/检测", "数据泄露", "加密/协议", "系统安全", "程序分析", "隐私", "密码学", "硬件安全", "AI安全", "人因安全", "网络测量",
] as const;

export const ENTITY_TAGS = ["CISA", "MITRE", "Microsoft", "Google", "Apple", "Cisco", "Palo Alto Networks", "Fortinet", "Broadcom", "GitHub"] as const;

export const TAG_SYNONYMS: Readonly<Record<string, string>> = {
  漏洞: "漏洞披露", CVE: "漏洞披露", 安全公告: "漏洞披露", 补丁: "漏洞披露",
  零日: "在野利用", "0day": "在野利用", "0-day": "在野利用", 活跃利用: "在野利用", 已利用: "在野利用",
  APT: "威胁情报", 攻击组织: "威胁情报", IOC: "威胁情报", TTP: "威胁情报",
  木马: "恶意软件", 勒索软件: "恶意软件", 后门: "恶意软件", 僵尸网络: "恶意软件",
  工具: "安全工具", 开源: "安全工具", 仓库: "安全工具", 论文: "论文/研究", 研究: "论文/研究",
  教程: "教程/实践", 指南: "教程/实践", 实践: "教程/实践", 应急: "事件响应", 取证: "事件响应",
  政策: "政策/监管", 监管: "政策/监管", 法规: "政策/监管", 泄露: "数据泄露", 固件: "IoT/固件", 物联网: "IoT/固件",
  容器: "云原生", Kubernetes: "云原生", K8s: "云原生", 软件供应链: "供应链", 检测: "防御/检测", 防御: "防御/检测",
  系统研究: "系统安全", 程序分析: "程序分析", 隐私保护: "隐私", 应用密码学: "密码学", 侧信道: "硬件安全", 大模型安全: "AI安全", LLM安全: "AI安全", 用户研究: "人因安全", 测量研究: "网络测量",
};

export const TAG_DISPLAY: Readonly<Record<string, string | null>> = {
  "论文/研究": "研究", "教程/实践": "实践", "政策/监管": "政策", "IoT/固件": "IoT 与固件", "工控/OT": "工控安全", "防御/检测": "检测与防御",
};

export const ENTITIES: Record<string, { name: string; displayTag: string | null; aliases: string[]; orgNames?: string[]; otherNames?: string[]; ownerOnly?: true }> = {
  cisa: { name: "CISA", displayTag: "CISA", aliases: ["CISA", "Cybersecurity and Infrastructure Security Agency"], orgNames: ["CISA"] },
  mitre: { name: "MITRE", displayTag: "MITRE", aliases: ["MITRE", "CVE", "ATT&CK"], orgNames: ["MITRE"] },
  "cert-cc": { name: "CERT/CC", displayTag: null, aliases: ["CERT/CC", "CERT Coordination Center"], orgNames: ["CERT/CC"] },
  microsoft: { name: "Microsoft", displayTag: "Microsoft", aliases: ["Microsoft", "微软", "MSRC", "Windows"], orgNames: ["Microsoft", "MSRC", "Microsoft Security Response Center"] },
  google: { name: "Google", displayTag: "Google", aliases: ["Google", "谷歌", "Project Zero", "Mandiant"], orgNames: ["Google", "Google Threat Intelligence", "Mandiant", "Project Zero"] },
  apple: { name: "Apple", displayTag: "Apple", aliases: ["Apple", "苹果", "iOS", "macOS"], orgNames: ["Apple"] },
  cisco: { name: "Cisco", displayTag: "Cisco", aliases: ["Cisco", "思科", "Cisco Talos", "Talos"], orgNames: ["Cisco", "Cisco Talos", "Talos"] },
  "palo-alto": { name: "Palo Alto Networks", displayTag: null, aliases: ["Palo Alto Networks", "Unit 42", "PAN-OS"], orgNames: ["Palo Alto Networks", "Unit 42"] },
  fortinet: { name: "Fortinet", displayTag: "Fortinet", aliases: ["Fortinet", "FortiGuard", "FortiOS"], orgNames: ["Fortinet", "FortiGuard Labs"] },
  broadcom: { name: "Broadcom / VMware", displayTag: null, aliases: ["Broadcom", "VMware", "ESXi", "vCenter"], orgNames: ["Broadcom", "VMware"] },
  github: { name: "GitHub", displayTag: "GitHub", aliases: ["GitHub", "GitHub Security Lab"], orgNames: ["GitHub", "GitHub Security Lab"] },
  crowdstrike: { name: "CrowdStrike", displayTag: null, aliases: ["CrowdStrike", "Falcon", "OverWatch"], orgNames: ["CrowdStrike"] },
  trendmicro: { name: "Trend Micro / ZDI", displayTag: null, aliases: ["Trend Micro", "趋势科技", "Zero Day Initiative", "ZDI"], orgNames: ["Trend Micro", "Zero Day Initiative", "ZDI"] },
  rapid7: { name: "Rapid7", displayTag: null, aliases: ["Rapid7", "Metasploit"], orgNames: ["Rapid7"] },
};

export const IDENTITY_LEXICON: ReadonlyArray<{ id: string; name: string; patterns: RegExp[] }> = [
  { id: "cisa", name: "CISA", patterns: [/\bcisa\b|Cybersecurity and Infrastructure Security Agency/i] },
  { id: "mitre", name: "MITRE", patterns: [/\bmitre\b|\bCVE-\d{4}-\d+\b|ATT&CK/i] },
  { id: "microsoft", name: "Microsoft", patterns: [/microsoft|微软|\bmsrc\b|\bwindows\b/i] },
  { id: "google", name: "Google", patterns: [/google|谷歌|project\s*zero|mandiant/i] },
  { id: "apple", name: "Apple", patterns: [/\bapple\b|苹果|\bios\b|\bmacos\b/i] },
  { id: "cisco", name: "Cisco", patterns: [/cisco|思科|\btalos\b/i] },
  { id: "palo-alto", name: "Palo Alto Networks", patterns: [/palo\s*alto|unit\s*42|pan-os/i] },
  { id: "fortinet", name: "Fortinet", patterns: [/fortinet|fortiguard|fortios/i] },
  { id: "broadcom", name: "Broadcom / VMware", patterns: [/broadcom|vmware|\besxi\b|vcenter/i] },
  { id: "github", name: "GitHub", patterns: [/github/i] },
];

export const PUBLISHER_DOMAINS: ReadonlyArray<{ entityId: string; domains: readonly string[] }> = [
  { entityId: "cisa", domains: ["cisa.gov"] },
  { entityId: "mitre", domains: ["mitre.org", "cve.org", "attack.mitre.org"] },
  { entityId: "cert-cc", domains: ["kb.cert.org"] },
  { entityId: "microsoft", domains: ["msrc.microsoft.com", "microsoft.com"] },
  { entityId: "google", domains: ["googleprojectzero.blogspot.com", "cloud.google.com", "google.com"] },
  { entityId: "apple", domains: ["support.apple.com", "apple.com"] },
  { entityId: "cisco", domains: ["sec.cloudapps.cisco.com", "talosintelligence.com", "cisco.com"] },
  { entityId: "palo-alto", domains: ["unit42.paloaltonetworks.com", "paloaltonetworks.com"] },
  { entityId: "fortinet", domains: ["fortiguard.com", "fortinet.com"] },
  { entityId: "broadcom", domains: ["support.broadcom.com", "blogs.vmware.com"] },
];

export const IDENTITY_CONTEXT_ALIASES: ReadonlyArray<{ entityId: string; pattern: RegExp }> = [
  { entityId: "google", pattern: /Google Threat Intelligence|GTIG/i },
  { entityId: "trendmicro", pattern: /Zero Day Initiative|\bZDI\b/i },
];

export const GROUPING_PACK = {
  entities: [
    { id: "cisa", pattern: /\bcisa\b/i },
    { id: "mitre", pattern: /\bmitre\b|\bCVE\b|ATT&CK/i },
    { id: "microsoft", pattern: /microsoft|微软|\bwindows\b|\bexchange\b|\boffice\b/i },
    { id: "google", pattern: /google|谷歌|project\s*zero|mandiant|\bchrome\b|\bandroid\b/i },
    { id: "apple", pattern: /\bapple\b|苹果|\bios\b|\bmacos\b/i },
    { id: "cisco", pattern: /cisco|思科|\btalos\b/i },
    { id: "palo-alto", pattern: /palo\s*alto|unit\s*42|pan-os/i },
    { id: "fortinet", pattern: /fortinet|fortiguard|fortios/i },
    { id: "broadcom", pattern: /broadcom|vmware|\besxi\b|vcenter/i },
    { id: "github", pattern: /github/i },
    { id: "crowdstrike", pattern: /crowdstrike|falcon/i },
    { id: "trendmicro", pattern: /trend\s*micro|趋势科技|zero\s*day\s*initiative|\bzdi\b/i },
    { id: "rapid7", pattern: /rapid7|metasploit/i },
  ],
  productFamilies: [
    "windows", "exchange", "office", "chrome", "android", "ios", "macos", "linux", "vmware", "esxi", "vcenter", "fortios", "pan-os", "sonicwall", "citrix", "confluence", "jira", "gitlab", "github", "kubernetes", "docker", "openssl", "openssh", "wordpress",
  ],
  familyAliases: { k8s: "kubernetes", mac: "macos" },
  ambiguousBareFamilies: [],
  hostSurfaces: [/\b(?:CVE-\d{4}-\d+|CWE-\d+|RCE|0[- ]?day|zero[- ]day|远程代码执行|权限提升|身份绕过)\b/gi],
  benchmarks: [],
  researchOrgs: ["cisa", "mitre", "cert", "mandiant", "crowdstrike", "unit 42", "talos", "zdi"],
  rollingUrlPrefixes: ["https://www.cisa.gov/known-exploited-vulnerabilities-catalog"],
} as const satisfies {
  readonly entities: ReadonlyArray<{ readonly id: string; readonly pattern: RegExp }>;
  readonly productFamilies: readonly string[];
  readonly familyAliases?: Readonly<Record<string, string>>;
  readonly ambiguousBareFamilies?: readonly string[];
  readonly hostSurfaces: readonly RegExp[];
  readonly benchmarks: ReadonlyArray<{ readonly id: string; readonly pattern: RegExp }>;
  readonly researchOrgs: readonly string[];
  readonly rollingUrlPrefixes: readonly string[];
};
