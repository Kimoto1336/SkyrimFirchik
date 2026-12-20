(function () {
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  window.SKYRIM_MAP = function (db, initialPointId) {
    const root = document.getElementById('app');
    const points = Array.isArray(db.mapPoints) ? db.mapPoints : [];
    const regions = Array.isArray(db.meta.regions) ? db.meta.regions : [];
    let selectedPointId = points.some((point) => point.id === initialPointId) ? initialPointId : (points[0]?.id || null);
    let selectedRegion = 'all';

    root.innerHTML =
      '<header class="page-head"><div><div class="kicker">АТЛАС / SKYRIM</div>' +
      '<h1>Карта Скайрима</h1><p>Выбирай владение, ищи город или находку, открывай связанные карточки справочника.</p></div>' +
      '<div class="count">' + points.length + ' ТОЧЕК</div></header>' +
      '<div class="map-toolbar"><input class="search" id="map-search" type="search" placeholder="Найти место или предмет…">' +
      '<select class="filter" id="map-region"><option value="all">Все владения</option>' +
      regions.map((region) => '<option value="' + esc(region.id) + '">' + esc(region.name) + '</option>').join('') +
      '</select><select class="filter" id="map-kind"><option value="all">Все типы точек</option>' +
      '<option value="city">Города</option><option value="town">Поселения</option>' +
      '<option value="landmark">Места</option><option value="artifact">Артефакты</option>' +
      '<option value="weapon">Оружие</option></select></div>' +
      '<div class="atlas-layout"><section class="map-frame" aria-label="Схематичная карта Скайрима">' +
      '<div class="map-caption"><span>СКАЙРИМ</span><span>СХЕМА ВЛАДЕНИЙ</span></div>' +
      '<div class="map-canvas"><svg class="skyrim-map-art" viewBox="0 0 900 680" role="img" aria-label="Схематичное изображение контура Скайрима">' +
      '<defs><pattern id="map-grid" width="38" height="38" patternUnits="userSpaceOnUse"><path d="M38 0H0V38" fill="none" stroke="#344238" stroke-width="1" opacity=".38"/></pattern></defs>' +
      '<rect width="900" height="680" fill="url(#map-grid)"/>' +
      '<path class="land-shape" d="M126 85 L204 52 277 72 342 39 420 66 500 44 558 83 647 69 717 105 774 172 821 223 796 281 825 345 781 414 757 477 714 534 666 586 594 615 519 638 458 605 401 632 329 611 267 624 214 577 177 519 118 479 96 413 68 354 100 290 74 222 105 163Z"/>' +
      '<path class="map-river" d="M185 164 C250 197 247 266 309 287 S404 356 384 412 S473 514 556 520"/>' +
      '<path class="map-river" d="M565 104 C533 171 582 221 559 276 S609 350 677 379"/>' +
      '<path class="map-mountain" d="M225 113l32-28 25 33 32-35 28 44M352 92l35-29 27 35 35-29 30 33M545 141l31-34 32 36 33-23 27 39M175 365l27-34 24 42 28-30 29 45M594 472l32-34 26 30 29-24 27 39"/>' +
      '<path class="solstheim-shape" d="M752 97l27-23 33 9 22 30-14 31-38 5-31-20z"/>' +
      '<text class="map-island-label" x="794" y="67">СОЛСТХЕЙМ</text>' +
      '<path class="map-border" d="M126 85 L204 52 277 72 342 39 420 66 500 44 558 83 647 69 717 105 774 172 821 223 796 281 825 345 781 414 757 477 714 534 666 586 594 615 519 638 458 605 401 632 329 611 267 624 214 577 177 519 118 479 96 413 68 354 100 290 74 222 105 163Z"/>' +
      '<g class="map-region-labels"><text x="178" y="226">ХААФИНГАР</text><text x="246" y="435">ПРЕДЕЛ</text><text x="450" y="181">БЕЛЫЙ БЕРЕГ</text><text x="562" y="286">ВИНТЕРХОЛД</text><text x="650" y="434">ИСТМАРК</text><text x="652" y="548">РАЗЛОМ</text><text x="382" y="542">ФОЛКРИТ</text><text x="455" y="372">ВАЙТРАН</text><text x="508" y="478">ХЬЯЛМАРК</text></g>' +
      '<text class="map-north" x="845" y="55">N ↑</text></svg><div id="map-pins" class="map-pins"></div></div>' +
      '<div class="map-legend"><span><i class="pin-dot city"></i>Город</span><span><i class="pin-dot place"></i>Место</span><span><i class="pin-dot find"></i>Предмет / артефакт</span></div>' +
      '<div class="map-note">' + esc(db.meta.mapCoordinateNote || 'Координаты на схеме ориентировочные.') + '</div></section>' +
      '<aside class="map-side"><div class="map-side-head"><b>МЕСТА И НАХОДКИ</b><span id="map-result-count"></span></div>' +
      '<div id="map-results" class="map-results"></div><section class="map-selected" id="map-selected"></section></aside></div>';

    const search = document.getElementById('map-search');
    const region = document.getElementById('map-region');
    const kind = document.getElementById('map-kind');
    const pinLayer = document.getElementById('map-pins');
    const results = document.getElementById('map-results');
    const selected = document.getElementById('map-selected');

    const regionName = (id) => regions.find((item) => item.id === id)?.name || id || 'Скайрим';
    const typeName = (type) => ({
      city: 'Город', town: 'Поселение', landmark: 'Место',
      artifact: 'Артефакт', weapon: 'Оружие'
    })[type] || 'Локация';
    const getLinkedRecord = (point) => {
      if (!point.itemId || !point.itemType) return null;
      return (db[point.itemType] || []).find((item) => item.id === point.itemId) || null;
    };

    function filteredPoints() {
      const query = search.value.trim().toLowerCase();
      return points.filter((point) => {
        const linked = getLinkedRecord(point);
        const text = [point.name, point.description, regionName(point.region),
          linked?.name, linked?.originalName, linked?.formId].join(' ').toLowerCase();
        return (selectedRegion === 'all' || point.region === selectedRegion) &&
          (kind.value === 'all' || point.category === kind.value) &&
          (!query || text.includes(query));
      }).sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    }

    function showSelected(point) {
      if (!point) {
        selected.innerHTML = '<div class="empty">Нет точек по выбранному фильтру.</div>';
        return;
      }
      const linked = getLinkedRecord(point);
      const linkedHtml = linked ?
        '<a class="map-open-item" href="#' + esc(point.itemType) + '/' + esc(point.itemId) +
        '">Открыть карточку: ' + esc(linked.name) + ' →</a>' : '';
      selected.innerHTML = '<div class="kicker">ВЫБРАННАЯ ТОЧКА</div><h2>' + esc(point.name) +
        '</h2><div class="map-selected-meta">' + esc(typeName(point.category)) + ' · ' +
        esc(regionName(point.region)) + '</div><p>' + esc(point.description || '') +
        '</p>' + (point.location ? '<p class="map-location-note">' + esc(point.location) + '</p>' : '') +
        linkedHtml;
    }

    function draw() {
      const filtered = filteredPoints();
      if (!filtered.some((point) => point.id === selectedPointId)) {
        selectedPointId = filtered[0]?.id || null;
      }
      document.getElementById('map-result-count').textContent = filtered.length + ' ТОЧЕК';
      pinLayer.innerHTML = filtered.map((point) =>
        '<button type="button" class="map-pin ' + esc(point.category || 'place') +
        (point.id === selectedPointId ? ' selected' : '') + '" data-point-id="' +
        esc(point.id) + '" style="left:' + Number(point.x) + '%;top:' + Number(point.y) +
        '%" aria-label="' + esc(point.name) + '" title="' + esc(point.name) + '"><span></span></button>'
      ).join('');
      results.innerHTML = filtered.map((point) =>
        '<button class="map-result ' + (point.id === selectedPointId ? 'active' : '') +
        '" type="button" data-select-point="' + esc(point.id) + '"><span>' +
        esc(point.name) + '</span><small>' + esc(typeName(point.category)) + ' · ' +
        esc(regionName(point.region)) + '</small></button>'
      ).join('') || '<div class="empty">Ничего не найдено.</div>';
      showSelected(filtered.find((point) => point.id === selectedPointId));
    }

    function selectPoint(id) {
      selectedPointId = id;
      draw();
      const point = points.find((entry) => entry.id === id);
      if (point) {
        const pin = pinLayer.querySelector('[data-point-id="' + CSS.escape(id) + '"]');
        pin?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      }
    }

    search.addEventListener('input', draw);
    kind.addEventListener('change', draw);
    region.addEventListener('change', () => {
      selectedRegion = region.value;
      draw();
    });
    pinLayer.addEventListener('click', (event) => {
      const pin = event.target.closest('[data-point-id]');
      if (pin) selectPoint(pin.dataset.pointId);
    });
    results.addEventListener('click', (event) => {
      const row = event.target.closest('[data-select-point]');
      if (row) selectPoint(row.dataset.selectPoint);
    });
    draw();
  };
})();