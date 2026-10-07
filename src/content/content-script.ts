import type { PageInfo } from "../shared/messaging";

/**
 * Injected via chrome.scripting.executeScript({ func: collectPageInfo }).
 * Must stay self-contained (no closures over outer module state) since
 * Chrome serializes this function and re-parses it inside the page's
 * isolated world.
 */
export function collectPageInfo(): PageInfo {
  return {
    url: document.location.href,
    title: document.title,
  };
}
