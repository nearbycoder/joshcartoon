/** Every cartoon, minus the cartoon. Built from src/toons by the catalog plugin in vite.config.ts. */
declare module 'virtual:catalog' {
  type Toon = import('./engine/stage').Toon;
  /** `shelf` is the file its play code lives in; `cast` is who talks in it. */
  export type Card = Pick<Toon, 'id' | 'title' | 'series' | 'blurb' | 'news'> & { shelf: string; cast: string[] };
  export const TOONS: Card[], ORIGINAL: Card, NEW: Set<string>, SERIES: Toon['series'][];
}
