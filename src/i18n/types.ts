/** One translation table: English source text -> translated text. */
export type Dict = Record<string, string>;

/** Values that replace {name} placeholders inside a key or a translation. */
export type Vars = Record<string, string | number>;
