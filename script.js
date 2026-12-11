/* ==========================================================================
   THE MAGAZINE CO. - E-COMMERCE & INTERACTIVE CUSTOMIZER PLATFORM ENGINE
   ========================================================================== */

// Global State
let currentView = 'landing';
let currentOrder = {
  edition: 'birthday',
  editionName: 'Birthday Edition',
  pages: 20,
  price: 899,
  method: 'assisted', // 'self' or 'assisted'
  title: "Sarah's 21st Keepsake",
  recipient: 'Sarah',
  occasion: '21st Birthday Edition',
  date: 'September 2026',
  dedication: '21 years of memories, laughter, and unforgettable moments. This magazine is dedicated to the person who makes every day brighter.',
  instructions: 'Please use a clean minimalist layout style with warm ivory background tones.',
  coverPhoto: 'ohotos/WhatsApp Image 2026-09-03 at 3.18.08 PM.jpeg',
  page1Photo: 'ohotos/WhatsApp Image 2026-09-03 at 3.18.13 PM.jpeg',
  headline: 'Some Moments Deserve More Than a Message',
  subtitle: 'MORE THAN A GIFT',
  quote: '"Ordinary messages disappear in digital chats. A printed magazine becomes something you can physically hold, return to, and keep forever."',
  body: 'We turn your photographs, written notes, voice notes, and cherished memories into a professionally art-directed editorial publication.',
  userPhotos: []
};

let activeCustomizerSpread = 0;
let cartItems = [];

