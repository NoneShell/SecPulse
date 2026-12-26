// English labels for SecPulse taxonomy and topics.
import type { CATEGORIES } from "./taxonomy.ts";

type CategoryKey = (typeof CATEGORIES)[number]["key"];

export const CATEGORY_EN: Record<CategoryKey, { label: string; feedLabel: string; section: string }> = {
  vulnerabilities: { label: "Vulnerabilities", feedLabel: "Vulnerabilities & Patches", section: "Vulnerabilities & patches" },
  "active-threats": { label: "Active Threats", feedLabel: "Exploitation & Campaigns", section: "Active threats" },
  "threat-intelligence": { label: "Threat Intelligence", feedLabel: "Threat Intelligence", section: "Threat intelligence" },
  "application-cloud": { label: "App & Cloud", feedLabel: "Application, Cloud & Supply Chain Security", section: "Security engineering" },
  "iot-ot-firmware": { label: "IoT, OT & Firmware", feedLabel: "IoT, Firmware & OT Security", section: "IoT, firmware & OT" },
  papers: { label: "Security Papers", feedLabel: "Cybersecurity Papers", section: "Papers & academic research" },
  "research-tools": { label: "Research & Tools", feedLabel: "Security Research & Tools", section: "Research & practice" },
  "incidents-policy": { label: "Incidents & Policy", feedLabel: "Security Incidents & Policy", section: "Incidents & policy" },
};

export const TAG_EN: Record<string, string> = {
  漏洞披露: "Vulnerability disclosure", 在野利用: "Active exploitation", 威胁情报: "Threat intelligence", 恶意软件: "Malware",
  安全工具: "Security tools", "论文/研究": "Research", 研究: "Research", "教程/实践": "Practice", 实践: "Practice",
  事件响应: "Incident response", 行业动态: "Industry", "政策/监管": "Policy", 政策: "Policy", 其他: "Other",
  RCE: "RCE", 权限提升: "Privilege escalation", 身份认证: "Identity", Web安全: "Web security", 云原生: "Cloud native",
  供应链: "Supply chain", "IoT/固件": "IoT & firmware", "IoT 与固件": "IoT & firmware", "工控/OT": "ICS/OT", 工控安全: "ICS/OT",
  移动安全: "Mobile security", Windows: "Windows", Linux: "Linux", macOS: "macOS", 开源生态: "Open source",
  漏洞利用: "Exploitation", "防御/检测": "Detection & defense", 检测与防御: "Detection & defense", 数据泄露: "Data breach", "加密/协议": "Crypto & protocols",
  系统安全: "Systems security", 程序分析: "Program analysis", 隐私: "Privacy", 密码学: "Cryptography", 硬件安全: "Hardware security", AI安全: "AI security", 人因安全: "Human factors", 网络测量: "Internet measurement",
};

