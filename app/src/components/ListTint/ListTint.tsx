import type { ReactNode } from 'react';
import { FCProps } from '@/types/fcProps.type';
import { cn } from '@/util/className';

type Props = { color: string | null; children: ReactNode };

export const ListTint: FCProps<Props> = ({ color, children }) => {
  return (
    <span
      className={cn('list-tint', color !== null && 'list-tint--colored')}
      style={{ '--rt-list-tint-color': color ?? '' } as React.CSSProperties}
    >
      {children}
    </span>
  );
};
