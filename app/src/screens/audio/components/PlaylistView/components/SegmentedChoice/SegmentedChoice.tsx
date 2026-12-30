import { useId } from 'react';
import { cn } from '@/util/className';
import './SegmentedChoice.css';

type Option<T extends string> = {
  value: T;
  label: string;
};

type Props<T extends string> = {
  legend: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

export const SegmentedChoice = <T extends string>({
  legend,
  options,
  value,
  onChange,
}: Props<T>) => {
  const name = useId();

  return (
    <fieldset className='segmented-choice'>
      <legend className='segmented-choice-legend'>{legend}</legend>
      <div className='segmented-choice-options'>
        {options.map((option) => {
          const isChosen = option.value === value;
          return (
            <label
              key={option.value}
              className={cn(
                'segmented-choice-option',
                isChosen && 'segmented-choice-option--chosen',
              )}
            >
              <input
                className='segmented-choice-input'
                type='radio'
                name={name}
                value={option.value}
                checked={isChosen}
                // WKWebView skips a radio on Tab unless it has a tabindex; the group is one stop, on its chosen one.
                tabIndex={isChosen ? 0 : -1}
                onChange={() => {
                  onChange(option.value);
                }}
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
};
