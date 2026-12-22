'use strict';
(function () {
  const app = document.getElementById('app');
  const toast = document.getElementById('toast');
  const sidebar = document.getElementById('sidebar');
  const PAGE_INFO = {
    weapons: ['Оружие', 'Одноручное и двуручное оружие, луки, арбалеты, посохи и уникальные экземпляры.'],
    armor: ['Броня', 'Лёгкая и тяжёлая броня, щиты, одежда и уникальные комплекты.'],
    ammo: ['Боеприпасы', 'Стрелы и арбалетные болты, включая Dawnguard и Creation Club.'],
    spells: ['Заклинания и крики', 'Школы магии, заклинания, способности и отдельные слова драконьих криков.'],
    alchemy: ['Алхимия', 'Ингредиенты, четыре свойства каждого растения и консольные Form ID.'],
    collectibles: ['Коллекция', 'Камни Барензии, маски драконьих жрецов, чёрные книги и другие наборы.'],
    artifacts: ['Даэдрические артефакты', 'Артефакты Принцев даэдра: задания, места получения и Form ID.'],
    companions: ['Спутники', 'Последователи, их специализация, местонахождение и условия вербовки.']
  };
  let db = null;
  let itemArt = {};
  const version = document.querySelector('meta[name="site-version"]')?.content || '';
  const artRequests = new Map();
  const catalogIndexes = new Map();
  const imageFailures = new Set();
  const imageSuccesses = new Map();
  let fullArtRequest;
  let batchesRequest;
  const guideRequests = new Map();
  let renderToken = 0;
  const dataUrl = (file) => './data/' + file + (version ? '?v=' + encodeURIComponent(version) : '');
  const loadJson = async (file) => {
    const response = await fetch(dataUrl(file));
    if (!response.ok) throw new Error('Не удалось загрузить ' + file);
    return response.json();
  };
  function loadArt(section) {
    if (!artRequests.has(section)) {
      const request = (version ? loadJson('art/' + section + '.json') :
        (fullArtRequest ||= loadJson('item-art.json'))).then((data) => data.items || {})
        .catch((error) => { console.warn(error); artRequests.delete(section); return {}; });
      artRequests.set(section, request);
    }
    return artRequests.get(section);
  }
  let page = 'home';
  let itemId = null;
  let limit = 24;

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const records = (key) => Array.isArray(db?.[key]) ? db[key] : [];
  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add('visible');
    window.setTimeout(() => toast.classList.remove('visible'), 1700);
  };
  const copyText = async (value) => {
    try {
      await navigator.clipboard.writeText(value);
      showToast('Скопировано в буфер обмена');
    } catch {
      showToast('Браузер не разрешил доступ к буферу обмена');
    }
  };
  const header = (kicker, title, description, count = '') =>
    '<header class="page-head"><div><div class="kicker">' + esc(kicker) +
    '</div><h1>' + esc(title) + '</h1><p>' + esc(description) +
    '</p></div><div class="count">' + esc(count) + '</div></header>';

  function navigate(nextPage, nextItem = null) {
    const nextHash = nextItem ? nextPage + '/' + nextItem : nextPage;
    if (location.hash.slice(1) !== nextHash) location.hash = nextHash;
    else { readRoute(); render(); }
  }

  function readRoute() {
    let hash;
    try { hash = decodeURIComponent(location.hash.replace(/^#/, '')); } catch { hash = ''; }
    const parts = hash.split('/');
    const requestedPage = parts[0] || 'home';
    const validPages = ['home', 'commands', 'bats', 'map', 'builds', 'factions', ...Object.keys(PAGE_INFO)];
    page = validPages.includes(requestedPage) ? requestedPage : 'home';
    itemId = parts[1] || null;
    limit = 24;
  }

  function updateNavigation() {
    document.querySelectorAll('[data-nav]').forEach((link) => {
      link.classList.toggle('active', link.dataset.nav === page);
    });
    sidebar.classList.remove('open');
  }

  function home() {
    const sections = [
      ['commands', 'Консольные команды', 'Коды и команды'],
      ['bats', 'BAT / TXT файлы', 'Готовые наборы и генератор собственных команд'],
      ['builds', 'Билды', 'Готовые варианты прокачки и испытания'],
      ['factions', 'Фракции и задания', 'Вступление, награды и сюжетные развилки'],
      ['map', 'Карта Скайрима', 'Владения, города и находки'],
      ['weapons', 'Оружие', 'Клинки, луки, топоры и посохи'],
      ['armor', 'Броня', 'Комплекты, щиты и экипировка'],
      ['ammo', 'Боеприпасы', 'Стрелы и болты'],
      ['spells', 'Заклинания и крики', 'Магия и слова силы'],
      ['alchemy', 'Алхимия', 'Ингредиенты и эффекты'],
      ['collectibles', 'Коллекция', 'Редкие предметы'],
      ['artifacts', 'Артефакты', 'Даэдрические реликвии'],
      ['companions', 'Спутники', 'Условия вербовки']
    ];
    const stats = [
      ['Оружие', records('weapons').length],
      ['Броня', records('armor').length],
      ['Боеприпасы', records('ammo').length],
      ['Заклинания и крики', records('spells').length],
      ['Ингредиенты', records('alchemy').length],
      ['Артефакты', records('artifacts').length],
      ['Спутники', records('companions').length]
    ];
    app.innerHTML =
      '<section class="intro"><div class="kicker">ЛИЧНЫЙ СПРАВОЧНИК · ANNIVERSARY EDITION</div>' +
      '<h1>Путеводитель по северным землям.</h1>' +
      '<p>Предметы, консольные команды, места, спутники и заметки по The Elder Scrolls V: Skyrim Anniversary Edition. Справочник устроен как рабочая база: находи запись, сверяй Form ID и переходи к месту получения.</p>' +
      '<div class="kicker">СКАЙРИМ · 4Э 201</div></section>' +
      '<div class="stats">' + stats.map((item) =>
        '<div class="stat"><b>' + item[1] + '</b><span>' + esc(item[0]) + '</span></div>'
      ).join('') + '</div>' +
      '<h2 class="section-title">Разделы справочника</h2><div class="quick-grid">' +
      sections.map((item, index) =>
        '<a class="quick" href="#' + item[0] + '"><small>' +
        String(index + 1).padStart(2, '0') + '</small><b>' + esc(item[1]) +
        '</b><span>' + esc(item[2]) + '</span></a>'
      ).join('') + '</div>' +
      '<div class="notice">База развивается поэтапно. Для DLC и Creation Club переменные Form ID помечены отдельно: их префикс зависит от порядка загрузки плагинов.</div>';
  }

  function renderCommands() {
    const commands = records('commands');
    app.innerHTML = header('СПРАВОЧНИК / КОНСОЛЬ', 'Консольные команды',
      'Открой консоль клавишей тильды (~), введи команду и нажми Enter.',
      commands.length + ' КОМАНД') +
      '<p><a class="back" href="#bats">Готовые BAT / TXT наборы для скачивания →</a></p>' +
      '<div class="command-list">' + commands.map((item) =>
        '<div class="command"><div><b>' + esc(item.name) + '</b><br><small>' +
        esc(item.category) + '</small></div><code>' + esc(item.command) +
        '</code><button class="copy" data-copy="' + esc(item.command) +
        '">Копировать</button></div>'
      ).join('') + '</div>' +
      '<div class="notice">Перед использованием консольных команд рекомендуется создать отдельное сохранение. Некоторые команды могут повлиять на задания и состояние мира.</div>';
  }

  function searchText(item) {
    return [
      item.name, item.originalName, item.description, item.location, item.region,
      item.formId, item.formIdNote, item.type, item.school, item.level, item.role,
      item.race, item.quest, item.recruitment, ...(item.effects || [])
    ].join(' ').toLowerCase();
  }

  // Original Skyrim-inspired glyphs are kept locally in the repository.
  function iconFor(section, item) {
    const type = String(item.type || item.category || '').toLowerCase();
    const name = String(item.name || '').toLowerCase();
    const original = String(item.originalName || '').toLowerCase();
    const school = String(item.school || '').toLowerCase();
    const text = name + ' ' + original + ' ' + String(item.description || '').toLowerCase();

    if (section === 'ammo') return /болт|bolt/.test(type + ' ' + text) ? 'bolt' : 'arrow';
    if (section === 'weapons') {
      const types = [
        [/кинжал/, 'dagger'], [/двуручн.*меч/, 'greatsword'], [/одноручн.*меч/, 'sword'],
        [/боев.*топор/, 'axe'], [/секир/, 'battleaxe'], [/булав/, 'mace'], [/боев.*молот/, 'warhammer'],
        [/арбалет/, 'crossbow'], [/лук/, 'bow'], [/посох/, 'staff'], [/инструмент/, 'axe']
      ];
      const match = types.find(([pattern]) => pattern.test(type));
      if (match) return match[1];
      if (/кинжал|dagger/.test(type + ' ' + text)) return 'dagger';
      if (/двуручн.*меч|greatsword|great sword/.test(type + ' ' + text)) return 'greatsword';
      if (/одноручн.*меч|sword/.test(type + ' ' + text)) return 'sword';
      if (/боев.*топор|war axe/.test(type + ' ' + text)) return 'axe';
      if (/секир|battleaxe|battle axe/.test(type + ' ' + text)) return 'battleaxe';
      if (/булав|mace/.test(type + ' ' + text)) return 'mace';
      if (/боев.*молот|warhammer|war hammer/.test(type + ' ' + text)) return 'warhammer';
      if (/арбалет|crossbow/.test(type + ' ' + text)) return 'crossbow';
      if (/лук|bow/.test(type + ' ' + text)) return 'bow';
      if (/посох|staff/.test(type + ' ' + text)) return 'staff';
      if (/кирк|pickaxe|топор/.test(type + ' ' + text)) return 'axe';
      return 'sword';
    }
    if (section === 'armor') {
      if (/щит|shield/.test(type + ' ' + name + ' ' + original)) return 'shield';
      if (/сапог|ботин|boots|shoes/.test(name + ' ' + original)) return 'boots';
      if (/перчат|наруч|glove|gauntlet|bracer/.test(name + ' ' + original)) return 'gloves';
      if (/маск|mask/.test(name + ' ' + original)) return 'mask';
      if (/шлем|корон|helmet|crown|hood/.test(name + ' ' + original)) return 'helmet';
      if (/лёгкая броня|light armor/.test(type)) return 'armor-light';
      return 'armor-heavy';
    }
    if (section === 'spells') {
      if (/дракон.*крик|shout/.test(school + ' ' + type)) return 'shout';
      if (/восстанов|restoration/.test(school)) return 'spell-restoration';
      if (/колдов|conjuration/.test(school)) return 'spell-conjuration';
      if (/иллюз|illusion/.test(school)) return 'spell-illusion';
      if (/изменен|alteration/.test(school)) return 'spell-alteration';
      if (/огн|fire|flame|incinerat/.test(original + ' ' + name)) return 'spell-fire';
      if (/лед|мороз|frost|ice|blizzard/.test(original + ' ' + name)) return 'spell-frost';
      if (/молни|электр|lightning|shock|storm/.test(original + ' ' + name)) return 'spell-shock';
      return 'spell-destruction';
    }
    if (section === 'alchemy') {
      if (/fish|perch|carp|longfin|spadetail|betty|рыб|оку|карп/.test(text)) return 'ingredient-fish';
      if (/butterfly|moth|dartwing|bee|thorax|feather|бабоч|мотыл|стрекоз|пчел|светляч|перья/.test(text)) return 'ingredient-insect';
      if (/egg|яйц/.test(text)) return 'ingredient-egg';
      if (/mushroom|fung|cap|rot|stool|pholiota|гриб|гниль|колпак/.test(text)) return 'ingredient-mushroom';
      if (/heart|flesh|fat|сердц|плоть|жир/.test(text)) return 'ingredient-heart';
      if (/tooth|claw|antler|beak|ear|hide|tail|когт|зуб|рог|клюв|ухо|шкур|хвост/.test(text)) return 'ingredient-beast';
      if (/salt|dust|oil|sap|ectoplasm|powder|pearl|sugar|соль|пыль|масло|сок|эктоплазм|порош|жемч|сахар|хитин|чешу/.test(text)) return 'ingredient-crystal';
      if (/flower|berry|grape|lavender|garlic|wheat|blossom|цвет|ягод|виноград|лаванд|чеснок|пшениц/.test(text)) return 'ingredient-flower';
      if (/root|cluster|branch|pod|lichen|moss|cotton|herb|корен|лоз|ветк|струч|лишайн|мох|хлоп|трав/.test(text)) return 'ingredient-herb';
      return 'ingredient';
    }
    if (section === 'artifacts') return 'artifact';
    if (section === 'collectibles') {
      if (/маск|mask/.test(text)) return 'mask';
      if (/книг|book|journal|том/.test(text)) return 'book';
      return 'gem';
    }
    if (section === 'companions') {
      const race = String(item.race || '').toLowerCase();
      if (/коза/.test(race)) return 'companion-goat';
      if (/кролик/.test(race)) return 'companion-rabbit';
      if (/лиса/.test(race)) return 'companion-fox';
      if (/скивер/.test(race)) return 'companion-skeever';
      if (/паук/.test(race)) return 'companion-spider';
      if (/никс/.test(race)) return 'companion-hound';
      if (/нежить/.test(race)) return 'companion-undead';
      if (/краб/.test(race)) return 'companion-crab';
      if (/данмер/.test(race)) return 'companion-dunmer';
      if (/босмер/.test(race)) return 'companion-bosmer';
      if (/аргони/.test(race)) return 'companion-argonian';
      if (/каджит/.test(race)) return 'companion-khajiit';
      if (/орк/.test(race)) return 'companion-orc';
      if (/редгард/.test(race)) return 'companion-redguard';
      if (/вампир/.test(race)) return 'companion-vampire';
      return 'companion-nord';
    }
    return 'default';
  }

  function materialFor(section, item) {
    if (!['weapons','armor','ammo'].includes(section)) return '';
    const material = [item.name, item.originalName, item.description].join(' ').toLowerCase();
    if (/даэдр|daedric/.test(material)) return 'daedric';
    if (/двемер|dwarven|aetherial/.test(material)) return 'dwarven';
    if (/эльф|elven/.test(material)) return 'elven';
    if (/стекл|glass/.test(material)) return 'glass';
    if (/сталгрим|stalhrim/.test(material)) return 'stalhrim';
    if (/дракон|dragonbone/.test(material)) return 'dragon';
    if (/эбонит|ebony/.test(material)) return 'ebony';
    if (/желез|iron/.test(material)) return 'iron';
    if (/сталь|steel/.test(material)) return 'steel';
    if (/орочь|orcish/.test(material)) return 'orcish';
    if (/кож|leather|hide/.test(material)) return 'leather';
    return '';
  }

  function iconMarkup(iconKey, label, className) {
    return '<svg class="' + esc(className || 'game-glyph') +
      '" viewBox="0 0 64 64" role="img" aria-label="' + esc(label || 'Тип предмета') +
      '"><use href="./assets/icons/skyrim.svg#' + esc(iconKey) + '"></use></svg>';
  }


  const safeUrl = (value) => {
    if (typeof value !== 'string' || !value.trim()) return '';
    try { const url = new URL(value, location.href); return url.protocol === 'https:' || url.origin === location.origin ? url.href : ''; }
    catch { return ''; }
  };

  function artCandidates(artwork, detail = false) {
    if (!artwork) return [];
    const original = detail && artwork.detailImageUrl ? [{ ...artwork, imageUrl: artwork.detailImageUrl }] : [];
    const candidates = [...original, artwork, ...(artwork.alternatives || []),
      ...(artwork.fallbackImageUrls || []).map((imageUrl) => ({ ...artwork, imageUrl }))];
    const seen = new Set();
    return candidates.flatMap((candidate) => {
      const imageUrl = safeUrl(candidate.imageUrl);
      if (!imageUrl || seen.has(imageUrl)) return [];
      seen.add(imageUrl);
      return [{ ...candidate, imageUrl, sourceUrl: safeUrl(candidate.sourceUrl) }];
    });
  }

  function itemVisualMarkup(section, item, mode) {
    const artwork = itemArt[item.id];
    const iconKey = iconFor(section, item);
    const material = materialFor(section, item);
    const label = item.type || item.school || item.category || 'Тип предмета';
    const glyphClass = mode === 'detail' ? 'game-glyph detail-glyph' : 'game-glyph item-glyph';
    const glyph = iconMarkup(iconKey, 'Схематичный значок: ' + label, glyphClass);
    const candidates = artCandidates(artwork, mode === 'detail');
    if (!candidates.length) {
      const iconClass = mode === 'detail' ? 'detail-icon' : 'item-icon';
      return '<div class="' + iconClass + '" data-icon="' + iconKey + '" data-material="' + material + '">' +
        glyph + '</div>' + (artwork?.sourceUrl && safeUrl(artwork.sourceUrl) ?
        '<p class="art-unavailable"><a data-art-source href="' + esc(safeUrl(artwork.sourceUrl)) +
        '" target="_blank" rel="noopener noreferrer">Изображение в источнике ↗</a></p>' : '');
    }
    const kind = section === 'weapons' || section === 'armor' ? 'equipment' :
      artwork.imageType === 'icon' ? 'art-icon' : artwork.imageType === 'portrait' ? 'portrait' : 'photo';
    return '<figure class="artwork ' + (mode === 'detail' ? 'detail-' : 'item-') + kind +
      '" data-art-mode="' + mode + '" data-art-id="' + esc(item.id) + '" data-icon="' + iconKey + '" data-material="' + material + '">' +
      '<div class="art-media"><div class="art-placeholder" aria-hidden="true">' + glyph + '</div>' +
      '<img alt="' + esc(item.name) + '" decoding="async" loading="' + (mode === 'detail' ? 'eager' : 'lazy') +
      '" referrerpolicy="no-referrer" hidden></div>' +
      '<figcaption><span class="art-credit">Загрузка изображения…</span>' +
      '<a data-art-source href="' + esc(candidates[0].sourceUrl || candidates[0].imageUrl) +
      '" target="_blank" rel="noopener noreferrer">Источник ↗</a></figcaption></figure>';
  }

  function activateArt(root) {
    root.querySelectorAll('figure[data-art-id]:not([data-art-ready])').forEach((figure) => {
      figure.dataset.artReady = 'true';
      const id = figure.dataset.artId;
      const artwork = itemArt[id];
      const detail = figure.dataset.artMode === 'detail';
      const candidates = artCandidates(artwork, detail);
      const cacheId = id + ':' + figure.dataset.artMode;
      const preferred = imageSuccesses.get(cacheId);
      if (preferred) candidates.sort((a, b) => Number(b.imageUrl === preferred) - Number(a.imageUrl === preferred));
      const img = figure.querySelector('img');
      const credit = figure.querySelector('.art-credit');
      const source = figure.querySelector('[data-art-source]');
      let index = 0;
      function next() {
        if (!figure.isConnected) return;
        let candidate;
        while (index < candidates.length && !candidate) {
          const entry = candidates[index++];
          if (!imageFailures.has(entry.imageUrl)) candidate = entry;
        }
        if (!candidate) {
          img.hidden = true;
          figure.classList.add('is-missing');
          credit.textContent = 'Схематичный значок · фото недоступно';
          source.textContent = 'Открыть источник ↗';
          return;
        }
        img.onload = () => {
          imageSuccesses.set(cacheId, candidate.imageUrl);
          img.hidden = false;
          figure.classList.add('is-loaded');
          const kind = candidate.imageType === 'icon' ? 'Игровая иконка' :
            candidate.imageType === 'portrait' ? 'Портрет' : candidate.imageType === 'set' ? 'Комплект' :
            candidate.imageType === 'model' ? 'Игровая модель' : 'Игровой кадр';
          credit.textContent = kind + ' · ' + (candidate.credit || candidate.sourceName || 'Источник') +
            (candidate.variant ? ' · внешний вид базовой модели' : '');
          source.href = candidate.sourceUrl || candidate.imageUrl;
          source.title = candidate.sourceTitle || candidate.sourceName || 'Открыть источник';
        };
        img.onerror = () => { imageFailures.add(candidate.imageUrl); next(); };
        img.loading = 'eager';
        img.src = candidate.imageUrl;
      }
      // Only request art close to the viewport, including the fallback requests.
      if (observer && img.loading === 'lazy') {
        pendingArt.set(figure, next);
        observer.observe(figure);
      } else next();
    });
  }
  const pendingArt = new WeakMap();
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      pendingArt.get(entry.target)?.();
      pendingArt.delete(entry.target);
    });
  }, { rootMargin: '350px' }) : null;

  function clearObservedArt(root = app) {
    root.querySelectorAll('figure[data-art-id]').forEach((figure) => observer?.unobserve(figure));
  }

  function renderCatalog(key) {
    if (!catalogIndexes.has(key)) {
      const sorted = [...records(key)].sort((a, b) => a.name.localeCompare(b.name, 'ru'));
      catalogIndexes.set(key, sorted.map((item) => ({ item, search: searchText(item) })));
    }
    const indexed = catalogIndexes.get(key);
    const all = indexed.map((entry) => entry.item);
    const config = PAGE_INFO[key];
    const categoryOptions = Array.from(new Set(all.map((item) =>
      item.type || item.school || item.category
    ).filter(Boolean))).sort((a, b) => a.localeCompare(b, 'ru'));

    app.innerHTML = header('КАТАЛОГ / SKYRIM', config[0], config[1],
      all.length + ' ЗАПИСЕЙ') +
      '<div class="toolbar"><input id="catalog-search" class="search" type="search" ' +
      'placeholder="Поиск по русскому и английскому названию, Form ID, месту…">' +
      '<select id="catalog-category" class="filter"><option value="all">Все категории</option>' +
      categoryOptions.map((value) =>
        '<option value="' + esc(value) + '">' + esc(value) + '</option>'
      ).join('') + '</select></div>' +
      '<div class="meta"><span id="result-count"></span><span>ИЗОБРАЖЕНИЕ ИЛИ ОРИГИНАЛЬНЫЙ ЗНАЧОК ПРЕДМЕТА</span></div>' +
      '<div id="cards" class="grid"></div><button id="more" class="more" hidden>Показать ещё</button>';

    const search = document.getElementById('catalog-search');
    const category = document.getElementById('catalog-category');
    const cards = document.getElementById('cards');
    const more = document.getElementById('more');

    let rendered = 0;
    let lastQuery = '', lastCategory = 'all';
    let drawTimer;
    function draw(append = false) {
      const query = search.value.trim().toLowerCase();
      const selectedCategory = category.value;
      lastQuery = query; lastCategory = selectedCategory;
      const filtered = indexed.filter(({item, search}) =>
        (!query || search.includes(query)) &&
        (selectedCategory === 'all' ||
          (item.type || item.school || item.category) === selectedCategory)
      ).map(({item}) => item);
      const visible = filtered.slice(0, limit);
      if (!append) { clearObservedArt(cards); rendered = 0; cards.replaceChildren(); }
      document.getElementById('result-count').textContent =
        'Найдено: ' + filtered.length + ' · Показано: ' + visible.length;

      const markup = visible.length ? visible.slice(rendered).map((item) => {
        const idLabel = item.formId || item.formIdNote || item.formIds?.join(' · ') || 'Открыть';
        const label = key === 'companions'
        ? (item.role || item.followerType || 'Спутник')
        : (item.type || item.school || item.category || 'Справочник');
        const visual = itemVisualMarkup(key, item, 'catalog');
        return '<article class="item" tabindex="0" role="link" data-id="' +
          esc(item.id) + '">' + visual + '<div class="item-heading"><div class="item-heading-text"><div class="item-top"><span>' +
          esc(label) + '</span><span>' + esc(item.dlc || 'SKYRIM') +
          '</span></div><h3>' + esc(item.name) + '</h3><div class="original">' +
          esc(item.originalName || '') + '</div></div></div><p class="desc">' +
          esc(item.description || item.recruitment || '') +
          '</p><div class="item-foot"><span>' +
          esc(item.location || item.region || 'Подробнее') + '</span><span class="code">' +
          esc(idLabel) + '</span></div></article>';
      }).join('') : '<div class="empty">По вашему запросу ничего не найдено.</div>';

      cards.insertAdjacentHTML('beforeend', markup);
      rendered = visible.length;
      activateArt(cards);
      more.hidden = visible.length >= filtered.length;
      more.textContent = 'Показать ещё (' + (filtered.length - visible.length) + ')';
    }

    search.addEventListener('input', () => { clearTimeout(drawTimer); limit = 24; drawTimer = setTimeout(() => { if (cards.isConnected) draw(); }, 100); });
    category.addEventListener('change', () => { clearTimeout(drawTimer); limit = 24; draw(); });
    more.addEventListener('click', () => {
      if (drawTimer) clearTimeout(drawTimer);
      if (rendered && search.value.trim().toLowerCase() === lastQuery && category.value === lastCategory) { limit += 24; draw(true); }
      else { limit = 24; draw(); }
    });
    cards.addEventListener('click', (event) => {
      if (event.target.closest('[data-art-source]')) {
        event.stopPropagation();
        return;
      }
      const card = event.target.closest('[data-id]');
      if (card) navigate(key, card.dataset.id);
    });
    cards.addEventListener('keydown', (event) => {
      if (event.target.closest('[data-art-source]')) return;
      const card = event.target.closest('[data-id]');
      if (card && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        navigate(key, card.dataset.id);
      }
    });
    draw();
  }

  function detailCommand(item) {
    if (typeof item.command === 'string' && item.command.trim()) return item.command;
    if (!item.formId) return '';
    if (page === 'spells') return 'player.addspell ' + item.formId;
    if (page === 'weapons' || page === 'armor' || page === 'ammo' || page === 'alchemy' ||
        page === 'artifacts' || page === 'collectibles') {
      return 'player.additem ' + item.formId + ' 1';
    }
    return '';
  }

  function renderDetail() {
    const item = records(page).find((entry) => entry.id === itemId);
    if (!item) {
      app.innerHTML = '<div class="empty">Запись не найдена. Возможно, ссылка устарела.</div>';
      return;
    }

    let facts = [];
    if (page === 'weapons') {
      facts = [['Категория', item.type], ['Урон', item.damage], ['Вес', item.weight], ['Стоимость', item.value]];
    } else if (page === 'armor') {
      facts = [['Категория', item.type], ['Защита', item.armor], ['Вес', item.weight], ['Стоимость', item.value]];
    } else if (page === 'ammo') {
      facts = [['Категория', item.type], ['Урон', item.damage], ['Вес', item.weight], ['Стоимость', item.value]];
    } else if (page === 'spells') {
      facts = [['Школа / тип', item.school], ['Уровень', item.level], ['Эффект', item.effect]];
    } else if (page === 'alchemy') {
      facts = [['Вес', item.weight], ['Цена', item.value], ['Свойства', (item.effects || []).join(' · ')]];
    } else if (page === 'artifacts') {
      facts = [['Тип', item.type], ['Задание', item.quest], ['Место', item.location]];
    } else if (page === 'companions') {
      facts = [
        ['Кто это', item.role],
        ['Боевой профиль', item.combatStyle],
        ['Тип спутника', item.followerType],
        ['Раса / вид', item.race],
        ['Где найти', item.location]
      ];
    } else {
      facts = [['Тип', item.type || item.category], ['Количество', item.count], ['Место', item.location]];
    }
    facts = facts.filter((fact) => fact[1] !== undefined && fact[1] !== null && fact[1] !== '');

    const command = detailCommand(item);
    const formId = item.formId || '';
    const formIdNote = item.formIdNote || '';
    const sourceLink = item.sourceUrl ?
      '<p class="source-link"><a href="' + esc(item.sourceUrl) +
      '" target="_blank" rel="noopener noreferrer">Источник и дополнительная информация ↗</a></p>' : '';
    const linkedMapPoint = item.mapPointId
      ? db.mapPoints.find((point) => point.id === item.mapPointId)
      : db.mapPoints.find((point) => point.itemId === item.id && point.itemType === page);
    const mapLink = linkedMapPoint
      ? '<p><a class="back" href="#map/' + esc(linkedMapPoint.id) + '">Посмотреть место на карте →</a></p>' : '';
    const staticWordIds = formIdNote && !/(XX|FEXXX|зависит|проверить в своей сборке)/i.test(formIdNote);
    const idValue = formId || (staticWordIds ? formIdNote : '');
    const idLabel = staticWordIds && !formId ? 'FORM ID СЛОВ КРИКА' : 'FORM ID';
    const idDisplay = idValue ?
      '<div class="copyrow"><span><small>' + idLabel + '</small><br><code>' + esc(idValue) +
      '</code></span><button class="copy" data-copy="' + esc(idValue) +
      '">Копировать ID</button></div>' : '';
    const commandDisplay = command ?
      '<div class="command-preview"><div class="command-preview-head"><small>КОМАНДА КОНСОЛИ</small>' +
      '<button class="copy" data-copy="' + esc(command) +
      '">Копировать команду</button></div><pre>' + esc(command) + '</pre></div>' : '';
    const variableWarning = formIdNote && !staticWordIds ?
      '<div class="notice">Переменный или требующий проверки Form ID: <code>' + esc(formIdNote) +
      '</code>. Префикс DLC / ESL зависит от установленного плагина и порядка загрузки. Уточни его в игре через консольную команду help по названию предмета; XX и FEXXX не являются готовыми универсальными ID.</div>' : '';
    const extraNote = item.note ?
      '<div class="notice">' + esc(item.note) + '</div>' : '';
    const recruitment = item.recruitment ?
      '<div class="notice"><b>Как завербовать:</b> ' + esc(item.recruitment) + '</div>' : '';
    const desc = item.description || item.detail || 'Описание будет дополнено после сверки с игровыми источниками.';

    const generatorLink = Object.hasOwn(window.SKYRIM_PLAYER_GUIDE.INVENTORY, page) ?
      '<p><a class="batch-secondary" href="#bats/' + esc(item.id) + '">Добавить в свой TXT-набор →</a></p>' : '';
    const detailVisual = itemVisualMarkup(page, item, 'detail');
    app.innerHTML = '<a class="back" href="#' + page + '">← Назад в каталог</a>' +
      '<section class="detail"><div class="detail-heading">' + detailVisual +
      '<div class="detail-title"><div class="kicker">КАРТОЧКА СПРАВОЧНИКА</div><h1>' +
      esc(item.name) + '</h1><div class="original">' + esc(item.originalName || '') +
      '</div></div></div><p>' + esc(desc) + '</p><div class="facts' +
      (page === 'companions' ? ' companion-facts' : '') + '">' +
      facts.map((fact) => '<div class="fact' +
        (page === 'companions' && fact[0] === 'Боевой профиль' ? ' fact-wide' : '') +
        '"><small>' + esc(fact[0]) + '</small><b>' + esc(fact[1]) + '</b></div>').join('') +
      '</div>' + idDisplay + commandDisplay + variableWarning + extraNote +
      (item.quest ? '<div class="notice"><b>Задание:</b> ' + esc(item.quest) + '</div>' : '') +
      recruitment + mapLink + generatorLink + sourceLink + '</section>';
    activateArt(app);
  }

  async function render() {
    if (!db) return;
    const token = ++renderToken;
    clearObservedArt();
    updateNavigation();
    if (page === 'home') home();
    else if (page === 'commands') renderCommands();
    else if (page === 'map') window.SKYRIM_MAP(db, itemId);
    else if (page === 'builds' || page === 'factions') {
      const section = page;
      app.innerHTML = '<div class="loading">Загрузка путеводителя…</div>';
      try {
        if (!guideRequests.has(section)) guideRequests.set(section, loadJson(section + '.json').catch(error => {
          guideRequests.delete(section); throw error;
        }));
        const guide = await guideRequests.get(section);
        if (token !== renderToken) return;
        const counter = document.getElementById(section + '-count');
        if (counter) counter.textContent = (guide.builds || guide.entries).length;
        if (section === 'builds') window.SKYRIM_PLAYER_GUIDE.renderBuilds(guide, app, db);
        else window.SKYRIM_PLAYER_GUIDE.renderFactions(guide, app);
      } catch (error) {
        if (token !== renderToken) return;
        console.warn(error);
        app.innerHTML = '<div class="empty">Не удалось загрузить путеводитель. Обнови страницу.</div>';
      }
    }
    else if (page === 'bats') {
      app.innerHTML = '<div class="loading">Загрузка наборов команд…</div>';
      try {
        batchesRequest ||= loadJson('console-batches.json').catch(error => {
          batchesRequest = null;
          throw error;
        });
        const batches = await batchesRequest;
        if (token !== renderToken) return;
        const counter = document.getElementById('batches-count');
        if (counter) counter.textContent = batches.groups.reduce((sum, group) => sum + group.files.length, 0);
        window.SKYRIM_RENDER_BATCHES(batches, app);
        window.SKYRIM_PLAYER_GUIDE.renderGenerator(document.getElementById('generator-host'), db, itemId);
        if (itemId) document.getElementById('custom-generator')?.scrollIntoView({block:'start'});
      } catch (error) {
        if (token !== renderToken) return;
        console.warn(error);
        app.innerHTML = '<div class="empty">Не удалось загрузить наборы команд. Обнови страницу.</div>';
      }
    }
    else {
      const section = page;
      app.innerHTML = '<div class="loading">Загрузка раздела…</div>';
      const artwork = await loadArt(section);
      if (token !== renderToken) return;
      itemArt = artwork;
      if (itemId) renderDetail();
      else renderCatalog(section);
    }
  }

  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-copy]');
    if (button) copyText(button.dataset.copy);
  });
  document.getElementById('menu-toggle')?.addEventListener('click', () => {
    sidebar.classList.toggle('open');
  });
  window.addEventListener('hashchange', () => {
    readRoute();
    render();
  });

  const sourcesDetails = document.querySelector('.source-details');
  let sourcesLoaded = false;
  sourcesDetails?.addEventListener('toggle', async () => {
    if (!sourcesDetails.open || sourcesLoaded) return;
    sourcesLoaded = true;
    try {
      const sources = await loadJson('sources.json');
    const sourceList = document.getElementById('sources-list');
    const personalUse = document.getElementById('personal-use-text');
    if (personalUse && sources.personalUse && sources.personalUse.text) {
      personalUse.textContent = sources.personalUse.text;
    }
    const sourceLink = (source) =>
      '<li><a href="' + esc(safeUrl(source.url)) + '" target="_blank" rel="noopener noreferrer">' +
      esc(source.name) + '</a>' +
      (source.purpose ? ' — ' + esc(source.purpose) : '') + '</li>';
    if (Array.isArray(sources.footerGroups) && sources.footerGroups.length) {
      sourceList.innerHTML = sources.footerGroups.map((group) =>
        '<section class="source-group"><h3>' + esc(group.title) + '</h3>' +
        (group.note ? '<p>' + esc(group.note) + '</p>' : '') +
        '<ul>' + (group.sources || []).map(sourceLink).join('') + '</ul></section>'
      ).join('');
    } else {
      sourceList.innerHTML = '<ul>' + (sources.sources || []).map(sourceLink).join('') + '</ul>';
    }
    } catch (error) {
      sourcesLoaded = false;
      document.getElementById('sources-list').textContent = 'Источники временно недоступны. Открой список повторно.';
      console.warn(error);
    }
  });
  loadJson('db.json').then((database) => {
    db = database;
    const counters = [
      ['weapons-count', 'weapons'], ['armor-count', 'armor'], ['ammo-count', 'ammo'],
      ['spells-count', 'spells'], ['alchemy-count', 'alchemy'],
      ['collectibles-count', 'collectibles'], ['artifacts-count', 'artifacts'],
      ['companions-count', 'companions']
    ];
    counters.forEach(([nodeId, key]) => {
      const node = document.getElementById(nodeId);
      if (node) node.textContent = records(key).length;
    });
    readRoute();
    render();
  }).catch((error) => {
    console.error(error);
    app.innerHTML = '<div class="empty">Не удалось загрузить базу справочника. Запусти сайт через локальный HTTP-сервер.</div>';
  });
})();