document.addEventListener('DOMContentLoaded', () => {

  /* --------------------------------------------------------------------------
     1. VIEW NAVIGATION MANAGER
     -------------------------------------------------------------------------- */
  window.showView = function(viewName) {
    currentView = viewName;

    // Toggle active section
    document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));
    
    const targetSection = document.getElementById(
      viewName === 'landing' ? 'viewLanding' :
      viewName === 'assisted' ? 'viewAssistedUpload' :
      viewName === 'customizer' ? 'viewCustomizer' :
      viewName === '3dpreview' ? 'view3DPreview' :
      viewName === 'checkout' ? 'viewCheckout' :
      viewName === 'confirmation' ? 'viewConfirmation' : 'viewLanding'
    );

    if (targetSection) {
      targetSection.classList.add('active');
    }

    // Scroll vs Fixed Body
    if (viewName === 'landing' || viewName === 'assisted' || viewName === 'checkout' || viewName === 'confirmation') {
      document.body.className = 'scrollable';
    } else {
      document.body.className = 'fixed-view';
    }

    // Header Links & Preview Controls Display
    const navLinks = document.getElementById('headerNavLinks');
    const headerPreviewInfo = document.getElementById('headerPreviewInfo');
    const btnContents = document.getElementById('btnContents');
    const btnHeaderCreate = document.getElementById('btnHeaderCreate');

    if (viewName === '3dpreview') {
      if (navLinks) navLinks.style.display = 'none';
      if (headerPreviewInfo) headerPreviewInfo.style.display = 'flex';
      if (btnContents) btnContents.style.display = 'inline-flex';
      if (btnHeaderCreate) btnHeaderCreate.style.display = 'none';
    } else {
      if (navLinks) navLinks.style.display = 'flex';
      if (headerPreviewInfo) headerPreviewInfo.style.display = 'none';
      if (btnContents) btnContents.style.display = 'none';
      if (btnHeaderCreate) btnHeaderCreate.style.display = 'inline-block';
    }

    // Sync Data to DOM
    syncOrderToDOM();
    window.scrollTo(0, 0);
  };

  /* --------------------------------------------------------------------------
     2. WIZARD MODAL (CREATION METHODS & EDITIONS)
     -------------------------------------------------------------------------- */
  window.openWizard = function() {
    document.getElementById('modalWizard').classList.add('active');
  };

  window.closeWizard = function() {
    document.getElementById('modalWizard').classList.remove('active');
  };

  window.startCustomizing = function(editionType) {
    currentOrder.edition = editionType;
    currentOrder.editionName = editionType.charAt(0).toUpperCase() + editionType.slice(1) + ' Edition';
    
    // Highlight pill
    document.querySelectorAll('#editionPillsGrid .pill-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-edition') === editionType);
    });

    updateWizardSummary();
    openWizard();
  };

  window.selectWizardEdition = function(btn, editionType) {
    document.querySelectorAll('#editionPillsGrid .pill-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    currentOrder.edition = editionType;
    currentOrder.editionName = editionType.charAt(0).toUpperCase() + editionType.slice(1) + ' Edition';
    updateWizardSummary();
  };

  window.selectWizardPages = function(box, pages, price) {
    document.querySelectorAll('#pageCountOptions .option-box').forEach(b => b.classList.remove('active'));
    box.classList.add('active');

    currentOrder.pages = pages;
    currentOrder.price = price;
    updateWizardSummary();
  };

  window.openWizardWithPages = function(pages, price) {
    currentOrder.pages = pages;
    currentOrder.price = price;
    
    document.querySelectorAll('#pageCountOptions .option-box').forEach(box => {
      box.classList.toggle('active', parseInt(box.getAttribute('data-pages'), 10) === pages);
    });

    updateWizardSummary();
    openWizard();
  };

  window.selectCreationMethod = function(method) {
    currentOrder.method = method;

    const cardSelf = document.getElementById('methodCardSelf');
    const cardAssisted = document.getElementById('methodCardAssisted');
    const selfDetails = document.getElementById('wizSelfDetailsSection');

    if (cardSelf) cardSelf.classList.toggle('active', method === 'self');
    if (cardAssisted) cardAssisted.classList.toggle('active', method === 'assisted');

    // Show self details form inputs only when designing yourself
    if (selfDetails) {
      selfDetails.style.display = method === 'self' ? 'block' : 'none';
    }

    updateWizardSummary();
  };

  function updateWizardSummary() {
    const summaryEd = document.getElementById('wizSummaryEdition');
    const summaryPrice = document.getElementById('wizSummaryPrice');
    const btnNext = document.getElementById('btnWizardNext');

    const methodText = currentOrder.method === 'assisted' ? 'Assisted Design' : 'Self-Design';

    if (summaryEd) summaryEd.textContent = `${currentOrder.editionName} (${currentOrder.pages} Pages • ${methodText})`;
    if (summaryPrice) summaryPrice.textContent = `Total: ₹${currentOrder.price}`;
    
    if (btnNext) {
      btnNext.textContent = currentOrder.method === 'assisted' ? 'CONTINUE TO UPLOAD DETAILS →' : 'CONTINUE TO MAGAZINE EDITOR →';
    }
  }

  window.proceedFromWizard = function() {
    closeWizard();

    if (currentOrder.method === 'assisted') {
      showView('assisted');
    } else {
      // Self-Design: Read Form Inputs
      const titleVal = document.getElementById('wizInputTitle').value.trim();
      const recipientVal = document.getElementById('wizInputRecipient').value.trim();
      const occasionVal = document.getElementById('wizInputOccasion').value.trim();
      const dateVal = document.getElementById('wizInputDate').value.trim();
      const dedicationVal = document.getElementById('wizInputDedication').value.trim();

      if (titleVal) currentOrder.title = titleVal;
      if (recipientVal) currentOrder.recipient = recipientVal;
      if (occasionVal) currentOrder.occasion = occasionVal;
      if (dateVal) currentOrder.date = dateVal;
      if (dedicationVal) currentOrder.dedication = dedicationVal;

      showView('customizer');
    }
  };

  /* --------------------------------------------------------------------------
     3. ASSISTED DESIGN PATH (PATH 2: LET US DESIGN IT)
     -------------------------------------------------------------------------- */
  window.handleAssistedUpload = function(event) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const grid = document.getElementById('assistedPhotosGrid');

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imgUrl = e.target.result;
        currentOrder.userPhotos.push(imgUrl);

        // Add thumbnail box
        const thumb = document.createElement('div');
        thumb.className = 'ast-photo-thumb';
        thumb.innerHTML = `
          <img src="${imgUrl}" alt="Uploaded Photo">
          <span class="remove-photo" onclick="this.parentElement.remove(); updateAssistedPhotoCount();">✕</span>
        `;
        grid.appendChild(thumb);
        updateAssistedPhotoCount();
      };
      reader.readAsDataURL(file);
    });
  };

  window.updateAssistedPhotoCount = function() {
    const thumbs = document.querySelectorAll('#assistedPhotosGrid .ast-photo-thumb');
    const countSpan = document.getElementById('astSumPhotoCount');
    if (countSpan) countSpan.textContent = `${thumbs.length} Photos`;
  };

  window.proceedAssistedToOrder = function() {
    const recVal = document.getElementById('astRecipient').value.trim() || 'Sarah';
    const titleVal = document.getElementById('astTitle').value.trim() || "Sarah's 21st Keepsake";
    const occasionVal = document.getElementById('astOccasion').value.trim() || 'Birthday Edition';
    const msgVal = document.getElementById('astMessage').value.trim() || '21 years of memories...';
    const instVal = document.getElementById('astInstructions').value.trim() || '';

    currentOrder.recipient = recVal;
    currentOrder.title = titleVal;
    currentOrder.occasion = occasionVal;
    currentOrder.dedication = msgVal;
    currentOrder.instructions = instVal;

    addCustomizedToCart();
  };

  /* --------------------------------------------------------------------------
     4. EDITOR CUSTOMIZER (PATH 1: SELF-DESIGN EDITOR)
     -------------------------------------------------------------------------- */
  window.switchEditorTab = function(tabId) {
    document.querySelectorAll('.sidebar-tab-nav .tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.sidebar-tab-contents .tab-content').forEach(c => c.classList.remove('active'));

    const activeBtn = Array.from(document.querySelectorAll('.sidebar-tab-nav .tab-btn')).find(b => b.textContent.toLowerCase().includes(tabId));
    if (activeBtn) activeBtn.classList.add('active');

    const targetTab = document.getElementById(tabId === 'photos' ? 'tabPhotos' : tabId === 'text' ? 'tabText' : tabId === 'pages' ? 'tabPages' : 'tabLayouts');
    if (targetTab) targetTab.classList.add('active');
  };

  window.handlePhotoUpload = function(event) {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imgUrl = e.target.result;
        currentOrder.userPhotos.unshift(imgUrl);

        // Prepend photo item to grid
        const grid = document.getElementById('photoLibraryGrid');
        const item = document.createElement('div');
        item.className = 'library-photo-item active';
        item.onclick = function() { selectLibraryPhoto(this, imgUrl); };
        item.innerHTML = `<img src="${imgUrl}" alt="Uploaded Photo">`;
        grid.prepend(item);

        selectLibraryPhoto(item, imgUrl);
        
        const countSpan = document.getElementById('photoCountNum');
        if (countSpan) countSpan.textContent = 8 + currentOrder.userPhotos.length;
      };
      reader.readAsDataURL(file);
    });
  };

  window.selectLibraryPhoto = function(el, imgSrc) {
    document.querySelectorAll('#photoLibraryGrid .library-photo-item').forEach(i => i.classList.remove('active'));
    if (el) el.classList.add('active');

    if (activeCustomizerSpread === 0) {
      currentOrder.coverPhoto = imgSrc;
    } else {
      currentOrder.page1Photo = imgSrc;
    }

    syncOrderToDOM();
  };

  window.openPhotoPickerForSlot = function(slotName) {
    switchEditorTab('photos');
  };

  window.updateLiveSpreadText = function() {
    const titleVal = document.getElementById('edTextTitle').value;
    const subVal = document.getElementById('edTextSubtitle').value;
    const bodyVal = document.getElementById('edTextBody').value;
    const quoteVal = document.getElementById('edTextQuote').value;

    if (titleVal !== undefined) currentOrder.headline = titleVal;
    if (subVal !== undefined) currentOrder.subtitle = subVal;
    if (bodyVal !== undefined) currentOrder.body = bodyVal;
    if (quoteVal !== undefined) currentOrder.quote = quoteVal;

    syncOrderToDOM();
  };

  window.switchCustomizerSpread = function(index) {
    activeCustomizerSpread = index;
    
    document.querySelectorAll('#spreadsThumbsGrid .spread-thumb-item').forEach((item, i) => {
      item.classList.toggle('active', i === index);
    });

    const label = document.getElementById('canvasSpreadLabel');
    const counter = document.getElementById('spreadCounterText');
    
    if (label) label.textContent = index === 0 ? 'COVER PAGE' : `SPREAD 0${index}`;
    if (counter) counter.textContent = `Spread ${index + 1} of 6`;

    const leftHeaderNum = document.getElementById('canvasPageLeftNum');
    const rightHeaderNum = document.getElementById('canvasPageRightNum');
    
    if (leftHeaderNum) leftHeaderNum.textContent = index === 0 ? 'COVER' : `0${index * 2 - 1}`;
    if (rightHeaderNum) rightHeaderNum.textContent = index === 0 ? '01' : `0${index * 2}`;
  };

  window.prevCustomizerSpread = function() {
    if (activeCustomizerSpread > 0) {
      switchCustomizerSpread(activeCustomizerSpread - 1);
    }
  };

  window.nextCustomizerSpread = function() {
    if (activeCustomizerSpread < 5) {
      switchCustomizerSpread(activeCustomizerSpread + 1);
    }
  };

  /* --------------------------------------------------------------------------
     5. DATA SYNC (ORDER -> CANVAS, ASSISTED & 3D BOOK)
     -------------------------------------------------------------------------- */
  function syncOrderToDOM() {
    // Assisted Summary Box Sync
    const astEd = document.getElementById('astSumEdition');
    const astPg = document.getElementById('astSumPages');
    const astRec = document.getElementById('astSumRecipient');
    const astPrice = document.getElementById('astSumPrice');

    if (astEd) astEd.textContent = currentOrder.editionName;
    if (astPg) astPg.textContent = `${currentOrder.pages} Pages`;
    if (astRec) astRec.textContent = currentOrder.recipient;
    if (astPrice) astPrice.textContent = `₹${currentOrder.price}`;

    // Editor Header
    const edTitle = document.getElementById('editorMagazineTitle');
    if (edTitle) edTitle.textContent = `${currentOrder.title} — ${currentOrder.editionName}`;

    // Price Badges
    const p1 = document.getElementById('customizerCartPrice');
    const p2 = document.getElementById('previewCartPrice');
    if (p1) p1.textContent = `₹${currentOrder.price}`;
    if (p2) p2.textContent = `₹${currentOrder.price}`;

    // Canvas Elements
    const cCoverImg = document.getElementById('canvasCoverImg');
    const cCoverTitle = document.getElementById('canvasCoverTitle');
    const cCoverSub = document.getElementById('canvasCoverSub');
    const cPage1Img = document.getElementById('canvasPage1Img');
    const cRightTitle = document.getElementById('canvasRightTitle');
    const cRightSub = document.getElementById('canvasRightSub');
    const cRightQuote = document.getElementById('canvasRightQuote');

    if (cCoverImg) cCoverImg.src = currentOrder.coverPhoto;
    if (cCoverTitle) cCoverTitle.innerHTML = `${currentOrder.title} <span>In a Magazine.</span>`;
    if (cCoverSub) cCoverSub.textContent = `A keepsake, printed for ${currentOrder.recipient}.`;
    if (cPage1Img) cPage1Img.src = currentOrder.page1Photo;
    if (cRightTitle) cRightTitle.innerHTML = currentOrder.headline;
    if (cRightSub) cRightSub.textContent = currentOrder.subtitle;
    if (cRightQuote) cRightQuote.textContent = currentOrder.quote;

    // 3D Book Elements
    const bCoverImg = document.getElementById('book3DCoverImg');
    const bCoverTitle = document.getElementById('book3DCoverTitle');
    const bCoverSub = document.getElementById('book3DCoverSub');
    const bPage1Title = document.getElementById('book3DPage1Title');
    const bPage1Sub = document.getElementById('book3DPage1Sub');
    const bPage1Quote = document.getElementById('book3DPage1Quote');
    const bPage2Img = document.getElementById('book3DPage2Img');
    const bPage2Body = document.getElementById('book3DPage2Body');

    if (bCoverImg) bCoverImg.src = currentOrder.coverPhoto;
    if (bCoverTitle) bCoverTitle.innerHTML = `${currentOrder.title} <span>In a Magazine.</span>`;
    if (bCoverSub) bCoverSub.textContent = `A keepsake, printed for ${currentOrder.recipient}.`;
    if (bPage1Title) bPage1Title.innerHTML = currentOrder.headline;
    if (bPage1Sub) bPage1Sub.textContent = currentOrder.subtitle;
    if (bPage1Quote) bPage1Quote.textContent = currentOrder.quote;
    if (bPage2Img) bPage2Img.src = currentOrder.page1Photo;
    if (bPage2Body) bPage2Body.textContent = currentOrder.body;
  }

  /* --------------------------------------------------------------------------
     6. CART & CHECKOUT ENGINE
     -------------------------------------------------------------------------- */
  window.addCustomizedToCart = function() {
    cartItems = [{ ...currentOrder }];
    
    // Update Badges
    const b1 = document.getElementById('cartBadgeCount');
    const b2 = document.getElementById('cartItemCountText');
    if (b1) b1.textContent = cartItems.length;
    if (b2) b2.textContent = cartItems.length;

    // Update Drawer UI
    const cartImg = document.getElementById('cartItemImg');
    const cartEd = document.getElementById('cartItemEdition');
    const cartTitle = document.getElementById('cartItemTitle');
    const cartMeta = document.getElementById('cartItemMeta');
    const cartMethod = document.getElementById('cartItemMethod');
    const cartPrice = document.getElementById('cartItemPrice');
    const cartSubtotal = document.getElementById('cartSubtotal');
    const cartTotal = document.getElementById('cartTotal');

    const methodLabel = currentOrder.method === 'assisted' ? 'Designed by The Magazine Co.' : 'Self-Designed in Editor';

    if (cartImg) cartImg.src = currentOrder.coverPhoto;
    if (cartEd) cartEd.textContent = currentOrder.editionName.toUpperCase();
    if (cartTitle) cartTitle.textContent = `${currentOrder.title} Keepsake`;
    if (cartMeta) cartMeta.textContent = `${currentOrder.pages} Pages • Recipient: ${currentOrder.recipient}`;
    if (cartMethod) cartMethod.textContent = methodLabel;
    if (cartPrice) cartPrice.textContent = `₹${currentOrder.price}`;
    if (cartSubtotal) cartSubtotal.textContent = `₹${currentOrder.price}`;
    if (cartTotal) cartTotal.textContent = `₹${currentOrder.price}`;

    // Update Checkout UI Preview
    const chkImg = document.getElementById('chkItemImg');
    const chkTitle = document.getElementById('chkItemTitle');
    const chkMeta = document.getElementById('chkItemMeta');
    const chkMethodText = document.getElementById('chkItemMethodText');
    const chkPrice = document.getElementById('chkItemPrice');
    const chkSub = document.getElementById('chkSubtotal');
    const chkTot = document.getElementById('chkTotal');
    const btnPlace = document.getElementById('btnPlaceOrder');

    if (chkImg) chkImg.src = currentOrder.coverPhoto;
    if (chkTitle) chkTitle.textContent = `${currentOrder.title} Keepsake`;
    if (chkMeta) chkMeta.textContent = `${currentOrder.editionName} • ${currentOrder.pages} Pages`;
    if (chkMethodText) chkMethodText.textContent = methodLabel;
    if (chkPrice) chkPrice.textContent = `₹${currentOrder.price}`;
    if (chkSub) chkSub.textContent = `₹${currentOrder.price}`;
    if (chkTot) chkTot.textContent = `₹${currentOrder.price}`;
    if (btnPlace) btnPlace.textContent = `PLACE DEMO ORDER (₹${currentOrder.price})`;

    openCartDrawer();
  };

  window.editCartItem = function() {
    closeCartDrawer();
    if (currentOrder.method === 'assisted') {
      showView('assisted');
    } else {
      showView('customizer');
    }
  };

  const btnCartHeader = document.getElementById('btnCartHeader');
  if (btnCartHeader) {
    btnCartHeader.addEventListener('click', () => {
      if (cartItems.length === 0) addCustomizedToCart();
      else openCartDrawer();
    });
  }

  function openCartDrawer() {
    document.getElementById('cartDrawer').classList.add('active');
  }

  window.closeCartDrawer = function() {
    document.getElementById('cartDrawer').classList.remove('active');
  };

  window.processDemoOrder = function() {
    const address = document.getElementById('chkAddress').value || 'Flat 402, Sunshine Apartments, Bandra West';
    const city = document.getElementById('chkCity').value || 'Mumbai';
    const state = document.getElementById('chkState').value || 'Maharashtra';
    const pin = document.getElementById('chkPin').value || '400050';

    const orderId = `#MAG-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const cId = document.getElementById('confirmOrderId');
    const cTitle = document.getElementById('confirmTitle');
    const cPages = document.getElementById('confirmPages');
    const cMethod = document.getElementById('confirmMethod');
    const cPhotoCount = document.getElementById('confirmPhotoCount');
    const cAddress = document.getElementById('confirmAddress');
    const cTotal = document.getElementById('confirmTotal');
    const cHeading = document.getElementById('confirmHeading');
    const cSubtext = document.getElementById('confirmSubtext');
    const btnConfirmPrimary = document.getElementById('btnConfirmPrimary');

    const isAssisted = currentOrder.method === 'assisted';
    const photoCount = isAssisted ? document.querySelectorAll('#assistedPhotosGrid .ast-photo-thumb').length : 8;

    if (cId) cId.textContent = orderId;
    if (cTitle) cTitle.textContent = `${currentOrder.title} Keepsake`;
    if (cPages) cPages.textContent = `${currentOrder.editionName} (${currentOrder.pages} Pages)`;
    if (cMethod) cMethod.textContent = isAssisted ? 'Designed by The Magazine Co.' : 'Self-Designed in Online Editor';
    if (cPhotoCount) cPhotoCount.textContent = `${photoCount} Photos Submitted`;
    if (cAddress) cAddress.textContent = `${address}, ${city}, ${state} ${pin}`;
    if (cTotal) cTotal.textContent = `₹${currentOrder.price} (Demo Order)`;

    // Flow B (Assisted) vs Flow A (Self-Designed) Confirmation Screen Messaging
    if (isAssisted) {
      if (cHeading) cHeading.textContent = 'YOUR STORY IS IN OUR HANDS.';
      if (cSubtext) cSubtext.innerHTML = 'Thank you. We have received your photos and magazine details.<br>Next, our design team will create your personalized magazine and share a preview with you for approval.';
      if (btnConfirmPrimary) {
        btnConfirmPrimary.textContent = "WE'LL CONTACT YOU WITH YOUR PREVIEW";
        btnConfirmPrimary.onclick = function() { alert("Our design team will reach out via WhatsApp / Email within 24 hours with your complete magazine proof!"); };
      }
    } else {
      if (cHeading) cHeading.textContent = 'Your Story Is Being Made.';
      if (cSubtext) cSubtext.innerHTML = 'Thank you for creating your magazine with <strong>The Magazine Co.</strong> We have received your order and our editorial design team is proofing your pages for high-grade print manufacturing.';
      if (btnConfirmPrimary) {
        btnConfirmPrimary.textContent = 'VIEW YOUR 3D MAGAZINE PREVIEW';
        btnConfirmPrimary.onclick = function() { showView('3dpreview'); };
      }
    }

    showView('confirmation');
  };


  /* --------------------------------------------------------------------------
     7. REALISTIC 3D PAGE PHYSICS ENGINE & AUDIO SYNTHESIS
     -------------------------------------------------------------------------- */
  const bookWrapper = document.getElementById('bookWrapper');
  const sheets = Array.from(document.querySelectorAll('.book-sheet'));
  const spreadIndicator = document.getElementById('spreadIndicator');
  const contentsModal = document.getElementById('contentsModal');
  const btnContents = document.getElementById('btnContents');
  const btn3DContents = document.getElementById('btn3DContents');
  const btnCloseModal = document.getElementById('btnCloseModal');
  const contentsItems = document.querySelectorAll('.contents-item');
  const btnOpenBook = document.getElementById('btnOpenBook');
  const dragHint = document.getElementById('dragHint');

  let currentSpread = 0;
  const maxSpread = sheets.length;
  let isDragging = false;
  let dragSheetIndex = -1;
  let dragDirection = 'forward';
  let startX = 0;
  let currentAngle = 0;
  let animationFrameId = null;

  const spreadLabels = [
    'COVER',
    'SPREAD 01–02',
    'SPREAD 03–04',
    'SPREAD 05–06',
    'SPREAD 07–08',
    'SPREAD 09–10',
    'BACK COVER'
  ];

  // Web Audio Rustle Sound Synthesizer
  let audioCtx = null;
  function initAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  function playPaperSound() {
    try {
      initAudio();
      if (!audioCtx || audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      const bufferSize = audioCtx.sampleRate * 0.15;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, audioCtx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(120, audioCtx.currentTime + 0.15);

      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      noise.start();
    } catch (e) {}
  }

  function updateSheetStates(animate = true) {
    sheets.forEach((sheet, idx) => {
      sheet.style.transition = animate ? 'transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)' : 'none';
      const shadow = sheet.querySelector('.cast-shadow');

      if (idx < currentSpread) {
        sheet.style.transform = 'rotateY(-180deg)';
        sheet.style.zIndex = idx + 1;
        if (shadow) shadow.style.opacity = '0';
      } else if (idx === currentSpread) {
        sheet.style.transform = 'rotateY(0deg)';
        sheet.style.zIndex = maxSpread + 10;
        if (shadow) shadow.style.opacity = '0';
      } else {
        sheet.style.transform = 'rotateY(0deg)';
        sheet.style.zIndex = maxSpread - idx;
        if (shadow) shadow.style.opacity = '0';
      }
    });

    if (spreadIndicator) {
      spreadIndicator.innerHTML = `LOCATION: <span>${spreadLabels[currentSpread] || 'COVER'}</span>`;
    }

    if (currentSpread > 0 && dragHint) {
      dragHint.style.opacity = '0';
    }
  }

  function onPointerDown(e) {
    if (currentView !== '3dpreview') return;
    if (contentsModal && contentsModal.classList.contains('active')) return;
    initAudio();

    const rect = bookWrapper.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const bookWidth = rect.width;
    const halfWidth = bookWidth / 2;

    if (clickX > halfWidth && currentSpread < maxSpread) {
      isDragging = true;
      dragDirection = 'forward';
      dragSheetIndex = currentSpread;
      startX = e.clientX;
      currentAngle = 0;
      sheets[dragSheetIndex].style.transition = 'none';
      sheets[dragSheetIndex].style.zIndex = 100;
    } else if (clickX <= halfWidth && currentSpread > 0) {
      isDragging = true;
      dragDirection = 'backward';
      dragSheetIndex = currentSpread - 1;
      startX = e.clientX;
      currentAngle = -180;
      sheets[dragSheetIndex].style.transition = 'none';
      sheets[dragSheetIndex].style.zIndex = 100;
    }

    if (isDragging) {
      document.addEventListener('pointermove', onPointerMove);
      document.addEventListener('pointerup', onPointerUp);
      document.addEventListener('pointercancel', onPointerUp);
    }
  }

  function onPointerMove(e) {
    if (!isDragging || dragSheetIndex < 0) return;

    const sheetWidth = bookWrapper.getBoundingClientRect().width / 2;
    const deltaX = e.clientX - startX;

    if (dragDirection === 'forward') {
      const fraction = Math.min(Math.max(deltaX / sheetWidth, -1), 0);
      currentAngle = fraction * 180;
    } else {
      const fraction = Math.min(Math.max(deltaX / sheetWidth, 0), 1);
      currentAngle = -180 + fraction * 180;
    }

    if (!animationFrameId) {
      animationFrameId = requestAnimationFrame(() => {
        const sheet = sheets[dragSheetIndex];
        if (sheet) {
          sheet.style.transform = `rotateY(${currentAngle}deg)`;
          const shadow = sheet.querySelector('.cast-shadow');
          if (shadow) {
            const shadowIntensity = Math.abs(Math.sin((currentAngle * Math.PI) / 180)) * 0.5;
            shadow.style.opacity = shadowIntensity.toFixed(2);
          }
        }
        animationFrameId = null;
      });
    }
  }

  function onPointerUp(e) {
    if (!isDragging) return;
    isDragging = false;

    document.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerup', onPointerUp);
    document.removeEventListener('pointercancel', onPointerUp);

    const sheet = sheets[dragSheetIndex];
    if (!sheet) return;

    sheet.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';

    if (dragDirection === 'forward') {
      if (currentAngle < -75) {
        currentSpread = Math.min(currentSpread + 1, maxSpread);
        playPaperSound();
      }
    } else {
      if (currentAngle > -105) {
        currentSpread = Math.max(currentSpread - 1, 0);
        playPaperSound();
      }
    }

    updateSheetStates(true);
    dragSheetIndex = -1;
  }

  function goToSpread(index) {
    if (index >= 0 && index <= maxSpread) {
      currentSpread = index;
      playPaperSound();
      updateSheetStates(true);
    }
  }

  if (btnOpenBook) {
    btnOpenBook.addEventListener('click', (e) => {
      e.stopPropagation();
      goToSpread(1);
    });
  }

  if (btnContents) {
    btnContents.addEventListener('click', () => contentsModal.classList.add('active'));
  }
  if (btn3DContents) {
    btn3DContents.addEventListener('click', () => contentsModal.classList.add('active'));
  }
  if (btnCloseModal) {
    btnCloseModal.addEventListener('click', () => contentsModal.classList.remove('active'));
  }

  contentsItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const spreadTarget = parseInt(item.getAttribute('data-spread'), 10);
      if (!isNaN(spreadTarget)) {
        goToSpread(spreadTarget);
        contentsModal.classList.remove('active');
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (currentView !== '3dpreview') return;
    if (contentsModal && contentsModal.classList.contains('active')) {
      if (e.key === 'Escape') contentsModal.classList.remove('active');
      return;
    }

    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault();
      if (currentSpread < maxSpread) goToSpread(currentSpread + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      if (currentSpread > 0) goToSpread(currentSpread - 1);
    }
  });

  if (bookWrapper) {
    bookWrapper.addEventListener('pointerdown', onPointerDown);
  }

  // Initialize
  updateSheetStates(false);
  showView('landing');
});
