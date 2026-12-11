(function () {
  'use strict';

  var CONFIG_URL = 'config.json';
  var TABLE = 'guestbook';
  var OWN_IDS_KEY = 'guestbook-own-ids';
  var MAX_MESSAGE = 500;

  var API_URL = '';
  var API_KEY = '';
  var BOOK_ID = '';
  var configReady = false;
  var entries = [];
  var ownIds = new Set();
  var currentEditId = null;

  var configNotice = document.getElementById('config-notice');
  var configNoticeText = document.getElementById('config-notice-text');
  var createForm = document.getElementById('create-form');
  var nameInput = document.getElementById('name');
  var messageInput = document.getElementById('message');
  var messageCount = document.getElementById('message-count');
  var createButton = document.getElementById('create-button');
  var createStatus = document.getElementById('create-status');
  var receipt = document.getElementById('receipt');
  var receiptId = document.getElementById('receipt-id');
  var entriesEl = document.getElementById('entries');
  var entryCount = document.getElementById('entry-count');
  var listStatus = document.getElementById('list-status');
  var refreshButton = document.getElementById('refresh-button');
  var queryForm = document.getElementById('query-form');
  var queryId = document.getElementById('query-id');
  var queryButton = document.getElementById('query-button');
  var queryStatus = document.getElementById('query-status');
  var queryResult = document.getElementById('query-result');
  var editDialog = document.getElementById('edit-dialog');
  var editForm = document.getElementById('edit-form');
  var editId = document.getElementById('edit-id');
  var editInput = document.getElementById('edit-input');
  var editSave = document.getElementById('edit-save');
  var editCancel = document.getElementById('edit-cancel');
  var editStatus = document.getElementById('edit-status');

  function setStatus(element, text, kind) {
    if (!element) {
      return;
    }
    element.textContent = text;
    element.classList.remove('is-error', 'is-ok');
    if (kind) {
      element.classList.add('is-' + kind);
    }
  }

  function loadOwnIds() {
    try {
      var raw = JSON.parse(window.localStorage.getItem(OWN_IDS_KEY) || '[]');
      if (Array.isArray(raw)) {
        ownIds = new Set(raw.map(Number).filter(function (id) {
          return Number.isInteger(id) && id > 0;
        }));
      }
    } catch (error) {
      ownIds = new Set();
    }
  }

  function saveOwnIds() {
    try {
      window.localStorage.setItem(OWN_IDS_KEY, JSON.stringify(Array.from(ownIds)));
    } catch (error) {
      // 저장할 수 없으면 새로고침 후 내 글 표시가 사라질 뿐이다.
    }
  }

  async function loadConfig() {
    var response;
    try {
      response = await fetch(CONFIG_URL, { cache: 'no-store' });
    } catch (error) {
      throw new Error('config.json을 불러오지 못했습니다.');
    }
    if (!response.ok) {
      throw new Error('config.json이 없습니다. config.example.json을 복사해 config.json을 만들고 값을 채워 주세요.');
    }

    var config;
    try {
      config = await response.json();
    } catch (error) {
      throw new Error('config.json이 올바른 JSON 형식이 아닙니다.');
    }

    var url = String(config.SUPABASE_URL || '').replace(/\/+$/, '');
    var key = String(config.SUPABASE_ANON_KEY || '');
    var book = String(config.BOOK_ID || '');

    if (!url || !key || !book) {
      throw new Error('config.json에 SUPABASE_URL, SUPABASE_ANON_KEY, BOOK_ID를 모두 채워 주세요.');
    }
    if (url.indexOf('https://') !== 0) {
      throw new Error('SUPABASE_URL은 https://로 시작해야 합니다.');
    }

    return { url: url, key: key, book: book };
  }

  async function api(path, options) {
    options = options || {};
    var headers = {
      apikey: API_KEY,
      Authorization: 'Bearer ' + API_KEY,
      Accept: 'application/json'
    };
    if (options.body) {
      headers['Content-Type'] = 'application/json';
    }
    if (options.prefer) {
      headers.Prefer = options.prefer;
    }

    var response = await fetch(API_URL + '/rest/v1/' + TABLE + path, {
      method: options.method || 'GET',
      headers: headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      cache: 'no-store'
    });

    var text = await response.text();
    var data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch (error) {
        data = text;
      }
    }

    if (!response.ok) {
      var message = 'HTTP ' + response.status;
      if (data && typeof data === 'object' && data.message) {
        message = data.message;
      } else if (typeof data === 'string' && data) {
        message = data;
      }
      throw new Error(message);
    }

    return data;
  }

  function formatDate(value) {
    if (!value) {
      return '';
    }
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return String(value);
    }
    return date.toLocaleString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function isOwn(entry) {
    return ownIds.has(Number(entry.id));
  }

  function makeButton(label, handler) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'w3-button w3-border';
    button.textContent = label;
    button.addEventListener('click', handler);
    return button;
  }

  function renderEntries() {
    entriesEl.hidden = false;
    entriesEl.textContent = '';
    entryCount.textContent = String(entries.length);

    if (!entries.length) {
      var empty = document.createElement('li');
      empty.className = 'w3-text-grey';
      empty.textContent = '아직 남긴 글이 없습니다.';
      entriesEl.appendChild(empty);
      return;
    }

    entries.forEach(function (entry) {
      var li = document.createElement('li');
      li.className = 'entry';
      li.dataset.id = String(entry.id);

      var head = document.createElement('div');
      head.className = 'entry-head';

      var name = document.createElement('span');
      name.className = 'entry-name';
      name.textContent = entry.name || '(이름 없음)';
      head.appendChild(name);

      var number = document.createElement('span');
      number.className = 'entry-id';
      number.textContent = '#' + entry.id;
      head.appendChild(number);

      var date = document.createElement('span');
      date.className = 'entry-date';
      date.textContent = formatDate(entry.created_at);
      head.appendChild(date);

      if (isOwn(entry)) {
        var mark = document.createElement('span');
        mark.className = 'own-mark';
        mark.textContent = '내 글';
        head.appendChild(mark);
      }

      var body = document.createElement('p');
      body.className = 'entry-message';
      body.textContent = entry.message || '';
      li.appendChild(head);
      li.appendChild(body);

      if (isOwn(entry)) {
        var actions = document.createElement('div');
        actions.className = 'entry-actions';
        actions.appendChild(makeButton('수정', function () {
          openEdit(entry);
        }));
        actions.appendChild(makeButton('삭제', function () {
          deleteEntry(entry);
        }));
        li.appendChild(actions);
      }

      entriesEl.appendChild(li);
    });
  }

  async function loadEntries() {
    if (!configReady) {
      return;
    }
    setStatus(listStatus, '글을 불러오는 중입니다.');
    try {
      var rows = await api(
        '?select=id,name,message,created_at' +
        '&book_id=eq.' + encodeURIComponent(BOOK_ID) +
        '&order=id.desc&limit=100'
      );
      entries = Array.isArray(rows) ? rows : [];
      renderEntries();
      setStatus(listStatus, entries.length + '개의 글을 불러왔습니다.');
    } catch (error) {
      setStatus(listStatus, '글을 불러오지 못했습니다: ' + error.message, 'error');
    }
  }

  function openEdit(entry) {
    currentEditId = Number(entry.id);
    editId.textContent = '#' + currentEditId;
    editInput.value = entry.message || '';
    setStatus(editStatus, '');
    editDialog.showModal();
    editInput.focus();
    editInput.select();
  }

  async function deleteEntry(entry) {
    var id = Number(entry.id);
    if (!window.confirm('#' + id + '번 글을 삭제할까요? 삭제한 글은 되돌릴 수 없습니다.')) {
      return;
    }

    try {
      var deleted = await api(
        '?id=eq.' + encodeURIComponent(id) +
        '&book_id=eq.' + encodeURIComponent(BOOK_ID),
        { method: 'DELETE', prefer: 'return=representation' }
      );
      if (!Array.isArray(deleted) || deleted.length === 0) {
        throw new Error('삭제된 글이 없습니다. 이미 삭제되었거나 내가 쓴 글이 아닙니다.');
      }

      ownIds.delete(id);
      saveOwnIds();
      await loadEntries();

      queryId.value = String(id);
      await queryById(id);
      setStatus(queryStatus, '#' + id + '번 글을 삭제했습니다. 조회 결과는 빈 배열 []입니다.', 'ok');
    } catch (error) {
      setStatus(listStatus, '글을 삭제하지 못했습니다: ' + error.message, 'error');
    }
  }

  async function queryById(id) {
    if (!configReady) {
      return;
    }
    setStatus(queryStatus, '#' + id + '번 글을 조회하는 중입니다.');
    try {
      var rows = await api(
        '?select=id,name,message,created_at' +
        '&book_id=eq.' + encodeURIComponent(BOOK_ID) +
        '&id=eq.' + encodeURIComponent(id)
      );
      var data = Array.isArray(rows) ? rows : [];
      queryResult.hidden = false;
      queryResult.textContent = JSON.stringify(data, null, 2);

      if (data.length) {
        setStatus(queryStatus, '#' + id + '번 글을 찾았습니다.', 'ok');
      } else {
        setStatus(queryStatus, '#' + id + '번 글은 없습니다. 빈 배열 []을 반환했습니다.', 'ok');
      }
    } catch (error) {
      queryResult.hidden = true;
      setStatus(queryStatus, '글을 조회하지 못했습니다: ' + error.message, 'error');
    }
  }

  function showConfigNotice(message, isError) {
    if (!configNotice || !configNoticeText) {
      return;
    }
    configNotice.hidden = false;
    configNotice.className = isError
      ? 'w3-panel w3-pale-red w3-border'
      : 'w3-panel w3-pale-yellow w3-border';
    configNoticeText.textContent = message;
  }

  function initCreate() {
    if (!createForm) {
      return;
    }

    messageInput.addEventListener('input', function () {
      messageCount.textContent = String(messageInput.value.length);
    });
    messageCount.textContent = String(messageInput.value.length);

    createForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      if (!configReady) {
        setStatus(createStatus, '방명록 저장소가 설정되지 않았습니다.', 'error');
        return;
      }

      var name = nameInput.value.trim();
      var message = messageInput.value.trim();
      if (!name || !message) {
        setStatus(createStatus, '이름과 메시지를 모두 입력해 주세요.', 'error');
        return;
      }
      if (message.length > MAX_MESSAGE) {
        setStatus(createStatus, '메시지는 ' + MAX_MESSAGE + '자까지 쓸 수 있습니다.', 'error');
        return;
      }

      createButton.disabled = true;
      setStatus(createStatus, '등록하는 중입니다.');

      try {
        var rows = await api(
          '?select=id,name,message,created_at',
          {
            method: 'POST',
            body: { name: name, message: message, book_id: BOOK_ID },
            prefer: 'return=representation'
          }
        );
        if (!Array.isArray(rows) || !rows[0] || rows[0].id == null) {
          throw new Error('서버가 글 번호를 돌려주지 않았습니다.');
        }

        var id = Number(rows[0].id);
        ownIds.add(id);
        saveOwnIds();

        receipt.hidden = false;
        receiptId.textContent = String(id);
        createForm.reset();
        messageCount.textContent = '0';
        queryId.value = String(id);

        setStatus(createStatus, '#' + id + '번 글로 등록했습니다.', 'ok');
        await loadEntries();
      } catch (error) {
        setStatus(createStatus, '글을 등록하지 못했습니다: ' + error.message, 'error');
      } finally {
        createButton.disabled = false;
      }
    });
  }

  function initQuery() {
    if (!queryForm) {
      return;
    }

    queryForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var id = Number(queryId.value);
      if (!Number.isInteger(id) || id < 1) {
        setStatus(queryStatus, '1 이상의 글 번호를 입력해 주세요.', 'error');
        return;
      }
      queryById(id);
    });
  }

  function initEdit() {
    if (!editForm) {
      return;
    }

    editForm.addEventListener('submit', async function (event) {
      event.preventDefault();
      if (currentEditId === null) {
        return;
      }

      var message = editInput.value.trim();
      if (!message) {
        setStatus(editStatus, '메시지를 입력해 주세요.', 'error');
        return;
      }

      editSave.disabled = true;
      setStatus(editStatus, '수정하는 중입니다.');
      var editedId = currentEditId;

      try {
        var rows = await api(
          '?id=eq.' + encodeURIComponent(editedId) +
          '&book_id=eq.' + encodeURIComponent(BOOK_ID) +
          '&select=id,message',
          {
            method: 'PATCH',
            body: { message: message },
            prefer: 'return=representation'
          }
        );
        if (!Array.isArray(rows) || rows.length === 0) {
          throw new Error('수정된 글이 없습니다. 내가 쓴 글인지 확인해 주세요.');
        }

        var entry = entries.find(function (item) {
          return Number(item.id) === editedId;
        });
        if (entry) {
          entry.message = message;
        }
        renderEntries();
        editDialog.close();
        setStatus(listStatus, '#' + editedId + '번 글을 수정했습니다.', 'ok');
      } catch (error) {
        setStatus(editStatus, '글을 수정하지 못했습니다: ' + error.message, 'error');
      } finally {
        editSave.disabled = false;
      }
    });

    editCancel.addEventListener('click', function () {
      editDialog.close();
    });

    editDialog.addEventListener('close', function () {
      currentEditId = null;
    });
  }

  function isLocalHost() {
    var host = window.location.hostname;
    return host === 'localhost' || host === '127.0.0.1' || host === '::1';
  }

  function showPublicPreview() {
    showConfigNotice('이 공개 페이지는 화면 시연용입니다. 글 작성·수정·삭제는 localhost에서 실행합니다.', false);
    setStatus(listStatus, '공개 시연 페이지입니다. 공개 페이지에서는 방명록 목록을 읽지 않습니다.');
    entriesEl.textContent = '';
    entriesEl.hidden = true;
    setStatus(createStatus, '글 저장은 localhost에서 사용할 수 있습니다.');
    setStatus(queryStatus, '번호 조회는 localhost에서 사용할 수 있습니다.');
  }

  async function init() {
    loadOwnIds();

    if (createButton) {
      createButton.disabled = true;
    }
    if (queryButton) {
      queryButton.disabled = true;
    }
    if (refreshButton) {
      refreshButton.disabled = true;
    }

    if (!isLocalHost()) {
      showPublicPreview();
      return;
    }

    try {
      var config = await loadConfig();
      API_URL = config.url;
      API_KEY = config.key;
      BOOK_ID = config.book;
      configReady = true;

      if (createButton) {
        createButton.disabled = false;
      }
      if (queryButton) {
        queryButton.disabled = false;
      }
      if (refreshButton) {
        refreshButton.disabled = false;
      }

      await loadEntries();
    } catch (error) {
      showConfigNotice(error.message, true);
      setStatus(listStatus, '방명록 저장소가 설정되지 않았습니다.', 'error');

      entriesEl.textContent = '';
      entriesEl.hidden = true;

      setStatus(createStatus, 'config.json을 먼저 설정해 주세요.', 'error');
      setStatus(queryStatus, 'config.json을 먼저 설정해 주세요.', 'error');
    }
  }

  if (refreshButton) {
    refreshButton.addEventListener('click', loadEntries);
  }
  if (editDialog && !editDialog.showModal) {
    editDialog.showModal = function () {
      editDialog.setAttribute('open', '');
    };
  }

  initCreate();
  initQuery();
  initEdit();
  init();
})();
