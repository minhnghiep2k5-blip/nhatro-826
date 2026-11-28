import { Injectable } from '@nestjs/common';
import { SettingRepository } from '../repositories/setting.repository';

const PUBLIC_HOUSE_INFO_KEYS = [
  'house_name',
  'house_address',
  'owner_phone',
  'owner_zalo',
  'gate_close_time',
];

@Injectable()
export class SettingService {
  constructor(private readonly settingRepo: SettingRepository) {}

  async getAllMap(): Promise<Record<string, string | null>> {
    const rows = await this.settingRepo.findAll();
    const result: Record<string, string | null> = {};
    for (const row of rows) {
      result[row.key] = row.value;
    }
    return result;
  }

  async getAllDetailed() {
    const rows = await this.settingRepo.findAll();
    return rows.map((row) => ({
      key: row.key,
      value: row.value,
      description: row.description,
      updatedAt: row.updatedAt,
    }));
  }

  async getPublicHouseInfo() {
    const rows = await this.settingRepo.findByKeys(PUBLIC_HOUSE_INFO_KEYS);
    const map: Record<string, string | null> = {};
    for (const row of rows) {
      map[row.key] = row.value;
    }
    return {
      houseName: map.house_name ?? 'Nhà trọ 826',
      houseAddress:
        map.house_address ?? 'Số 826, phường Phan Đình Phùng, TP. Thái Nguyên',
      ownerPhone: map.owner_phone ?? '',
      ownerZalo: map.owner_zalo ?? '',
      gateCloseTime: map.gate_close_time ?? '23:00',
    };
  }

  async updateMany(values: Record<string, string | null>) {
    const entries = Object.entries(values).map(([key, value]) => ({
      key,
      value: value === undefined ? null : value,
    }));
    await this.settingRepo.upsertMany(entries);
    return this.getAllDetailed();
  }
}
