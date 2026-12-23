// Edit mode for the manager: change texts, photos and icons, hide, move or add sections and items, leave notes,
// then send everything to Muhannad as one file plus an email. Nothing here changes the real website.
//
// How it works:
// - At load, every text, photo, icon, section and repeating item gets a stable id (data-et, data-ei, data-eic, data-es, data-eitem).
// - Every change is an "op" in a list saved in localStorage (photos go to IndexedDB).
// - sync() makes the page match the list. It runs after every change, undo or delete, so the page never reloads.
// - Text is edited in a small box, never typed into the page itself, so the markup and the design cannot break.
// A plain script (no modules), loaded after the page's own script.

(() => {
  const EMAIL = 'MAlsrhan@jcee.edu.jo';
  const LANG = document.documentElement.lang === 'en' ? 'en' : 'ar';
  const RTL = LANG === 'ar';
  const KEY = (lang) => `jcee-editor:v1:${lang}`;
  const WELCOMED = 'jcee-editor:welcomed';
  const PHOTO = (name) => `../../../photos/old-site/${name}`;

  // ---------- Words (Arabic and English) ----------
  const WORDS = {
    ar: {
      editPage: 'تعديل الصفحة',
      modeText: 'تعديل',
      modeNote: 'ملاحظة',
      list: 'تعديلاتي',
      undo: 'تراجع',
      undone: 'تم التراجع',
      send: 'أرسل إلى مهند',
      sendShort: 'أرسل',
      done: 'إنهاء',
      help: 'مساعدة',
      welcomeTitle: 'يمكنك تعديل هذه الصفحة بنفسك',
      welcomeIntro: 'غيّر النصوص والصور والأقسام كما تحب، ثم أرسلها إلى مهند ليعتمدها. لن يتغير شيء في الموقع الحقيقي.',
      step1: 'اضغط «تعديل الصفحة» في أسفل الشاشة.',
      step2: 'اضغط على أي نص لتغييره، أو على أي صورة أو أيقونة لاستبدالها. فوق كل قسم أزرار لنقله أو إخفائه أو لإضافة قسم جديد.',
      step3: 'عند الانتهاء اضغط «أرسل إلى مهند».',
      autosave: 'يُحفظ كل تعديل تلقائياً على هذا الجهاز، فيمكنك المتابعة لاحقاً.',
      start: 'ابدأ التعديل',
      later: 'لاحقاً',
      textTitle: 'تعديل النص',
      save: 'حفظ',
      cancel: 'إلغاء',
      restoreText: 'إرجاع النص الأصلي',
      counter: (n, max) => `${n} من ${max} حرفاً`,
      limitShort: 'هذا المكان يتسع لنص قصير، حتى يبقى التصميم مرتباً.',
      warnLong: 'النص أطول بكثير من الأصلي، وقد يكبر القسم. لا بأس إن كان هذا ما تريد.',
      emptyBack: 'لا يمكن أن يبقى النص فارغاً، فأعدنا الأصلي. لإزالة شيء استخدم زر «إخفاء».',
      itemTitle: 'هذا العنصر',
      itemClone: 'أضف واحداً مثله',
      itemHide: 'إخفاء',
      itemShow: 'إظهار',
      itemDelete: 'حذف',
      itemBefore: 'نقله قبل',
      itemAfter: 'نقله بعد',
      itemIcon: 'الأيقونة',
      cloned: 'أضفنا عنصراً جديداً. غيّر نصه وأيقونته ليختلف عن الأصل.',
      capReached: (n) => `هذا المكان يتسع لـ ${n} عناصر حتى يبقى مرتباً. أخفِ واحداً لتضيف غيره.`,
      iconTitle: 'اختر أيقونة',
      iconRestore: 'إرجاع الأيقونة الأصلية',
      photoTitle: 'تغيير الصورة',
      photoPick: 'اختر صورة من جهازك',
      photoRestore: 'إرجاع الصورة الأصلية',
      photoBusy: 'نجهّز الصورة...',
      photoBad: 'تعذّر فتح هذه الصورة. جرّب صورة أخرى.',
      photoHint: 'انقر لتغيير الصورة',
      secUp: 'لأعلى',
      secDown: 'لأسفل',
      secHide: 'إخفاء',
      secShow: 'إظهار',
      secAdd: 'قسم جديد بعده',
      secDelete: 'حذف القسم',
      hiddenSection: 'هذا القسم مخفي ولن يظهر في الموقع',
      pickerTitle: 'اختر شكل القسم الجديد',
      pickerIntro: 'كل الأشكال من تصميم الصفحة نفسه، فتبقى متناسقة. بعد إضافته غيّر نصوصه وصوره كالمعتاد.',
      tpl: { textPhoto: 'نص وصورة', cards: 'ثلاث بطاقات', timeline: 'محطات وتواريخ', photos: 'صور', announce: 'إعلان مع صورة' },
      noteHint: 'انقر على أي مكان في الصفحة لتضع ملاحظة هناك. للعودة إلى التعديل اضغط «تعديل».',
      noteTitle: 'ملاحظة',
      notePlaceholder: 'اكتب ملاحظتك هنا، مثلاً: اجعل هذا القسم أقصر',
      noteDelete: 'حذف الملاحظة',
      listTitle: 'تعديلاتي',
      listEmpty: 'لم تعدّل شيئاً بعد. اضغط على أي نص أو صورة للبدء.',
      listUndo: 'تراجع',
      startOver: 'ابدأ من جديد',
      startOverAsk: 'هل تريد حذف كل تعديلاتك في هذه الصفحة والبدء من جديد؟ لا يمكن التراجع عن هذا.',
      yesDelete: 'نعم، احذف الكل',
      no: 'لا',
      kind: { text: 'نص', img: 'صورة', icon: 'أيقونة', hide: 'إخفاء', order: 'ترتيب الأقسام', imove: 'ترتيب', clone: 'عنصر جديد', block: 'قسم جديد', note: 'ملاحظة', lost: 'لم يعد في الصفحة' },
      was: 'كان',
      now: 'أصبح',
      orderChanged: 'تغيّر ترتيب الأقسام',
      cloneOf: (where, like) => `عنصر جديد في ${where}${like ? `، مثل «${like}»` : ''}`,
      blockOf: (name) => `قسم جديد: ${name}`,
      hiddenOf: (where, like) => `أُخفي «${like}» من ${where}`,
      movedOf: (where, like) => `نُقل «${like}» في ${where}`,
      iconOf: (where) => `أيقونة جديدة في ${where}`,
      sendTitle: 'أرسل التعديلات إلى مهند',
      sendIntro: (n) => `لديك ${n} تعديلاً جاهزاً للإرسال. خطوتان فقط:`,
      sendStep1: 'احفظ ملف التعديلات',
      sendStep1Done: 'تجد الملف في مجلد التنزيلات باسم:',
      sendPreparing: 'نجهّز الملف...',
      sendFailed: 'تعذّر تجهيز الملف. أغلق هذه النافذة وحاول مرة أخرى.',
      noFile: 'لم تجد الملف؟ شارك الملف أو انسخ التعديلات والصقها في رسالة البريد.',
      noFileCopyOnly: 'لم تجد الملف؟ انسخ التعديلات والصقها في رسالة البريد.',
      shareFile: 'شارك الملف',
      copyChanges: 'انسخ التعديلات',
      changesCopied: 'نُسخت التعديلات. الصقها في رسالة البريد.',
      sendStep2: 'افتح رسالة البريد',
      sendStep2Hint: 'ستفتح رسالة جاهزة إلى مهند. أرفق فيها الملف الذي حفظته، ثم اضغط «إرسال».',
      noMail: 'لم تفتح رسالة؟ أرسل الملف إلى هذا العنوان من بريدك:',
      copy: 'انسخ العنوان',
      copied: 'نُسخ العنوان',
      nothingToSend: 'لا توجد تعديلات لإرسالها بعد.',
      close: 'إغلاق',
      mailSubject: 'تعديلات الصفحة الرئيسية لموقع المركز',
      mailBody: (counts) => `مرحباً مهند،\n\nأرسل لك تعديلاتي على الصفحة الرئيسية. الملف المرفق فيه كل التفاصيل.\n\n${counts}\n\nشكراً`,
      countsLine: (c) =>
        [c.text && `نصوص: ${c.text}`, c.img && `صور: ${c.img}`, c.note && `ملاحظات: ${c.note}`, c.other && `تغييرات أخرى: ${c.other}`].filter(Boolean).join('، '),
      header: 'القائمة العلوية',
      footer: 'أسفل الصفحة',
      section: (name) => `قسم «${name}»`,
      nothingToUndo: 'لا يوجد ما نتراجع عنه.',
      saved: 'حُفظ',
      ph: {
        title: 'عنوان القسم الجديد',
        line: 'سطر قصير يشرح هذا القسم.',
        text: 'اكتب هنا وصفاً قصيراً، جملتين أو ثلاثاً.',
        button: 'اعرف المزيد',
        tag: 'تصنيف',
        date: 'التاريخ',
        cardTitle: 'عنوان البطاقة',
        cardText: 'وصف قصير للبطاقة.',
        more: 'اقرأ المزيد',
        year: '2025',
        milestone: 'وصف هذه المحطة',
        announce: 'إعلان مهم',
      },
    },
    en: {
      editPage: 'Edit this page',
      modeText: 'Edit',
      modeNote: 'Note',
      list: 'My changes',
      undo: 'Undo',
      undone: 'Undone',
      send: 'Send to Muhannad',
      sendShort: 'Send',
      done: 'Done',
      help: 'Help',
      welcomeTitle: 'You can edit this page yourself',
      welcomeIntro: 'Change the texts, photos and sections as you like, then send them to Muhannad to approve. Nothing changes on the real website.',
      step1: 'Press "Edit this page" at the bottom of the screen.',
      step2: 'Click any text to change it, or any photo or icon to replace it. Above each section there are buttons to move it, hide it or add a new section.',
      step3: 'When you finish, press "Send to Muhannad".',
      autosave: 'Every change is saved on this device as you go, so you can continue later.',
      start: 'Start editing',
      later: 'Later',
      textTitle: 'Edit the text',
      save: 'Save',
      cancel: 'Cancel',
      restoreText: 'Bring back the original text',
      counter: (n, max) => `${n} of ${max} characters`,
      limitShort: 'This spot fits a short text, so the design stays tidy.',
      warnLong: 'This is much longer than the original, so the section may grow. That is fine if you want it.',
      emptyBack: 'A text cannot stay empty, so the original is back. To remove something, use "Hide".',
      itemTitle: 'This item',
      itemClone: 'Add one like this',
      itemHide: 'Hide',
      itemShow: 'Show',
      itemDelete: 'Delete',
      itemBefore: 'Move before',
      itemAfter: 'Move after',
      itemIcon: 'Icon',
      cloned: 'A new item was added. Change its text and icon so it is different from the first one.',
      capReached: (n) => `This spot fits ${n} items, so it stays tidy. Hide one to add another.`,
      iconTitle: 'Choose an icon',
      iconRestore: 'Bring back the original icon',
      photoTitle: 'Change the photo',
      photoPick: 'Choose a photo from your computer',
      photoRestore: 'Bring back the original photo',
      photoBusy: 'Preparing the photo...',
      photoBad: 'This photo could not be opened. Try another one.',
      photoHint: 'Click to change the photo',
      secUp: 'Up',
      secDown: 'Down',
      secHide: 'Hide',
      secShow: 'Show',
      secAdd: 'New section below',
      secDelete: 'Delete section',
      hiddenSection: 'This section is hidden and will not show on the website',
      pickerTitle: 'Choose the new section',
      pickerIntro: "Every option uses the page's own design, so everything stays consistent. Once added, edit its texts and photos as usual.",
      tpl: { textPhoto: 'Text and photo', cards: 'Three cards', timeline: 'Dates and milestones', photos: 'Photos', announce: 'Announcement with photo' },
      noteHint: 'Click anywhere on the page to leave a note there. To go back to editing, press "Edit".',
      noteTitle: 'Note',
      notePlaceholder: 'Write your note, for example: make this section shorter',
      noteDelete: 'Delete the note',
      listTitle: 'My changes',
      listEmpty: 'No changes yet. Click any text or photo to start.',
      listUndo: 'Undo',
      startOver: 'Start over',
      startOverAsk: 'Delete all your changes on this page and start over? This cannot be undone.',
      yesDelete: 'Yes, delete all',
      no: 'No',
      kind: { text: 'Text', img: 'Photo', icon: 'Icon', hide: 'Hidden', order: 'Section order', imove: 'Order', clone: 'New item', block: 'New section', note: 'Note', lost: 'No longer on the page' },
      was: 'Was',
      now: 'Now',
      orderChanged: 'The order of the sections changed',
      cloneOf: (where, like) => `New item in ${where}${like ? `, like "${like}"` : ''}`,
      blockOf: (name) => `New section: ${name}`,
      hiddenOf: (where, like) => `"${like}" hidden in ${where}`,
      movedOf: (where, like) => `"${like}" moved in ${where}`,
      iconOf: (where) => `New icon in ${where}`,
      sendTitle: 'Send your changes to Muhannad',
      sendIntro: (n) => `You have ${n} changes ready to send. Just two steps:`,
      sendStep1: 'Save the changes file',
      sendStep1Done: 'You can find the file in your Downloads folder as:',
      sendPreparing: 'Getting the file ready...',
      sendFailed: 'The file could not be made. Close this box and try again.',
      noFile: 'Can’t find the file? Share the file, or copy the changes and paste them into the email.',
      noFileCopyOnly: 'Can’t find the file? Copy the changes and paste them into the email.',
      shareFile: 'Share the file',
      copyChanges: 'Copy the changes',
      changesCopied: 'Changes copied. Paste them into the email.',
      sendStep2: 'Open the email',
      sendStep2Hint: 'An email to Muhannad opens, ready to go. Attach the file you just saved, then press Send.',
      noMail: 'No email opened? Send the file to this address from your email:',
      copy: 'Copy the address',
      copied: 'Address copied',
      nothingToSend: 'There are no changes to send yet.',
      close: 'Close',
      mailSubject: 'Changes to the JCEE website Home page',
      mailBody: (counts) => `Hello Muhannad,\n\nHere are my changes to the Home page. The attached file has all the details.\n\n${counts}\n\nThank you`,
      countsLine: (c) =>
        [c.text && `Texts: ${c.text}`, c.img && `Photos: ${c.img}`, c.note && `Notes: ${c.note}`, c.other && `Other changes: ${c.other}`].filter(Boolean).join(', '),
      header: 'the top menu',
      footer: 'the footer',
      section: (name) => `the "${name}" section`,
      nothingToUndo: 'Nothing to undo.',
      saved: 'Saved',
      ph: {
        title: 'New section title',
        line: 'A short line about this section.',
        text: 'Write a short description here, two or three sentences.',
        button: 'Learn more',
        tag: 'Category',
        date: 'Date',
        cardTitle: 'Card title',
        cardText: 'A short description of the card.',
        more: 'Read more',
        year: '2025',
        milestone: 'What happened on this date',
        announce: 'Important announcement',
      },
    },
  };
  const T = WORDS[LANG];

  // ---------- What can be edited ----------
  // Never editable: review notes, icons, form fields, messages, the review tools and the editor itself
  const SKIP = '.note, script, style, svg, noscript, select, option, textarea, input, title, .toast, .notes-switch, .style-switch, .lightbox, [data-no-edit], .ed-ui';
  // Repeating items that can be copied, moved, hidden, and given another icon
  const ITEMS = '.milestone, .news-card, .link-card, .partner, .trust > li, .steps > li, .photo-btn, .drop-link, .tab, .select-option';
  // How many of each fit before the row gets crowded (the partners strip slides, so it has no limit)
  const CAPS = [
    ['.milestone', 8],
    ['.tab', 5],
    ['.link-card', 4],
    ['.trust > li', 6],
    ['.steps > li', 6],
    ['.drop-link', 6],
    ['.photo-btn', 8],
    ['.news-card', 9],
    ['.select-option', 8],
  ];
  // Short labels: a firm limit so buttons, menus and tags keep their shape
  const SHORT = 'button, .btn, .nav-link, .tab, .filter, .tag, .badge, time, .arrow-link, .lang-link, label, .partner, .trust li, .footer-grid ul, .drop-link strong, .link-card strong, .float-card small, .steps li, .footer-bottom, .video-text strong, .dropdown-group h3';
  const LOGOS = '.logo, .footer-logo, .drawer-head';
  // Icons that are part of the design (arrows, menus), not content
  const FIXED_ICONS = ['#i-arrow', '#i-chevron', '#i-close', '#i-menu', '#i-play'];
  const norm = (value) => value.replace(/\s+/g, ' ').trim();
  // Most texts are the element's text; the grey example text of a form field is its placeholder
  const readText = (el) => (el.dataset.attr ? el.getAttribute(el.dataset.attr) || '' : el.textContent);
  const writeText = (el, value) => (el.dataset.attr ? el.setAttribute(el.dataset.attr, value) : (el.textContent = value));

  // ---------- Small helpers ----------
  const make = (tag, props = {}, children = []) => {
    const node = document.createElement(tag);
    Object.entries(props).forEach(([key, value]) => {
      if (value === undefined || value === null || value === false) return;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value === true ? '' : value);
    });
    [].concat(children).forEach((child) => child && node.append(child));
    return node;
  };
  const icon = (paths) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`;
    return svg;
  };
  const pageIcon = (href) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `<use href="${href}" />`;
    return svg;
  };
  const ICONS = {
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" />',
    note: '<path d="M5 4h14v11l-5 5H5z" /><path d="M14 20v-5h5M9 9h6M9 12.5h4" />',
    list: '<path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="18" r="1" />',
    undo: '<path d="M9 14L4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" />',
    send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z" />',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5" />',
    help: '<circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5h.01" />',
    up: '<path d="M12 19V5M6 11l6-6 6 6" />',
    down: '<path d="M12 5v14M6 13l6 6 6-6" />',
    right: '<path d="M5 12h14M13 6l6 6-6 6" />',
    left: '<path d="M19 12H5M11 6l-6 6 6 6" />',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />',
    eyeOff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.9M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.8 9.8 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2" />',
    plus: '<path d="M12 5v14M5 12h14" />',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />',
    image: '<rect x="3" y="4.5" width="18" height="15" rx="2.5" /><circle cx="9" cy="10" r="1.8" /><path d="M21 16l-5-5-9 8.5" />',
    shapes: '<circle cx="7.5" cy="7.5" r="3.5" /><rect x="13.5" y="4" width="7" height="7" rx="1.5" /><path d="M7.5 13.5l4 7h-8zM13.5 14h7v7h-7z" />',
    file: '<path d="M14 3H6v18h12V7z" /><path d="M14 3v4h4M9 13h6M9 17h4" />',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3.5 6.5l8.5 6.5 8.5-6.5" />',
    close: '<path d="M6 6l12 12M18 6L6 18" />',
  };
  // Before and after follow the reading direction: in Arabic "before" is to the right
  const BEFORE_ICON = RTL ? 'right' : 'left';
  const AFTER_ICON = RTL ? 'left' : 'right';
  const button = (label, iconName, onclick, cls = '', short = '') =>
    make('button', { type: 'button', class: `ed-btn ${cls}`, onclick, title: label, 'aria-label': short ? label : null }, [
      iconName ? icon(ICONS[iconName]) : null,
      make('span', { class: short ? 'ed-long' : null, text: label }),
      short ? make('span', { class: 'ed-short', text: short }) : null,
    ]);

  // ---------- Saved state ----------
  const load = (lang = LANG) => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY(lang)));
      if (saved && Array.isArray(saved.ops)) return saved;
    } catch {}
    return { ops: [], seq: 0, summary: [] };
  };
  let state = load();
  const persist = () => {
    state.summary = entries().map((entry) => entry.summary);
    localStorage.setItem(KEY(LANG), JSON.stringify(state));
    refreshCount();
  };
  const nextId = (letter) => `${letter}${++state.seq}`;
  // Every change goes through here: save it, then make the page match
  const commit = (op) => {
    state.ops.push(op);
    sync();
    persist();
  };
  const dropOps = (test) => {
    state.ops = state.ops.filter((op) => !test(op));
    sync();
    persist();
    if (modal?.dataset.kind === 'list') openList();
  };

  // Photos live in IndexedDB, because localStorage is too small for them
  const openDb = () =>
    new Promise((resolve, reject) => {
      const request = indexedDB.open('jcee-editor', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('images');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  const dbRun = async (mode, work) => {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('images', mode);
      const result = work(tx.objectStore('images'));
      tx.oncomplete = () => resolve(result.result);
      tx.onerror = () => reject(tx.error);
    });
  };
  const putImage = (key, blob) => dbRun('readwrite', (store) => store.put(blob, key));
  const getImage = (key) => dbRun('readonly', (store) => store.get(key));
  const blobUrls = new Map();
  const imageUrl = async (key) => {
    if (blobUrls.has(key)) return blobUrls.get(key);
    const blob = await getImage(key);
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    blobUrls.set(key, url);
    return url;
  };

  // ---------- Ids for everything that can change ----------
  // nth: which match of the same text, photo or icon this is in the page source, so the apply tool can find it
  const textNth = new Map();
  const srcNth = new Map();
  const iconNth = new Map();
  const placeholderNth = new Map();
  const baseOrder = new Map(); // parent element -> its items in their first order
  const baseSections = [];

  function countOriginals() {
    const seen = new Map();
    const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const value = norm(walker.currentNode.nodeValue);
      if (!value) continue;
      const n = seen.get(value) || 0;
      seen.set(value, n + 1);
      textNth.set(walker.currentNode, n);
    }
    const count = (nodes, key, map) => {
      const seenKey = new Map();
      nodes.forEach((node) => {
        const value = key(node);
        const n = seenKey.get(value) || 0;
        seenKey.set(value, n + 1);
        map.set(node, n);
      });
    };
    count(document.querySelectorAll('img'), (img) => img.getAttribute('src'), srcNth);
    count(document.querySelectorAll('use'), (use) => use.getAttribute('href'), iconNth);
    count(document.querySelectorAll('[placeholder]'), (field) => field.getAttribute('placeholder'), placeholderNth);
  }

  function scan(root, prefix) {
    let t = 0;
    let i = 0;
    let c = 0;
    let m = 0;
    const nodes = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      if (!norm(node.nodeValue)) return;
      const parent = node.parentElement;
      if (!parent || parent.closest(SKIP)) return;
      let target = parent;
      // Text next to an icon or a note gets its own span, so editing it can never remove the icon
      if (![...parent.childNodes].every((child) => child.nodeType === Node.TEXT_NODE)) {
        const [, before, core, after] = node.nodeValue.match(/^(\s*)([\s\S]*?)(\s*)$/);
        target = make('span', { class: 'ed-w', text: core });
        node.replaceWith(...[before && document.createTextNode(before), target, after && document.createTextNode(after)].filter(Boolean));
      }
      if (target.dataset.et) return;
      target.dataset.et = `${prefix}t${t++}`;
      target.dataset.orig = norm(target.textContent);
      if (!prefix && textNth.has(node)) target.dataset.nth = textNth.get(node);
    });
    root.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((field) => {
      if (field.closest('.ed-ui') || field.dataset.et) return;
      field.dataset.et = `${prefix}t${t++}`;
      field.dataset.attr = 'placeholder';
      field.dataset.orig = norm(field.getAttribute('placeholder'));
      if (!prefix && placeholderNth.has(field)) field.dataset.nth = placeholderNth.get(field);
    });
    root.querySelectorAll('img').forEach((img) => {
      if (img.closest(LOGOS) || img.closest('.ed-ui, .lightbox')) return;
      img.dataset.ei = `${prefix}i${i++}`;
      img.dataset.origSrc = img.getAttribute('src');
      if (!prefix && srcNth.has(img)) img.dataset.nth = srcNth.get(img);
    });
    // Icons inside repeating items can be swapped, so a copied item does not keep the same icon
    root.querySelectorAll('svg').forEach((svg) => {
      const use = svg.querySelector(':scope > use');
      if (!use || FIXED_ICONS.includes(use.getAttribute('href')) || !svg.closest(ITEMS) || svg.closest('.note, .ed-ui')) return;
      svg.dataset.eic = `${prefix}c${c++}`;
      svg.dataset.origIcon = use.getAttribute('href');
      if (!prefix && iconNth.has(use)) svg.dataset.nth = iconNth.get(use);
    });
    const groups = new Map();
    root.querySelectorAll(ITEMS).forEach((item) => {
      if (item === root || item.closest('.ed-ui')) return;
      item.dataset.eitem = `${prefix}m${m++}`;
      if (!groups.has(item.parentElement)) groups.set(item.parentElement, []);
      groups.get(item.parentElement).push(item);
    });
    groups.forEach((items, parent) => !baseOrder.has(parent) && baseOrder.set(parent, items));
  }

  function scanPage() {
    countOriginals();
    document.querySelectorAll('main > section').forEach((section, index) => {
      section.dataset.es = `s${index}`;
      baseSections.push(section.dataset.es);
    });
    const header = document.querySelector('.site-header');
    const footer = document.querySelector('.site-footer');
    if (header) header.dataset.es = 'header';
    if (footer) footer.dataset.es = 'footer';
    scan(document.body, '');
  }

  const byId = (attr, id) => document.querySelector(`[${attr}="${CSS.escape(id)}"]`);
  const sectionOf = (node) => node?.closest('[data-es]');
  const sectionName = (section) => {
    if (!section) return '';
    if (section.dataset.es === 'header') return T.header;
    if (section.dataset.es === 'footer') return T.footer;
    if (section.dataset.edBlock) {
      const title = section.querySelector('h2, h3');
      return T.section(title ? norm(title.textContent).slice(0, 40) : T.tpl[section.dataset.edBlock]);
    }
    const title = section.querySelector('h1, h2');
    return T.section(title ? (title.dataset.orig || norm(title.textContent)).slice(0, 40) : '');
  };
  // The first words of an item, so a person reading the list knows which one it is
  const firstWords = (el) => norm(el?.querySelector('[data-et]')?.textContent || el?.textContent || '').slice(0, 60);
  const isShort = (el) => !!el.closest(SHORT);
  const limits = (el) => {
    const length = (el.dataset.orig || '').length;
    if (isShort(el)) {
      const max = Math.max(length + 12, Math.ceil(length * 1.5));
      return { max, warn: max - 3, short: true };
    }
    if (/^H[1-4]$/.test(el.tagName) || el.tagName === 'STRONG') return { max: Math.max(length * 2, length + 40), warn: Math.round(length * 1.5) + 10 };
    return { max: Math.max(length * 3, length + 220), warn: length * 2 + 30 };
  };
  const capOf = (item) => CAPS.find(([selector]) => item.matches(selector));
  const siblingsLike = (item) => {
    const cap = capOf(item);
    return [...item.parentElement.children].filter((node) => node.hasAttribute('data-eitem') && (!cap || node.matches(cap[0])));
  };

  // ---------- Ready made sections, built only from the page's own components ----------
  const TEMPLATES = {
    textPhoto: (p) =>
      `<div class="wrap"><div class="tab-panel"><figure class="tab-photo"><img src="${PHOTO('robotics-group-photo-hall.jpg')}" alt="" /></figure><div><h3>${p.title}</h3><p>${p.text}</p><a class="btn btn-primary" href="#">${p.button}</a></div></div></div>`,
    cards: (p) => {
      const card = (photo) =>
        `<article class="news-card"><a href="#"><figure><img src="${PHOTO(photo)}" alt="" /><span class="tag">${p.tag}</span></figure><div class="news-body"><time>${p.date}</time><h3>${p.cardTitle}</h3><p>${p.cardText}</p><span class="arrow-link">${p.more} <svg class="flip-rtl"><use href="#i-arrow" /></svg></span></div></a></article>`;
      return `<div class="wrap"><div class="head"><div><h2>${p.title}</h2><p>${p.line}</p></div></div><div class="news-grid">${card('robotics-students-building.jpg')}${card('stem-racing-track-group.jpg')}${card('workshop-robot-wiring.jpg')}</div></div>`;
    },
    timeline: (p) => {
      const milestone = (glyph) => `<li class="milestone"><span class="milestone-dot"><svg><use href="#i-${glyph}" /></svg></span><time>${p.year}</time><p>${p.milestone}</p></li>`;
      return `<div class="wrap"><div class="head"><div><h2>${p.title}</h2><p>${p.line}</p></div></div><ol class="timeline" style="--line-progress: 1">${milestone('flag')}${milestone('calendar')}${milestone('trophy')}</ol></div>`;
    },
    photos: (p) => {
      const photo = (name) => `<button class="photo-btn" type="button"><img src="${PHOTO(name)}" alt="" /></button>`;
      return `<div class="wrap"><div class="head"><div><h2>${p.title}</h2><p>${p.line}</p></div></div><div class="media-grid ed-photo-row">${photo('robotics-group-photo-hall.jpg')}${photo('stem-racing-track-group.jpg')}${photo('robotics-champions-award.jpg')}</div></div>`;
    },
    announce: (p) =>
      `<div class="wrap"><div class="service-card"><div><h2>${p.announce}</h2><p>${p.text}</p><a class="btn btn-primary" href="#">${p.button}</a></div><figure class="tab-photo"><img src="${PHOTO('robotics-champions-award.jpg')}" alt="" /></figure></div></div>`,
  };
  const SOFT = { textPhoto: true, timeline: true, photos: false, cards: false, announce: true };

  function buildBlock(template, id) {
    const section = make('section', { class: `section${SOFT[template] ? ' section-soft' : ''}` });
    section.innerHTML = TEMPLATES[template](T.ph);
    section.dataset.es = id;
    section.dataset.edBlock = template;
    scan(section, `${id}.`);
    return section;
  }

  const STRIP = ['data-et', 'data-orig', 'data-attr', 'data-nth', 'data-ei', 'data-orig-src', 'data-eic', 'data-orig-icon', 'data-eitem', 'data-ed-hidden', 'data-ed-changed', 'data-ed-clone', 'data-ed-panel-of', 'hidden', 'id'];
  const strip = (root) => [root, ...root.querySelectorAll('*')].forEach((node) => STRIP.forEach((attr) => node.removeAttribute(attr)));

  function cloneItem(source, id) {
    const copy = source.cloneNode(true);
    strip(copy);
    copy.querySelector(':scope > .ed-hidden-tag')?.remove();
    copy.classList.remove('is-hiding', 'ed-flash');
    copy.classList.add('is-visible');
    copy.dataset.eitem = id;
    copy.dataset.edClone = '';
    // A copied choice in a list is not chosen
    if (copy.hasAttribute('aria-selected')) copy.setAttribute('aria-selected', 'false');
    // A copied tab brings a copy of its panel, hidden until the tab is chosen
    if (source.matches('.tab')) {
      const panel = document.getElementById(source.getAttribute('aria-controls'));
      copy.id = `tab-${id}`;
      copy.setAttribute('aria-selected', 'false');
      copy.tabIndex = -1;
      if (panel) {
        const panelCopy = panel.cloneNode(true);
        strip(panelCopy);
        panelCopy.id = `panel-${id}`;
        panelCopy.hidden = true;
        panelCopy.setAttribute('aria-labelledby', copy.id);
        panelCopy.dataset.edPanelOf = id;
        copy.setAttribute('aria-controls', panelCopy.id);
        scan(panelCopy, `${id}.p`);
        panel.after(panelCopy);
      }
    }
    scan(copy, `${id}.`);
    source.after(copy);
    return copy;
  }
  const removeClone = (el) => {
    document.querySelector(`[data-ed-panel-of="${CSS.escape(el.dataset.eitem)}"]`)?.remove();
    el.remove();
  };

  // ---------- Making the page match the list of changes ----------
  const lost = new Set();
  const lastOf = (kind) => {
    const map = new Map();
    state.ops.forEach((op) => op.k === kind && map.set(op.id, op));
    return map;
  };

  function sync() {
    lost.clear();
    const ops = state.ops;
    // 1. Copies and new sections that are no longer in the list go away; missing ones are made
    const cloneIds = new Set(ops.filter((op) => op.k === 'clone').map((op) => op.id));
    const blockIds = new Set(ops.filter((op) => op.k === 'block').map((op) => op.id));
    document.querySelectorAll('[data-ed-clone]').forEach((el) => !cloneIds.has(el.dataset.eitem) && removeClone(el));
    document.querySelectorAll('section[data-ed-block]').forEach((el) => !blockIds.has(el.dataset.es) && el.remove());
    ops.forEach((op) => {
      if (op.k === 'clone' && !byId('data-eitem', op.id)) {
        const source = byId('data-eitem', op.from);
        if (source) cloneItem(source, op.id);
        else lost.add(op);
      }
      if (op.k === 'block' && !byId('data-es', op.id)) document.querySelector('main').append(buildBlock(op.tpl, op.id));
    });

    // 2. Section order: the first order, then every new section and move in turn
    const order = [...baseSections];
    ops.forEach((op) => {
      if (op.k === 'block') {
        const at = order.indexOf(op.after);
        order.splice(at < 0 ? order.length : at + 1, 0, op.id);
      }
      if (op.k === 'move') {
        const at = order.indexOf(op.id);
        const to = at + op.dir;
        if (at >= 0 && to >= 0 && to < order.length) [order[at], order[to]] = [order[to], order[at]];
      }
    });
    const main = document.querySelector('main');
    const sections = order.map((id) => byId('data-es', id)).filter(Boolean);
    const current = [...main.children].filter((node) => node.matches('section[data-es]'));
    if (sections.some((section, index) => current[index] !== section)) sections.forEach((section) => main.append(section));

    // 3. Item order inside each row: the first order, then copies and moves in turn
    const rows = new Map();
    baseOrder.forEach((items, parent) => parent.isConnected && rows.set(parent, items.filter((item) => item.isConnected && !item.hasAttribute('data-ed-clone'))));
    ops.forEach((op) => {
      if (op.k === 'clone') {
        const source = byId('data-eitem', op.from);
        const copy = byId('data-eitem', op.id);
        if (!source || !copy) return;
        if (!rows.has(source.parentElement)) rows.set(source.parentElement, []);
        const row = rows.get(source.parentElement);
        const at = row.indexOf(source);
        row.splice(at < 0 ? row.length : at + 1, 0, copy);
      }
      if (op.k === 'imove') {
        const item = byId('data-eitem', op.id);
        const row = item && rows.get(item.parentElement);
        if (!row) return;
        const at = row.indexOf(item);
        const to = at + op.dir;
        if (at >= 0 && to >= 0 && to < row.length) [row[at], row[to]] = [row[to], row[at]];
      }
    });
    rows.forEach((row, parent) => {
      const now = [...parent.children].filter((node) => row.includes(node));
      if (!row.length || row.every((item, index) => now[index] === item)) return;
      const marker = document.createComment('');
      now[0].before(marker);
      row.forEach((item) => marker.before(item));
      marker.remove();
    });

    // 4. Texts, photos and icons: the last change wins, otherwise the original
    const texts = lastOf('text');
    texts.forEach((op, id) => {
      const el = byId('data-et', id);
      if (!el || (op.before !== undefined && el.dataset.orig !== op.before)) lost.add(op);
    });
    document.querySelectorAll('[data-et]').forEach((el) => {
      if (el.classList.contains('ed-editing')) return;
      const op = texts.get(el.dataset.et);
      const value = op && !lost.has(op) ? op.text : el.dataset.orig;
      if (norm(readText(el)) !== value) writeText(el, value);
      el.toggleAttribute('data-ed-changed', value !== el.dataset.orig);
    });
    const imgs = lastOf('img');
    document.querySelectorAll('img[data-ei]').forEach((img) => {
      const op = imgs.get(img.dataset.ei);
      img.toggleAttribute('data-ed-changed', !!op && !op.revert);
      if (!op || op.revert) {
        if (img.getAttribute('src') !== img.dataset.origSrc) img.src = img.dataset.origSrc;
        return;
      }
      img.removeAttribute('srcset');
      imageUrl(op.blob).then((url) => url && img.src !== url && (img.src = url));
    });
    const iconOps = lastOf('icon');
    document.querySelectorAll('svg[data-eic]').forEach((svg) => {
      const op = iconOps.get(svg.dataset.eic);
      const href = op?.icon || svg.dataset.origIcon;
      const use = svg.querySelector(':scope > use');
      if (use && use.getAttribute('href') !== href) use.setAttribute('href', href);
    });

    // 5. Hidden sections and items (a hidden tab hides its panel too)
    const hides = lastOf('hide');
    document.querySelectorAll('[data-es], [data-eitem]').forEach((el) => {
      const id = el.dataset.eitem || el.dataset.es;
      const on = !!hides.get(id)?.on;
      el.toggleAttribute('data-ed-hidden', on);
      if (el.tagName === 'SECTION') {
        const tag = el.querySelector(':scope > .ed-hidden-tag');
        if (on && !tag) el.prepend(make('span', { class: 'ed-hidden-tag ed-ui', text: T.hiddenSection }));
        if (!on && tag) tag.remove();
      }
      if (el.matches('.tab')) document.getElementById(el.getAttribute('aria-controls'))?.toggleAttribute('data-ed-hidden', on);
    });
    fixTabs();
    fitTimelines();
    placePins();
  }

  // Tabs: one chosen, its panel shown. If the chosen tab is hidden, the first visible one takes over (outside edit mode)
  function selectTab(tab) {
    tab.parentElement.querySelectorAll('.tab').forEach((item) => {
      const chosen = item === tab;
      item.setAttribute('aria-selected', String(chosen));
      item.tabIndex = chosen ? 0 : -1;
      const panel = document.getElementById(item.getAttribute('aria-controls'));
      if (panel) panel.hidden = !chosen;
    });
  }
  function fixTabs() {
    document.querySelectorAll('.tabs').forEach((list) => {
      const tabs = [...list.querySelectorAll('.tab')];
      const chosen = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true');
      const editing = document.body.classList.contains('ed-on');
      if (!chosen || (!editing && chosen.hasAttribute('data-ed-hidden'))) {
        const first = tabs.find((tab) => editing || !tab.hasAttribute('data-ed-hidden'));
        if (first) selectTab(first);
      }
    });
  }
  // Copied tabs switch like the others (the page's own script only knows the first tabs)
  document.addEventListener('click', (event) => {
    const tab = event.target.closest('.tab');
    if (tab) selectTab(tab);
  });

  // Timelines: one row on desktop whatever the number of milestones, smaller dates when there are many,
  // and the dots light up along the line (the page's own script only knows the first five)
  const shownMilestones = (timeline) => {
    const editing = document.body.classList.contains('ed-on');
    return [...timeline.querySelectorAll(':scope > .milestone')].filter((m) => editing || !m.hasAttribute('data-ed-hidden'));
  };
  function fitTimelines() {
    document.querySelectorAll('.timeline').forEach((timeline) => {
      const count = shownMilestones(timeline).length;
      timeline.style.setProperty('--ed-count', Math.max(1, count));
      timeline.setAttribute('data-ed-count', count);
    });
    lightTimelines();
  }
  function lightTimelines() {
    document.querySelectorAll('.timeline').forEach((timeline) => {
      const progress = parseFloat(timeline.style.getPropertyValue('--line-progress')) || 0;
      const shown = shownMilestones(timeline);
      shown.forEach((milestone, index) => milestone.classList.toggle('is-reached', progress >= index / Math.max(1, shown.length - 1) - 0.02));
    });
  }
  window.addEventListener('scroll', lightTimelines, { passive: true });

  // ---------- The list of changes ----------
  const notesNow = () => {
    const notes = new Map();
    state.ops.forEach((op) => {
      if (op.k === 'note') notes.set(op.id, op);
      if (op.k === 'note-del') notes.delete(op.id);
    });
    return notes;
  };
  const belongsTo = (id, owner) => !!id && (id === owner || id.startsWith(`${owner}.`));

  function entries() {
    const list = [];
    lastOf('text').forEach((op, id) => {
      const el = byId('data-et', id);
      if (lost.has(op) || !el) {
        list.push({ kind: 'lost', where: op.where, label: op.text, summary: `${T.kind.lost}: ${op.text}`, remove: () => dropOps((o) => o.k === 'text' && o.id === id) });
        return;
      }
      if (op.text === el.dataset.orig) return;
      const where = sectionName(sectionOf(el));
      list.push({
        kind: 'text',
        where,
        before: el.dataset.orig,
        after: op.text,
        el,
        summary: `${where}: ${T.was} «${el.dataset.orig}» ${T.now} «${op.text}»`,
        remove: () => dropOps((o) => o.k === 'text' && o.id === id),
      });
    });
    lastOf('img').forEach((op, id) => {
      if (op.revert) return;
      const el = byId('data-ei', id);
      const where = sectionName(sectionOf(el));
      list.push({ kind: 'img', where, label: T.photoTitle, el, summary: `${where}: ${T.kind.img}`, remove: () => dropOps((o) => o.k === 'img' && o.id === id) });
    });
    lastOf('icon').forEach((op, id) => {
      const el = byId('data-eic', id);
      if (!el || op.icon === el.dataset.origIcon) return;
      const where = sectionName(sectionOf(el));
      list.push({ kind: 'icon', where, label: T.iconOf(where), el, summary: T.iconOf(where), remove: () => dropOps((o) => o.k === 'icon' && o.id === id) });
    });
    lastOf('hide').forEach((op, id) => {
      if (!op.on) return;
      const el = byId('data-es', id) || byId('data-eitem', id);
      if (!el) return;
      const isSection = el.matches('[data-es]');
      const where = sectionName(isSection ? el : sectionOf(el));
      const label = isSection ? where : T.hiddenOf(where, firstWords(el));
      list.push({ kind: 'hide', where, label, el, summary: `${T.kind.hide}: ${label}`, remove: () => dropOps((o) => o.k === 'hide' && o.id === id) });
    });
    if (state.ops.some((op) => op.k === 'move')) {
      list.push({ kind: 'order', where: '', label: T.orderChanged, summary: T.orderChanged, remove: () => dropOps((o) => o.k === 'move') });
    }
    const moved = new Map();
    state.ops.forEach((op) => op.k === 'imove' && moved.set(op.id, op));
    moved.forEach((op, id) => {
      const el = byId('data-eitem', id);
      if (!el) return;
      const where = sectionName(sectionOf(el));
      const label = T.movedOf(where, firstWords(el));
      list.push({ kind: 'imove', where, label, el, summary: label, remove: () => dropOps((o) => o.k === 'imove' && o.id === id) });
    });
    state.ops.forEach((op) => {
      if (op.k === 'clone') {
        const el = byId('data-eitem', op.id);
        const where = sectionName(sectionOf(el));
        const label = T.cloneOf(where, firstWords(el));
        list.push({
          kind: 'clone',
          where,
          label,
          el,
          summary: label,
          remove: () => dropOps((o) => belongsTo(o.id, op.id) || (o.k === 'clone' && belongsTo(o.from, op.id))),
        });
      }
      if (op.k === 'block') {
        const el = byId('data-es', op.id);
        list.push({
          kind: 'block',
          where: '',
          label: T.blockOf(T.tpl[op.tpl]),
          el,
          summary: T.blockOf(T.tpl[op.tpl]),
          remove: () => dropOps((o) => belongsTo(o.id, op.id) || (o.k === 'clone' && belongsTo(o.from, op.id)) || (o.k === 'note' && belongsTo(o.sec, op.id))),
        });
      }
    });
    notesNow().forEach((note) => {
      const where = sectionName(byId('data-es', note.sec));
      list.push({ kind: 'note', where, label: note.text, summary: `${where}: ${T.kind.note}: ${note.text}`, note, remove: () => dropOps((o) => (o.k === 'note' || o.k === 'note-del') && o.id === note.id) });
    });
    return list;
  }

  // ---------- The interface ----------
  const ui = make('div', { class: 'ed-ui', dir: RTL ? 'rtl' : 'ltr', lang: LANG });
  const launcher = make('button', { type: 'button', class: 'ed-launch ed-ui', onclick: () => setEditing(true) }, [icon(ICONS.pen), make('span', { text: T.editPage }), make('b', { class: 'ed-count' })]);
  const toolbar = make('div', { class: 'ed-toolbar', role: 'toolbar' });
  const modeText = button(T.modeText, 'pen', () => setMode('text'), 'is-mode');
  const modeNote = button(T.modeNote, 'note', () => setMode('note'), 'is-mode');
  const listButton = button(T.list, 'list', () => openList());
  listButton.append(make('b', { class: 'ed-count' }));
  toolbar.append(
    make('div', { class: 'ed-seg' }, [modeText, modeNote]),
    listButton,
    button(T.undo, 'undo', undo),
    button(T.help, 'help', () => openWelcome()),
    button(T.send, 'send', () => openSend(), 'is-primary', T.sendShort),
    button(T.done, 'check', () => setEditing(false), 'is-done'),
  );
  const hint = make('div', { class: 'ed-hint', text: T.noteHint });
  const bubble = make('div', { class: 'ed-bubble', role: 'dialog' });
  const secBar = make('div', { class: 'ed-secbar' });
  const itemPill = make('div', { class: 'ed-itempill' });
  const photoBadge = make('div', { class: 'ed-photobadge' }, [icon(ICONS.image), make('span', { text: T.photoHint })]);
  const pins = make('div', { class: 'ed-pins ed-ui' });
  const toast = make('div', { class: 'ed-toast', role: 'status' });
  ui.append(toolbar, hint, bubble, secBar, itemPill, photoBadge, toast);

  let toastTimer;
  const say = (words) => {
    toast.textContent = words;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 3600);
  };
  const refreshCount = () => {
    const n = entries().length;
    document.querySelectorAll('.ed-count').forEach((badge) => {
      badge.textContent = n;
      badge.hidden = n === 0;
    });
  };

  // Scrolling inside the editor's own boxes must not scroll the page (the page smooths the mouse wheel)
  const ownScroll = (node) => node.addEventListener('wheel', (event) => event.stopPropagation(), { passive: true });
  [bubble, toolbar].forEach(ownScroll);

  // ---------- Modals (welcome, list, picker, send, confirm) ----------
  let modal = null;
  function openModal(title, body, { wide = false, side = false, kind = '' } = {}) {
    closeModal();
    closeBubble(true);
    const panel = make('div', { class: `ed-modal${wide ? ' is-wide' : ''}${side ? ' is-side' : ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
    const head = make('div', { class: 'ed-modal-head' }, [make('h2', { text: title }), make('button', { type: 'button', class: 'ed-x', 'aria-label': T.close, onclick: closeModal }, [icon(ICONS.close)])]);
    const content = make('div', { class: 'ed-modal-body' }, body);
    ownScroll(content);
    panel.append(head, content);
    modal = make('div', { class: 'ed-overlay ed-ui', dir: RTL ? 'rtl' : 'ltr', lang: LANG, onclick: (event) => event.target === modal && closeModal() }, [panel]);
    modal.dataset.kind = kind;
    document.body.append(modal);
    document.body.classList.add('no-scroll');
    requestAnimationFrame(() => modal?.classList.add('is-on'));
    return content;
  }
  function closeModal() {
    if (!modal) return;
    modal.remove();
    modal = null;
    if (!document.querySelector('.main-nav.is-open')) document.body.classList.remove('no-scroll');
  }

  function openWelcome() {
    const steps = make('ol', { class: 'ed-steps' }, [T.step1, T.step2, T.step3].map((step) => make('li', { text: step })));
    openModal(T.welcomeTitle, [
      make('p', { class: 'ed-lead', text: T.welcomeIntro }),
      steps,
      make('p', { class: 'ed-small', text: T.autosave }),
      make('div', { class: 'ed-row' }, [
        button(T.start, 'pen', () => {
          closeModal();
          setEditing(true);
        }, 'is-primary is-big'),
        button(T.later, null, closeModal, 'is-plain is-big'),
      ]),
    ]);
    localStorage.setItem(WELCOMED, '1');
  }

  function confirmBox(question, yesLabel, onYes) {
    openModal(T.startOver, [
      make('p', { class: 'ed-lead', text: question }),
      make('div', { class: 'ed-row' }, [
        button(yesLabel, 'trash', () => {
          closeModal();
          onYes();
        }, 'is-danger is-big'),
        button(T.no, null, closeModal, 'is-plain is-big'),
      ]),
    ]);
  }

  function openList() {
    const scroll = modal?.dataset.kind === 'list' ? modal.querySelector('.ed-modal-body').scrollTop : 0;
    const list = entries();
    const body = [];
    if (!list.length) body.push(make('p', { class: 'ed-lead', text: T.listEmpty }));
    list.forEach((entry) => {
      const row = make('div', { class: `ed-change is-${entry.kind}` });
      row.append(make('div', { class: 'ed-change-top' }, [make('span', { class: 'ed-kind', text: T.kind[entry.kind] }), make('span', { class: 'ed-where', text: entry.where || '' })]));
      if (entry.kind === 'text') {
        row.append(make('p', { class: 'ed-was' }, [make('b', { text: `${T.was}: ` }), entry.before]), make('p', { class: 'ed-now' }, [make('b', { text: `${T.now}: ` }), entry.after]));
      } else {
        row.append(make('p', { class: 'ed-now', text: entry.label }));
      }
      row.append(make('div', { class: 'ed-row is-tight' }, [button(T.listUndo, 'undo', () => entry.remove(), 'is-plain')]));
      // Clicking a change shows it on the page
      row.addEventListener('click', (event) => {
        if (event.target.closest('button')) return;
        const target = entry.el || (entry.note && byId('data-es', entry.note.sec));
        if (!target) return;
        closeModal();
        target.scrollIntoView({ block: 'center', behavior: 'instant' });
        flash(target);
      });
      body.push(row);
    });
    if (list.length) body.push(make('div', { class: 'ed-row is-end' }, [button(T.startOver, 'trash', () => confirmBox(T.startOverAsk, T.yesDelete, startOver), 'is-danger')]));
    const content = openModal(T.listTitle, body, { side: true, kind: 'list' });
    content.scrollTop = scroll;
  }

  function startOver() {
    state = { ops: [], seq: 0, summary: [] };
    sync();
    persist();
  }

  function undo() {
    closeBubble(true);
    const last = state.ops.pop();
    if (!last) return say(T.nothingToUndo);
    sync();
    persist();
    say(T.undone);
  }

  const flash = (el) => {
    el.classList.remove('ed-flash');
    void el.offsetWidth;
    el.classList.add('ed-flash');
    setTimeout(() => el.classList.remove('ed-flash'), 1600);
  };

  // ---------- Edit mode on and off ----------
  let mode = 'text';
  function setEditing(on) {
    document.body.classList.toggle('ed-on', on);
    if (!on) {
      closeBubble(true);
      setMode('text');
      secBar.classList.remove('is-on');
      itemPill.classList.remove('is-on');
      photoBadge.classList.remove('is-on');
    }
    fixTabs();
    fitTimelines();
    placePins();
  }
  function setMode(next) {
    mode = next;
    document.body.classList.toggle('ed-note-mode', mode === 'note');
    modeText.classList.toggle('is-active', mode === 'text');
    modeNote.classList.toggle('is-active', mode === 'note');
    closeBubble(true);
    itemPill.classList.remove('is-on');
    photoBadge.classList.remove('is-on');
  }

  // ---------- The edit box (text, photo, icon, note) ----------
  let open = null; // { type, el, commit, cancel }
  function placeBubble(rect) {
    const width = Math.min(420, window.innerWidth - 24);
    bubble.style.width = `${width}px`;
    const height = bubble.offsetHeight;
    let top = rect.bottom + 10;
    if (top + height > window.innerHeight - 90 && rect.top - height - 10 > 70) top = rect.top - height - 10;
    top = Math.max(76, Math.min(top, window.innerHeight - height - 84));
    let left = RTL ? rect.right - width : rect.left;
    left = Math.max(12, Math.min(left, window.innerWidth - width - 12));
    bubble.style.top = `${top}px`;
    bubble.style.left = `${left}px`;
  }
  function showBubble(el, content) {
    bubble.replaceChildren(...content.filter(Boolean));
    bubble.classList.add('is-on');
    placeBubble(el.getBoundingClientRect());
  }
  function closeBubble(save = false) {
    if (!open) return;
    const current = open;
    open = null;
    current.el?.classList.remove('ed-editing');
    if (save) current.commit();
    else current.cancel?.();
    bubble.classList.remove('is-on');
  }

  // The actions for one item: move before or after, icon, copy, hide, delete
  function itemActions(item, { compact = false, onDone = () => {} } = {}) {
    const hidden = item.hasAttribute('data-ed-hidden');
    const glyph = item.querySelector('svg[data-eic]');
    const cls = compact ? 'is-icon' : 'is-soft';
    const act = (fn) => () => {
      closeBubble(true);
      fn();
      onDone();
    };
    return [
      button(T.itemBefore, BEFORE_ICON, act(() => moveItem(item, -1)), 'is-icon'),
      button(T.itemAfter, AFTER_ICON, act(() => moveItem(item, 1)), 'is-icon'),
      glyph ? button(T.itemIcon, 'shapes', () => editIcon(glyph), compact ? 'is-icon' : 'is-soft') : null,
      button(T.itemClone, 'plus', act(() => cloneNow(item)), compact ? '' : 'is-soft'),
      button(hidden ? T.itemShow : T.itemHide, hidden ? 'eye' : 'eyeOff', act(() => hideNow(item, !hidden)), cls),
      item.hasAttribute('data-ed-clone') ? button(T.itemDelete, 'trash', act(() => entries().find((entry) => entry.kind === 'clone' && entry.el === item)?.remove()), cls) : null,
    ].filter(Boolean);
  }
  const itemTools = (item) =>
    item ? make('div', { class: 'ed-bubble-item' }, [make('span', { class: 'ed-label', text: T.itemTitle }), make('div', { class: 'ed-row is-tight' }, itemActions(item))]) : null;

  function editText(el) {
    closeBubble(true);
    const before = readText(el);
    const { max, warn, short } = limits(el);
    const field = make('textarea', { class: 'ed-field', rows: 1, maxlength: max, dir: el.closest('.ltr, [dir="ltr"]') ? 'ltr' : 'auto' });
    field.value = norm(before);
    const counter = make('span', { class: 'ed-counter' });
    const message = make('p', { class: 'ed-msg' });
    const update = () => {
      const clean = field.value.replace(/[\r\n]+/g, ' ');
      if (clean !== field.value) field.value = clean;
      writeText(el, field.value);
      const n = field.value.length;
      counter.textContent = T.counter(n, max);
      counter.classList.toggle('is-near', n >= warn);
      message.textContent = n >= max && short ? T.limitShort : n >= warn && !short ? T.warnLong : '';
      field.style.height = 'auto';
      field.style.height = `${Math.min(260, field.scrollHeight + 4)}px`;
      field.style.overflowY = field.scrollHeight > 256 ? 'auto' : 'hidden';
      placeBubble(el.getBoundingClientRect());
    };
    field.addEventListener('input', update);
    field.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        closeBubble(true);
      }
      if (event.key === 'Escape') closeBubble(false);
    });
    const changed = norm(before) !== el.dataset.orig;
    open = {
      type: 'text',
      el,
      commit: () => {
        let value = norm(field.value);
        if (!value) {
          value = el.dataset.orig;
          say(T.emptyBack);
        }
        writeText(el, value);
        if (value !== norm(before)) {
          const op = { k: 'text', id: el.dataset.et, text: value, before: el.dataset.orig, where: sectionName(sectionOf(el)) };
          if (el.dataset.nth !== undefined) op.nth = Number(el.dataset.nth);
          if (el.dataset.attr) op.attr = el.dataset.attr;
          commit(op);
          say(T.saved);
        }
      },
      cancel: () => writeText(el, before),
    };
    el.classList.add('ed-editing');
    showBubble(el, [
      make('div', { class: 'ed-bubble-head' }, [make('strong', { text: T.textTitle }), counter]),
      field,
      message,
      make('div', { class: 'ed-row is-tight' }, [
        button(T.save, 'check', () => closeBubble(true), 'is-primary'),
        button(T.cancel, null, () => closeBubble(false), 'is-plain'),
        changed
          ? button(T.restoreText, 'undo', () => {
              field.value = el.dataset.orig;
              update();
              field.focus();
            }, 'is-plain')
          : null,
      ]),
      itemTools(el.closest('[data-eitem]')),
    ]);
    update();
    field.focus();
    field.setSelectionRange(field.value.length, field.value.length);
  }

  // Photos are made smaller in the browser before they are kept: at most 1600 px, as JPEG on white
  // (so a logo with a clear background stays white, not black)
  async function shrink(file) {
    let source;
    try {
      source = await createImageBitmap(file);
    } catch {
      source = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = URL.createObjectURL(file);
      });
    }
    const width = source.width || source.naturalWidth;
    const height = source.height || source.naturalHeight;
    const scale = Math.min(1, 1600 / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.86));
  }

  function editPhoto(img) {
    closeBubble(true);
    const input = make('input', { type: 'file', accept: 'image/*', class: 'ed-file' });
    const status = make('p', { class: 'ed-msg' });
    const preview = make('img', { class: 'ed-thumb', src: img.currentSrc || img.src, alt: '' });
    input.addEventListener('change', async () => {
      const file = input.files[0];
      if (!file) return;
      status.textContent = T.photoBusy;
      try {
        const blob = await shrink(file);
        if (!blob) throw new Error('empty');
        const key = `${LANG}|${img.dataset.ei}|${Date.now()}`;
        await putImage(key, blob);
        const op = { k: 'img', id: img.dataset.ei, blob: key, orig: img.dataset.origSrc, where: sectionName(sectionOf(img)) };
        if (img.dataset.nth !== undefined) op.nth = Number(img.dataset.nth);
        closeBubble(false);
        commit(op);
        say(T.saved);
      } catch {
        status.textContent = T.photoBad;
      }
    });
    const changed = img.hasAttribute('data-ed-changed');
    open = { type: 'img', el: img, commit: () => {}, cancel: () => {} };
    showBubble(img, [
      make('div', { class: 'ed-bubble-head' }, [make('strong', { text: T.photoTitle })]),
      preview,
      make('label', { class: 'ed-btn is-primary is-big ed-pick' }, [icon(ICONS.image), make('span', { text: T.photoPick }), input]),
      status,
      make('div', { class: 'ed-row is-tight' }, [
        changed
          ? button(T.photoRestore, 'undo', () => {
              closeBubble(false);
              commit({ k: 'img', id: img.dataset.ei, revert: true });
            }, 'is-plain')
          : null,
        button(T.close, null, () => closeBubble(false), 'is-plain'),
      ]),
      itemTools(img.closest('[data-eitem]')),
    ]);
  }

  // Icons: a grid of the page's own icons
  function editIcon(svg) {
    closeBubble(true);
    const current = svg.querySelector(':scope > use')?.getAttribute('href');
    const choices = [...document.querySelectorAll('svg symbol[id^="i-"]')]
      .map((symbol) => `#${symbol.id}`)
      .filter((href) => !FIXED_ICONS.includes(href) && !['#i-youtube', '#i-facebook', '#i-instagram', '#i-x'].includes(href));
    const choose = (href) => {
      closeBubble(false);
      if (href === current) return;
      const op = { k: 'icon', id: svg.dataset.eic, icon: href, orig: svg.dataset.origIcon, where: sectionName(sectionOf(svg)) };
      if (svg.dataset.nth !== undefined) op.nth = Number(svg.dataset.nth);
      commit(op);
      say(T.saved);
    };
    open = { type: 'icon', el: svg, commit: () => {}, cancel: () => {} };
    showBubble(svg, [
      make('div', { class: 'ed-bubble-head' }, [make('strong', { text: T.iconTitle })]),
      make(
        'div',
        { class: 'ed-icons' },
        choices.map((href) => make('button', { type: 'button', class: `ed-icon-choice${href === current ? ' is-current' : ''}`, 'aria-label': href.slice(3), onclick: () => choose(href) }, [pageIcon(href)])),
      ),
      make('div', { class: 'ed-row is-tight' }, [
        current !== svg.dataset.origIcon ? button(T.iconRestore, 'undo', () => choose(svg.dataset.origIcon), 'is-plain') : null,
        button(T.close, null, () => closeBubble(false), 'is-plain'),
      ]),
    ]);
  }

  // ---------- Notes ----------
  function placePins() {
    const notes = notesNow();
    pins.replaceChildren();
    let number = 0;
    notes.forEach((note) => {
      number += 1;
      const section = byId('data-es', note.sec);
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const pin = make('button', { type: 'button', class: 'ed-pin', title: note.text, onclick: (event) => {
        event.stopPropagation();
        editNote(note, pin);
      } }, [make('span', { text: number })]);
      pin.style.top = `${window.scrollY + rect.top + note.y}px`;
      pin.style.left = `${window.scrollX + rect.left + note.x * rect.width}px`;
      pins.append(pin);
    });
  }

  function editNote(note, anchor) {
    closeBubble(true);
    const field = make('textarea', { class: 'ed-field is-note', rows: 3, maxlength: 600, placeholder: T.notePlaceholder });
    field.value = note.text || '';
    open = {
      type: 'note',
      el: anchor,
      commit: () => {
        const text = field.value.trim();
        if (!text) {
          if (state.ops.some((op) => op.k === 'note' && op.id === note.id)) commit({ k: 'note-del', id: note.id });
          else placePins();
        } else if (text !== note.text) {
          commit({ ...note, k: 'note', text });
          say(T.saved);
        }
      },
      cancel: () => placePins(),
    };
    showBubble(anchor, [
      make('div', { class: 'ed-bubble-head' }, [make('strong', { text: T.noteTitle })]),
      field,
      make('div', { class: 'ed-row is-tight' }, [
        button(T.save, 'check', () => closeBubble(true), 'is-primary'),
        button(T.cancel, null, () => closeBubble(false), 'is-plain'),
        note.text
          ? button(T.noteDelete, 'trash', () => {
              field.value = '';
              closeBubble(true);
            }, 'is-plain')
          : null,
      ]),
    ]);
    field.focus();
  }

  function addNoteAt(event) {
    const target = document.elementFromPoint(event.clientX, event.clientY);
    const section = sectionOf(target) || document.querySelector('main > section');
    const rect = section.getBoundingClientRect();
    const note = {
      k: 'note',
      id: nextId('n'),
      sec: section.dataset.es,
      x: Math.min(0.98, Math.max(0.02, (event.clientX - rect.left) / rect.width)),
      y: event.clientY - rect.top,
      near: norm(target?.closest('[data-et]')?.textContent || '').slice(0, 80),
      where: sectionName(section),
      text: '',
    };
    // Note mode stays on, so several notes can be left one after the other
    const pin = make('span', { class: 'ed-pin is-new' }, [make('span', { text: '+' })]);
    pin.style.top = `${window.scrollY + event.clientY}px`;
    pin.style.left = `${window.scrollX + event.clientX}px`;
    pins.append(pin);
    editNote(note, pin);
  }

  // ---------- Sections and items ----------
  function moveSection(section, dir) {
    const sibling = dir < 0 ? section.previousElementSibling : section.nextElementSibling;
    if (!sibling || !sibling.matches('section[data-es]')) return;
    commit({ k: 'move', id: section.dataset.es, dir });
    section.scrollIntoView({ block: 'start', behavior: 'instant' });
    flash(section);
    showSectionBar(section);
  }
  function hideNow(el, on) {
    const isSection = el.matches('section[data-es]');
    commit({ k: 'hide', id: isSection ? el.dataset.es : el.dataset.eitem, on, where: sectionName(isSection ? el : sectionOf(el)), like: isSection ? undefined : firstWords(el) });
    if (isSection) showSectionBar(el);
  }
  function moveItem(item, dir) {
    const row = siblingsLike(item);
    const at = row.indexOf(item);
    if (at + dir < 0 || at + dir >= row.length) return;
    commit({ k: 'imove', id: item.dataset.eitem, dir, where: sectionName(sectionOf(item)), like: firstWords(item) });
    flash(item);
  }
  function cloneNow(item) {
    const cap = capOf(item);
    if (cap && siblingsLike(item).filter((node) => !node.hasAttribute('data-ed-hidden')).length >= cap[1]) {
      say(T.capReached(cap[1]));
      return;
    }
    const op = { k: 'clone', id: nextId('k'), from: item.dataset.eitem, where: sectionName(sectionOf(item)), like: firstWords(item) };
    commit(op);
    const copy = byId('data-eitem', op.id);
    if (copy.matches('.tab')) selectTab(copy);
    flash(copy);
    say(T.cloned);
  }
  function openPicker(afterSection) {
    const cards = Object.keys(TEMPLATES).map((template) =>
      make('button', { type: 'button', class: `ed-tpl is-${template}`, onclick: () => {
        closeModal();
        const op = { k: 'block', id: nextId('b'), tpl: template, after: afterSection.dataset.es };
        commit(op);
        const added = byId('data-es', op.id);
        added.scrollIntoView({ block: 'start', behavior: 'instant' });
        flash(added);
      } }, [make('span', { class: 'ed-tpl-art', 'aria-hidden': 'true' }, [make('i'), make('i'), make('i')]), make('strong', { text: T.tpl[template] })]),
    );
    openModal(T.pickerTitle, [make('p', { class: 'ed-lead', text: T.pickerIntro }), make('div', { class: 'ed-tpls' }, cards)], { wide: true });
  }

  let barSection = null;
  function showSectionBar(section) {
    barSection = section;
    const hidden = section.hasAttribute('data-ed-hidden');
    const isBlock = section.hasAttribute('data-ed-block');
    secBar.replaceChildren(
      ...[
        make('span', { class: 'ed-secname', text: sectionName(section) }),
        button(T.secUp, 'up', () => moveSection(section, -1), 'is-icon'),
        button(T.secDown, 'down', () => moveSection(section, 1), 'is-icon'),
        button(hidden ? T.secShow : T.secHide, hidden ? 'eye' : 'eyeOff', () => hideNow(section, !hidden)),
        button(T.secAdd, 'plus', () => openPicker(section)),
        isBlock ? button(T.secDelete, 'trash', () => entries().find((entry) => entry.kind === 'block' && entry.el === section)?.remove()) : null,
      ].filter(Boolean),
    );
    secBar.classList.add('is-on');
    placeSectionBar();
  }
  function placeSectionBar() {
    if (!barSection || !secBar.classList.contains('is-on')) return;
    if (!barSection.isConnected) {
      secBar.classList.remove('is-on');
      return;
    }
    const rect = barSection.getBoundingClientRect();
    const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom || 0;
    const top = Math.min(Math.max(rect.top + 12, headerBottom + 10), rect.bottom - secBar.offsetHeight - 12);
    secBar.style.top = `${top}px`;
    if (rect.bottom < headerBottom + 40 || rect.top > window.innerHeight - 60) secBar.classList.remove('is-on');
  }

  let pillItem = null;
  function showItemPill(item) {
    if (pillItem === item && itemPill.classList.contains('is-on')) return placeItemPill();
    pillItem = item;
    itemPill.replaceChildren(...itemActions(item, { compact: true, onDone: () => (pillItem = null) }));
    itemPill.classList.add('is-on');
    placeItemPill();
  }
  function placeItemPill() {
    if (!pillItem) return;
    if (!pillItem.isConnected) {
      itemPill.classList.remove('is-on');
      pillItem = null;
      return;
    }
    const rect = pillItem.getBoundingClientRect();
    itemPill.style.top = `${Math.max(rect.top - itemPill.offsetHeight / 2, 70)}px`;
    const left = RTL ? rect.left - 6 : rect.right - itemPill.offsetWidth + 6;
    itemPill.style.left = `${Math.max(8, Math.min(left, window.innerWidth - itemPill.offsetWidth - 8))}px`;
  }

  // ---------- Pointer and clicks while editing ----------
  const photoAt = (x, y) => document.elementsFromPoint(x, y).find((node) => node.matches?.('img[data-ei]') && !node.closest('.ed-ui'));
  // Controls that keep working while editing, so tabs, filters and menus can still be opened
  const PASS = '.tab, .filter, .has-dropdown > .nav-link, .menu-toggle, .drawer-close, .drawer-backdrop, .strip-btn, .select-button';

  document.addEventListener(
    'click',
    (event) => {
      if (!document.body.classList.contains('ed-on')) return;
      if (event.target.closest('.ed-ui')) return;
      if (mode === 'note') {
        event.preventDefault();
        event.stopPropagation();
        addNoteAt(event);
        return;
      }
      const glyph = event.target.closest('svg[data-eic]');
      if (glyph) {
        event.preventDefault();
        event.stopPropagation();
        editIcon(glyph);
        return;
      }
      const text = event.target.closest('[data-et]');
      const pass = event.target.closest(PASS);
      if (text) {
        event.preventDefault();
        if (!pass) event.stopPropagation();
        editText(text);
        return;
      }
      const img = photoAt(event.clientX, event.clientY);
      if (img) {
        event.preventDefault();
        event.stopPropagation();
        editPhoto(img);
        return;
      }
      if (pass) return;
      // Links never leave the page while editing, and the photo viewer and form stay closed
      if (event.target.closest('a, .photo-btn, form button')) {
        event.preventDefault();
        event.stopPropagation();
      }
      closeBubble(true);
    },
    true,
  );
  document.addEventListener('submit', (event) => document.body.classList.contains('ed-on') && event.preventDefault(), true);
  document.addEventListener('dragstart', (event) => document.body.classList.contains('ed-on') && event.preventDefault());

  // Clicking anywhere outside the box saves it
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (!open || bubble.contains(event.target)) return;
      if (event.target.closest('.ed-overlay')) return;
      closeBubble(true);
    },
    true,
  );

  let frame = 0;
  let lastPoint = null;
  const touch = !window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function track() {
    frame = 0;
    if (!document.body.classList.contains('ed-on') || modal) return;
    if (touch || !lastPoint) {
      // Phones and tablets: the section in the middle of the screen gets the bar
      const middle = document.elementsFromPoint(window.innerWidth / 2, window.innerHeight / 2).find((node) => node.matches?.('main > section'));
      if (middle && middle !== barSection) showSectionBar(middle);
      else placeSectionBar();
      return;
    }
    const [x, y] = lastPoint;
    const under = document.elementFromPoint(x, y);
    if (!under || under.closest('.ed-ui')) return;
    const section = under.closest('main > section');
    if (section && section !== barSection) showSectionBar(section);
    else placeSectionBar();
    const item = under.closest('[data-eitem]');
    if (item && mode === 'text') showItemPill(item);
    else {
      itemPill.classList.remove('is-on');
      pillItem = null;
    }
    const photo = mode === 'text' && !under.closest('[data-et], svg[data-eic]') ? photoAt(x, y) : null;
    if (photo) {
      const rect = photo.getBoundingClientRect();
      photoBadge.style.top = `${rect.top + rect.height / 2}px`;
      photoBadge.style.left = `${rect.left + rect.width / 2}px`;
      photoBadge.classList.add('is-on');
    } else photoBadge.classList.remove('is-on');
  }
  const queue = () => frame || (frame = requestAnimationFrame(track));
  window.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    lastPoint = [event.clientX, event.clientY];
    queue();
  });
  window.addEventListener(
    'scroll',
    () => {
      queue();
      if (open?.el?.isConnected) placeBubble(open.el.getBoundingClientRect());
      placeItemPill();
    },
    { passive: true },
  );
  window.addEventListener('resize', () => {
    placePins();
    queue();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal) closeModal();
  });

  // ---------- Sending ----------
  async function blobToDataUrl(blob) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  }
  const today = () => new Date().toISOString().slice(0, 10);
  const fileName = () => `jcee-changes-${today()}.json`;

  async function buildFile() {
    persist();
    const pages = {};
    const images = {};
    for (const lang of ['ar', 'en']) {
      const saved = lang === LANG ? state : load(lang);
      if (!saved.ops.length) continue;
      pages[lang] = saved;
      const lastImg = new Map();
      saved.ops.forEach((op) => op.k === 'img' && lastImg.set(op.id, op));
      for (const op of lastImg.values()) {
        if (op.revert) continue;
        const blob = await getImage(op.blob);
        if (blob) images[op.blob] = await blobToDataUrl(blob);
      }
    }
    return { app: 'jcee-preview-editor', version: 1, page: 'home', design: 'style2', created: new Date().toISOString(), sendTo: EMAIL, pages, images };
  }

  function counts() {
    const c = { text: 0, img: 0, note: 0, other: 0 };
    entries().forEach((entry) => (c[entry.kind] !== undefined ? (c[entry.kind] += 1) : (c.other += 1)));
    c.other += load(LANG === 'ar' ? 'en' : 'ar').summary.length;
    return c;
  }
  const totalChanges = () => entries().length + load(LANG === 'ar' ? 'en' : 'ar').summary.length;

  let sendUrl = null;
  function openSend() {
    const total = totalChanges();
    if (!total) {
      say(T.nothingToSend);
      return;
    }
    const savedAs = make('div', { class: 'ed-file-done', hidden: true }, [make('span', { text: T.sendStep1Done }), make('b', { class: 'ed-filename' }, [icon(ICONS.file), make('span', { text: fileName() })])]);
    // Step 1 is a real download link, made ready before the click. Building the file takes a moment,
    // and a download started after that wait (not by the click itself) is blocked by some browsers.
    let json = '';
    let file = null;
    const step1Label = make('span', { text: T.sendPreparing });
    const fileDone = () => {
      savedAs.hidden = false;
      step1.classList.add('is-done-step');
      step2.disabled = false;
    };
    const step1 = make('a', { class: 'ed-btn is-primary is-big is-waiting', role: 'button', tabindex: '0', 'aria-disabled': 'true', download: fileName(), onclick: (event) => {
      if (!json) {
        event.preventDefault();
        return;
      }
      fileDone();
    } }, [icon(ICONS.file), step1Label]);
    const shareButton = button(T.shareFile, 'send', async () => {
      try {
        await navigator.share({ files: [file], title: T.mailSubject });
        step2.disabled = false;
      } catch {}
    }, 'is-soft');
    shareButton.hidden = true;
    const copyChanges = button(T.copyChanges, 'copy', async () => {
      try {
        await navigator.clipboard.writeText(json);
      } catch {
        const field = make('textarea', { class: 'ed-offscreen' });
        field.value = json;
        document.body.append(field);
        field.select();
        document.execCommand('copy');
        field.remove();
      }
      step2.disabled = false;
      say(T.changesCopied);
    }, 'is-soft');
    const noFileText = make('p', { class: 'ed-small', text: T.noFileCopyOnly });
    const noFile = make('div', { class: 'ed-nofile', hidden: true }, [noFileText, make('div', { class: 'ed-row is-tight' }, [shareButton, copyChanges])]);
    buildFile()
      .then((data) => {
        json = JSON.stringify(data);
        const blob = new Blob([json], { type: 'application/json' });
        if (sendUrl) URL.revokeObjectURL(sendUrl);
        sendUrl = URL.createObjectURL(blob);
        step1.href = sendUrl;
        step1.removeAttribute('aria-disabled');
        step1.classList.remove('is-waiting');
        step1Label.textContent = `1. ${T.sendStep1}`;
        try {
          file = new File([blob], fileName(), { type: 'application/json' });
          if (navigator.canShare?.({ files: [file] })) {
            shareButton.hidden = false;
            noFileText.textContent = T.noFile;
          }
        } catch {}
        noFile.hidden = false;
      })
      .catch(() => {
        step1Label.textContent = T.sendFailed;
      });
    const step2 = button(`2. ${T.sendStep2}`, 'mail', () => {
      const body = T.mailBody(T.countsLine(counts()));
      window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(T.mailSubject)}&body=${encodeURIComponent(body)}`;
    }, 'is-primary is-big');
    step2.disabled = true;
    const copyButton = button(T.copy, 'copy', async () => {
      try {
        await navigator.clipboard.writeText(EMAIL);
      } catch {
        const field = make('input', { value: EMAIL });
        document.body.append(field);
        field.select();
        document.execCommand('copy');
        field.remove();
      }
      say(T.copied);
    }, 'is-plain');
    openModal(T.sendTitle, [
      make('p', { class: 'ed-lead', text: T.sendIntro(total) }),
      make('div', { class: 'ed-sendstep' }, [step1, savedAs, noFile]),
      make('div', { class: 'ed-sendstep' }, [step2, make('p', { class: 'ed-small', text: T.sendStep2Hint })]),
      make('div', { class: 'ed-nomail' }, [make('p', { class: 'ed-small', text: T.noMail }), make('div', { class: 'ed-row is-tight' }, [make('b', { class: 'ed-email ltr', dir: 'ltr', text: EMAIL }), copyButton])]),
    ]);
  }

  // ---------- Start ----------
  scanPage();
  document.body.append(ui, pins, launcher);
  sync();
  refreshCount();
  setMode('text');
  document.fonts?.ready.then(placePins);
  window.addEventListener('load', placePins);
  setInterval(() => document.body.classList.contains('ed-on') && !open && placePins(), 1200);
  if (!localStorage.getItem(WELCOMED)) setTimeout(openWelcome, 900);
  if (lost.size) persist();
})();