export const TOPIC_EN: Record<string, { name: string; definition: string }> = {
  cisa: { name: "CISA", definition: "Known exploited vulnerabilities, joint advisories and critical-infrastructure guidance from CISA." },
  mitre: { name: "MITRE / CVE / ATT&CK", definition: "Updates to CVE, ATT&CK and MITRE security research and methods." },
  "cert-cc": { name: "CERT/CC", definition: "Coordinated vulnerability disclosures, vendor notes and vulnerability guidance from CERT/CC." },
  microsoft: { name: "Microsoft / MSRC", definition: "Security advisories, patches and research for Windows, Exchange, Office and Azure." },
  google: { name: "Google / Project Zero / Mandiant", definition: "Chrome and Android security, Project Zero research and Mandiant threat intelligence." },
  apple: { name: "Apple", definition: "Security updates and exploited vulnerabilities across iOS, macOS and Safari." },
  cisco: { name: "Cisco / Talos", definition: "Cisco product advisories and Talos research on malware, vulnerabilities and campaigns." },
  "palo-alto": { name: "Palo Alto Networks / Unit 42", definition: "PAN-OS advisories and Unit 42 threat and incident research." },
  fortinet: { name: "Fortinet / FortiGuard", definition: "Fortinet product advisories and FortiGuard Labs threat research." },
  "broadcom-vmware": { name: "Broadcom / VMware", definition: "Security updates and exploitation affecting VMware, ESXi and vCenter." },
  github: { name: "GitHub Security", definition: "Open-source vulnerabilities, software supply-chain research and security tools." },
  crowdstrike: { name: "CrowdStrike", definition: "Threat actor, campaign, malware and incident-response research from CrowdStrike." },
  "trendmicro-zdi": { name: "Trend Micro / ZDI", definition: "Vulnerability disclosures, contests and threat research from Trend Micro and ZDI." },
  rapid7: { name: "Rapid7", definition: "Vulnerability research, Metasploit validation, detection and incident-response practice." },
  vulnerabilities: { name: "Vulnerabilities & Patches", definition: "New vulnerabilities, affected versions, patches, mitigations and risk boundaries." },
  "active-exploitation": { name: "Active Exploitation & Zero-days", definition: "Credibly observed exploitation, zero-days and real attack chains." },
  "threat-intelligence": { name: "Threat Intelligence", definition: "Threat actors, malware, infrastructure, tactics and verifiable indicators." },
  "web-identity": { name: "Web & Identity Security", definition: "Web applications, APIs, authentication, authorization and browser security." },
  "cloud-native": { name: "Cloud & Cloud-native Security", definition: "Cloud platforms, containers, Kubernetes and infrastructure-as-code security." },
  "supply-chain": { name: "Software Supply Chain", definition: "Risks in dependencies, builds, releases, package managers and open source." },
  "iot-firmware": { name: "IoT & Firmware", definition: "Routers, embedded devices, mobile platforms, firmware and hardware attack surfaces." },
  "ot-industrial": { name: "ICS & OT", definition: "Vulnerabilities and attacks affecting industrial control and critical infrastructure." },
  "detection-response": { name: "Detection & Response", definition: "Detection rules, log analysis, incident response, forensics and mitigations." },
  "systems-security": { name: "Systems Security", definition: "Operating systems, virtualization, trusted execution and secure system design." },
  "program-analysis": { name: "Program Analysis", definition: "Static and dynamic analysis, fuzzing, binary analysis and vulnerability discovery." },
  privacy: { name: "Privacy", definition: "Privacy measurement, data protection, anonymity and privacy-enhancing technologies." },
  cryptography: { name: "Cryptography", definition: "Applied and theoretical cryptography, protocols and cryptanalysis." },
  "hardware-security": { name: "Hardware Security", definition: "Microarchitecture, side channels, trusted hardware and physical attacks." },
  "ai-security": { name: "AI & LLM Security", definition: "Attacks, defenses and measurements for machine learning and agent systems." },
  "human-security": { name: "Human Factors", definition: "Usable security, social engineering and how people interact with security controls." },
  "network-measurement": { name: "Internet Measurement", definition: "Large-scale measurement of networks, abuse, exposure and security ecosystems." },
  "vulnerability-advisories": { name: "Vulnerability Advisories", definition: "Vulnerability and patch information from vendors and coordinators." },
  "campaign-reports": { name: "Campaign Reports", definition: "Investigations of real campaigns, threat actors and malware." },
  "security-research": { name: "Security Research", definition: "Security research and papers with new methods, evidence or findings." },
  "security-tools": { name: "Security Tools", definition: "Reusable tools for testing, detection, analysis, defense and response." },
  tutorials: { name: "Technical Practice", definition: "Reproducible analysis, configuration and security-engineering practice." },
  incidents: { name: "Security Incidents", definition: "Breaches, intrusions, supply-chain incidents and post-incident analysis." },
  policy: { name: "Policy & Regulation", definition: "Cybersecurity laws, policy, enforcement and compliance changes." },
};

export const TOPIC_GROUP_EN: Record<string, { name: string; blurb: string }> = {
  company: { name: "Organizations & Vendors", blurb: "Follow key security agencies, vendors and research teams" },
  field: { name: "Security Areas", blurb: "Browse vulnerabilities, threats, cloud, supply chain, IoT and OT" },
  genre: { name: "Content Types", blurb: "Browse advisories, campaigns, research, tools and practice" },
};

export const RELEASE_UNIT_EN = { one: "important vulnerability", many: "important vulnerabilities" };
