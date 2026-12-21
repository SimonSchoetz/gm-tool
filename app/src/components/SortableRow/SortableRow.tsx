import { CSS } from '@dnd-kit/utilities';
import { useSortable } from '@dnd-kit/sortable';
import { LIGHT_ABOVE_CHILDREN_CLASS, useBorderFx } from '@/hooks/useBorderFx';
import { HtmlProps } from '@/types/htmlProps.type';
import { cn } from '@/util/className';
import './SortableRow.css';

type Props = {
  sortableId: string;
  rowName: string;
  handleLook: 'soft' | 'solid';
} & Omit<HtmlProps<'div'>, 'ref'>;

export const SortableRow = ({
  sortableId,
  rowName,
  handleLook,
  className,
  style,
  children,
  ...props
}: Props) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
  } = useSortable({ id: sortableId });
  const borderRef = useBorderFx<HTMLDivElement>('full', setNodeRef);
  const handleLabel = `Reorder ${rowName}`;

  return (
    <div
      ref={borderRef}
      className={cn(
        'sortable-row',
        `sortable-row--${handleLook}-handle`,
        LIGHT_ABOVE_CHILDREN_CLASS,
        className,
      )}
      style={{
        ...style,
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      {...props}
    >
      <div
        ref={setActivatorNodeRef}
        className='sortable-row-handle content-center'
        {...attributes}
        {...listeners}
        aria-label={handleLabel}
      >
        ⠿
      </div>
      {children}
    </div>
  );
};
