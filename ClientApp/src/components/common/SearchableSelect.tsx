import React, { useCallback, useRef } from 'react';
import Select, { StylesConfig, components as selectComponents } from 'react-select';
import { FormControl, FormHelperText, InputLabel } from '@mui/material';

export interface SelectOption {
  label: string;
  value: string | number;
  isDisabled?: boolean;
}

interface SearchableSelectProps {
  options: SelectOption[];
  value: SelectOption | null;
  onChange: (option: SelectOption | null) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  isLoading?: boolean;
  isMulti?: boolean;
  isClearable?: boolean;
  isSearchable?: boolean;
  noOptionsMessage?: string;
  id?: string;
  hasError?: boolean;
}

const getCustomStyles = (hasError = false, isMulti = false): StylesConfig<SelectOption, boolean> => ({
  control: (base, state) => ({
    ...base,
    minHeight: isMulti ? 56 : 44,
    height: isMulti ? 'auto' : 44,
    borderRadius: 12,
    borderColor: hasError ? '#d32f2f' : state.isFocused ? '#F36B3A' : '#d0d5dd',
    boxShadow: state.isFocused
      ? hasError
        ? '0 0 0 3px rgba(211, 47, 47, 0.12)'
        : '0 0 0 3px rgba(243, 107, 58, 0.14)'
      : 'none',
    fontSize: '0.95rem',
    backgroundColor: '#fbfcfe',
    transition: 'border-color 160ms ease, box-shadow 160ms ease',
    '&:hover': { borderColor: hasError ? '#d32f2f' : '#98a2b3' },
  }),
  valueContainer: (base) => ({
    ...base,
    minHeight: isMulti ? 52 : undefined,
    padding: isMulti ? '6px 42px 6px 12px' : '2px 12px',
    gap: isMulti ? 4 : undefined,
    alignItems: isMulti ? 'flex-start' : 'center',
    overflow: 'visible',
  }),
  input: (base) => ({
    ...base,
    margin: 0,
    padding: 0,
    minWidth: isMulti ? 80 : undefined,
  }),
  multiValue: (base) => ({
    ...base,
    maxWidth: '100%',
    margin: '2px 4px 2px 0',
    borderRadius: 6,
    backgroundColor: '#eef2f7',
  }),
  multiValueLabel: (base) => ({
    ...base,
    maxWidth: 180,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    color: '#344054',
    fontSize: '0.875rem',
  }),
  multiValueRemove: (base) => ({
    ...base,
    borderRadius: '0 6px 6px 0',
    color: '#344054',
    ':hover': {
      backgroundColor: '#ffe3d6',
      color: '#b93815',
    },
  }),
  indicatorsContainer: (base) => ({
    ...base,
    alignSelf: isMulti ? 'flex-start' : 'stretch',
    minHeight: 44,
  }),
  menu: (base) => ({
    ...base,
    zIndex: 1500,
    borderRadius: 12,
    overflow: 'hidden',
    boxShadow: '0 16px 40px rgba(17, 24, 39, 0.14)',
  }),
  option: (base, { isFocused, isSelected }) => ({
    ...base,
    backgroundColor: isSelected ? '#F36B3A' : isFocused ? '#FFF1EA' : 'transparent',
    color: isSelected ? '#fff' : '#333',
    padding: '10px 12px',
    cursor: 'pointer',
    '&:active': {
      backgroundColor: isSelected ? '#E45826' : '#FFE3D6',
    },
  }),
  placeholder: (base) => ({
    ...base,
    color: '#9ca3af',
  }),
  indicatorSeparator: () => ({
    display: 'none',
  }),
  dropdownIndicator: (base) => ({
    ...base,
    color: '#9ca3af',
    padding: '8px 10px',
  }),
  noOptionsMessage: (base) => ({
    ...base,
    color: '#9ca3af',
    textAlign: 'center',
  }),
});

export function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = 'Select...',
  label,
  error,
  required = false,
  disabled = false,
  isLoading = false,
  isMulti = false,
  isClearable = true,
  isSearchable = true,
  noOptionsMessage = 'No options found',
  id,
  hasError,
}: SearchableSelectProps) {
  const selectId = id || label?.toLowerCase().replace(/\s+/g, '-');

  const handleChange = useCallback(
    (newValue: any) => {
      onChange(newValue as SelectOption | null);
    },
    [onChange],
  );

  return (
    <FormControl fullWidth error={!!error} disabled={disabled} size="small">
      {label && (
        <InputLabel
          shrink
          sx={{
            fontSize: '0.875rem',
            fontWeight: 500,
            color: error ? '#d32f2f' : undefined,
            '&.Mui-focused': { color: error ? '#d32f2f' : '#1a73e8' },
          }}
        >
          {label}{required && <span style={{ color: '#d32f2f' }}> *</span>}
        </InputLabel>
      )}
      <Select
        inputId={selectId}
        options={options}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        styles={getCustomStyles(hasError || !!error, isMulti)}
        isClearable={isClearable}
        isSearchable={isSearchable}
        isLoading={isLoading}
        isMulti={isMulti}
        isDisabled={disabled}
        noOptionsMessage={() => noOptionsMessage}
        classNamePrefix="react-select"
        components={{
          NoOptionsMessage: (props) => (
            <selectComponents.NoOptionsMessage {...props}>
              {noOptionsMessage}
            </selectComponents.NoOptionsMessage>
          ),
        }}
        menuPlacement="auto"
        maxMenuHeight={200}
      />
      {error && (
        <FormHelperText sx={{ fontSize: '0.75rem', mt: 0.5 }}>
          {error}
        </FormHelperText>
      )}
    </FormControl>
  );
}

export function useAsyncSelect(
  fetchFn: () => Promise<{ data: any[] }>,
  mapFn: (item: any) => SelectOption,
) {
  const [options, setOptions] = React.useState<SelectOption[]>([]);
  const [loading, setLoading] = React.useState(false);
  const loaded = useRef(false);

  const load = useCallback(async () => {
    if (loaded.current) return;
    setLoading(true);
    try {
      const response = await fetchFn();
      const items = Array.isArray(response?.data) ? response.data : [];
      setOptions(items.map(mapFn));
      loaded.current = true;
    } catch {
      setOptions([]);
    } finally {
      setLoading(false);
    }
  }, [fetchFn, mapFn]);

  const reset = useCallback(() => {
    loaded.current = false;
    setOptions([]);
  }, []);

  return { options, loading, load, reset };
}
