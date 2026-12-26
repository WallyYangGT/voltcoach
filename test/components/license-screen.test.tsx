/**
 * license-screen.test.tsx — L4：应用内完整许可证页（app/license.tsx）与关于页入口。
 *
 * APK 分发合规回归位：许可全文 / SPDX 标识 / 第三方 MIT 全文必须真实渲染；
 * 关于页入口点击 push('/license')。
 */
import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import LicenseScreen from '../../app/license';
import AboutScreen from '../../app/about';
import { LICENSE_SPDX, LICENSE_TEXT, THIRD_PARTY_MIT_LICENSE_TEXT } from '@/legal/texts';
import { renderWithProviders } from './helpers/render';

const mockPush = jest.fn();
const mockBack = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: (...args: unknown[]) => mockPush(...args),
    back: (...args: unknown[]) => mockBack(...args),
  }),
}));

beforeEach(() => {
  jest.clearAllMocks();
});

describe('LicenseScreen', () => {
  it('渲染 MITNC-1.1 全文、SPDX 标识与第三方 MIT 声明全文', async () => {
    const screen = await renderWithProviders(<LicenseScreen />);
    expect(screen.getByText('许可证')).toBeTruthy();
    expect(screen.getByText(`SPDX-License-Identifier: ${LICENSE_SPDX}`)).toBeTruthy();
    expect(screen.getByTestId('license-full-text').props.children).toBe(LICENSE_TEXT);
    expect(screen.getByTestId('third-party-license-text').props.children).toBe(
      THIRD_PARTY_MIT_LICENSE_TEXT,
    );
  });
});

describe('AboutScreen 许可证入口', () => {
  it('点击「查看完整许可证与第三方声明」进入 /license', async () => {
    const screen = await renderWithProviders(<AboutScreen />);
    await act(async () => {
      fireEvent.press(screen.getByText('查看完整许可证与第三方声明'));
    });
    expect(mockPush).toHaveBeenCalledWith('/license');
  });
});
