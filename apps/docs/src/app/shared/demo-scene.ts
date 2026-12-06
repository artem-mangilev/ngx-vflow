import { Background, withSettings } from 'ngx-vflow';

/**
 * The canvas every design-system demo shares, so the scenes read as one editor: a quiet dot grid whose color comes from
 * the theme (`--v-background-pattern`).
 */
export const SCENE_BACKGROUND: Background = { type: 'dots', gap: 20, size: 2 };

/** Whether a media query matches. The prerender of the page has no screen: nothing matches there. */
export function media(query: string): boolean {
  return typeof matchMedia === 'function' && matchMedia(query).matches;
}

/**
 * The viewport of a scene on any screen. A phone shows the whole scene, however small, and the fingers zoom into it:
 * `minZoom` lets the scene fit a narrow column. A finger that drags the pane scrolls the page, as on the rest of the
 * site, and two fingers pan and zoom; a mouse or a pen still drags the pane.
 */
export function withSceneSettings() {
  return withSettings({ minZoom: 0.2, panOnDrag: media('(pointer: fine)') });
}
