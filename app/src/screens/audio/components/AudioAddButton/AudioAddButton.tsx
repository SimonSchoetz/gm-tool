import { PlusIcon } from 'lucide-react';
import { Button } from '@/components/Button/Button';
import { FCProps } from '@/types/fcProps.type';
import { formatAddProgress } from '../../helper/formatAddProgress';
import './AudioAddButton.css';

type Props = {
  progress: { current: number; total: number } | null;
  isAdding: boolean;
  onAdd: () => void;
};

export const AudioAddButton: FCProps<Props> = ({
  progress,
  isAdding,
  onAdd,
}) => {
  const label = formatAddProgress(progress) ?? 'Add tracks';

  return (
    <Button
      className='audio-add-button'
      icon={<PlusIcon />}
      label={label}
      disabled={isAdding}
      onClick={onAdd}
    />
  );
};
