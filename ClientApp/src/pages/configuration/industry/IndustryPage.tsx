import { industryApi } from '@/api/masterApi';
import type { Industry } from '@/types/common';
import { MasterDetailPage } from '../master-detail/MasterDetailPage';

export default function IndustryPage() {
  return (
    <MasterDetailPage<Industry>
      config={{
        queryKey: 'industries',
        title: 'Industry',
        subtitle: 'Manage industries and sub industries',
        masterLabel: 'Industry',
        detailLabel: 'Sub Industry',
        masterSearchPlaceholder: 'Search industries...',
        detailSearchPlaceholder: 'Search sub industries...',
        valueField: 'name',
        defaultSortField: 'name',
        getAll: industryApi.getAll,
        getChildren: industryApi.getSubIndustries,
        save: industryApi.add,
        remove: industryApi.delete,
      }}
    />
  );
}
