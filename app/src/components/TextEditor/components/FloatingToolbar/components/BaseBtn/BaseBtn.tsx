import { ActionContainer } from '../../../../../ActionContainer/ActionContainer';
import { GlassPanel } from '../../../../../GlassPanel/GlassPanel';
import { FCProps } from '@/types/fcProps.type';
import { LucideIcon } from 'lucide-react';
import { getBtnIntensity } from './helper/getBtnIntensity';
import { getBtnLook } from './helper/getBtnLook';
import './BaseBtn.css';

type Props = {
  isActive: boolean;
  onClick: () => void;
  label: string;
  icon: LucideIcon;
};

export const BaseBtn: FCProps<Props> = ({
  isActive,
  onClick,
  label,
  icon: Icon,
}) => {
  const intensity = getBtnIntensity(isActive);
  const buttonLook = getBtnLook(isActive);

  return (
    <GlassPanel
      data-active={isActive}
      intensity={intensity}
      buttonLook={buttonLook}
      className='base-btn-container'
    >
      <ActionContainer
        className='base-btn'
        label={label}
        onClick={onClick}
        aria-pressed={isActive}
      >
        <Icon />
      </ActionContainer>
    </GlassPanel>
  );
};
