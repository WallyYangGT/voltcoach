/**
 * embed-legal.mjs — 把仓库根 LICENSE 与 THIRD_PARTY_NOTICES.md（MIT 声明块）
 * 内嵌为 src/legal/texts.ts 的字符串常量（应用内「完整许可证」页的数据源）。
 *
 * App 运行时读不到仓库根文件，而 APK 分发合规（MITNC-1.1 §1 副本须保留许可全文、
 * 版权声明与 SPDX 标识；MIT 须随实质部分保留声明）要求随包提供——故构建期内嵌
 * （产物入库，模式同 embed-skills.mjs）。修改 LICENSE 或 THIRD_PARTY_NOTICES.md 后
 * 重跑 `node scripts/embed-legal.mjs`；test/legal-texts.test.mjs 的 parity 守卫
 * 会拦住忘记重跑的漂移。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const licenseFile = path.join(root, 'LICENSE');
const noticesFile = path.join(root, 'THIRD_PARTY_NOTICES.md');
const outFile = path.join(root, 'src', 'legal', 'texts.ts');

// 换行归一化：工作区可能是 CRLF，生成物统一 LF 保证可复现（同 embed-skills 口径）
const norm = (s) => s.replace(/\r\n/g, '\n').trim();
const license = norm(fs.readFileSync(licenseFile, 'utf8'));
const notices = norm(fs.readFileSync(noticesFile, 'utf8'));

const blocks = [...notices.matchAll(/```\n([\s\S]*?)\n```/g)];
if (blocks.length !== 1) {
  console.error(
    `✗ THIRD_PARTY_NOTICES.md 应恰好含 1 个围栏代码块（实际 ${blocks.length} 个）——` +
      '当前只处理 OnelapSyncStrava MIT 全文；新增第三方声明块须同步扩展本脚本与 app/license.tsx',
  );
  process.exit(1);
}
const mitText = norm(blocks[0][1]);

// SPDX 标识从 LICENSE 第二行提取（单一来源，防手写漂移）
const spdxMatch = license.match(/^SPDX-License-Identifier:\s*(\S+)$/m);
if (!spdxMatch) {
  console.error('✗ LICENSE 中找不到 SPDX-License-Identifier 行');
  process.exit(1);
}
const spdx = spdxMatch[1];

// 模板字面量转义（反斜杠/反引号/${），保证文本逐字进字符串常量
const tpl = (s) => '`' + s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${') + '`';

const out = `/**
 * texts.ts — 应用内展示的完整许可证与第三方声明文本（由 scripts/embed-legal.mjs 生成，勿手改）。
 *
 * 源文件：LICENSE（MITNC-1.1 全文）与 THIRD_PARTY_NOTICES.md（OnelapSyncStrava
 * 的 MIT 许可全文）。APK 分发合规：MITNC-1.1 §1 要求每个副本保留完整许可全文、
 * 版权声明与 SPDX 标识，MIT 亦要求随实质部分保留声明——故内嵌进 JS bundle，在
 * app/license.tsx 只读展示。修改根目录两份文件后重跑 \`node scripts/embed-legal.mjs\`，
 * test/legal-texts.test.mjs 逐字比对守卫（漂移即红）。
 */

export const LICENSE_SPDX = ${JSON.stringify(spdx)};

/** 仓库根 LICENSE 全文（MITNC-1.1，逐字一致） */
export const LICENSE_TEXT = ${tpl(license)};

/** 仓库根 THIRD_PARTY_NOTICES.md 中 OnelapSyncStrava 的 MIT 许可全文（逐字一致） */
export const THIRD_PARTY_MIT_LICENSE_TEXT = ${tpl(mitText)};
`;

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, out);
console.log(
  `✓ 已生成 ${path.relative(root, outFile)}（LICENSE ${license.length} 字符 / MIT 声明 ${mitText.length} 字符 / SPDX ${spdx}）`,
);
