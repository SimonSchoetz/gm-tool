import { useTableColor } from '@/data-access-layer';
import { FCProps } from '@/types/fcProps.type';
import { ScreenNavBtn } from '../ScreenNavBtn/ScreenNavBtn';

type Props = {
  label: string;
  to: React.ComponentProps<typeof ScreenNavBtn>['to'];
  tableName: string;
  isDisabled: boolean;
};

export const TableNavItem: FCProps<Props> = ({
  label,
  to,
  tableName,
  isDisabled,
}) => {
  const configColor = useTableColor(tableName);

  return (
    <ScreenNavBtn
      label={label}
      to={to}
      isDisabled={isDisabled}
      configColor={configColor}
    />
  );
};
