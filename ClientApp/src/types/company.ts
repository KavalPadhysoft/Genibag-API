export interface ClientCompany {
  id: number;
  company_Name: string;
  contact_Person: string;
  designation: string;
  industry_Id: number | null;
  subIndustry_Id: number | null;
  mobile_No: string;
  alternate_Mobile_No: string;
  email: string;
  website: string;
  address: string;
  city: number | null;
  state_Id: number | null;
  country: number | null;
  city_Name?: string;
  state_Name?: string;
  country_Name?: string;
  gst_No: string;
  remarks: string;
  isActive: boolean;
  isDeleted: boolean;
  industry_Name: string;
  subIndustry_Name: string;
  createdBy?: number;
  createdDate?: string;
  lastModifiedBy?: number;
  lastModifiedDate?: string;
}

export interface ClientCompanyFormData {
  id: number;
  company_Name: string;
  contact_Person: string;
  designation: string;
  industry_Id: number | null;
  subIndustry_Id: number | null;
  mobile_No: string;
  alternate_Mobile_No: string;
  email: string;
  website: string;
  address: string;
  city: number | null;
  state_Id: number | null;
  country: number | null;
  gst_No: string;
  remarks: string;
  isActive: boolean;
}
