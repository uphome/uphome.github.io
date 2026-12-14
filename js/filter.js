const query = document.querySelector('#query');
const topic = document.querySelector('#topic');
const years = [...document.querySelectorAll('.year')].map(section => ({
  section,
  notes: [...section.querySelectorAll('.note')].map(item => ({
    item,
    topics: JSON.parse(item.dataset.topics),
    text: item.textContent.toLocaleLowerCase()
  }))
}));

function filterNotes() {
  const terms = query.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  let hasResults = false;
  for (const { section, notes } of years) {
    for (const { item, topics, text } of notes) {
      item.hidden = (topic.value !== '' && !topics.includes(topic.value)) ||
        terms.some(term => !text.includes(term));
    }
    section.hidden = notes.every(({ item }) => item.hidden);
    hasResults ||= !section.hidden;
  }
  document.querySelector('#no-results').hidden = hasResults;
}

query.addEventListener('input', filterNotes);
topic.addEventListener('change', filterNotes);
document.querySelector('#filters').hidden = false;
filterNotes();
