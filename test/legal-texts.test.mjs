/**
 * legal-texts.test.mjs — 应用内许可文本（src/legal/texts.ts）与仓库根文件 parity 守卫。
 *
 * 应用内「完整许可证」页（app/license.tsx）的数据源是内嵌常量（scripts/embed-legal.mjs
 * 从仓库根 LICENSE / THIRD_PARTY_NOTICES.md 生成）；改根文件后忘重跑脚本会让 APK 里
 * 的许可文本静默漂移——本测试逐字比对，漂移即红（口径同 skills.test.mjs 的内嵌守卫）。
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { LICENSE_SPDX, LICENSE_TEXT, THIRD_PARTY_MIT_LICENSE_TEXT } = await import(
  '../src/legal/texts.ts'
);

const norm = (s) => s.replace(/\r\n/g, '\n').trim();

test('LICENSE_TEXT 与仓库根 LICENSE 逐字一致（防改 LICENSE 后忘跑 embed-legal）', () => {
  const disk = norm(readFileSync(new URL('../LICENSE', import.meta.url), 'utf8'));
  assert.equal(
    LICENSE_TEXT,
    disk,
    'LICENSE 与 src/legal/texts.ts 不一致——请重跑 node scripts/embed-legal.mjs',
  );
});

test('LICENSE_TEXT 保留 MITNC-1.1 名称、SPDX 与版权声明（§1 副本义务）', () => {
  assert.equal(LICENSE_SPDX, 'LicenseRef-MITNC-1.1');
  assert.ok(
    LICENSE_TEXT.startsWith(
      'MIT + No Capture License (MITNC-1.1)\nSPDX-License-Identifier: LicenseRef-MITNC-1.1\n',
    ),
  );
  assert.ok(LICENSE_TEXT.includes('Copyright (c) 2026 Wally Yang'));
});

test('THIRD_PARTY_MIT_LICENSE_TEXT 与 THIRD_PARTY_NOTICES.md 的 MIT 围栏块逐字一致', () => {
  const md = norm(readFileSync(new URL('../THIRD_PARTY_NOTICES.md', import.meta.url), 'utf8'));
  const blocks = [...md.matchAll(/```\n([\s\S]*?)\n```/g)];
  assert.equal(
    blocks.length,
    1,
    'THIRD_PARTY_NOTICES.md 应恰好含 1 个围栏代码块——新增声明块须同步扩展 embed-legal 与 app/license.tsx',
  );
  assert.equal(
    THIRD_PARTY_MIT_LICENSE_TEXT,
    norm(blocks[0][1]),
    '第三方 MIT 声明与内嵌文本不一致——请重跑 node scripts/embed-legal.mjs',
  );
  assert.ok(THIRD_PARTY_MIT_LICENSE_TEXT.includes('Copyright (c) 2026 kermit-r-wood'));
});
