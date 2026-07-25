export interface LovMaster {
  lov_Column: string;
  lov_Code: string;
  lov_Desc: string;
  display_Text: string;
  displayOrder: number;
  isActive: boolean;
  isDeleted: boolean;
  maxDisplay_Seq_No?: number;
  action?: string;
}

export interface LovMasterFormData {
  lov_Column: string;
  lov_Code: string;
  lov_Desc: string;
  display_Text: string;
  displayOrder: number;
  isActive: boolean;
}

export interface Industry {
  id: number;
  parent_Id: number;
  name: string;
  isActive: boolean;
  isDeleted: boolean;
}

export interface KeySkill {
  id: number;
  parent_Id: number;
  skill: string;
  isActive: boolean;
  isDeleted: boolean;
}

export interface DropdownOption {
  id: number;
  name: string;
}

export interface LovDropdownOption {
  code: string;
  name: string;
}

export interface ClientCompanyDropdown {
  id: number;
  company_Name: string;
}

export interface IndustryDropdown {
  id: number;
  name: string;
}

export interface KeySkillsDropdown {
  id: number;
  skill: string;
}
