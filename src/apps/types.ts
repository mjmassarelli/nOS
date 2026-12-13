/**
 * A demo app that can be hosted inside any nOS window.
 * The window system creates a container element and calls mount();
 * the returned function (if any) is called when the window closes.
 */
export interface AppDefinition {
  id: string;
  title: string;
  icon: string;
  width: number;
  height: number;
  mount(container: HTMLElement): (() => void) | void;
}
