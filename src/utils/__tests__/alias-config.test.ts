import {
  resolveCommandAliases,
  type CommandAliasDefaults,
  type CommandAliasOverrides,
} from "../alias-config.js";

describe("resolveCommandAliases", () => {
  const defaults: CommandAliasDefaults = {
    new: ["c", "create"],
    list: ["l", "ls"],
  };

  test("returns defaults when no overrides provided", () => {
    expect(resolveCommandAliases(defaults)).toEqual({
      new: ["c", "create"],
      list: ["l", "ls"],
    });
  });

  test("replaces aliases when overrides are provided", () => {
    const overrides: CommandAliasOverrides = { new: ["launch", "start"] };

    expect(resolveCommandAliases(defaults, overrides)).toEqual({
      new: ["launch", "start"],
      list: ["l", "ls"],
    });
  });

  test("removes aliases when override is empty", () => {
    const overrides: CommandAliasOverrides = { new: [] };

    expect(resolveCommandAliases(defaults, overrides)).toEqual({
      list: ["l", "ls"],
    });
  });

  test("adds aliases for commands without defaults", () => {
    const overrides: CommandAliasOverrides = { preview: ["p"] };

    expect(resolveCommandAliases(defaults, overrides)).toEqual({
      preview: ["p"],
      new: ["c", "create"],
      list: ["l", "ls"],
    });
  });

  test("gives precedence to overrides when aliases conflict", () => {
    const overrides: CommandAliasOverrides = { new: ["l"] };

    expect(resolveCommandAliases(defaults, overrides)).toEqual({
      new: ["l"],
      list: ["ls"],
    });
  });

  test("filters invalid alias values", () => {
    const overrides: CommandAliasOverrides = {
      new: ["", "  ", "n"],
      list: "list",
      preview: ["p", "", "p"],
    };

    const resolved = resolveCommandAliases(defaults, overrides);

    expect(resolved).toEqual({
      new: ["n"],
      preview: ["p"],
      list: ["l", "ls"],
    });
  });
});
