import { queryOptions } from '@tanstack/react-query';
import { getFoundation } from './foundation.functions';
export const foundationOptions = queryOptions({ queryKey: ['foundation'], queryFn: () => getFoundation(), staleTime: 30_000 });
