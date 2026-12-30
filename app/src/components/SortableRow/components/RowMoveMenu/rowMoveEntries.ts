import {
  ArrowDownToLineIcon,
  ArrowUpToLineIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  type LucideIcon,
} from 'lucide-react';
import type { MoveOrders } from '@/util/getMoveOrders';

type RowMoveEntry = {
  move: keyof MoveOrders;
  label: string;
  Icon: LucideIcon;
};

export const ROW_MOVE_ENTRIES: RowMoveEntry[] = [
  { move: 'top', label: 'Move to top', Icon: ArrowUpToLineIcon },
  { move: 'up', label: 'Move up', Icon: ChevronUpIcon },
  { move: 'down', label: 'Move down', Icon: ChevronDownIcon },
  { move: 'bottom', label: 'Move to bottom', Icon: ArrowDownToLineIcon },
];
