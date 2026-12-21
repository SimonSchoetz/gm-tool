import { ActionContainer } from '../../../ActionContainer/ActionContainer';
import { SortableRow } from '../../../SortableRow/SortableRow';
import { cn } from '@/util/className';
import { FCProps } from '@/types/fcProps.type';
import './ReorderableNavListItem.css';

type Props = {
  id: string;
  label: string;
  variant: 'checked' | 'active' | null;
  onSelect: (id: string) => void;
};

export const ReorderableNavListItem: FCProps<Props> = ({
  id,
  label,
  variant,
  onSelect,
}) => {
  const onItemSelect = () => {
    onSelect(id);
  };

  return (
    <SortableRow
      sortableId={id}
      rowName={label}
      handleLook='soft'
      className={cn(
        'reorderable-nav-list-item',
        variant && `reorderable-nav-list-item--${variant}`,
      )}
      onClick={onItemSelect}
    >
      <ActionContainer
        label={label}
        className='reorderable-nav-list-item-label clip-text'
      >
        {label}
      </ActionContainer>
    </SortableRow>
  );
};
