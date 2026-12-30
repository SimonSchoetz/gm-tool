import type { ReactNode } from 'react';
import { FCProps } from '@/types/fcProps.type';
import { cn } from '@/util/className';

type Props = { color: string | null; children: ReactNode };

// Gives its children a list's colour in place of the primary colour (`styles/list-tint.css`).
export const ListTint: FCProps<Props> = ({ color, children }) => {
  const style =
    color === null
      ? undefined
      : ({ '--rt-list-tint-color': color } as React.CSSProperties);

  return (
    <span
      className={cn('list-tint', color !== null && 'list-tint--colored')}
      style={style}
    >
      {children}
    </span>
  );
};
