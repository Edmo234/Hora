(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => document.querySelectorAll(s);
  const storageKey = 'mata_app_groups_final';

  const load = () => JSON.parse(localStorage.getItem(storageKey) || '[]');
  const save = data => localStorage.setItem(storageKey, JSON.stringify(data));

  let groups = load();
  let tempPeople = [];

  const modal = $('#edit-modal');
  const editFields = {
    date: $('#edit-date'),
    name: $('#edit-name'),
    arrival: $('#edit-arrival')
  };
  const btnSaveEdit = $('#btn-save-edit');
  const btnCancelEdit = $('#btn-cancel-edit');

  let editingGroupId = null;
  let editingPersonId = null;
  let editingTempPerson = false;

  function openModal(groupId, personId) {
    const g = groups.find(x => x.id === groupId);
    if (!g) return;
    const p = g.people.find(x => x.id === personId);
    if (!p) return;
    editingGroupId = groupId;
    editingPersonId = personId;
    editingTempPerson = false;
    editFields.date.value = p.date;
    editFields.name.value = p.name;
    editFields.arrival.value = p.arrival;
    modal.setAttribute('aria-hidden', 'false');
  }

  function openModalTemp(personId) {
    const p = tempPeople.find(x => x.id === personId);
    if (!p) return;
    editingGroupId = null;
    editingPersonId = personId;
    editingTempPerson = true;
    editFields.date.value = p.date;
    editFields.name.value = p.name;
    editFields.arrival.value = p.arrival;
    modal.setAttribute('aria-hidden', 'false');
  }
  function closeModal() {
    modal.setAttribute('aria-hidden', 'true');
    editingGroupId = null;
    editingPersonId = null;
    editingTempPerson = false;
  }
  btnCancelEdit.onclick = closeModal;
  modal.onclick = e => { if (e.target === modal) closeModal(); };

  btnSaveEdit.onclick = () => {
    if (!editingPersonId) return;
    
    if (editingTempPerson) {
      // Editar pessoa temporária
      tempPeople = tempPeople.map(p =>
        p.id === editingPersonId ? {
          ...p,
          date: editFields.date.value,
          name: editFields.name.value,
          arrival: editFields.arrival.value
        } : p
      );
      renderTemp();
    } else {
      // Editar pessoa salva
      if (!editingGroupId) return;
      groups = groups.map(g => {
        if (g.id === editingGroupId) {
          g.people = g.people.map(p =>
            p.id === editingPersonId ? {
              ...p,
              date: editFields.date.value,
              name: editFields.name.value,
              arrival: editFields.arrival.value
            } : p
          );
        }
        return g;
      });
      save(groups);
      renderGroups();
    }
    closeModal();
  };

  const e = {
    groupType: $('#group-type'),
    pDate: $('#p-date'),
    pName: $('#p-name'),
    pArrival: $('#p-arrival'),
    btnAdd: $('#btn-add-person'),
    btnClear: $('#btn-clear-person'),
    list: $('#people-temp'),
    btnSave: $('#btn-save-group'),
    btnCancel: $('#btn-cancel-group')
  };

  let selectedGroupType = null;
  e.groupType.onchange = () => {
    selectedGroupType = e.groupType.value;
  };

  const homeScreen = $('#home-screen');
  const addScreen = $('#add-screen');
  $('#nav-home').onclick = () => show('home');
  $('#nav-add').onclick = () => show('add');

  function show(screen) {
    const home = screen === 'home';
    homeScreen.hidden = !home;
    addScreen.hidden = home;
    $('#nav-home').classList.toggle('active', home);
    $('#nav-add').classList.toggle('active', !home);
  }

  function formatTypeLabel(t){
    if(!t) return '';
    const key = String(t).trim();
    // capitaliza a primeira letra e deixa o resto em minúsculas
    return key.charAt(0).toUpperCase() + key.slice(1).toLowerCase();
  }

  function formatDateWithWeekday(dateStr){
    if(!dateStr) return '-';
    const d = new Date(dateStr + 'T00:00:00');
    try{
      const s = d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
      return s.charAt(0).toUpperCase() + s.slice(1);
    }catch(e){
      return d.toLocaleDateString('pt-BR');
    }
  }

  e.btnAdd.onclick = () => {
    const p = {
      id: crypto.randomUUID(),
      date: e.pDate.value || new Date().toISOString().slice(0,10),
      name: e.pName.value || 'Sem nome',
      arrival: e.pArrival.value
    };
    tempPeople.push(p);
    renderTemp();
    clear();
  };
  e.btnClear.onclick = clear;
  function clear() {
    e.pDate.value = e.pName.value = e.pArrival.value = '';
  }

  e.btnSave.onclick = () => {
    if (!tempPeople.length) return alert('Adicione ao menos uma pessoa.');
    if (!selectedGroupType) return alert('Selecione um tipo de grupo.');
    const g = {
      id: Date.now().toString(36),
      name: selectedGroupType,
      type: selectedGroupType,
      createdAt: new Date().toISOString(),
      people: [...tempPeople]
    };
    groups.unshift(g);
    save(groups);
    tempPeople = [];
    e.groupType.value = '';
    selectedGroupType = null;
    renderGroups();
    show('home');
  };
  e.btnCancel.onclick = () => { 
    if(confirm('Cancelar?')){
      tempPeople=[];
      clear();
      e.groupType.value = '';
      selectedGroupType = null;
      show('home');
    }
  };

  function renderTemp() {
    e.list.innerHTML = '';
    tempPeople.forEach(p => {
      const li = document.createElement('li');
      const formattedDate = formatDateWithWeekday(p.date);
      const formattedTime = p.arrival || '-';
      li.innerHTML = `
        <div style="flex:1">
          <strong style="display:block;font-size:15px;margin-bottom:8px;color:#064343;font-weight:600">${p.name}</strong>
          <div class="meta" style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#234949">
            <div><strong>Data:</strong> ${formattedDate}</div>
            <div><strong>Horário de Chegada:</strong> ${formattedTime}</div>
          </div>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button class='btn-edit-temp' data-id='${p.id}' title="Editar" style="background:none;border:none;cursor:pointer;padding:4px;display:flex;align-items:center;justify-content:center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0ea5a0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button class='btn-remove-temp' data-id='${p.id}' title="Remover" style="background:none;border:none;cursor:pointer;padding:4px;display:flex;align-items:center;justify-content:center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e74c3c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      `;
      e.list.appendChild(li);
    });
    $$('.btn-remove-temp').forEach(b=>b.onclick=()=>{tempPeople=tempPeople.filter(x=>x.id!==b.dataset.id);renderTemp();});
    $$('.btn-edit-temp').forEach(b=>b.onclick=()=>openModalTemp(b.dataset.id));
  }

  const list = $('#groups-list');
  const tpl = $('#group-card-template');
  // Handler para 'Salvar em PDF' na tela Home (com opção de data)
  const btnSavePdfHome = $('#btn-savepdf-home');
  const pdfDateInput = $('#pdf-date');
  if (btnSavePdfHome) btnSavePdfHome.onclick = () => {
    const chosen = pdfDateInput ? pdfDateInput.value : '';
    if(!chosen){
      // imprimir tudo como antes
      document.body.classList.add('print-pdf');
      window.print();
      setTimeout(()=>document.body.classList.remove('print-pdf'),1200);
      return;
    }

    // montar conteúdo imprimível apenas com grupos da data escolhida
    const all = load();
    // função local para chave de dia (mesma usada em renderGroups)
    function groupDayKey(g){
      if(Array.isArray(g.people) && g.people.length){
        const dates = g.people.map(p=>p && p.date ? new Date(p.date + 'T00:00:00') : null).filter(Boolean);
        if(dates.length){ const min = new Date(Math.min.apply(null, dates)); return min.toISOString().slice(0,10); }
      }
      return new Date(g.createdAt).toISOString().slice(0,10);
    }

    const matching = all.filter(g => groupDayKey(g) === chosen);

    // criar container print-only
    const printWrap = document.createElement('div');
    printWrap.className = 'print-only';
    // título
    const title = document.createElement('div');
    title.innerHTML = `<h2 style="margin:0 0 12px 0">Grupos em ${new Date(chosen+'T00:00:00').toLocaleDateString('pt-BR', { weekday:'long', day:'2-digit', month:'2-digit', year:'numeric' })}</h2>`;
    printWrap.appendChild(title);

    // se não houver grupos, mostrar mensagem
    if(!matching.length){
      const p = document.createElement('p'); p.textContent = 'Nenhum grupo encontrado para esta data.'; printWrap.appendChild(p);
    } else {
      matching.forEach(g=>{
        const node = tpl.content.cloneNode(true);
        node.querySelector('.group-title').textContent = formatTypeLabel(g.type || g.name || 'Grupo');
        node.querySelector('.group-date').textContent = new Date(g.createdAt).toLocaleString();
        const countNode = node.querySelector('.group-count'); if(countNode) countNode.textContent = `${g.people.length} ${g.people.length === 1 ? 'pessoa' : 'pessoas'}`;
        const ppl = node.querySelector('.group-people'); ppl.innerHTML='';
        g.people.forEach(p=>{
          const div = document.createElement('div'); div.className='person-item';
          const formattedDate = formatDateWithWeekday(p.date); const formattedTime = p.arrival || '-';
          div.innerHTML = `
            <div class="person-info">
              <div class="person-field"><span class="label">Data:</span><span class="value">${formattedDate}</span></div>
              <div class="person-field"><span class="label">Nome:</span><span class="value">${p.name}</span></div>
              <div class="person-field"><span class="label">Horário de Chegada:</span><span class="value">${formattedTime}</span></div>
            </div>
          `;
          ppl.appendChild(div);
        });
        printWrap.appendChild(node);
      });
    }

    document.body.appendChild(printWrap);
    // abrir diálogo de impressão mostrando só o print-only (CSS @media print cuida disso)
    window.print();
    // limpar
    setTimeout(()=>{ document.body.removeChild(printWrap); }, 500);
  };
  window.onafterprint = () => { document.body.classList.remove('print-pdf'); };

  function renderGroups() {
    groups = load();
    list.innerHTML = '';
    if(!groups.length){ list.innerHTML = '<p>Nenhum grupo salvo.</p>'; return; }

    // Agrupar por dia usando a menor data entre os membros (fallback createdAt)
    function groupDayKey(g){
      if(Array.isArray(g.people) && g.people.length){
        const dates = g.people.map(p=>p && p.date ? new Date(p.date + 'T00:00:00') : null).filter(Boolean);
        if(dates.length){ const min = new Date(Math.min.apply(null, dates)); return min.toISOString().slice(0,10); }
      }
      return new Date(g.createdAt).toISOString().slice(0,10);
    }

    const byDay = groups.reduce((acc,g)=>{ const day = groupDayKey(g); (acc[day]=acc[day]||[]).push(g); return acc; },{});
    const days = Object.keys(byDay).sort((a,b)=>b.localeCompare(a));
    days.forEach(day=>{
      const dayWrap = document.createElement('section'); dayWrap.className='date-group';
      const dayHeader = document.createElement('div'); dayHeader.className='date-group-header';
      dayHeader.innerHTML = `<div class="date-header-text"><small class="date-label">Dia</small><h3>${formatDateWithWeekday(day)}</h3></div>`;
      dayWrap.appendChild(dayHeader);
      const dayGroupsContainer = document.createElement('div'); dayGroupsContainer.className='date-group-list';

      byDay[day].forEach(g=>{
        const node = tpl.content.cloneNode(true);
        node.querySelector('.group-title').textContent = formatTypeLabel(g.type || g.name || 'Grupo');
        node.querySelector('.group-date').textContent = new Date(g.createdAt).toLocaleString();
        const countNode = node.querySelector('.group-count'); if(countNode) countNode.textContent = `${g.people.length} ${g.people.length === 1 ? 'pessoa' : 'pessoas'}`;

        const ppl = node.querySelector('.group-people'); ppl.innerHTML='';
        g.people.forEach(p=>{
          const div = document.createElement('div'); div.className='person-item';
          const formattedDate = formatDateWithWeekday(p.date); const formattedTime = p.arrival || '-';
          div.innerHTML = `
            <div class="person-info">
              <div class="person-field"><span class="label">Data:</span><span class="value">${formattedDate}</span></div>
              <div class="person-field"><span class="label">Nome:</span><span class="value">${p.name}</span></div>
              <div class="person-field"><span class="label">Horário de Chegada:</span><span class="value">${formattedTime}</span></div>
            </div>
            <div class="person-actions">
              <button class="btn-edit-person" data-g="${g.id}" data-p="${p.id}" title="Editar">✏️</button>
              <button class="btn-del-person" data-g="${g.id}" data-p="${p.id}" title="Remover">🗑️</button>
            </div>
          `;
          ppl.appendChild(div);
        });

        const btnDeleteGroup = node.querySelector('.btn-delete-group');
        if(btnDeleteGroup) btnDeleteGroup.onclick = ()=>{ if(confirm('Excluir grupo?')){ groups = groups.filter(x=>x.id!==g.id); save(groups); renderGroups(); } };

        dayGroupsContainer.appendChild(node);
      });

      dayWrap.appendChild(dayGroupsContainer);
      list.appendChild(dayWrap);
    });

    $$('.btn-edit-person').forEach(btn=>btn.onclick=()=>openModal(btn.dataset.g,btn.dataset.p));
    $$('.btn-del-person').forEach(btn=>btn.onclick=()=>{ if(!confirm('Excluir esta pessoa?')) return; groups = groups.map(gr=>{ if(gr.id===btn.dataset.g){ gr.people = gr.people.filter(p => p.id !== btn.dataset.p); } return gr; }); save(groups); renderGroups(); });
  }

  renderGroups();
  show('home');
})();
