// Sorteador de Amigo Secreto - script.js
const nameInput = document.getElementById('nameInput');
const addBtn = document.getElementById('addBtn');
const participantsList = document.getElementById('participantsList');
const clearBtn = document.getElementById('clearBtn');
const shuffleBtn = document.getElementById('shuffleBtn');
const resultCard = document.getElementById('resultCard');
const resultList = document.getElementById('resultList');
const revealAll = document.getElementById('revealAll');
const exportJson = document.getElementById('exportJson');

let participants = [];
let pairs = {}; // {giver: receiver}

// Renderiza participantes
function renderParticipants() {
  participantsList.innerHTML = '';
  participants.forEach((name, idx) => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${escapeHtml(name)}</span>
    <div class="meta"><button data-index="${idx}" class="removeBtn">Remover</button></div>`;
    participantsList.appendChild(li);
  });
}

// Renderiza lista de resultados
function renderResults() {
  resultList.innerHTML = '';
  Object.keys(pairs).forEach(giver => {
    const li = document.createElement('li');
    li.textContent = giver;
    li.dataset.giver = giver;
    li.title = 'Clique para ver quem ele(a) tirou';
    resultList.appendChild(li);
  });
}

// Escape básico para HTML
function escapeHtml(s) {
  return s.replace(/[&<>\"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  }[c]));
}

// Embaralhar array
function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Cria pares garantindo que ninguém tire a si mesmo
function createPairs(list) {
  if (list.length < 2) return null;

  let receivers = list.slice();
  let attempts = 0;

  while (attempts < 1000) {
    receivers = shuffleArray(receivers);
    let ok = true;
    for (let i = 0; i < list.length; i++) {
      if (list[i] === receivers[i]) {
        ok = false;
        break;
      }
    }
    if (ok) break;
    attempts++;
  }

  if (attempts >= 1000) return null;

  const result = {};
  for (let i = 0; i < list.length; i++) {
    result[list[i]] = receivers[i];
  }
  return result;
}

// Eventos
addBtn.addEventListener('click', () => {
  const name = nameInput.value.trim();
  if (!name) return alert('Digite um nome.');
  if (participants.includes(name)) return alert('Esse nome já foi adicionado.');
  participants.push(name);
  nameInput.value = '';
  renderParticipants();
});

nameInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addBtn.click();
});

participantsList.addEventListener('click', e => {
  if (e.target && e.target.matches('button.removeBtn')) {
    const idx = Number(e.target.dataset.index);
    participants.splice(idx, 1);
    renderParticipants();
  }
});

clearBtn.addEventListener('click', () => {
  if (!participants.length) return;
  if (!confirm('Remover todos os participantes?')) return;
  participants = [];
  pairs = {};
  resultCard.hidden = true;
  renderParticipants();
});

shuffleBtn.addEventListener('click', () => {
  if (participants.length < 2) return alert('Adicione pelo menos 2 participantes.');

  const created = createPairs(participants);
  if (!created) return alert('Não foi possível criar um sorteio justo. Tente novamente.');

  pairs = created;
  renderResults();
  resultCard.hidden = false;
});

resultList.addEventListener('click', e => {
  const li = e.target.closest('li');
  if (!li) return;

  const giver = li.dataset.giver;
  const receiver = pairs[giver];

  alert(`${giver} tirou → ${receiver}`);
});

revealAll.addEventListener('click', () => {
  if (!Object.keys(pairs).length) return;

  let text = 'Resultado do sorteio:\\n\\n';
  Object.keys(pairs).forEach(g => {
    text += `${g} → ${pairs[g]}\\n`;
  });

  alert(text);
});

exportJson.addEventListener('click', () => {
  if (!Object.keys(pairs).length) return;

  const data = { date: new Date().toISOString(), pairs };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = 'sorteio-amigo-secreto.json';
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
});

// Inicializa vazio
renderParticipants();
