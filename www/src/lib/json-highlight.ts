export function highlightJson(raw: string): string {
  const escaped = raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return escaped.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    (match) => {
      let cls = 'c-num';
      if (/^"/.test(match)) {
        cls = /:$/.test(match) ? 'c-key' : 'c-str';
      } else if (/true|false|null/.test(match)) {
        cls = 'c-bool';
      }
      return `<span class="${cls}">${match}</span>`;
    },
  );
}
