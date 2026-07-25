import { keySkillsApi } from '@/api/masterApi';
import type { KeySkill } from '@/types/common';
import { MasterDetailPage } from '../master-detail/MasterDetailPage';

export default function KeySkillsPage() {
  return (
    <MasterDetailPage<KeySkill>
      config={{
        queryKey: 'keySkills',
        title: 'Key Skills',
        subtitle: 'Manage key skills and sub key skills',
        masterLabel: 'Key Skill',
        detailLabel: 'Sub Key Skill',
        masterSearchPlaceholder: 'Search key skills...',
        detailSearchPlaceholder: 'Search sub key skills...',
        valueField: 'skill',
        defaultSortField: 'skill',
        getAll: keySkillsApi.getAll,
        getChildren: keySkillsApi.getSubSkills,
        save: keySkillsApi.add,
        remove: keySkillsApi.delete,
      }}
    />
  );
}
