import { useSetting } from '@/data-access-layer';
import { H2 } from '../H2/H2';
import { Section } from '../Section/Section';
import { SettingToggleRow } from '../SettingToggleRow/SettingToggleRow';

export const AppearanceSection = () => {
  const { value, update } = useSetting('background');
  const isAnimationEnabled = value?.animation_enabled ?? true;

  const onToggle = () => {
    update({ animation_enabled: !isAnimationEnabled });
  };

  return (
    <Section>
      <H2 heading='Appearance' />

      <SettingToggleRow
        label='Background Animation'
        isEnabled={isAnimationEnabled}
        onToggle={onToggle}
      />
    </Section>
  );
};
