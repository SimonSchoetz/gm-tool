import { GlassPanel } from '@/components/GlassPanel/GlassPanel';
import { FCProps } from '@/types/fcProps.type';
import { EnableButton } from '../EnableButton/EnableButton';
import './SettingToggleRow.css';

type Props = {
  label: string;
  isEnabled: boolean;
  onToggle: () => void;
};

export const SettingToggleRow: FCProps<Props> = ({
  label,
  isEnabled,
  onToggle,
}) => (
  <GlassPanel intensity='bright' className='setting-toggle-row'>
    <label className='setting-toggle-row-content'>
      <span>{label}</span>
      <EnableButton
        settingName={label}
        isEnabled={isEnabled}
        onClick={onToggle}
      />
    </label>
  </GlassPanel>
);
