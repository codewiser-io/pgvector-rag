export const assertValidName = (name: string): void => {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name))
    throw new Error(`Invalid SQL identifier: ${name}`);
};

export const quoteName = (name: string): string => {
  assertValidName(name);
  return `"${name}"`;
};
