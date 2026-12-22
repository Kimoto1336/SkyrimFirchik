'use strict';
(function (root) {
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
  const levels = {beginner:'Для новичков',advanced:'Для опытных',challenge:'Испытания'};
  const categories = {guild:'Гильдии',war:'Гражданская война',story:'Главный сюжет',dlc:'Дополнения',quest:'Даэдрические задания'};
  const matches = (query, fields) => query.trim().toLocaleLowerCase('ru').replace(/ё/g, 'е').split(/\s+/).every(word =>
    fields.join(' ').toLocaleLowerCase('ru').replace(/ё/g, 'е').includes(word));
  const sources = urls => '<div class="guide-sources"><b>Источники:</b> ' + urls.map((url,i) =>
    '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(new URL(url).hostname.replace(/^www\./,'')) + ' · ' + (i+1) + '</a>').join(' ') + '</div>';
  const fields = pairs => '<dl class="guide-facts">' + pairs.map(([key,value]) =>
    '<div><dt>' + esc(key) + '</dt><dd>' + esc(value) + '</dd></div>').join('') + '</dl>';
  const head = (title,summary,count) => '<header class="page-head"><div><div class="kicker">ПУТЕВОДИТЕЛЬ / SKYRIM</div><h1>' +
    esc(title) + '</h1><p>' + esc(summary) + '</p></div><div class="count">' + esc(count) + '</div></header>';
  const options = obj => '<option value="all">Все категории</option>' + Object.entries(obj).map(([id,name]) =>
    '<option value="' + esc(id) + '">' + esc(name) + '</option>').join('');
  const toolbar = (searchLabel, filterLabel, opts) => '<div class="guide-toolbar"><label>' + esc(searchLabel) +
    '<input class="search" data-guide-search type="search" placeholder="Название, навык, место…"></label><label>' + esc(filterLabel) +
    '<select class="filter" data-guide-filter>' + options(opts) + '</select></label></div>';
  function bindFilter(app, entries, draw, searchFields, filterKey) {
    const input = app.querySelector('[data-guide-search]');
    const filter = app.querySelector('[data-guide-filter]');
    const results = app.querySelector('[data-guide-results]');
    const count = app.querySelector('[data-guide-count]');
    const refresh = () => {
      const shown = entries.filter(entry => (filter.value === 'all' || entry[filterKey] === filter.value) &&
        matches(input.value, searchFields(entry)));
      count.textContent = 'Найдено: ' + shown.length + ' из ' + entries.length;
      results.innerHTML = shown.length ? shown.map(draw).join('') : '<div class="empty">Ничего не найдено. Измените поиск или категорию.</div>';
    };
    input.addEventListener('input',refresh);
    filter.addEventListener('change',refresh);
    return refresh;
  }
  function renderBuilds(data,app,db) {
    const entries = data.builds;
    const items = new Map(Object.entries(db).filter(([,list])=>Array.isArray(list)).flatMap(([section,list])=>list.map(item=>[section+'/'+item.id,item])));
    const card = b => '<article class="guide-card" id="build-' + esc(b.id) + '"><div class="guide-card-top"><span class="guide-tag guide-' + esc(b.level) + '">' +
      esc(levels[b.level]) + '</span><span class="guide-style">' + esc(b.style) + '</span></div><h2>' + esc(b.name) +
      '</h2><p class="original">' + esc(b.originalName) + '</p>' + fields([['Раса (совет)',b.race],['Камень-хранитель',b.stone],['Распределение очков',b.stats]]) +
      '<h3>Основные навыки</h3><div class="guide-chips">' + b.skills.map(s=>'<span>'+esc(s)+'</span>').join('') + '</div><details class="guide-detail"><summary>Прокачка и экипировка</summary><h3>Приоритетные способности (EN)</h3><ul>' +
      b.perks.map(s=>'<li>'+esc(s)+'</li>').join('') + '</ul><h3>Путь развития</h3><ol class="guide-stages">' +
      b.stages.map((s,i)=>'<li><b>'+['Начало (1–15)','Развитие (15–30)','Поздняя игра (30+)'][i]+'</b><p>'+esc(s)+'</p></li>').join('') +
      '</ol><h3>В каталоге</h3><div class="guide-links">'+ b.gear.map(g=>'<a href="#'+esc(g.section+'/'+g.id)+'">'+esc(items.get(g.section+'/'+g.id)?.name || g.id)+' →</a>').join('') +
      '</div></details><div class="guide-tip"><b>' + (b.level==='challenge'?'Правила испытания':'Совет') + '</b> · ' + esc(b.rule) + '</div>' + sources(b.sources) + '</article>';
    app.innerHTML = head('Билды персонажей','Популярные архетипы сообщества и варианты для необычных прохождений. Советы не требуют модов.',entries.length+' БИЛДОВ') +
      '<div class="guide-intro"><b>Первое прохождение?</b> Начни с воина со щитом или скрытного лучника. Распределение характеристик и диапазоны уровней — ориентиры, а не строгие требования. Раса не ограничивает выбор билда.</div>' +
      toolbar('Поиск билда','Сложность',levels) + '<p data-guide-count class="guide-count" role="status"></p><div data-guide-results class="guide-grid"></div>';
    bindFilter(app,entries,card,b=>[b.name,b.originalName,b.style,b.race,...b.skills,...b.perks], 'level')();
  }
  function renderFactions(data,app) {
    const entries = data.entries;
    let reveal = false;
    const card = f => '<article class="guide-card"><div class="guide-card-top"><span class="guide-tag">'+esc(categories[f.category])+'</span><span class="guide-style">'+esc(f.edition)+'</span></div><h2>'+
      esc(f.name)+'</h2><p class="original">'+esc(f.originalName)+'</p><p>'+esc(f.summary)+'</p>'+
      fields([['Где начать',f.place],['Как вступить / начать',f.join],['Первое задание',f.firstQuest],['Что получишь (без спойлеров)',f.benefits]]) +
      (reveal ? '<div class="guide-spoilers"><h3>Ключевые задания</h3><ol>'+f.quests.map(q=>'<li>'+esc(q)+'</li>').join('')+'</ol><h3>Решения, награды и последствия</h3>'+
      f.outcomes.map(o=>'<div class="guide-outcome"><b>'+esc(o.choice)+'</b><p>'+esc(o.result)+'</p></div>').join('')+sources(f.sources)+'</div>' :
      '<p class="guide-locked">Сюжетные задания, точные награды и решения скрыты.</p>')+'</article>';
    app.innerHTML = head('Фракции и задания','Вступление, ключевые цепочки и последствия выбора. Основные фракции, сюжет, дополнения и отдельные даэдрические задания.',entries.length+' ЗАПИСЕЙ') +
      '<div class="guide-spoiler-control"><label><input type="checkbox" data-guide-spoilers> Показать спойлеры</label><p data-guide-spoiler-status>Сейчас видны только условия вступления и общие сведения.</p></div>'+
      toolbar('Поиск фракции или задания','Тип',categories)+'<p class="guide-count" data-guide-count role="status"></p><div class="guide-grid" data-guide-results></div>';
    const refresh = bindFilter(app,entries,card,f=>[f.name,f.originalName,f.place,f.summary,f.join,f.firstQuest,...(reveal?[...f.quests,...f.outcomes.map(o=>o.choice)]:[])],'category');
    app.querySelector('[data-guide-spoilers]').addEventListener('change',e=>{
      reveal = e.target.checked;
      app.querySelector('[data-guide-spoiler-status]').textContent = reveal?'Показаны сюжетные задания, развилки, последствия и точные награды.':'Сейчас видны только условия вступления и общие сведения.';
      refresh();
    });
    refresh();
  }
  const INVENTORY = {weapons:'Оружие',armor:'Броня',ammo:'Боеприпасы',alchemy:'Алхимия',artifacts:'Артефакты'};
  const HEX = /^[0-9A-F]{8}$/i;
  const validQuantity = value => /^\d+$/.test(String(value)) && Number.isSafeInteger(Number(value)) && Number(value)>=1 && Number(value)<=99999;
  const validFilename = value => /^[A-Za-z0-9_-]{1,48}$/.test(value);
  function catalogItems(db) {
    return Object.entries(INVENTORY).flatMap(([section,label])=>(db[section]||[]).map(item=>({
      key:section+'/'+item.id, section,label,item,
      fixed: typeof item.formId==='string' && /^00[0-9A-F]{6}$/i.test(item.formId) && !item.formIdNote ? item.formId.toUpperCase():'',
      query:[item.name,item.originalName,item.formId,item.formIdNote,item.type,item.dlc]
    }))).sort((a,b)=>a.item.name.localeCompare(b.item.name,'ru'));
  }
  function commands(rows) {
    const grouped = new Map();
    for (const row of rows) {
      const id=(row.entry.fixed || row.manual || '').toUpperCase();
      if (!HEX.test(id) || !validQuantity(row.quantity)) throw new Error('Проверь Form ID и количество.');
      const total=(grouped.get(id)||0)+Number(row.quantity);
      if (total>99999) throw new Error('Суммарное количество одинакового Form ID превышает 99999.');
      grouped.set(id,total);
    }
    return [...grouped].map(([id,qty])=>'player.additem '+id+' '+qty);
  }
  // Selection is kept while navigating between the site's tabs; no game commands are executed.
  const cart = new Map();
  let filename='skyrim_custom';
  function renderGenerator(host,db,preselected) {
    const entries = catalogItems(db);
    const lookup=new Map(entries.map(e=>[e.key,e]));
    function add(entry) {
      if (!entry || cart.has(entry.key)) return;
      cart.set(entry.key,{entry,quantity:'1',manual:''});
    }
    if (preselected) add(entries.find(e=>e.item.id===preselected));
    host.innerHTML = '<section class="batch-install generator" id="custom-generator"><h2 class="section-title">Генератор собственных BAT / TXT-файлов</h2>'+
      '<p>Выбери предметы из каталогов, укажи количество и скачай персональный TXT с командами <code>player.additem</code>. Заклинания, крики, спутники и коллекции целиком не являются инвентарными предметами и не выдаются этим генератором.</p>'+
      '<div class="notice guide-notice">Для DLC / Creation Club или записи без универсального Form ID укажи проверенный восьмизначный ID из своей игры. Найди его через <code>help "название" 4</code>, сверив тип предмета (WEAP, ARMO, AMMO, ALCH и др.). XX / FEXXX нельзя использовать как готовый ID.</div>'+
      '<div class="generator-layout"><section class="generator-panel"><h3>1. Каталог предметов</h3><div class="guide-toolbar generator-toolbar"><label>Поиск<input class="search" data-gen-search type="search" placeholder="Название или Form ID"></label><label>Каталог<select class="filter" data-gen-filter>'+options(INVENTORY)+'</select></label></div>'+
      '<p class="guide-count" data-gen-count role="status"></p><div class="generator-results" data-gen-results></div><button class="more" type="button" data-gen-more>Показать ещё</button></section>'+
      '<section class="generator-panel"><h3>2. Твой набор</h3><div class="generator-cart" data-gen-cart></div><button class="batch-secondary" type="button" data-gen-clear>Очистить набор</button></section></div>'+
      '<div class="generator-output"><h3>3. Файл и команды</h3><label>Имя файла (латиница, цифры, дефис, подчёркивание)<div class="generator-name"><input class="search" data-gen-filename maxlength="48" value="'+esc(filename)+'"><span>.txt</span></div></label>'+
      '<p data-gen-run class="guide-count"></p><pre data-gen-preview aria-label="Предпросмотр консольных команд"></pre><p data-gen-status role="status"></p>'+
      '<div class="batch-all-actions"><button class="batch-download" type="button" data-gen-download disabled>Скачать TXT</button><button class="batch-secondary" type="button" data-gen-copy disabled>Копировать команды</button></div>'+
      '<p class="guide-count">Сохрани TXT рядом со SkyrimSE.exe, запусти в консоли через bat без расширения. Сначала сделай отдельное сохранение. Это не исполняемый BAT Windows.</p></div></section>';
    const $=sel=>host.querySelector(sel);
    const search=$('[data-gen-search]'), filter=$('[data-gen-filter]'), results=$('[data-gen-results]'), more=$('[data-gen-more]'), cartEl=$('[data-gen-cart]'), name=$('[data-gen-filename]'), preview=$('[data-gen-preview]'), status=$('[data-gen-status]'), download=$('[data-gen-download]'), copy=$('[data-gen-copy]');
    let limit=16, output='';
    function drawResults(){
      const filtered=entries.filter(e=>(filter.value==='all'||filter.value===e.section)&&matches(search.value,e.query));
      $('[data-gen-count]').textContent='Найдено: '+filtered.length+' · показано: '+Math.min(filtered.length,limit);
      results.innerHTML=filtered.length?filtered.slice(0,limit).map(e=>'<div class="generator-item"><div><b>'+esc(e.item.name)+'</b><small>'+esc(e.label)+' · '+esc(e.fixed||e.item.formIdNote||'ID нужно уточнить')+'</small></div><button class="batch-secondary" type="button" data-gen-add="'+esc(e.key)+'" '+(cart.has(e.key)?'disabled':'')+'>'+ (cart.has(e.key)?'В наборе':'Добавить')+'</button></div>').join(''):'<p class="guide-count">Нет совпадений.</p>';
      more.hidden=filtered.length<=limit;
    }
    function drawCart(){
      cartEl.innerHTML=cart.size?[...cart.values()].map(row=>'<article class="generator-row" data-gen-row="'+esc(row.entry.key)+'"><div class="generator-row-head"><b>'+esc(row.entry.item.name)+'</b><button class="copy" type="button" data-gen-remove aria-label="Удалить '+esc(row.entry.item.name)+'">Удалить</button></div><small>'+esc(row.entry.label)+' · '+esc(row.entry.fixed||row.entry.item.formIdNote||'ID не указан')+'</small>'+
      (!row.entry.fixed?'<label>Проверенный Form ID<input class="search" data-gen-id maxlength="8" placeholder="8 шестнадцатеричных символов" value="'+esc(row.manual)+'"></label>':'')+
      '<label>Количество<input class="search generator-qty" type="number" min="1" max="99999" step="1" data-gen-qty value="'+esc(row.quantity)+'"></label></article>').join(''):'<p class="guide-count">Набор пуст. Добавь предмет из каталога.</p>';
      $('[data-gen-clear]').disabled=!cart.size;
      update();
    }
    function update(){
      let error='';
      filename=name.value;
      const nameOK=validFilename(filename);
      name.setAttribute('aria-invalid', String(!nameOK));
      cartEl.querySelectorAll('[data-gen-row]').forEach(node=>{
        const row=cart.get(node.dataset.genRow);
        node.querySelector('[data-gen-qty]').setAttribute('aria-invalid',String(!validQuantity(row.quantity)));
        node.querySelector('[data-gen-id]')?.setAttribute('aria-invalid',String(!HEX.test(row.manual)));
      });
      try { output=commands([...cart.values()]).join('\r\n'); } catch(e) { output='';error=e.message; }
      if (!nameOK) error=error||'Имя файла: от 1 до 48 латинских букв, цифр, дефисов или подчёркиваний.';
      preview.textContent=output||'Команды появятся после добавления предметов и заполнения Form ID.';
      status.textContent=error||(cart.size?'Предметов в наборе: '+cart.size+' · команд: '+output.split('\r\n').length:'Добавь предмет, чтобы создать файл.');
      $('[data-gen-run]').textContent=nameOK?'В игре: bat '+filename:'Укажи допустимое имя файла.';
      download.disabled=!output||!nameOK||!!error;
      copy.disabled=!output||!!error;
      if (!copy.disabled) copy.dataset.copy=output; else delete copy.dataset.copy;
    }
    search.addEventListener('input',()=>{limit=16;drawResults();});
    filter.addEventListener('change',()=>{limit=16;drawResults();});
    more.addEventListener('click',()=>{limit+=16;drawResults();});
    results.addEventListener('click',e=>{const btn=e.target.closest('[data-gen-add]'); if(btn){add(lookup.get(btn.dataset.genAdd));drawResults();drawCart();}});
    cartEl.addEventListener('click',e=>{const btn=e.target.closest('[data-gen-remove]');if(btn){cart.delete(btn.closest('[data-gen-row]').dataset.genRow);drawResults();drawCart();}});
    cartEl.addEventListener('input',e=>{const row=cart.get(e.target.closest('[data-gen-row]')?.dataset.genRow);if(!row)return;if(e.target.matches('[data-gen-qty]'))row.quantity=e.target.value;else if(e.target.matches('[data-gen-id]'))row.manual=e.target.value.trim();update();});
    name.addEventListener('input',update);
    $('[data-gen-clear]').addEventListener('click',()=>{cart.clear();drawResults();drawCart();});
    download.addEventListener('click',()=>{if(download.disabled)return; const url=URL.createObjectURL(new Blob([output+'\r\n'],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=filename+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);});
    drawResults();drawCart();
  }
  const api={matches,levels,categories,validQuantity,validFilename,catalogItems,commands,renderBuilds,renderFactions,renderGenerator,INVENTORY};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.SKYRIM_PLAYER_GUIDE=api;
})(typeof window==='undefined'?globalThis:window);
