import { HtmlProps } from '@/types/htmlProps.type';

type FieldState = Pick<HtmlProps<'input'>, 'disabled' | 'readOnly'>;

export const canFieldReflectLight = ({
  disabled,
  readOnly,
}: FieldState): boolean => !disabled && !readOnly;
