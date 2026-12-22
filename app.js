const byId = id => document.getElementById(id);
const form = byId('form');
const fields = form.elements;
const month = byId('month');
const filter = byId('filter');
const search = byId('search');
const storageKey = 'spendly.expenses.v1';

const colors = {
  Food: '#10b68b', Transport: '#6898f8', Shopping: '#ffb353',
  Education: '#a18af5', Other: '#f28697'
};
const categories = Object.keys(colors);
for (const name of categories) {
  filter.add(new Option(name, name));
  fields.category.add(new Option(name, name));
}

// Use local calendar dates, so a late-night expense stays on the right day.
function localDate(date) {
  const pad = n => String(n).padStart(2, '0');
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
}

function samples() {
  const items = [
    ['Chicken rice', 'Food', 1250], ['Grab ride', 'Transport', 1580],
    ['Wireless earbuds', 'Shopping', 7900], ['Course textbook', 'Education', 5400],
    ['Iced latte', 'Food', 1350], ['Movie ticket', 'Other', 2200],
    ['Groceries', 'Food', 8640], ['Train pass', 'Transport', 5000],
    ['Lunch with friends', 'Food', 3600], ['Stationery', 'Education', 1890]
  ];
  return items.map(([description, category, sen], index) => {
    const day = new Date();
    day.setDate(Math.max(1, day.getDate() - index));
    return { id: index + 1, description, category, sen, date: localDate(day) };
  });
}

function showStorageWarning() {
  byId('storage').textContent = 'Storage unavailable · session only';
  byId('storage').classList.add('warning');
}

function loadExpenses() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === null) {
      const initialRecords = samples();
      localStorage.setItem(storageKey, JSON.stringify(initialRecords));
      return initialRecords;
    }
    const data = JSON.parse(saved);
    if (Array.isArray(data) && data.every(item => item && categories.includes(item.category)
        && Number.isInteger(item.sen) && typeof item.description === 'string'
        && typeof item.date === 'string')) return data;
  } catch {
    // Storage may be disabled by the browser.
  }
  showStorageWarning();
  return samples();
}

let expenses = loadExpenses();
let editingId = null;
let toastTimer;
month.value = localDate(new Date()).slice(0, 7);

function saveExpenses() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(expenses));
  } catch {
    showStorageWarning();
  }
  render();
}

