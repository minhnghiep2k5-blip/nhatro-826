import { useQuery } from '@tanstack/react-query';
import { settingService } from '../services/setting.service';

export function useHouseInfo() {
  return useQuery({
    queryKey: ['house-info'],
    queryFn: async () => (await settingService.getHouseInfo()).data.data,
    staleTime: 5 * 60_000,
  });
}
