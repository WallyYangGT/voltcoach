/**
 * license.tsx — 完整许可证与第三方声明页（从「关于」页进入，只读）。
 *
 * APK 分发合规：MITNC-1.1 §1 要求每个副本保留完整许可全文、版权声明与 SPDX
 * 标识，OnelapSyncStrava 的 MIT 声明亦要求随实质部分保留全文——本页展示与仓库
 * 根 LICENSE / THIRD_PARTY_NOTICES.md 逐字一致的内嵌文本（单源 src/legal/texts.ts，
 * 由 scripts/embed-legal.mjs 生成、test/legal-texts.test.mjs 守卫）。
 */
import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Appbar } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '@/i18n';
import { LICENSE_SPDX, LICENSE_TEXT, THIRD_PARTY_MIT_LICENSE_TEXT } from '@/legal/texts';
import { palette } from '@/theme';

export default function LicenseScreen() {
  const { t } = useI18n();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.page}>
      <Appbar.Header style={styles.header} statusBarHeight={insets.top}>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title={t('license.title')} titleStyle={styles.headerTitle} />
      </Appbar.Header>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48, gap: 12 }}>
        {/* 项目许可证全文（MITNC-1.1） */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('license.mainTitle')}</Text>
          <Text style={styles.spdx}>SPDX-License-Identifier: {LICENSE_SPDX}</Text>
          <Text testID="license-full-text" selectable style={styles.legalText}>
            {LICENSE_TEXT}
          </Text>
        </View>

        {/* 第三方组件声明（OnelapSyncStrava MIT 全文） */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('license.thirdPartyTitle')}</Text>
          <Text style={styles.body}>{t('about.thirdParty')}</Text>
          <Text testID="third-party-license-text" selectable style={styles.legalText}>
            {THIRD_PARTY_MIT_LICENSE_TEXT}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: palette.bg },
  header: { backgroundColor: palette.bg, borderBottomWidth: 1, borderBottomColor: palette.lineSoft },
  headerTitle: { color: palette.text, fontSize: 18, fontWeight: '700' },
  card: {
    backgroundColor: palette.panel,
    borderColor: palette.lineSoft,
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    gap: 10,
  },
  cardTitle: { color: palette.text, fontSize: 14, fontWeight: '700' },
  spdx: { color: palette.volt, fontSize: 12, fontVariant: ['tabular-nums'] },
  body: { color: palette.text, fontSize: 13, lineHeight: 20 },
  legalText: { color: palette.muted, fontSize: 11, lineHeight: 16 },
});

// 路由级错误边界（同 about.tsx）：本屏渲染异常在此兜底，不冒泡到根边界丢失导航位置
export { ErrorScreen as ErrorBoundary } from '@/components/ErrorScreen';
