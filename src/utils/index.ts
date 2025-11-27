export const makeUniqueName = (
  rawName: string,
  existingNames: string[]
): string => {
  const base = rawName.trim();
  if (!base) return base;

  if (!existingNames.some((n) => n.toLowerCase() === base.toLowerCase())) {
    return base;
  }

  let counter = 1;
  let candidate = `${base} (${counter})`;

  while (
    existingNames.some((n) => n.toLowerCase() === candidate.toLowerCase())
  ) {
    counter += 1;
    candidate = `${base} (${counter})`;
  }

  return candidate;
};
