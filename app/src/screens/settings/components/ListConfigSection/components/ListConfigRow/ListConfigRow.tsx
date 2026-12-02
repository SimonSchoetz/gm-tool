import type { FCProps } from '@/types/fcProps.type';
import { useTableConfig } from '@/data-access-layer';
import { ColorInput } from '@/components/ColorInput';
import { GlassPanel } from '@/components/GlassPanel/GlassPanel';
import './ListConfigRow.css';
import { EnableButton } from '../../../EnableButton/EnableButton';

type ListConfigRowProps = { listConfigId: string };

export const ListConfigRow: FCProps<ListConfigRowProps> = ({
  listConfigId,
}) => {
  const { config, updateTableConfig } = useTableConfig(listConfigId);
  if (!config) return;

  const isTaggingEnabled = config.tagging_enabled === 1;

  const handleTaggingToggle = () => {
    void updateTableConfig({ tagging_enabled: isTaggingEnabled ? 0 : 1 });
  };

  const onColorChange = (value: string) => {
    void updateTableConfig({ color: value });
  };

  const capitalizedTableName =
    config.table_name.charAt(0).toUpperCase() + config.table_name.slice(1);
  const taggingSettingName = `${capitalizedTableName} Tagging`;

  return (
    <li>
      <GlassPanel intensity='bright' className='list-config-row'>
        <label className='list-config-name'>
          <ColorInput
            label={capitalizedTableName}
            value={config.color}
            onChange={onColorChange}
          />
        </label>

        <div>
          <label className='list-config--scope'>
            <span className='label'>Scope:</span>
            <span className='list-config--scope-value'>{config.scope}</span>
          </label>
        </div>

        <label className='list-config--tagging'>
          <span className='label'>Tagging:</span>
          <EnableButton
            settingName={taggingSettingName}
            isEnabled={isTaggingEnabled}
            onClick={handleTaggingToggle}
          />
        </label>
      </GlassPanel>
    </li>
  );
};
