// @vitest-environment jsdom
import * as React from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { useV4Appearance, useV4AppearanceUser } from "./useV4Appearance";

const KEY = "v4-appearance";
const USER_ID = "user-1";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;

const Probe = () => {
  useV4AppearanceUser(USER_ID);
  const { corners, cursor } = useV4Appearance();
  return (
    <div>
      <span data-testid="corners">{corners}</span>
      <span data-testid="cursor">{cursor}</span>
    </div>
  );
};

const appearance = () => ({
  corners: host.querySelector("[data-testid=corners]")?.textContent,
  cursor: host.querySelector("[data-testid=cursor]")?.textContent
});

const emitStorage = (init: StorageEventInit) => {
  React.act(() => {
    window.dispatchEvent(
      new StorageEvent("storage", { storageArea: window.localStorage, ...init })
    );
  });
};

beforeEach(() => {
  window.localStorage.clear();
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  React.act(() => root.unmount());
  host.remove();
  window.localStorage.clear();
});

describe("useV4Appearance", () => {
  it("picks up a cross-tab update of the appearance key", () => {
    React.act(() => root.render(<Probe />));
    expect(appearance()).toEqual({ corners: "square", cursor: "links" });

    const next = JSON.stringify({ [USER_ID]: { corners: "round", cursor: "controls" } });
    window.localStorage.setItem(KEY, next);
    emitStorage({ key: KEY, newValue: next });

    expect(appearance()).toEqual({ corners: "round", cursor: "controls" });
  });

  it("resets to defaults when another tab clears local storage", () => {
    window.localStorage.setItem(
      KEY,
      JSON.stringify({ [USER_ID]: { corners: "round", cursor: "controls" } })
    );
    React.act(() => root.render(<Probe />));
    expect(appearance()).toEqual({ corners: "round", cursor: "controls" });

    window.localStorage.clear();
    emitStorage({ key: null });

    expect(appearance()).toEqual({ corners: "square", cursor: "links" });
  });
});
