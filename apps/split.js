'use strict';

function parseCents(input) {
  const value = input.trim();
  if (!/^\d{1,9}(?:\.\d{1,2})?$/.test(value)) {
    throw new Error('Enter up to nine digits and two decimals, without commas or currency symbols.');
  }
  const [whole, fraction = ''] = value.split('.');
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
}

function divide(total, first, second) {
  const bill = parseCents(total);
  const a = parseCents(first);
  const sum = a + parseCents(second);
  if (!bill) throw new Error('Enter an expense greater than zero.');
  if (!sum) throw new Error('At least one income must be greater than zero.');
  // Round A once. Give B the exact remainder so the bill always balances.
  const share = (bill * a + sum / 2n) / sum;
  return [share, bill - share];
}

if (typeof module !== 'undefined') module.exports = {parseCents, divide};

if (typeof document !== 'undefined') {
  const byId = id => document.getElementById(id);
  const fields = ['bill', 'first', 'second'].map(byId);
  const form = byId('calculator');
  const message = byId('message');
  const results = byId('results');
  const errorNote = document.createElement('small');
  errorNote.id = 'field-error';
  errorNote.className = 'field-error';
  errorNote.setAttribute('role', 'alert');

  function clear() {
    results.hidden = true;
    message.textContent = '';
    errorNote.remove();
    for (const field of fields) {
      field.removeAttribute('aria-invalid');
      field.setAttribute('aria-describedby', 'hint');
    }
    for (const cell of results.querySelectorAll('td')) cell.textContent = '';
  }

  function compare(event) {
    event?.preventDefault();
    clear();
    let current;
    try {
      const amounts = fields.map(field => {
        current = field;
        return parseCents(field.value);
      });
      current = amounts[0] ? fields[1] : fields[0];
      const values = fields.map(field => field.value);
      const shares = divide(...values);
      const even = divide(values[0], '1', '1');
      const currency = byId('currency').value;
      const fmt = new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US',
        {style:'currency', currency, minimumFractionDigits:2});
      const money = cents => fmt.format(Number(cents) / 100);
      for (let i = 0; i < 2; i++) {
        byId('even' + i).textContent = money(even[i]);
        byId('share' + i).textContent = money(shares[i]);
      }
      results.hidden = false;
      message.textContent = 'By income, A pays ' + money(shares[0]) + ' and B pays ' + money(shares[1]) + '.';
    } catch (error) {
      current.setAttribute('aria-invalid', 'true');
      current.after(errorNote);
      errorNote.textContent = error.message;
      current.setAttribute('aria-describedby', 'field-error hint');
      current.focus();
      current.scrollIntoView({block:'center'});
      return;
    }
    if (event && matchMedia('(max-width: 800px)').matches) {
      message.scrollIntoView({block:'start'});
    }
  }

  form.addEventListener('submit', compare);
  form.addEventListener('input', clear);
  byId('empty').addEventListener('click', () => {
    clear();
    for (const field of fields) field.value = '';
    fields[0].focus();
  });
  byId('example').addEventListener('click', () => {
    form.reset();
    compare();
  });
  window.addEventListener('pagehide', () => {
    clear();
    for (const field of fields) field.value = '';
  });
  compare();
}
