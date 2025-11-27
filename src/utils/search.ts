export type Item = {
  id: string;
  name: string;
  type: "file" | "folder";
  children?: Item[];
};

export type FlattenItem = {
  id: string;
  name: string;
  type: "file" | "folder";
  path: string;
  item: Item;
};

export function flatten(items: Item[], parent: string[] = []): FlattenItem[] {
  const r: FlattenItem[] = [];

  for (const it of items) {
    const path = [...parent, it.name];

    r.push({
      id: it.id,
      name: it.name,
      type: it.type,
      path: path.join("/"),
      item: it,
    });

    if (it.children?.length) {
      r.push(...flatten(it.children, path));
    }
  }

  return r;
}

export function search(flat: FlattenItem[], q: string) {
  if (!q.trim()) return [];
  const v = q.toLowerCase();

  return flat.filter(
    (x) => x.name.toLowerCase().includes(v) || x.path.toLowerCase().includes(v)
  );
}
