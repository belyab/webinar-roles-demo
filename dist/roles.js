// Role and contact workflow for the webinar card.
const roleConfig = [
  {name:'Ведущий', icon:0xe73b, text:'Основной выступающий, имеет полный доступ к функциям и параметрам вебинара.'},
  {name:'Модератор', icon:0xeaba, text:'Может редактировать параметры вебинара, модерировать чат, вопросы и опросы.'},
  {name:'Администратор', icon:0xeb2d, text:'Может управлять трансляцией за ведущего. В списке виден только пользователям с полным управлением вебинаром или трансляцией.'},
  {name:'Спикер', icon:0xea9c, text:'Второстепенный выступающий, может управлять материалами и показывать свой экран.'},
  {name:'Менеджер', icon:0xec64, text:'Управляет участниками с сопоставимыми или меньшими правами и смотрит статистику.'},
  {name:'Участник', text:'Может смотреть трансляцию и участвовать в интерактиве.'},
  {name:'Слушатель', icon:0xeb80, text:'Может смотреть трансляцию и выйти в эфир по приглашению ведущего.'}
];
const permissionAreas = [
  ['Видимость',['Только редактирующим','Всем участникам']],
  ['Выход в эфир',['Недоступно','Ограниченный доступ','Стандартный доступ','Полный доступ']],
  ['Управление вебинаром',['Просмотр','Ограниченный доступ','Полный доступ']],
  ['Управление трансляцией',['Недоступно','Полный доступ','Расширенный доступ']],
  ['Соц. возможности',['Недоступно','Участие','Управление']],
  ['Группа',['Участник','Организатор']]
];
const rolePermissions = {
  'Ведущий':       [1,3,2,1,2,1],
  'Модератор':     [1,2,2,0,2,1],
  'Администратор': [0,3,2,2,2,1],
  'Спикер':        [1,3,0,0,1,1],
  'Менеджер':      [0,2,1,0,1,1],
  'Участник':      [1,2,0,0,1,0],
  'Слушатель':     [1,1,0,0,0,0]
};
const isOrganizer = role => rolePermissions[role]?.[5]===1;
const fullBroadcast = role => (rolePermissions[role]?.[3]||0)>0;
function effectivePermissions(roles){
  return permissionAreas.map((_,i)=>Math.max(0,...roles.map(role=>rolePermissions[role]?.[i]??0)));
}
function personPermissions(person){
  const roles=assignedRoles(person);
  if(person.id==='webinar-author')roles.push('Модератор');
  return effectivePermissions(roles);
}
const people = [
  {id:'sumkin',avatarSrc:'assets/contact-sumkin.png',name:'Сумкин Федор',org:'Saby Meet',job:'Менеджер проекта (3+ категории)',photo:'a01a9.png'},
  {id:'ivanov',name:'Иванов Иван',org:'Saby Meet',job:'Менеджер проекта (1+ категории)',avatarSrc:'assets/quick-contact-3.jpg'},
  {id:'krylov',name:'Крылов Иннокентий',org:'Saby Meet',job:'Менеджер проекта (3+ категории)',avatarSrc:'assets/presenter-krylov.jpg'},
  {id:'nikolaev',name:'Николаев Иван',org:'Saby Meet',job:'Руководитель отдела (2+ категории)',photo:'dbba5.png'},
  {id:'minina',name:'Минина Светлана',org:'МИФНС по Псковской обл.',job:'Заместитель начальника отдела работы с налогоплательщиками',photo:'8dcbd.png'},
  {id:'kimstach',avatarSrc:'assets/contact-kimstach.png',name:'Кимстач Мария',org:'Saby',job:'Инженер-тестировщик (1 категории)'},
  {id:'balabanov',avatarSrc:'assets/contact-balabanov.png',name:'Балабанов Алексей',org:'Saby',job:'Ведущий инженер-программист (3+ категории)'},
  {id:'platonova',avatarSrc:'assets/contact-platonova.png',name:'Платонова Валерия',org:'Saby',job:'Ведущий администратор проекта'},
  {id:'svistunov',avatarSrc:'assets/contact-svistunov.png',name:'Свистунов Александр',org:'Saby',job:'Инженер-программист (2+ категории)'},
  {id:'tyutin',avatarSrc:'assets/contact-tyutin.png',name:'Тютин Денис',org:'Saby',job:'Инженер-тестировщик (1 категории)'},
  {id:'nebova',avatarSrc:'assets/contact-nebova.png',name:'Небова Александра',org:'Saby',job:'Ведущий инженер-программист (3+ категории)'}
];
const roleIcon = (role,large=false) => `<span class="${large?'kit-icon24':'kit-icon'} role-glyph" ${!large?'data-role-info tabindex="0"':`title="${esc(role.name)}"`} aria-label="${esc(role.name)}">${String.fromCodePoint(role.icon)}</span>`;
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Generated portrait sheets keep each fictional person's image consistent in every view.
const avatar = p => {
  if(p.avatarSrc)return `<img class="contact-avatar" src="${esc(p.avatarSrc)}" alt="">`;
  const names=[...people.map(person=>person.name),...quickContacts.map(person=>person.name),...participantNames];
  const name=String(p.name||'');let i=names.indexOf(name);
  if(i<0)i=Array.from(name).reduce((sum,ch)=>(sum*31+ch.codePointAt(0))>>>0,0)%40;
  const sheet=i<25?'a':'b',columns=i<25?5:4,cell=i<25?i:i-25;
  const x=cell%columns*100/(columns-1),y=Math.floor(cell/columns)*100/(columns-1);
  return `<span class="contact-avatar generated-portrait" aria-hidden="true" style="--portrait-sheet:var(--portrait-sheet-${sheet});--portrait-size:${columns*100}%;--portrait-x:${x}%;--portrait-y:${y}%"></span>`;
};
const description = document.querySelector('#description');
const hostSection = description.querySelector('.section');
const hostTitle = hostSection.querySelector('.section-title');
const blankHost = hostSection.querySelector('.person');
const chips = hostSection.querySelector('.chips');
const rolesContainer = document.createElement('div'); rolesContainer.className='role-groups'; chips.before(rolesContainer);
const selectedByRole = new Map(roleConfig.map(r=>[r.name,[]]));
const roleOrder = new Map();
function assignedRoles(person) {
  const actual = roleConfig.filter(r=>selectedByRole.get(r.name).some(p=>p.id===person.id)).map(r=>r.name);
  const ordered = roleOrder.get(person.id) || [];
  return [...ordered.filter(name=>actual.includes(name)),...actual.filter(name=>!ordered.includes(name))];
}
function primaryRole(person) {
  const roles = assignedRoles(person);
  return roles.find(isOrganizer) || roles[0];
}
function updatePersonRoles(person, names) {
  const assigned=[...new Set(names.map(name=>name==='Режиссёр'?'Администратор':name))];
  if(!assigned.length)assigned.push('Участник');
  roleOrder.set(person.id, assigned);
  for (const [name, list] of selectedByRole) {
    if(!assigned.includes(name))selectedByRole.set(name,list.filter(p=>p.id!==person.id));
    else if(!list.some(p=>p.id===person.id))list.push(person);
  }
  renderGroups();
}
const roleMenuDescriptions={
  'Администратор':'Имеет полный доступ к функциям и параметрам вебинара, может управлять трансляцией за ведущего.',
  'Менеджер':'Может редактировать список участников в карточке и трансляции вебинара.',
  'Участник':'Может писать в чат, задавать вопросы, участвовать в опросах, выступить в эфире с одобрения ведущего.',
  'Слушатель':'Ограничен только просмотром трансляции.'
};
function roleMenuText(role){
  return `<span class="role-menu-copy"><span class="role-menu-name">${role.name}</span><span class="role-menu-description">${esc(roleMenuDescriptions[role.name]||role.text)}</span></span>`;
}
function openRoleEditor(person) {
  if(!assignedRoles(person).some(name=>canEditRole(person,name))&&!roleConfig.some(r=>canEditRole(person,r.name)))return;
  const dialog=document.createElement('dialog');
  dialog.className='role-editor role-change-menu';
  dialog.tabIndex=-1;
  const original=assignedRoles(person);
  const selected=new Set(original);
  const order=['Ведущий','Модератор','Участник','Спикер','Администратор','Менеджер','Слушатель'];
  dialog.innerHTML=`<form method="dialog"><header class="role-editor-heading"><span>Добавьте или смените роль</span><button type="button" class="role-editor-reset kit-icon" aria-label="Сбросить изменения" disabled>&#xe629;</button><button type="submit" class="role-editor-apply kit-icon" value="apply" aria-label="Сохранить роли" hidden>&#xe75e;</button></header><div class="role-editor-list">${order.map(name=>{
    const r=roleConfig.find(role=>role.name===name);
    const locked=!canEditRole(person,name)||(selected.has(name)&&fullBroadcast(name)&&broadcastState==='live');
    return `<label class="role-editor-item"><input type="checkbox" value="${name}" ${selected.has(name)?'checked':''} ${locked?'disabled':''}><span class="kit-icon24">${String.fromCodePoint(name==='Слушатель'?0xeb2d:r.icon||0xeb6b)}</span>${roleMenuText(r)}<span class="role-editor-mark kit-icon" aria-hidden="true"></span></label>`;
  }).join('')}</div></form>`;
  const reset=dialog.querySelector('.role-editor-reset');
  const apply=dialog.querySelector('.role-editor-apply');
  function updateActions(){
    const changed=selected.size!==original.length||original.some(name=>!selected.has(name));
    reset.disabled=!changed;
    apply.hidden=!changed;
  }
  dialog.addEventListener('change',e=>{
    const input=e.target;
    if(input.type!=='checkbox')return;
    if(input.checked)selected.add(input.value);
    else selected.delete(input.value);
    updateActions();
  });
  reset.addEventListener('click',()=>{
    selected.clear();
    original.forEach(name=>selected.add(name));
    dialog.querySelectorAll('input[type=checkbox]').forEach(input=>{input.checked=selected.has(input.value);});
    updateActions();
  });
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{if(dialog.returnValue==='apply')updatePersonRoles(person,[...selected]);dialog.remove();});
  document.body.append(dialog);
  dialog.showModal();
  dialog.focus();
}
let personActionsMenu=null;
function closePersonActions(){
  personActionsMenu?.remove();
  personActionsMenu=null;
}
function showPersonActions(button, person) {
  closePersonActions();
  const popup=document.createElement('div');
  popup.className='person-actions-menu';
  popup.innerHTML='<button type="button" class="person-change-role">Сменить роль</button>';
  if(button.closest('.presenter-person')){
    popup.classList.add('presenter-actions-menu');
    popup.innerHTML=`
      <button type="button" class="person-action-row person-change-role">
        <span class="kit-icon24" aria-hidden="true">&#xeb6b;</span>Сменить роль
        <span class="person-action-arrow kit-icon" aria-hidden="true">&#xe9ab;</span>
      </button>
      <div class="person-action-row"><span class="kit-icon24" aria-hidden="true">&#xea64;</span>Отправить приглашение</div>
      <div class="person-action-row"><span class="kit-icon24" aria-hidden="true">&#xe65d;</span>Отправить сообщение</div>
      <div class="person-action-row"><span class="kit-icon24" aria-hidden="true">&#xe616;</span>Подтвердить участие</div>
      <div class="person-action-row"><span class="kit-icon24" aria-hidden="true">&#xe693;</span>Видеозвонок</div>
      <div class="person-action-row person-action-danger"><span class="kit-icon24" aria-hidden="true">&#xe65c;</span>Удалить</div>
      <button type="button" class="person-actions-close" aria-label="Закрыть меню"><img src="assets/quick-contact-close.svg" alt=""></button>`;
    popup.querySelector('.person-actions-close').addEventListener('click',()=>{closePersonActions();button.focus();});
  }
  stage.append(popup);
  const a=button.getBoundingClientRect(),s=stage.getBoundingClientRect();
  popup.style.left=`${Math.max(0,a.right-s.left-popup.offsetWidth)}px`;
  popup.style.top=`${Math.min(a.bottom-s.top,stage.clientHeight-popup.offsetHeight)}px`;
  popup.querySelector('.person-change-role').addEventListener('click',()=>{closePersonActions();openRoleEditor(person);});
  personActionsMenu=popup;
}
document.addEventListener('click',e=>{
  if(personActionsMenu&&!personActionsMenu.contains(e.target)&&!e.target.closest('[data-edit-person]')){
    closePersonActions();
  }
});
let showBlankHost=false;
let activeRole=null, picked=new Set(), menu=null, contactPanel=null;
const roleContactPairs={
  'Ведущий':['krylov','nikolaev'],
  'Модератор':['sumkin','ivanov'],
  'Администратор':['kimstach','balabanov'],
  'Спикер':['platonova','svistunov'],
  'Менеджер':['tyutin','nebova']
};
function contactPool(){const names=new Set();return [...people,...quickContacts,...participantNames.map((name,i)=>({id:`participant-demo-${i}`,name,org:'Saby Meet',job:'Менеджер проекта (3+ категории)'}))].filter(p=>{if(names.has(p.name))return false;names.add(p.name);return true;});}
function pickRoleContacts(role){const pool=contactPool(),usedNames=new Set([...selectedByRole.values()].flat().map(p=>p.name));const available=pool.filter(p=>!usedNames.has(p.name));const preferred=roleContactPairs[role.name]||[];const chosen=preferred.map(id=>available.find(p=>p.id===id)).filter(Boolean);const fallback=[...available.filter(p=>p.id.startsWith('q')||p.id.startsWith('participant-demo-')),...available.filter(p=>!p.id.startsWith('q')&&!p.id.startsWith('participant-demo-'))];for(const p of fallback){if(chosen.length>=2)break;if(!chosen.some(q=>q.id===p.id))chosen.push(p);}return new Set(chosen.map(p=>p.id));}
let roleInfo=null,roleInfoAnchor=null;
function closeRoleInfo(){if(roleInfoAnchor)roleInfoAnchor.removeAttribute('aria-describedby');roleInfo?.remove();roleInfo=null;roleInfoAnchor=null;}
function showRoleInfo(anchor){
  if(roleInfoAnchor===anchor)return;closeRoleInfo();roleInfoAnchor=anchor;
  roleInfo=document.createElement('div');roleInfo.className='role-info';roleInfo.id='moderator-role-info';roleInfo.setAttribute('role','tooltip');
  const row=anchor.closest('.role-person');
  const person=[...selectedByRole.values()].flat().find(p=>p.id===row?.querySelector('[data-edit-person]')?.dataset.editPerson);
  const names=person?assignedRoles(person):[anchor.getAttribute('aria-label')];
  const rights=person?personPermissions(person):effectivePermissions(names);
  const access=permissionAreas.map(([label,levels],i)=>`<div class="role-info-line"><span>${label}:</span><small>${levels[rights[i]]}</small></div>`).join('');
  roleInfo.innerHTML=`<div class="role-info-content"><div class="role-info-roles"><div class="role-info-label">Роли:</div><div class="role-info-chips">${names.map(name=>`<span class="role-info-chip">${esc(name)}</span>`).join('')}</div></div>${access}</div><img class="role-info-nose" src="assets/role-info-nose.svg" alt="">`;
  stage.append(roleInfo);anchor.setAttribute('aria-describedby',roleInfo.id);
  const a=anchor.getBoundingClientRect(),s=stage.getBoundingClientRect(),center=a.left-s.left+a.width/2;
  const left=Math.max(6,Math.min(center-221,stage.clientWidth-364-6));roleInfo.style.left=`${left}px`;
  const bodyHeight=roleInfo.firstElementChild.offsetHeight;
  roleInfo.style.top=`${Math.max(0,a.top-s.top-bodyHeight-8)}px`;
  const nose=roleInfo.querySelector('.role-info-nose');
  nose.style.left=`${center-left-47}px`;
  nose.style.top=`${bodyHeight-1}px`;
}
stage.addEventListener('mouseover',e=>{const anchor=e.target.closest?.('[data-role-info]');if(anchor)showRoleInfo(anchor);});
stage.addEventListener('mouseout',e=>{const anchor=e.target.closest?.('[data-role-info]');if(anchor&&!anchor.contains(e.relatedTarget))closeRoleInfo();});
stage.addEventListener('focusin',e=>{const anchor=e.target.closest?.('[data-role-info]');if(anchor)showRoleInfo(anchor);});
stage.addEventListener('focusout',e=>{if(e.target.closest?.('[data-role-info]'))closeRoleInfo();});
let roleMenuAnchor=null;
function closeMenu(){menu?.remove();menu=null;roleMenuAnchor?.setAttribute('aria-expanded','false');roleMenuAnchor=null;}
function openRoleMenu(anchor){
  closeRoleInfo();
  if(menu){closeMenu();return;}
  menu=document.createElement('div');menu.className='role-menu';menu.setAttribute('role','menu');
  menu.innerHTML='<div class="role-menu-heading">Добавить</div>'+roleConfig.map((r,i)=>(anchor.closest('#participants')?!isOrganizer(r.name):isOrganizer(r.name))?`<button class="role-menu-item" role="menuitem" data-role-index="${i}">${r.icon?roleIcon(r,true):'<span class="kit-icon24 role-glyph">&#xeb6b;</span>'}${roleMenuText(r)}</button>`:'').join('');
  const viewerMenu=Boolean(anchor.closest('#participants'));
  menu.classList.toggle('viewer-role-menu',viewerMenu);
  stage.append(menu);const a=anchor.getBoundingClientRect(),s=stage.getBoundingClientRect();
  const maxLeft=stage.clientWidth-menu.offsetWidth;
  const maxTop=stage.clientHeight-menu.offsetHeight;
  menu.style.left=`${Math.max(0,Math.min(a.left-s.left-18,maxLeft))}px`;
  menu.style.top=`${Math.max(0,Math.min((viewerMenu?a.bottom+4:a.top-11)-s.top,maxTop))}px`;
  roleMenuAnchor=anchor;
  anchor.setAttribute('aria-expanded','true');menu.addEventListener('click',e=>{const row=e.target.closest('[data-role-index]');if(row){const role=roleConfig[Number(row.dataset.roleIndex)];closeMenu();openContacts(role);}});
}
function closeContacts(){contactPanel?.remove();contactPanel=null;activeRole=null;picked.clear();}
function openContacts(role){
  closeRoleInfo();
  closeMenu();closeContacts();activeRole=role;picked=pickRoleContacts(role);
  contactPanel=document.createElement('section');contactPanel.className='contact-panel';contactPanel.setAttribute('role','dialog');contactPanel.setAttribute('aria-label',`Выбор контактов — ${role.name}`);
  contactPanel.innerHTML=`<div class="picker-main"><header class="picker-header"><div class="picker-top"><input class="picker-search" placeholder="Найти" aria-label="Найти контакт"><button class="picker-apply kit-icon24" aria-label="Добавить выбранные контакты">&#xe75e;</button></div><div class="picked-chips"></div><div class="picker-tabs"><button class="picker-tab kit-icon24" data-picker-tab="employees" title="Сотрудники" aria-label="Сотрудники">&#xeb6b;</button><button class="picker-tab selected" data-picker-tab="contacts"><span class="kit-icon24">&#xe90f;</span>Мои контакты</button></div></header><div class="picker-list"></div></div><aside class="picker-rail"><img class="picker-rail-art" src="assets/contact-picker-rail.png" alt=""><button class="picker-close" aria-label="Закрыть"></button></aside>`;
  stage.append(contactPanel);contactPanel.querySelector('.picker-search').readOnly=true;
  contactPanel.addEventListener('click',e=>{
    if(e.target.closest('.picker-close'))closeContacts();
    if(e.target.closest('.picker-apply')){const previous=selectedByRole.get(activeRole.name);const pool=contactPool();const additions=[...picked].map(id=>pool.find(p=>p.id===id)).filter(Boolean);if(activeRole.name==='Ведущий')showBlankHost=false;selectedByRole.set(activeRole.name,[...previous,...additions]);closeContacts();renderGroups();}
  });renderPicker();
}
function renderPicker(){
  if(!contactPanel)return;const all=contactPool();
  contactPanel.querySelector('.picked-chips').innerHTML=[...picked].map(id=>{const p=all.find(x=>x.id===id);if(!p)return '';const names=p.name.split(' ');return `<div class="picked-chip">${avatar(p)}<span>${esc(names[0])}<br>${esc(names.slice(1).join(' '))}</span><button class="kit-icon" data-remove-pick="${esc(id)}" aria-label="Убрать ${esc(p.name)}"><img src="assets/contact-chip-close.svg" alt=""></button></div>`}).join('');
  contactPanel.querySelectorAll('[data-picker-tab]').forEach(t=>{t.classList.toggle('selected',t.dataset.pickerTab==='contacts');t.disabled=true;});
  const list=contactPanel.querySelector('.picker-list');
  const categories=['Все','Полезные контакты','Из почты','Прочие'].map(name=>`<div class="picker-category"><span class="triangle"></span>${name}</div>`).join('');
  const visible=[...people.slice(5),...all.filter(p=>!people.slice(5).some(q=>q.id===p.id))].filter(p=>!picked.has(p.id)).slice(0,6);
  list.innerHTML=categories+visible.map(p=>`<div class="contact-row">${avatar(p)}<span class="contact-info"><span>${esc(p.name)}</span><span>${esc(p.job)}</span></span></div>`).join('');
  contactPanel.querySelectorAll('[data-remove-pick]').forEach(b=>{b.disabled=true;});
}
function personRow(p,role){const host=role.name==='Ведущий';const status=p.status||'unknown';const remove=`<button class="remove-person kit-icon24" title="Удалить" aria-label="Удалить ${esc(p.name)}" data-remove-role="${role.name}" data-remove-person="${esc(p.id)}">&#xe65c;</button>`;return `<div class="role-person ${host?'presenter-person':''}${isOrganizer(role.name)?'':' participant-entry'}">${!isOrganizer(role.name)?`<input type="checkbox" class="viewer-selection-box" data-viewer-selection-id="${esc(p.id)}" aria-label="Выбрать ${esc(p.name)}" ${selectedViewers.has(p.id)?'checked':''}>`:''}<div class="person-avatar-wrap">${avatar(p)}<span class="${isOrganizer(role.name)?'person-question':'participant-badge '+status} kit-icon" title="Статус участника">${status==='unknown'?'&#xe9c9;':status==='yes'&&!isOrganizer(role.name)?'<img src="assets/participant-attending.svg" alt="">':'&#xe72c;' }</span></div><div class="person-info"><div class="person-name">${esc(p.name)}${assignedRoles(p).filter(name=>name!=='Участник').map(name=>roleIcon(roleConfig.find(r=>r.name===name))).join('')}</div><div class="person-detail">${esc(p.org||'')}</div><div class="person-detail">${esc(p.job||'')}</div></div><div class="presenter-hover-actions">${remove}<button class="presenter-more kit-icon24" data-edit-person="${esc(p.id)}" aria-label="Сменить роль" title="Сменить роль">&#xe9d9;</button></div></div>`;}
function renderGroups(){
  closeRoleInfo();
  const hosts=selectedByRole.get('Ведущий').filter(p=>primaryRole(p)==='Ведущий');blankHost.remove();blankHost.style.display=hosts.length&&!showBlankHost?'none':'';
  rolesContainer.innerHTML=roleConfig.map((r,i)=>{const list=isOrganizer(r.name)?selectedByRole.get(r.name).filter(p=>primaryRole(p)===r.name):[];if(!list.length)return '';return `<section class="role-group ${i===0?'host-group':''}">${i===0?'':`<div class="role-group-title">${r.name}<button class="round kit-icon" data-add-role="${i}" aria-label="Добавить: ${r.name}">&#xeadd;</button></div>`}<div class="role-people">${list.map(p=>personRow(p,r)).join('')}</div></section>`}).join('');
  if(hosts.length&&showBlankHost)rolesContainer.querySelector('.host-group').after(blankHost);else rolesContainer.before(blankHost);
  renderParticipants();
  renderRoleView();
}
description.addEventListener('click',handleRoleRowAction);
const selfHost=document.createElement('button');
selfHost.type='button';
selfHost.className='me';
selfHost.textContent='Я';
selfHost.setAttribute('aria-label','Добавить себя ведущим');
blankHost.querySelector('.me').replaceWith(selfHost);
const demoAuthor={
  id:'webinar-author',
  name:'Александра Лебедева',
  job:'Руководитель образовательных проектов',
  org:'Академия «Практика»',
  education:'7 лет в корпоративном обучении, провела более 60 вебинаров'
};
selfHost.addEventListener('click',()=>openPresenterEditor(0,demoAuthor));
const roleButton=hostTitle.querySelector('.icon:not(.search)');roleButton.title='Добавить роль';roleButton.setAttribute('aria-label','Добавить роль');roleButton.setAttribute('aria-haspopup','menu');roleButton.setAttribute('aria-expanded','false');roleButton.addEventListener('click',e=>{e.stopPropagation();openRoleMenu(roleButton);});
hostTitle.querySelector('.round').addEventListener('click',()=>{closeMenu();closeContacts();closePresenterEditor();showBlankHost=true;blankHost.querySelectorAll('input').forEach(input=>input.value='');renderGroups();});
document.addEventListener('click',e=>{if(menu&&!menu.contains(e.target)&&!roleButton.contains(e.target))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu();closeContacts();closePresenterEditor();closePersonActions();}});
const modeRadios=document.querySelectorAll('input[name=representation]');modeRadios[1].disabled=false;
function applyMode(mode){
  resetBroadcast();
  showBlankHost=false;
  roleOrder.clear();
  statusFilter='all';
  sortParticipants=false;
  viewerQuery='';
  participantSearch=false;
  filterSidebar=false;
  participantSelection=false;
  selectedViewers.clear();
  collapsedFilterGroups.clear();
  viewerFilterGroups.forEach(group=>group.selection.clear());
  roleConfig.forEach(role=>selectedByRole.set(role.name,[]));
  if(mode){
    selectedByRole.set('Ведущий',people.slice(2,5));
    selectedByRole.set('Модератор',people.slice(0,2));
    const viewers=participantNames.map((name,index)=>{
      const person=makeParticipant(name,index);
      if(mode===3)person.status='unknown';
      return person;
    });
    if(mode===2){
      viewers.push(...['Зуев Юрий','Панкратов Кирилл','Лапшина Елена','Богаченко Елена','Короленко Анфиса','Денисенко Денис','Афанасьев Евгений'].map((name,i)=>({...makeParticipant(name,22+i),source:'Через email',status:i<2?'yes':'unknown'})));
      selectedByRole.set('Слушатель',viewers.splice(12,2));
    }
    selectedByRole.set('Участник',viewers);
  }
  document.querySelector('#publish').textContent=mode?'Перепубликовать':'Опубликовать';
  closeMenu();closeContacts();closePresenterEditor();renderGroups();
}
modeRadios[0].closest('label').insertAdjacentHTML('afterend','<label><input type="radio" name="representation" data-no-responses>Никто не ответил</label>');
modeRadios[1].closest('.option').insertAdjacentHTML('beforeend','<label><input type="radio" name="representation">Максимальное</label>');
system.querySelectorAll('input[name=representation]').forEach((radio,i)=>radio.addEventListener('change',()=>applyMode(radio.hasAttribute('data-no-responses')?3:Math.max(0,i-1))));
// Quick-add form uses the placeholder until a contact is selected.
let presenterEditor=null, pendingPresenter=null;
const quickContacts=[
 {id:'q1',name:'Смирнова Анна',job:'Руководитель направления',org:'Телефония'},
 {id:'q2',name:'Иванова Мария',job:'Ведущий инженер',org:'Ядро видеозвонков'},
 {id:'q3',name:'Смирнов Алексей',job:'Менеджер проекта',org:'Обучающая система'},
 {id:'q4',name:'Иванов Дмитрий',job:'Руководитель направления',org:'Переписка'},
 {id:'q5',name:'Кузнецов Сергей',job:'',org:''},
 {id:'q6',name:'Кузнецова Ольга',job:'',org:''},
 {id:'q7',name:'Петров Андрей',job:'',org:''}
].map((person,index)=>({...person,avatarSrc:`assets/quick-contact-${index+1}.jpg`}));
function closePresenterEditor(){presenterEditor?.remove();presenterEditor=null;pendingPresenter=null;}
function showQuickSuggestions(value){
  const pop=presenterEditor.querySelector('.quick-contact-popover');
  pop.hidden=!value.trim();
  if(pop.hidden)return;
  pop.innerHTML=quickContacts.map(person=>`<button type="button" class="quick-contact ${person.org?'has-details':''}" data-quick-id="${person.id}">
    ${avatar(person)}
    <span class="quick-contact-text">
      <span class="quick-contact-heading"><span class="quick-contact-name">${esc(person.name)}</span>${person.job?`<small>${esc(person.job)}</small>`:''}</span>
      ${person.org?`<small>${esc(person.org)}</small>`:''}
    </span>
  </button>`).join('')+`<div class="quick-contact-footer"><button type="button" data-open-contacts="employees">Сотрудники</button><button type="button" data-open-contacts="contacts">Мои контакты</button></div>
  <button type="button" class="quick-contact-close" aria-label="Закрыть подсказки"><img src="assets/quick-contact-close.svg" alt=""></button>`;
  pop.style.top='';
  const overflow=pop.getBoundingClientRect().bottom-stage.getBoundingClientRect().bottom;
  if(overflow>0){
    const roomAbove=pop.parentElement.getBoundingClientRect().top-stage.getBoundingClientRect().top;
    pop.style.top=`${roomAbove>=pop.offsetHeight+4?-pop.offsetHeight-4:27-overflow-8}px`;
  }
}
function openPresenterEditor(initialField=0,person=null){
  if(presenterEditor){presenterEditor.querySelectorAll('.quick-fields input')[initialField]?.focus();return;}
  closeMenu();pendingPresenter=person;
  presenterEditor=document.createElement('section');presenterEditor.className='presenter-editor';presenterEditor.setAttribute('role','dialog');presenterEditor.setAttribute('aria-label','Редактирование ведущего');
  presenterEditor.innerHTML=`<div class="editor-header"><span>Ведущий</span><div><button class="editor-apply" aria-label="Сохранить ведущего"><img src="assets/presenter-save-circle.svg" alt=""><img class="editor-save-check" src="assets/presenter-save-check.svg" alt=""></button><button class="editor-cancel kit-icon24" aria-label="Отменить">&#xe66c;</button></div></div><div class="editor-body"><div class="editor-avatar"></div><div class="quick-fields"><input aria-label="ФИО" placeholder="ФИО"><button type="button" class="editor-contact-picker kit-icon" data-open-contacts="contacts" aria-label="Выбрать ведущего из контактов">&#xea90;</button><input aria-label="Должность" placeholder="Должность"><input aria-label="Организация" placeholder="Организация"><input aria-label="Образование, опыт работы или достижения" placeholder="Образование, опыт работы или достижения"><div class="quick-contact-popover" hidden></div></div></div>`;
  const editorAvatar=presenterEditor.querySelector('.editor-avatar');
  const placeholder=blankHost.querySelector('.avatar').cloneNode(true);
  if(person)editorAvatar.innerHTML=avatar(person);
  else editorAvatar.append(placeholder);
  stage.append(presenterEditor);
  const b=blankHost.getBoundingClientRect(),s=stage.getBoundingClientRect();presenterEditor.style.left=`${b.left-s.left-6}px`;presenterEditor.style.top=`${Math.max(0,b.top-s.top-(showBlankHost&&selectedByRole.get('Ведущий').length?0:38))}px`;
  const fields=presenterEditor.querySelectorAll('.quick-fields input');
  if(person){
    fields[0].value=person.name;
    fields[1].value=person.job;
    fields[2].value=person.org;
    fields[3].value=person.education;
  }
  fields[initialField]?.focus();fields[initialField]?.select();
  fields[0].addEventListener('input',()=>{pendingPresenter=null;editorAvatar.replaceChildren(placeholder);showQuickSuggestions(fields[0].value);});
  presenterEditor.addEventListener('click',e=>{if(e.target.closest('.quick-contact-close')){presenterEditor.querySelector('.quick-contact-popover').hidden=true;fields[0].focus();return;}const row=e.target.closest('[data-quick-id]'),open=e.target.closest('[data-open-contacts]');if(row){pendingPresenter=quickContacts.find(p=>p.id===row.dataset.quickId);editorAvatar.innerHTML=avatar(pendingPresenter);fields[0].value=pendingPresenter.name;fields[1].value=pendingPresenter.job;fields[2].value=pendingPresenter.org;presenterEditor.querySelector('.quick-contact-popover').hidden=true;return;}if(open){closePresenterEditor();openContacts(roleConfig[0]);return;}if(e.target.closest('.editor-cancel')){closePresenterEditor();return;}if(e.target.closest('.editor-apply')){const name=fields[0].value.trim();if(!name)return;const p={...(pendingPresenter||{id:'manual-'+Date.now()}),name,job:fields[1].value,org:fields[2].value,education:fields[3].value};const hosts=selectedByRole.get('Ведущий');const existing=hosts.findIndex(host=>host.id===p.id);if(existing<0)hosts.push(p);else hosts[existing]=p;showBlankHost=false;closePresenterEditor();renderGroups();}});
}
blankHost.querySelectorAll('.fields input').forEach((field,i)=>field.addEventListener('focus',()=>openPresenterEditor(i)));
// The participant tab follows the two observed prototype states.
const participantNames=['Иванов Алексей','Петрова Мария','Смирнова Елена','Новиков Сергей','Козлов Дмитрий','Морозова Анна','Волков Андрей','Кузнецова Ольга','Соколов Михаил','Лебедева Наталья','Попов Артём','Федорова Ирина','Орлов Павел','Егорова Татьяна','Макаров Николай','Белова Светлана','Тимофеев Роман','Громова Юлия','Захаров Виктор','Васильева Дарья','Николаев Илья','Комарова Ксения'];
const participantTab=document.querySelector('#participants');
let statusFilter='all', sortParticipants=false;
const roleFilters=new Set();
const companyFilters=new Set(), sourceFilters=new Set();
const viewerFilterGroups=[
  {key:'source',name:'Способ приглашения',values:['В Saby','Записались сами','Через email','Из файла'],selection:sourceFilters},
  {key:'role',name:'Роль',values:['Участник','Слушатель'],selection:roleFilters},
  {key:'company',name:'Компания',values:['Наша компания','Разработка','Учебный центр','Другие компании','Имэкс Нефтепродукт'],selection:companyFilters}
];
let filterSidebar=false, participantSearch=false, viewerQuery='';
let participantSelection=false;
const selectedViewers=new Set();
function viewerValues(person,key){
  if(key==='role')return assignedRoles(person);
  if(key==='source')return [person.source||'В Saby'];
  const company=person.company||'Наша компания';
  return [company,...(['Разработка','Учебный центр'].includes(company)?['Наша компания']:company==='Имэкс Нефтепродукт'?['Другие компании']:[])];
}
function matchesViewerFilters(person){
  return viewerFilterGroups.every(group=>!group.selection.size||viewerValues(person,group.key).some(value=>group.selection.has(value)));
}
function viewerFilterChips(groups,buttonAttribute){
  return groups.flatMap(({key,selection})=>[...selection].map(value=>`<button class="viewer-filter-chip" ${buttonAttribute}="${key}" data-filter-value="${esc(value)}">${esc(value)} <span class="kit-icon" aria-label="Убрать">&#xe66c;</span></button>`)).join('');
}
function renderViewerFilter(viewers,totals,statuses){
  const hasFilters=statusFilter!=='all'||viewerFilterGroups.some(group=>group.selection.size);
  return `<aside class="viewer-filter-sidebar" id="viewer-filter" aria-label="Фильтр участников">
    <div class="viewer-filter-header">
      ${hasFilters?'<button data-reset-viewer-filter>Сбросить</button>':''}
      <button class="icon kit-icon" data-viewer-sidebar aria-label="Свернуть фильтр" title="Свернуть фильтр"><span>&#xebfb;</span></button>
    </div>
    ${Object.entries(totals).map(([key,count])=>`<button class="viewer-sidebar-item viewer-sidebar-status ${statusFilter===key?'selected':''}" data-status="${key}" aria-pressed="${statusFilter===key}">${key==='all'?'':`<i class="status-dot ${key}" aria-hidden="true"></i>`}<span>${statuses[key]}</span><small>${count}</small></button>`).join('')}
    ${[...viewerFilterGroups].reverse().map(group=>`<section class="viewer-filter-group">
      <div class="viewer-filter-heading ${group.selection.size?'selected':''}">
        ${group.selection.size?`<button data-reset-viewer-filter="${group.key}" class="kit-icon" aria-label="Сбросить: ${group.name}">&#xe66c;</button>`:''}
        <button data-toggle-filter-group="${group.key}" aria-expanded="${!collapsedFilterGroups.has(group.key)}">${group.name}<img class="viewer-filter-disclosure" src="assets/filter-disclosure.svg" alt=""></button>
      </div>
      ${collapsedFilterGroups.has(group.key)?'':group.values.filter(value=>value!=='Из файла'||group.selection.has(value)||viewers.some(person=>viewerValues(person,group.key).includes(value))).map(value=>`<button class="viewer-sidebar-item ${group.selection.has(value)?'selected':''} ${group.key==='company'&&['Разработка','Учебный центр','Имэкс Нефтепродукт'].includes(value)?'viewer-sidebar-child':''}" data-sidebar-filter="${group.key}" data-filter-value="${esc(value)}" aria-pressed="${group.selection.has(value)}"><span>${esc(value)}</span>${value==='Другие компании'?'<i class="viewer-filter-branch kit-icon" aria-hidden="true">&#xe9c2;</i>':`<small>${viewers.filter(person=>viewerValues(person,group.key).includes(value)).length}</small>`}</button>`).join('')}
    </section>`).join('')}
  </aside>`;
}
const collapsedFilterGroups=new Set();

function makeParticipant(name,i){
  return {id:`participant-demo-${i}`,name,job:'Менеджер проекта (3+ категории)',status:i<8?'yes':i<10?'no':'unknown',
    source:i<10?'В Saby':'Записались сами',
    company:i<2?'Разработка':i===2?'Учебный центр':i<12?'Наша компания':'Имэкс Нефтепродукт'};
}

function handleRoleRowAction(e){
  const button=e.target.closest('[data-edit-person],[data-remove-person],[data-add-role]');
  if(!button)return;
  if(button.dataset.addRole!==undefined){openContacts(roleConfig[Number(button.dataset.addRole)]);return;}
  const id=button.dataset.editPerson||button.dataset.removePerson;
  const person=[...selectedByRole.values()].flat().find(p=>p.id===id);
  if(!person)return;
  if(button.dataset.editPerson){
    if(button.classList.contains('presenter-more'))showPersonActions(button,person);
    else openRoleEditor(person);
    return;
  }
  if(!canEditRole(person,button.dataset.removeRole)||(broadcastState==='live'&&fullBroadcast(button.dataset.removeRole)))return;
  if(button.dataset.removeRole==='Участник'){
    selectedByRole.set('Участник',selectedByRole.get('Участник').filter(p=>p.id!==id));
    renderGroups();
  }else updatePersonRoles(person,assignedRoles(person).filter(name=>name!==button.dataset.removeRole));
}

function renderParticipants(){
  const viewers=[...new Map([...selectedByRole.values()].flat().map(p=>[p.id,p])).values()]
    .filter(p=>!isOrganizer(primaryRole(p)));
  const statusOf=p=>p.status||'unknown';
  const grouped=viewers.some(p=>primaryRole(p)!=='Участник');
  const filtered=viewers.filter(p=>matchesViewerFilters(p)&&p.name.toLowerCase().includes(viewerQuery.toLowerCase()));
  const visible=filtered.filter(p=>statusFilter==='all'||statusOf(p)===statusFilter);
  if(sortParticipants)visible.sort((a,b)=>a.name.localeCompare(b.name,'ru'));
  const totals={all:filtered.length,yes:0,no:0,unknown:0};
  filtered.forEach(p=>totals[statusOf(p)]++);
  const statuses={all:'Все',yes:'Участвуют',no:'Отказались',unknown:'Не ответили'};
  const chips=viewerFilterChips(viewerFilterGroups,'data-remove-viewer-filter');
  document.querySelector('[data-panel=participants]').innerHTML='Участники'+(viewers.length?` <span class="participant-count">${viewers.length}</span>`:'');
  if(!viewers.length){
    participantTab.innerHTML=`
      <div class="participant-actions empty-participant-actions">
        <button class="round kit-icon" data-add-participant aria-label="Добавить участника">&#xeadd;</button>
        <button class="round kit-icon" data-import-participants aria-label="Загрузить участников">&#xea30;</button>
        <button class="icon kit-icon" data-role-menu title="Добавить роль" aria-label="Добавить роль">&#xe654;</button>
      </div>
      <div class="empty-participants">
        <div class="empty-participants-title">Добавьте участников</div>
        <div>Вы можете пригласить людей на вебинар любым удобным для вас способом:</div>
        <ul class="empty-participants-links">
          <li>пригласите участников <button data-add-participant>Saby</button></li>
          <li>отправьте приглашение по <button data-invite-by-email>email</button></li>
          <li>загрузите участников <button data-import-participants>из файла</button></li>
        </ul>
        <div class="empty-participants-illustration"><img src="assets/empty-webinar-participants.svg" alt=""></div>
      </div>`;
    return;
  }
  participantTab.innerHTML=`
    <div class="participant-status-bar">
      ${Object.entries(totals).map(([key,count])=>`<button class="status-pill ${statusFilter===key?'active':''}" data-status="${key}" aria-label="${statuses[key]}" title="${statuses[key]}">${key==='all'?'Все ': `<i class="status-dot ${key}"></i>`}${key!=='all'&&statusFilter===key?statuses[key]+' ':''}${count}</button>`).join('')}
      <span class="participant-bar-space"></span>
      <button class="icon kit-icon" data-viewer-sort aria-label="Сортировка" title="${sortParticipants?'По алфавиту':'По порядку добавления'}" aria-pressed="${sortParticipants}">&#xeb66;</button>
      ${chips&&!filterSidebar?'<div class="viewer-toolbar-chips">'+chips+'</div>':''}
      <button class="icon kit-icon" data-viewer-sidebar aria-label="Фильтр" aria-expanded="${filterSidebar}" aria-controls="viewer-filter" title="Фильтр">&#xe94c;</button>
    </div>
    <div class="participant-actions">
      ${viewers.length?`<span class="participant-actions-title">Участники <small>${visible.filter(person=>primaryRole(person)==='Участник').length}</small></span>`:''}
      <button class="round kit-icon" data-add-participant aria-label="Добавить участника">&#xeadd;</button>
      <button class="round kit-icon" data-import-participants aria-label="Загрузить участников">&#xea30;</button>
      <button class="icon kit-icon" data-role-menu title="Добавить роль" aria-label="Добавить роль">&#xe654;</button>
      <span class="participant-bar-space"></span>
      ${participantSearch?`<input class="participant-search" data-viewer-query placeholder="Найти участника" value="${esc(viewerQuery)}">`:''}
      <button class="icon kit-icon" data-viewer-search title="Поиск" aria-label="Поиск">&#xe662;</button>
      <button class="icon kit-icon" data-viewer-selection title="Выбрать участников" aria-label="Выбрать участников" aria-pressed="${participantSelection}">&#xe644;</button>
    </div>
    ${filterSidebar?renderViewerFilter(viewers,totals,statuses):''}
    <div class="viewer-results ${participantSelection?'viewer-selecting':''}">
    ${viewers.length&&!visible.length?'<p class="viewer-no-results">Никого не нашли</p>':''}
    ${grouped?roleConfig.filter(r=>!isOrganizer(r.name)).map(r=>{
      const list=visible.filter(p=>primaryRole(p)===r.name);
      if(!list.length)return '';
      const heading=r.name==='Слушатель'?`<div class="role-group-title">Слушатели <span class="participant-count">${list.length}</span><button class="round kit-icon" data-add-role="${roleConfig.indexOf(r)}" aria-label="Добавить слушателя">&#xeadd;</button></div>`:'';
      return heading+`<div class="participant-grid">${list.map(p=>personRow(p,r)).join('')}</div>`;
    }).join(''):`<div class="participant-grid">${visible.map(p=>personRow(p,roleConfig.find(r=>r.name==='Участник'))).join('')}</div>`}</div>`;
}
participantTab.addEventListener('click',e=>{
  const reset=e.target.closest('[data-reset-viewer-filter]');
  if(reset){
    if(!reset.dataset.resetViewerFilter)statusFilter='all';
    viewerFilterGroups.filter(group=>!reset.dataset.resetViewerFilter||group.key===reset.dataset.resetViewerFilter).forEach(group=>group.selection.clear());
    renderParticipants();return;
  }
  const heading=e.target.closest('[data-toggle-filter-group]');
  if(heading){
    const key=heading.dataset.toggleFilterGroup;
    if(!collapsedFilterGroups.delete(key))collapsedFilterGroups.add(key);
    renderParticipants();
    participantTab.querySelector(`[data-toggle-filter-group="${key}"]`).focus();return;
  }
  const chip=e.target.closest('[data-remove-viewer-filter],[data-sidebar-filter]');
  if(chip){
    const group=viewerFilterGroups.find(g=>g.key===(chip.dataset.removeViewerFilter||chip.dataset.sidebarFilter));
    const value=chip.dataset.filterValue;
    if(group.selection.has(value))group.selection.delete(value);else group.selection.add(value);
    renderParticipants();
    if(filterSidebar){
      [...participantTab.querySelectorAll('[data-sidebar-filter]')].find(button=>button.dataset.sidebarFilter===group.key&&button.dataset.filterValue===value)?.focus({preventScroll:true});
    }
    return;
  }
  if(e.target.closest('[data-viewer-sidebar]')){
    filterSidebar=!filterSidebar;renderParticipants();
    participantTab.querySelector(filterSidebar?'.viewer-filter-header [data-viewer-sidebar]':'.participant-status-bar [data-viewer-sidebar]').focus();return;
  }
  if(e.target.closest('[data-viewer-selection]')){participantSelection=!participantSelection;renderParticipants();return;}
  if(e.target.closest('[data-viewer-sort]')){sortParticipants=!sortParticipants;renderParticipants();return;}
  if(e.target.closest('[data-viewer-search]')){
    participantSearch=!participantSearch;
    if(!participantSearch)viewerQuery='';
    renderParticipants();
    participantTab.querySelector('[data-viewer-query]')?.focus();return;
  }
  const status=e.target.closest('[data-status]');
  if(status){statusFilter=status.dataset.status;renderParticipants();return;}
  const roleMenu=e.target.closest('[data-role-menu]');
  if(roleMenu){e.stopPropagation();openRoleMenu(roleMenu);return;}
  const viewerRole=roleConfig.find(r=>r.name==='Участник');
  if(e.target.closest('[data-add-participant]'))openContacts(viewerRole);
  if(e.target.closest('[data-invite-by-email]')){
    const dialog=document.createElement('dialog');
    dialog.className='role-editor email-invite';
    dialog.innerHTML=`<form method="dialog">
      <header class="role-editor-heading">Пригласить по email</header>
      <label>Email <input type="email" name="email" placeholder="name@example.com" required></label>
      <div class="role-editor-actions"><button value="cancel" formnovalidate>Отмена</button><button value="apply">Добавить</button></div>
    </form>`;
    dialog.addEventListener('close',()=>{
      if(dialog.returnValue==='apply'){
        const email=dialog.querySelector('input').value.trim().toLowerCase();
        const viewers=selectedByRole.get(viewerRole.name);
        if(!viewers.some(person=>person.email===email)){
          viewers.push({id:`email-${email}`,name:email,email,source:'Через email'});
          renderGroups();
        }
      }
      dialog.remove();
    });
    stage.append(dialog);
    dialog.showModal();
  }

  if(e.target.closest('[data-import-participants]')){
    const input=document.createElement('input');
    input.type='file';input.accept='.txt,.csv';
    input.addEventListener('change',async()=>{
      const file=input.files[0];if(!file)return;
      try{
        const lines=(await file.text()).split(/\r?\n/).map(line=>line.split(/[;,]/)[0].trim()).filter(Boolean);
        const names=new Set([...selectedByRole.values()].flat().map(p=>p.name.toLowerCase()));
        const list=selectedByRole.get(viewerRole.name);
        for(const name of lines){
          if(names.has(name.toLowerCase())||/^(фио|имя|name)$/i.test(name))continue;
          names.add(name.toLowerCase());
          list.push({id:`import-${Date.now()}-${list.length}`,name,source:'Из файла'});
        }
        renderGroups();
      }catch{toast('Не удалось прочитать файл');}
    });
    input.click();
  }
  handleRoleRowAction(e);
});
participantTab.addEventListener('change',e=>{
  if(!e.target.matches('[data-viewer-selection-id]'))return;
  const id=e.target.dataset.viewerSelectionId;
  if(e.target.checked)selectedViewers.add(id);
  else selectedViewers.delete(id);
});
participantTab.addEventListener('input',e=>{
  if(!e.target.matches('[data-viewer-query]'))return;
  viewerQuery=e.target.value;
  const caret=e.target.selectionStart;
  renderParticipants();
  const search=participantTab.querySelector('[data-viewer-query]');
  search.focus();search.setSelectionRange(caret,caret);
});
const extraView=document.createElement('section');
extraView.className='role-demo-view';
extraView.hidden=true;
stage.append(extraView);
const disconnected=new Set();
let demoView='card',broadcastState='idle',pauseTimer=null,endTimer=null;
let broadcastViewer='webinar-author';
function resetBroadcast(){
  clearTimeout(pauseTimer);
  clearTimeout(endTimer);
  pauseTimer=endTimer=null;
  disconnected.clear();
  broadcastState='idle';
  broadcastViewer='webinar-author';
}
function broadcastViewerRights(){
  if(broadcastViewer==='guest')return effectivePermissions([]);
  const person=webinarPeople().find(p=>p.id===broadcastViewer);
  return person?personPermissions(person):effectivePermissions(broadcastViewer==='webinar-author'?['Модератор']:['Участник']);
}
function canEditRole(person,name){
  if(demoView!=='broadcast')return true;
  const actor=broadcastViewerRights();
  if(actor[2]===2)return true;
  const target=rolePermissions[name];
  return actor[2]===1&&person.id!==broadcastViewer&&target&&[1,2,3,4].every(i=>target[i]<=actor[i]);
}
function webinarPeople(){
  return [...new Map([...selectedByRole.values()].flat().map(p=>[p.id,p])).values()];
}
function checkBroadcast(){
  const hasOperator=webinarPeople().some(p=>!disconnected.has(p.id)&&assignedRoles(p).some(fullBroadcast));
  if(broadcastState!=='live'||hasOperator){clearTimeout(pauseTimer);pauseTimer=null;return;}
  if(pauseTimer!==null)return;
  pauseTimer=setTimeout(()=>{
    pauseTimer=null;
    broadcastState='paused';
    endTimer=setTimeout(()=>{broadcastState='ended';renderRoleView();},3*60*60*1000);
    renderRoleView();
  },10000);
}
function renderRoleView(){
  checkBroadcast();
  if(demoView==='card')return;
  const all=webinarPeople();
  if(demoView==='landing'){
    extraView.innerHTML=`<h2>Выступающие</h2><div class="role-view-grid">${all.filter(p=>{const [visibility,speaking]=personPermissions(p);return visibility===1&&speaking===3;}).map(p=>`<article>${avatar(p)}<strong>${esc(p.name)}</strong></article>`).join('')}</div>`;
    return;
  }
  const rights=broadcastViewerRights();
  const visible=all.filter(p=>personPermissions(p)[0]===1||rights[2]===2||rights[3]>0);
  const row=p=>`<article>${avatar(p)}<strong>${esc(p.name)}</strong><span>${assignedRoles(p).filter(name=>name!=='Участник').map(name=>roleIcon(roleConfig.find(r=>r.name===name))).join('')}</span>${roleConfig.some(r=>canEditRole(p,r.name))?`<button data-edit-person="${esc(p.id)}">Сменить роль</button>`:''}${broadcastViewer==='webinar-author'?`<button data-connection="${esc(p.id)}">${disconnected.has(p.id)?'Подключить':'Отключить'}</button>`:''}</article>`;
  const states={idle:'Ожидание запуска',live:pauseTimer===null?'В эфире':'Нет управления · пауза через 10 секунд',paused:'Трансляция на паузе',ended:'Трансляция завершена'};
  const viewpoints=[['webinar-author','Автор вебинара'],['guest','Гость'],...all.filter(p=>p.id!=='webinar-author').map(p=>[p.id,p.name])];
  extraView.innerHTML=`<label>Смотреть как <select data-broadcast-viewer>${viewpoints.map(([id,label])=>`<option value="${esc(id)}" ${id===broadcastViewer?'selected':''}>${esc(label)}</option>`).join('')}</select></label><div class="broadcast-demo-stage"><h2>Трансляция вебинара</h2><p role="status">${states[broadcastState]}</p>${rights[3]>0&&broadcastState!=='live'&&broadcastState!=='ended'?'<button data-broadcast-start>'+ (broadcastState==='paused'?'Возобновить':'Начать трансляцию')+'</button>':''}${rights[3]>0&&broadcastState==='live'?'<button data-broadcast-stop="paused">Пауза</button> <button data-broadcast-stop="ended">Завершить</button>':''}</div>${broadcastViewer==='guest'?'':`<h2>Участники</h2>${[['Управление',true],['Зрители',false]].map(([label,organizers])=>`<h3>${label}</h3><div class="role-view-grid">${visible.filter(p=>isOrganizer(primaryRole(p))===organizers).map(row).join('')}</div>`).join('')}`}`;
}
extraView.addEventListener('change',e=>{
  if(!e.target.matches('[data-broadcast-viewer]'))return;
  broadcastViewer=e.target.value;
  renderRoleView();
});
extraView.addEventListener('click',e=>{
  const stop=e.target.closest('[data-broadcast-stop]');
  if(stop&&broadcastViewerRights()[3]>0&&broadcastState==='live'){
    broadcastState=stop.dataset.broadcastStop;
    if(broadcastState==='paused')endTimer=setTimeout(()=>{broadcastState='ended';renderRoleView();},3*60*60*1000);
    renderRoleView();
    return;
  }
  if(e.target.closest('[data-broadcast-start]')){
    if(broadcastViewerRights()[3]===0)return;
    clearTimeout(endTimer);broadcastState='live';renderRoleView();return;
  }
  const button=e.target.closest('[data-connection]');
  if(button){
    const id=button.dataset.connection;
    if(disconnected.has(id))disconnected.delete(id);else disconnected.add(id);
    renderRoleView();return;
  }
  handleRoleRowAction(e);
});
const placeRadios=system.querySelectorAll('input[name=place]');
placeRadios[1].disabled=false;
placeRadios[1].closest('.option').insertAdjacentHTML('beforeend','<label><input type="radio" name="place" value="landing">Лендинг</label>');
system.querySelectorAll('input[name=place]').forEach((input,i)=>input.addEventListener('change',()=>{
  demoView=['card','broadcast','landing'][i];
  closeMenu();closeContacts();closePresenterEditor();closeRoleInfo();
  extraView.hidden=demoView==='card';
  renderRoleView();
}));
renderGroups();
