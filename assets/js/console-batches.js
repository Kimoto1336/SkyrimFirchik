'use strict';
(() => {
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
  const folder = './downloads/console-batches/';
  const download = (name, label, cls = 'batch-download') =>
    '<a class="' + cls + '" download href="' + folder + esc(name) + '">' + esc(label) + '</a>';

  function card(batch) {
    const run = 'bat ' + batch.name.slice(0, -4);
    return '<article class="batch-card"><div class="batch-file-name">' + esc(batch.name) + '</div>' +
      '<h3>' + esc(batch.title) + '</h3><p>' + esc(batch.description) + '</p>' +
      '<div class="batch-run"><code>' + esc(run) + '</code><button class="copy" type="button" data-copy="' +
      esc(run) + '">Копировать</button></div><div class="batch-actions">' +
      download(batch.name, 'Скачать TXT') + '</div><details class="batch-preview"><summary>Команды в файле (' +
      batch.commands.length + ')</summary><pre>' + esc(batch.commands.join('\n')) + '</pre></details></article>';
  }

  window.SKYRIM_RENDER_BATCHES = (data, app) => {
    const count = data.groups.reduce((sum, group) => sum + group.files.length, 0);
    const sections = data.groups.map(group => '<section class="batch-section" id="batch-' + esc(group.id) +
      '"><div class="batch-section-heading"><div><h2 class="section-title">' + esc(group.title) +
      '</h2><p>' + esc(group.description) + '</p></div><span class="count">' + group.files.length +
      ' ФАЙЛОВ</span></div><div class="batch-grid">' + group.files.map(card).join('') + '</div></section>').join('');
    app.innerHTML = '<header class="page-head"><div><div class="kicker">СПРАВОЧНИК / КОНСОЛЬ</div>' +
      '<h1>BAT / TXT файлы</h1><p>Готовые наборы консольных команд для Skyrim Special Edition и Anniversary Edition на ПК.</p></div>' +
      '<div class="count">' + count + ' ФАЙЛОВ</div></header>' +
      '<section class="batch-install"><h2 class="section-title">Как использовать</h2><ol class="batch-steps">' +
      '<li><b>Скачай TXT</b><span>Выбери набор или скачай ZIP-архив со всеми файлами. Архив нужно распаковать.</span></li>' +
      '<li><b>Скопируй в папку игры</b><span>Рядом со <code>SkyrimSE.exe</code>, обычно <code>Steam\\steamapps\\common\\Skyrim Special Edition\\</code>. Если консоль не видит файл, проверь расширение и попробуй папку <code>Data</code>.</span></li>' +
      '<li><b>Открой консоль</b><span>В игре нажми ~ / ё, введи имя через <code>bat</code> без расширения .txt и нажми Enter.</span></li></ol>' +
      '<div class="batch-run batch-example"><code>bat materials_light</code><button class="copy" type="button" data-copy="bat materials_light">Копировать пример</button></div>' +
      '<div class="batch-all-actions">' + download('skyrim_console_batches.zip', 'Скачать все наборы (ZIP)') +
      download('README_RU.txt', 'Инструкция TXT', 'batch-secondary') + '</div></section>' +
      '<div class="notice batch-notice"><b>Перед запуском сделай отдельное сохранение.</b> Повторный запуск наборов предметов и команд modav накапливает эффект. ' +
      'Файлы не являются исполняемыми BAT-скриптами Windows. ID базовой игры стабильны; болты Dawnguard и предметы Creation Club с переменным префиксом не включены. ' +
      'Найти их код в своей сборке можно командой <code>help "название предмета" 4</code>.</div>' +
      '<div id="generator-host"></div>' + sections + '<details class="batch-sources"><summary>Источники ID и консольных команд</summary><ul>' +
      data.sources.map(source => '<li><a href="' + esc(source.url) + '" target="_blank" rel="noopener noreferrer">' +
      esc(source.title) + ' ↗</a></li>').join('') + '</ul></details>';
  };
})();
