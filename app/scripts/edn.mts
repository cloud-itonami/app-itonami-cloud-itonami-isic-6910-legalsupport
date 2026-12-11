// A small EDN reader for build-time use only. It reads the plain data forms
// the realty namespaces keep their catalogs in: maps, vectors, lists, sets,
// strings, keywords, symbols, numbers, booleans, nil, comments and #_ discard.
// Keywords become strings without the leading colon; sets become sorted
// arrays. Anything else (tagged literals, reader conditionals, regexes) is
// refused instead of guessed.

export interface EdnSymbol {
  symbol: string;
}

export interface EdnList {
  list: EdnValue[];
}

export interface EdnMap {
  [key: string]: EdnValue;
}

export type EdnValue =
  | null
  | boolean
  | number
  | string
  | EdnSymbol
  | EdnList
  | EdnValue[]
  | EdnMap;

function isEdnList(value: EdnValue): value is EdnList {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    "list" in value &&
    Array.isArray(value.list)
  );
}

function isEdnSymbol(value: EdnValue): value is EdnSymbol {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    "symbol" in value &&
    typeof value.symbol === "string"
  );
}

export function readAll(text: string): EdnValue[] {
  const forms: EdnValue[] = [];
  let i = 0;
  const n = text.length;
  function fail(msg: string): never {
    throw new SyntaxError(`${msg} at offset ${i}`);
  }
  const ws = (): void => {
    while (i < n) {
      const c = text[i];
      if (c === ";") {
        while (i < n && text[i] !== "\n") i++;
      } else if (c === "," || /\s/.test(c)) {
        i++;
      } else if (c === "#" && text[i + 1] === "_") {
        i += 2;
        read();
      } else {
        break;
      }
    }
  };
  const seq = (close: string): EdnValue[] => {
    const out: EdnValue[] = [];
    for (;;) {
      ws();
      if (i >= n) fail(`unterminated collection, expected ${close}`);
      if (text[i] === close) {
        i++;
        return out;
      }
      out.push(read());
    }
  };
  const str = (): string => {
    i++;
    let s = "";
    const escapes: Record<string, string> = {
      n: "\n",
      t: "\t",
      r: "\r",
      '"': '"',
      "\\": "\\",
      b: "\b",
      f: "\f",
    };
    while (i < n && text[i] !== '"') {
      if (text[i] === "\\") {
        const e = text[++i];
        if (e === "u") {
          s += String.fromCharCode(parseInt(text.slice(i + 1, i + 5), 16));
          i += 5;
          continue;
        }
        if (e === undefined || !(e in escapes)) fail(`unknown string escape \\${e}`);
        s += escapes[e];
        i++;
      } else {
        s += text[i++];
      }
    }
    if (i >= n) fail("unterminated string");
    i++;
    return s;
  };
  const token = (): string => {
    const start = i;
    while (i < n && !/[\s,;()[\]{}"]/.test(text[i])) i++;
    return text.slice(start, i);
  };
  function read(): EdnValue {
    ws();
    if (i >= n) fail("unexpected end of input");
    const c = text[i];
    if (c === "(") {
      i++;
      return { list: seq(")") };
    }
    if (c === "[") {
      i++;
      return seq("]");
    }
    if (c === "{") {
      i++;
      const items = seq("}");
      if (items.length % 2) fail("map with an odd number of forms");
      const m: EdnMap = {};
      for (let k = 0; k < items.length; k += 2) {
        const key = items[k];
        if (typeof key !== "string") fail("only keyword or string map keys are supported");
        if (Object.hasOwn(m, key)) fail(`duplicate map key ${key}`);
        m[key] = items[k + 1];
      }
      return m;
    }
    if (c === "#" && text[i + 1] === "{") {
      i += 2;
      const items = seq("}");
      if (new Set(items.map((x) => JSON.stringify(x))).size !== items.length) {
        fail("duplicate set member");
      }
      return [...items].sort((a, b) => String(a).localeCompare(String(b)));
    }
    if (c === '"') return str();
    if (c === ")" || c === "]" || c === "}") fail(`unexpected ${c}`);
    if (c === "#") fail("tagged literals and reader macros are not supported");
    const t = token();
    if (t === "nil") return null;
    if (t === "true") return true;
    if (t === "false") return false;
    if (t.startsWith(":")) return t.slice(1);
    if (/^[+-]?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(t)) return Number(t);
    if (t === "") fail("empty token");
    return { symbol: t };
  }
  for (;;) {
    ws();
    if (i >= n) return forms;
    forms.push(read());
  }
}

/** The value of `(def name ...)` in a namespace source, docstring skipped. */
export function readDef(text: string, name: string): EdnValue {
  for (const form of readAll(text)) {
    if (!isEdnList(form)) continue;
    const xs = form.list;
    const head = xs[0];
    const target = xs[1];
    if (!head || !target || !isEdnSymbol(head) || !isEdnSymbol(target)) continue;
    if (head.symbol !== "def" || target.symbol !== name) continue;
    return xs.length === 4 ? xs[3] : xs[2];
  }
  throw new Error(`(def ${name} ...) not found`);
}
