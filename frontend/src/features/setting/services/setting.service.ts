import { axiosClient } from '@/shared/lib/axios';
import type { ApiResponse } from '@/shared/types/api.types';

export interface SettingItem {
  key: string;
  value: string | null;
  description: string | null;
  updatedAt: string;
}

export interface HouseInfo {
  houseName: string;
  houseAddress: string;
  ownerPhone: string;
  ownerZalo: string;
  gateCloseTime: string;
}

export const settingService = {
  getHouseInfo: () => axiosClient.get<ApiResponse<HouseInfo>>('/house-info'),
  getAdminSettings: () =>
    axiosClient.get<ApiResponse<SettingItem[]>>('/admin/settings'),
  updateAdminSettings: (settings: Record<string, string | null>) =>
    axiosClient.put<ApiResponse<SettingItem[]>>('/admin/settings', {
      settings,
    }),
};
