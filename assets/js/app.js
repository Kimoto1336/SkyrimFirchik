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
    page = nextPage;
    itemId = nextItem;
    limit = 24;
    const nextHash = nextItem ? nextPage + '/' + nextItem : nextPage;
    if (location.hash.slice(1) !== nextHash) location.hash = nextHash;
    render();
  }

  function readRoute() {
    const parts = decodeURIComponent(location.hash.replace(/^#/, '')).split('/');
    const requestedPage = parts[0] || 'home';
    const validPages = ['home', 'commands', 'map', ...Object.keys(PAGE_INFO)];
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
      if (/щит|shield/.test(name + ' ' + original)) return 'shield';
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


  function itemVisualMarkup(section, item, mode) {
    const artwork = itemArt[item.id];
    const iconKey = iconFor(section, item);
    const label = item.type || item.school || item.category || 'Тип предмета';
    const material = materialFor(section, item);
    const glyphClass = mode === 'detail' ? 'game-glyph detail-glyph' : 'game-glyph item-glyph';
    const fallback = '<div class="photo-fallback" data-icon="' + iconKey +
      '" data-material="' + material + '" hidden>' +
      iconMarkup(iconKey, label, glyphClass) + '</div>';

    if (artwork && artwork.imageUrl) {
      const isIcon = artwork.imageType === 'icon';
      const isPortrait = artwork.imageType === 'portrait';
      const frameClass = isIcon
        ? (mode === 'detail' ? 'detail-art-icon' : 'item-art-icon')
        : isPortrait
          ? (mode === 'detail' ? 'detail-portrait' : 'item-portrait')
          : (mode === 'detail' ? 'detail-photo' : 'item-photo');
      const sourceUrl = esc(artwork.sourceUrl || '');
      const sourceName = esc(artwork.sourceName || 'Источник');
      const credit = esc(artwork.credit || 'Правообладатель не указан');
      const visualLabel = isIcon ? 'ЗНАЧОК ИЗ ИГРЫ' :
        isPortrait ? 'ПОРТРЕТ СПУТНИКА' :
        artwork.imageType === 'model' ? 'МОДЕЛЬ ИЗ ИГРЫ' :
        artwork.imageType === 'set' ? 'ОБРАЗ КОМПЛЕКТА' : 'ИГРОВОЙ СКРИНШОТ';
      const sourceLink = sourceUrl
        ? '<a data-art-source href="' + sourceUrl + '" target="_blank" rel="noopener noreferrer" title="' +
          esc(artwork.sourceTitle || 'Открыть первоисточник') + '">' + sourceName + ' ↗</a>'
        : '';
      const fallbackUrls = Array.isArray(artwork.fallbackImageUrls)
        ? artwork.fallbackImageUrls.filter((url) => typeof url === 'string' && url && url !== artwork.imageUrl)
        : [];
      return '<figure class="' + frameClass + '" data-icon="' + iconKey + '" data-material="' + material + '">' +
        '<img src="' + esc(artwork.imageUrl) + '" alt="' + esc(artwork.alt || item.name) +
        '" data-fallback-urls="' + esc(fallbackUrls.join('|')) +
        '" loading="lazy" decoding="async" referrerpolicy="strict-origin-when-cross-origin" ' +
        'onerror="var urls=(this.dataset.fallbackUrls||&quot;&quot;).split(&quot;|&quot;).filter(Boolean);if(urls.length){this.dataset.fallbackUrls=urls.slice(1).join(&quot;|&quot;);this.src=urls[0];}else{this.parentNode.classList.add(&quot;is-missing&quot;);this.nextElementSibling.hidden=false;}">' +
        fallback +
        '<figcaption><span>' + visualLabel + ' · ' + credit + '</span>' + sourceLink +
        '</figcaption></figure>';
    }

    const iconClass = mode === 'detail' ? 'detail-icon' : 'item-icon';
    return '<div class="' + iconClass + '" data-icon="' + iconKey + '" data-material="' + material + '">' +
      iconMarkup(iconKey, label, glyphClass) + '</div>';
  }
  function renderCatalog(key) {
    const all = records(key);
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

    function draw() {
      const query = search.value.trim().toLowerCase();
      const selectedCategory = category.value;
      const filtered = all.filter((item) =>
        (!query || searchText(item).includes(query)) &&
        (selectedCategory === 'all' ||
          (item.type || item.school || item.category) === selectedCategory)
      ).sort((a, b) => a.name.localeCompare(b.name, 'ru'));
      const visible = filtered.slice(0, limit);
      document.getElementById('result-count').textContent =
        'Найдено: ' + filtered.length + ' · Показано: ' + visible.length;

      cards.innerHTML = visible.length ? visible.map((item) => {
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

      more.hidden = visible.length >= filtered.length;
      more.textContent = 'Показать ещё (' + (filtered.length - visible.length) + ')';
    }

    search.addEventListener('input', () => { limit = 24; draw(); });
    category.addEventListener('change', () => { limit = 24; draw(); });
    more.addEventListener('click', () => { limit += 24; draw(); });
    cards.addEventListener('click', (event) => {
      if (event.target.closest('[data-art-source]')) {
        event.stopPropagation();
        return;
      }
      const card = event.target.closest('[data-id]');
      if (card) navigate(key, card.dataset.id);
    });
    cards.addEventListener('keydown', (event) => {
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
      recruitment + mapLink + sourceLink + '</section>';
  }

  function render() {
    if (!db) return;
    updateNavigation();
    if (page === 'home') home();
    else if (page === 'commands') renderCommands();
    else if (page === 'map') window.SKYRIM_MAP(db, itemId);
    else if (itemId) renderDetail();
    else renderCatalog(page);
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

  Promise.all([
    fetch('./data/db.json').then((response) => {
      if (!response.ok) throw new Error('Could not load data/db.json');
      return response.json();
    }),
    fetch('./data/sources.json').then((response) => {
      if (!response.ok) throw new Error('Could not load data/sources.json');
      return response.json();
    }),
    fetch('./data/item-art.json').then((response) => {
      if (!response.ok) return { items: {} };
      return response.json();
    }).catch(() => ({ items: {} }))
  ]).then(([database, sources, artwork]) => {
    db = database;
    itemArt = artwork.items || {};
    const sourceList = document.getElementById('sources-list');
    const personalUse = document.getElementById('personal-use-text');
    if (personalUse && sources.personalUse && sources.personalUse.text) {
      personalUse.textContent = sources.personalUse.text;
    }
    const sourceLink = (source) =>
      '<li><a href="' + esc(source.url) + '" target="_blank" rel="noopener noreferrer">' +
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