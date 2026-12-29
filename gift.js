import { endpoint } from './config.js';

const find = selector => document.querySelector(selector);
const card = find('.card'), ask = find('.ask'), thanks = find('.thanks');
const form = find('form'), field = find('#email'), error = find('#error'), send = find('form button');

function complain(text) {
  error.textContent = text;
  field.setAttribute('aria-invalid', String(Boolean(text)));
}

async function save(email) {
  const response = await fetch(endpoint, {
    method: 'POST',
    body: new URLSearchParams({ email }),
    signal: AbortSignal.timeout(20000),
  });
  const answer = await response.json();
  if (!answer.ok) throw new Error(answer.error || 'not saved');
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (send.disabled) return;
  const email = field.value.trim();
  if (!/^[a-z0-9_][^\s@]*@[^\s@]+\.[^\s@.]{2,}$/i.test(email)) {
    complain(email ? 'Проверьте адрес, кажется, в нём опечатка.' : 'Введите почту.');
    field.focus();
    return;
  }
  complain('');
  send.disabled = true;
  send.textContent = 'Отправляю…';
  try {
    if (!endpoint) throw new Error('endpoint is empty');
    await save(email);
    thanks.querySelector('strong').textContent = email;
    ask.hidden = true;
    thanks.hidden = false;
    card.classList.add('sealed');
    thanks.querySelector('h2').focus();
  } catch (problem) {
    console.warn(problem.message);
    complain('Не получилось отправить. Попробуйте ещё раз.');
  } finally {
    send.disabled = false;
    send.textContent = 'Отправить';
  }
});

field.addEventListener('input', () => error.textContent && complain(''));

find('.fix').addEventListener('click', () => {
  card.classList.remove('sealed');
  thanks.hidden = true;
  ask.hidden = false;
  field.focus();
  field.select();
});
