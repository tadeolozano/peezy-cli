export type CommandAliasDefaults = Record<string, readonly string[]>;

export type CommandAliasOverrideValue = string | string[] | null | false | undefined;

export type CommandAliasOverrides = Record<string, CommandAliasOverrideValue>;

export type CommandAliasMap = Record<string, string[]>;

type NormalizedOverride = string[] | null | undefined;

function normalizeOverrideValue(value: CommandAliasOverrideValue): NormalizedOverride {
  if (value === undefined) {
    return undefined;
  }

  if (value === null || value === false) {
    return null;
  }

  const aliases = Array.isArray(value) ? value : [value];

  const normalized = aliases
    .map((alias) => (typeof alias === "string" ? alias.trim() : ""))
    .filter((alias) => alias.length > 0);

  if (normalized.length === 0) {
    return Array.isArray(value) && value.length === 0 ? null : undefined;
  }

  return normalized;
}

export function resolveCommandAliases(
  defaults: CommandAliasDefaults,
  overrides?: CommandAliasOverrides
): CommandAliasMap {
  const sanitizedOverrides = new Map<string, NormalizedOverride>();

  if (overrides) {
    for (const [command, value] of Object.entries(overrides)) {
      const normalized = normalizeOverrideValue(value);

      if (normalized === undefined) {
        continue;
      }

      sanitizedOverrides.set(command, normalized);
    }
  }

  const orderedCommands: string[] = [
    ...sanitizedOverrides.keys(),
    ...Object.keys(defaults).filter((command) => !sanitizedOverrides.has(command)),
  ];

  const reservedNames = new Set<string>([
    ...Object.keys(defaults),
    ...Array.from(sanitizedOverrides.keys()),
  ]);

  const aliasOwners = new Map<string, string>();
  const result: CommandAliasMap = {};

  for (const command of orderedCommands) {
    const overrideValue = sanitizedOverrides.get(command);

    if (overrideValue === null) {
      continue;
    }

    const baseAliases = overrideValue ?? defaults[command] ?? [];
    const sanitizeAliases = (aliases: readonly string[]) =>
      aliases
        .map((alias) => alias.trim())
        .filter((alias) => alias.length > 0 && alias !== command && !reservedNames.has(alias));

    let normalizedAliases = sanitizeAliases(baseAliases);

    if (
      normalizedAliases.length === 0 &&
      overrideValue &&
      overrideValue.length > 0 &&
      (defaults[command]?.length ?? 0) > 0
    ) {
      normalizedAliases = sanitizeAliases(defaults[command]!);
    }

    const uniqueAliases: string[] = [];

    for (const alias of normalizedAliases) {
      const currentOwner = aliasOwners.get(alias);

      if (currentOwner && currentOwner !== command) {
        continue;
      }

      if (!aliasOwners.has(alias)) {
        aliasOwners.set(alias, command);
      }

      if (!uniqueAliases.includes(alias)) {
        uniqueAliases.push(alias);
      }
    }

    if (uniqueAliases.length > 0) {
      result[command] = uniqueAliases;
    }
  }

  return result;
}