const decimal = new Intl.NumberFormat('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const rm = sen => 'RM ' + decimal.format(sen / 100);

function renderSummary(records) {
  const total = totalSen(records);
  byId('total').textContent = decimal.format(total / 100);
  byId('total').parentElement.classList.toggle('large', total >= 1000000);
  byId('count').textContent = records.length;
  byId('average').textContent = rm(records.length ? Math.round(total / records.length) : 0);

  // The same category totals drive both the chart segments and the legend.
  const legend = byId('legend');
  legend.replaceChildren();
  const segments = [];
  let start = 0;
  for (const category of categories) {
    const amount = totalSen(filterByCategory(records, category));
    if (!amount) continue;
    const share = 100 * amount / total;
    const end = start + share;
    segments.push(colors[category] + ' ' + start + '% ' + end + '%');
    start = end;
    const button = document.createElement('button');
    button.style.setProperty('--color', colors[category]);
    button.setAttribute('aria-pressed', filter.value === category);
    button.title = 'Filter by ' + category;
    button.textContent = category;
    const percentage = document.createElement('span');
    percentage.textContent = Math.round(share) + '%';
    const value = document.createElement('b');
    value.textContent = rm(amount);
    button.append(percentage, value);
    button.onclick = () => {
      filter.value = filter.value === category ? 'All' : category;
      render();
    };
    legend.append(button);
  }
  byId('chart').style.background = segments.length ? 'conic-gradient(' + segments.join(',') + ')' : '#ebefee';
  byId('categories').textContent = segments.length;
  byId('categoryLabel').textContent = segments.length === 1 ? 'category' : 'categories';
  if (!total) legend.textContent = 'Add an expense to see your spending breakdown.';
}

function expenseRow(expense) {
  const row = byId('row').content.firstElementChild.cloneNode(true);
  const date = new Date(expense.date + 'T12:00').toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
  row.style.setProperty('--color', colors[expense.category]);
  row.querySelector('.tile').append(icon(expense.category));
  row.querySelector('b').textContent = expense.description;
  row.querySelector('small').textContent = expense.category + ' · ' + date;
  row.querySelector('.tag').textContent = expense.category;
  row.querySelector('.date').textContent = date;
  row.querySelector('.numeric').textContent = rm(expense.sen);
  const edit = row.querySelector('.edit');
  const remove = row.querySelector('.delete');
  edit.setAttribute('aria-label', 'Edit ' + expense.description);
  remove.setAttribute('aria-label', 'Delete ' + expense.description);
  edit.onclick = () => openEditor(expense);
  remove.onclick = () => deleteExpense(expense);
  return row;
}

function render() {
  const firstDay = new Date(month.value + '-01T12:00');
  byId('monthText').textContent = firstDay.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  byId('previous').disabled = month.value === month.min;
  byId('next').disabled = month.value === month.max;
  const records = expenses.filter(expense => expense.date.startsWith(month.value));
  renderSummary(records);

  // Filters affect only the list. Keep the monthly overview stable.
  const query = search.value.trim().toLowerCase();
  const visible = filterByCategory(records, filter.value)
    .filter(expense => expense.description.toLowerCase().includes(query))
    .sort((a, b) => b.date.localeCompare(a.date));
  const filtered = filter.value !== 'All' || query !== '';
  byId('rows').replaceChildren(...visible.map(expenseRow));
  byId('results').textContent = visible.length;
  byId('subtotal').hidden = !filtered;
  byId('subtotal').textContent = 'Filtered total  ·  ' + rm(totalSen(visible));
  byId('empty').hidden = visible.length > 0;
  byId('emptyText').textContent = filtered ? 'No matching expenses' : 'No expenses this month';
  byId('emptyAction').textContent = filtered ? 'Clear filters' : '+ Add your first expense';
  byId('emptyAction').onclick = filtered ? clearFilters : () => openEditor();
}

function clearFilters() {
  filter.value = 'All';
  search.value = '';
  render();
}

function changeMonth(step) {
  const firstDay = new Date(month.value + '-01T12:00');
  firstDay.setMonth(firstDay.getMonth() + step);
  month.value = localDate(firstDay).slice(0, 7);
  clearFilters();
}

function openEditor(expense) {
  editingId = expense?.id ?? null;
  const today = localDate(new Date());
  const defaultDate = today.startsWith(month.value) ? today : month.value + '-01';
  fields.date.value = expense?.date ?? defaultDate;
  fields.description.value = expense?.description ?? '';
  fields.amount.value = expense ? (expense.sen / 100).toFixed(2) : '';
  fields.category.value = expense?.category ?? (filter.value === 'All' ? 'Food' : filter.value);
  byId('editorTitle').textContent = expense ? 'Edit expense' : 'Add expense';
  byId('save').textContent = expense ? 'Save changes' : 'Add expense';
  byId('error').textContent = '';
  byId('editor').showModal();
}

function invalid(field, message) {
  byId('error').textContent = message;
  field.focus();
}

form.onsubmit = event => {
  event.preventDefault();
  const description = fields.description.value.trim();
  const sen = parseSen(fields.amount.value);
  if (!description) return invalid(fields.description, 'Enter a description.');
  if (sen === null) return invalid(fields.amount, 'Enter RM 0.01 to 999,999.99 with up to two decimal places. Use digits and a decimal point only.');
  if (!fields.date.validity.valid) return invalid(fields.date, 'Choose a valid date from 1900 to 9999.');

  const date = fields.date.value;
  const entry = { id: editingId ?? Date.now(), description, sen, date, category: fields.category.value };
  if (editingId === null) expenses.unshift(entry);
  else expenses = expenses.map(expense => expense.id === editingId ? entry : expense);
  month.value = date.slice(0, 7);
  filter.value = 'All';
  search.value = '';
  saveExpenses();
  byId('editor').close();
  notify(editingId === null ? 'Expense added' : 'Expense updated');
};

function notify(message, undo) {
  const toast = byId('toast');
  toast.querySelector('span').textContent = message;
  byId('undo').hidden = !undo;
  byId('undo').onclick = () => {
    undo();
    toast.hidden = true;
  };
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, undo ? 8000 : 2200);
}

function deleteExpense(expense) {
  const index = expenses.indexOf(expense);
  expenses = expenses.filter(item => item.id !== expense.id);
  saveExpenses();
  notify('Expense deleted', () => {
    expenses.splice(index, 0, expense);
    saveExpenses();
  });
}

byId('previous').onclick = () => changeMonth(-1);
byId('next').onclick = () => changeMonth(1);
month.onchange = () => {
  if (!month.validity.valid || !month.value) month.value = localDate(new Date()).slice(0, 7);
  clearFilters();
};
month.onclick = () => month.showPicker?.();
filter.onchange = render;
search.oninput = render;
byId('add').onclick = () => openEditor();
byId('guideButton').onclick = () => byId('guide').showModal();
document.querySelectorAll('.close').forEach(button => {
  button.onclick = () => button.closest('dialog').close();
});
render();
