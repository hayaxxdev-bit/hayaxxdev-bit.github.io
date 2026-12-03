export function must<T extends Element>(
  selector: string,
  ctor: new () => T,
  root: ParentNode = document,
): T {
  const found = root.querySelector(selector);

  if (!(found instanceof ctor)) {
    throw new Error(`ELemen wajib ditemukan atau salah tipe: ${selector}`);
  }
  return found;
}

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
    const node = document.createElement(tag)

    if (className) node.className = className
    if (text !== undefined) node.textContent = text

    return node
}
