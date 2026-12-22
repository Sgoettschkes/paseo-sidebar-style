import { Platform } from "react-native";

// This plugin typechecks without the DOM library. Declare only what this module uses.
interface ElementLike {
  getAttribute(name: string): string | null;
  querySelectorAll(selector: string): ArrayLike<ElementLike>;
}
interface StyleElement {
  textContent: string | null;
  remove(): void;
}
interface MutationObserverLike {
  observe(target: ElementLike, options: { childList: boolean; subtree: boolean }): void;
  disconnect(): void;
}
declare const document: {
  head: { appendChild(node: StyleElement): void };
  body: ElementLike;
  createElement(tag: "style"): StyleElement;
};
declare const MutationObserver: new (callback: () => void) => MutationObserverLike;

function addStyle(css: string): StyleElement {
  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);
  return style;
}

/**
 * Adds `css` to the app's page, plus the rules `perElement` builds from the test IDs of the
 * elements matching `selector`, rebuilt whenever the page changes. Returns the removal.
 *
 * Paseo has no API for styling its sidebar, so the rules target the sidebar's test IDs, and a
 * Paseo release that renames them turns the styling off. The mobile apps have no stylesheet, so
 * this does nothing there.
 */
export function injectStyles(
  css: string,
  selector: string,
  perElement: (testIds: string[]) => string,
): () => void {
  if (Platform.OS !== "web") return () => {};

  const fixed = addStyle(css);
  const dynamic = addStyle("");
  let timer: ReturnType<typeof setTimeout> | undefined;

  const render = () => {
    timer = undefined;
    const testIds = Array.from(document.body.querySelectorAll(selector), (element) => element.getAttribute("data-testid") ?? "");
    const next = perElement(testIds);
    if (dynamic.textContent !== next) dynamic.textContent = next;
  };
  const observer = new MutationObserver(() => {
    timer ??= setTimeout(render, 100);
  });
  observer.observe(document.body, { childList: true, subtree: true });
  render();

  return () => {
    observer.disconnect();
    if (timer) clearTimeout(timer);
    fixed.remove();
    dynamic.remove();
  };
}
