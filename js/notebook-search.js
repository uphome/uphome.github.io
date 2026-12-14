(() => {
  const search = document.querySelector('.site-search');
  const input = document.querySelector('#site-query');
  const status = document.querySelector('#search-status');
  const results = document.querySelector('#search-results');
  let index;

  async function loadIndex() {
    const response = await fetch(search.dataset.index);
    if (!response.ok) throw new Error('Search index unavailable');
    const xml = new DOMParser().parseFromString(await response.text(), 'application/xml');
    if (xml.querySelector('parsererror')) throw new Error('Invalid search index');
    return [...xml.querySelectorAll('entry')].map(entry => {
      const title = entry.querySelector('title')?.textContent || '';
      const url = new URL(entry.querySelector('url')?.textContent || '', location.href);
      const template = document.createElement('template');
      template.innerHTML = entry.querySelector('content')?.textContent || '';
      const text = (title + ' ' + template.content.textContent).toLowerCase();
      return { title, url, text };
    }).filter(entry => entry.title && entry.url.origin === location.origin);
  }

  async function update() {
    const term = input.value.trim().toLowerCase();
    results.replaceChildren();
    status.textContent = '';
    if (!term) return;
    try {
      index ||= loadIndex();
      const entries = await index;
      if (input.value.trim().toLowerCase() !== term) return;
      const terms = term.split(/\s+/);
      const matches = entries.filter(entry => terms.every(word => entry.text.includes(word)));
      for (const entry of matches) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = entry.url.href;
        link.textContent = entry.title;
        item.append(link);
        results.append(item);
      }
      status.textContent = matches.length ? '找到 ' + matches.length + ' 篇笔记' : '没有找到匹配的笔记。';
    } catch {
      index = null;
      if (input.value.trim().toLowerCase() === term) status.textContent = '搜索暂时不可用。';
    }
  }

  input.addEventListener('input', update);
})();
