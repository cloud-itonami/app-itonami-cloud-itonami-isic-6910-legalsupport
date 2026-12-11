// Pure ambient module declarations (no top-level import/export) for plain JS runtime modules under app/.

declare module "*/vendor/kotoba-client-runtime.js" {
  export function clientRuntimeProblems(
    runtime: unknown,
    requestedCapabilities?: readonly string[],
    appOrigins?: readonly string[] | string,
  ): unknown[];
}

declare module "*/src/view.js" {
  export const TAB_OVERVIEW: "overview";
  export const TAB_CONSOLE: "console";
  export const TAB_PHYSICS: "physics";
  export const TAB_ABOUT: "about";

  export interface ViewNode {
    tag?: string;
    attrs?: Record<string, string>;
    children?: ViewNode[];
    text?: string;
  }

  export interface ViewTab {
    id: string;
    label?: string;
  }

  export interface ViewProblem {
    field: string;
    error: string;
  }

  export interface StorageLike {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
  }

  export interface FakeElementLike {
    tag: string;
    attrs: Record<string, string>;
    children: unknown[];
    setAttribute(key: string, value: string): void;
    appendChild(child: unknown): unknown;
  }

  export interface DocumentLike {
    createElement(tag: string): FakeElementLike;
    createTextNode(text: string): { text: string };
  }

  export function tabsFor(data: unknown): Array<{ id: string; label: string }>;
  export function panelTree(data: unknown, tabId: string): ViewNode;
  export function errorTree(problems: readonly ViewProblem[]): ViewNode;
  export function valueNode(value: unknown): ViewNode;
  export function nextTab(tabs: readonly ViewTab[], currentId: string, key: string): string;
  export function readSelectedTab(
    storage: StorageLike | null,
    key: string,
    tabs: readonly ViewTab[],
  ): string | null;
  export function writeSelectedTab(storage: StorageLike | null, key: string, id: string): void;
  export function toElement(doc: DocumentLike, tree: ViewNode): FakeElementLike;
}
