import React from 'react';
import { FormField } from './FormField';
import { SearchableSelect, SelectOption } from '@/components/common/SearchableSelect';

interface SelectDropdownProps {
  id: string;
  label: string;
  options: SelectOption[];
  value: SelectOption | null;
  onChange: (option: SelectOption | null) => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
  isLoading?: boolean;
  disabled?: boolean;
}

export function SelectDropdown({
  id,
  label,
  options,
  value,
  onChange,
  error,
  required,
  placeholder,
  isLoading,
  disabled,
}: SelectDropdownProps) {
  return (
    <FormField id={id} label={label} required={required} error={error}>
      <SearchableSelect
        id={id}
        options={options}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        error={undefined}
        hasError={!!error}
        isLoading={isLoading}
        disabled={disabled}
      />
    </FormField>
  );
}
