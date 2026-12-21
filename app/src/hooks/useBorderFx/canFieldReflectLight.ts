type FieldState = {
  disabled?: boolean | undefined;
  readOnly?: boolean | undefined;
};

export const canFieldReflectLight = ({
  disabled,
  readOnly,
}: FieldState): boolean => !disabled && !readOnly;
