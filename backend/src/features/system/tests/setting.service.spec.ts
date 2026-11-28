import { SettingRepository } from '../repositories/setting.repository';
import { SettingService } from '../services/setting.service';

describe('SettingService', () => {
  let service: SettingService;
  let settingRepo: jest.Mocked<SettingRepository>;

  beforeEach(() => {
    settingRepo = {
      findAll: jest.fn(),
      findByKeys: jest.fn(),
      upsertMany: jest.fn(),
    } as unknown as jest.Mocked<SettingRepository>;
    service = new SettingService(settingRepo);
  });

  it('should return public house info with defaults when keys are missing', async () => {
    settingRepo.findByKeys.mockResolvedValue([
      {
        key: 'house_name',
        value: 'Nhà trọ 826',
        description: null,
        updatedAt: new Date(),
      },
      {
        key: 'owner_phone',
        value: '0912345678',
        description: null,
        updatedAt: new Date(),
      },
    ]);

    const info = await service.getPublicHouseInfo();
    expect(info.houseName).toBe('Nhà trọ 826');
    expect(info.ownerPhone).toBe('0912345678');
    expect(info.gateCloseTime).toBe('23:00');
  });
});
