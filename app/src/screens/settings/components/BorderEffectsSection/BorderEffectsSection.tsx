import { useBorderEffectSetting } from '@/hooks/useBorderEffectSetting';
import { H2 } from '../H2/H2';
import { Section } from '../Section/Section';
import { SettingToggleRow } from '../SettingToggleRow/SettingToggleRow';
import './BorderEffectsSection.css';

export const BorderEffectsSection = () => {
  const { isEnabled: isGlowEnabled, toggle: toggleGlow } =
    useBorderEffectSetting('borderGlow');
  const { isEnabled: isMotionEnabled, toggle: toggleMotion } =
    useBorderEffectSetting('borderMotion');

  return (
    <Section>
      <H2 heading='Border Effects' />

      <div className='border-effects-section-rows'>
        <SettingToggleRow
          label='Glow'
          isEnabled={isGlowEnabled}
          onToggle={toggleGlow}
        />
        <SettingToggleRow
          label='Motion'
          isEnabled={isMotionEnabled}
          onToggle={toggleMotion}
        />
      </div>
    </Section>
  );
};
