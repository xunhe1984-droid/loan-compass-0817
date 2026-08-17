# SAVE Exit Planner — 学生贷款还款方案对比工具站（原型）

针对 2026 年 7 月 SAVE 计划终结、约 700 万借款人需 90 天内换方案的需求窗口做的英文工具站原型。
纯静态（HTML + 原生 JS），无构建步骤、无外部依赖，任何静态托管都能跑。

## 文件说明

| 文件 | 作用 |
|---|---|
| `index.html` | 主页面：计算器 UI + SEO 结构（meta / OG / FAQPage + WebApplication JSON-LD） |
| `engine.js` | 计算引擎（纯函数）：Standard / IBR / RAP 三方案，已按 2026 年规则核实 |
| `test.js` | 引擎测试：`node test.js`，20 项检查（RAP 数值与 SavingForCollege 官方样例逐点核对） |
| `sitemap.xml` / `robots.txt` | 收录用，上线前把 `example.com` 换成真实域名 |

## 计算规则来源（2026 年 7 月核实）

- **RAP**（2026-07-01 上线，OBBBA 法案）：AGI 全额按 $10k 阶梯收 1%–10%；每个 dependent 减 $50/月；最低 $10/月；未付利息豁免；360 次还款（30 年）后免除
- **IBR**：可支配收入 = AGI − 150% 贫困线；2014-07-01 后借款人 10%（20 年免除），之前 15%（25 年）；月供不超过 10 年标准方案
- **2026 HHS 贫困线**（48 州）：1 人 $15,960，每加一人 +$5,680；AK ×1.25 / HI ×1.15（ASPE 官方表）
- PAYE/ICR 正逐步退出，未纳入对比（FAQ 中说明）

## 上线步骤

1. 改域名：全局替换 `https://www.example.com/`（index.html canonical/OG、sitemap.xml、robots.txt）
2. 部署：把整个文件夹拖到 Netlify Drop / Cloudflare Pages / Vercel / GitHub Pages 任意一个
3. 到 Google Search Console 验证域名 → 提交 sitemap.xml → 请求索引
4. 到 Bing Webmaster Tools 同样提交（顺手，成本低）

## 上线前必做（E-E-A-T，YMYL 领域谷歌重点审核）

- [ ] **About 页面**：写清楚谁在运营、为什么可信（哪怕从"认真研究过所有官方规则并附来源"起步）
- [ ] **Methodology 页面**：把计算假设全部列出（固定收入假设、AK/HI 系数、不含 tiered Standard 等）
- [ ] **更新日志**：YMYL 工具站的生命线是"持续更新"——规则每次变（贫困线每年 1 月更新）就要改并写明日期
- [ ] 免责声明已在页面底部，上线后保留
- [ ] 真实数据复核：上线前拿 studentaid.gov 官方 Loan Simulator 对拍 3~5 组数据

## 内容与流量扩展路线（按优先级）

1. **每个方案一个落地页**（程序化 SEO）：
   - `/rap-plan/`、`/ibr-plan/`、`/standard-plan/` —— 各方案详解 + 内嵌计算器 + 互链
   - `/rap-vs-ibr/`、「RAP vs SAVE」 —— 对比型关键词，搜索意图最强
2. **场景页矩阵**（围绕具体人群长尾词）：
   - "student loan repayment for teachers / nurses / social workers"（对接 PSLF 话题）
   - "married filing separately student loans"（MFS 策略是高频困惑点）
   - "what happens if I miss the SAVE deadline"（时效性恐慌型搜索）
3. **年度刷新流量**：每年 1 月贫困线更新、每年报税季（1~4 月）是流量高峰，提前 2 周更新页面年份
4. **GEO/被 AI 引用**：页面已有 FAQ schema；再把"规则速查表"做成 AI 可直接引用的简明结论块；并在 Reddit r/StudentLoans 真实帮人（裸回答，不放链接，建立品牌搜索）
5. **变现节奏**：先 AdSense（无门槛）；5 万会话/月后换 Mediavine（金融类 RPM 显著更高）；之后再加报税软件/学生贷款 refinance 类 affiliate（注意合规披露）

## 已知简化（诚实清单）

- IDR 总成本按"收入不变"静态估算，真实为逐年再认证；页面已披露
- AK/HI 贫困线用 HHS 推导系数（1.25/1.15），与官方个别年份可能有 ±$20 舍入差
- RAP dependent 数按 familySize − 1 简化；已婚分开报税(MFS)的精细化处理未做（可做场景页时再深化）
- 2026-07-01 后新发放贷款的 tiered Standard（10–25 年阶梯）未纳入，对标的是存量 SAVE 借款人

## 本地预览

```bash
cd loan-compass-0817
python3 -m http.server 8080   # 打开 http://localhost:8080
node test.js                  # 引擎自检
```
