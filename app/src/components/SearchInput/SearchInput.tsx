import { useState, useEffect, useRef } from 'react';
import { SearchIcon, XIcon } from 'lucide-react';
import { Input } from '../Input/Input';
import { ClickableIcon } from '../ClickableIcon/ClickableIcon';
import { useTypographicInput } from '@/hooks/useTypographicInput';
import { useBorderFx } from '@/hooks/useBorderFx';
import { FCProps } from '@/types/fcProps.type';
import './SearchInput.css';

type Props = {
  onSearch: (term: string) => void;
  placeholder: string;
  focusOnMount?: boolean;
};

const DEBOUNCE_MS = 300;

export const SearchInput: FCProps<Props> = ({
  onSearch,
  placeholder,
  focusOnMount = false,
}) => {
  const [value, setValue] = useState('');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const debouncedSearch = (term: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      onSearch(term);
    }, DEBOUNCE_MS);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const { inputRef, handleChange } = useTypographicInput(value, (newValue) => {
    setValue(newValue);
    debouncedSearch(newValue);
  });

  useEffect(() => {
    if (focusOnMount) inputRef.current?.focus();
  }, [focusOnMount, inputRef]);

  const handleClear = () => {
    setValue('');
    if (timerRef.current) clearTimeout(timerRef.current);
    onSearch('');
  };

  const borderRef = useBorderFx<HTMLDivElement>('full', null);

  return (
    <div ref={borderRef} className='search-input'>
      <SearchIcon className='search-input-icon' />
      <Input
        ref={inputRef}
        reflectsLight={false}
        variant='bare'
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
      />
      {value && (
        <ClickableIcon
          icon={<XIcon />}
          label='Clear search'
          className='search-input-clear'
          type='button'
          onClick={handleClear}
        />
      )}
    </div>
  );
};
