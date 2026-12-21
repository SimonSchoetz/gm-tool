import { CSS } from '@dnd-kit/utilities';
import { useSortable } from '@dnd-kit/sortable';
import { useBorderFx } from '@/hooks/useBorderFx';
import { HtmlProps } from '@/types/htmlProps.type';
import { cn } from '@/util/className';
import './SortableRow.css';

type Props = { sortableId: string } & Omit<HtmlProps<'div'>, 'ref'>;

export const SortableRow = ({
  sortableId,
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

  return (
    <div
      ref={borderRef}
      className={cn('sortable-row', className)}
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
      >
        ⠿
      </div>
      {children}
    </div>
  );
};
