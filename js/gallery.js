/* ==========================================================================
   ギャラリー・タブ・キャラクター切替・モーダル制御（js/gallery.js）
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // モーダル用の状態管理
  window.galleryModalState = {
    images: [],
    currentIndex: 0
  };

  initImageModal();

  // Charactersページの場合の初期化
  if (document.getElementById("js-char-list")) {
    initCharactersPage();
  }

// Worksページの場合の初期化
  if (document.getElementById("js-works-tabs")) {
    initWorksPage();
  }
});

/**
 * Charactersページの初期化と描画
 */
function initCharactersPage() {
  const characters = SITE_DATA.characters || [];
  if (characters.length === 0) return;

  let currentCharIndex = 0;
  let currentTabIndex = 0;

  const charListEl = document.getElementById("js-char-list");
  const prevBtn = document.getElementById("js-char-prev");
  const nextBtn = document.getElementById("js-char-next");

  // 1. キャラクター選択アイコン列の描画
  function renderCharacterIcons() {
    charListEl.innerHTML = "";
    characters.forEach((char, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `char-icon-btn ${index === currentCharIndex ? "is-active" : ""}`;
      btn.setAttribute("aria-label", `${char.name}を選択`);
      btn.innerHTML = `<img src="${char.icon}" alt="${char.name}">`;

      btn.addEventListener("click", () => {
        currentCharIndex = index;
        currentTabIndex = 0; // キャラ切り替え時は1つ目のタブに戻す
        renderCharacterIcons();
        renderTabsAndBody();
      });

      charListEl.appendChild(btn);
    });

    // アイコン列が画面幅を超えているかチェックして左右矢印（◁ ▷）を出し分け
    checkCharOverflow();
  }

  // 2. アイコン列の溢れ判定（画面幅を超えたときのみ ◁ ▷ を表示）
  function checkCharOverflow() {
    if (!prevBtn || !nextBtn) return;
    const isOverflowing = charListEl.scrollWidth > charListEl.clientWidth + 2;
    prevBtn.classList.toggle("is-visible", isOverflowing);
    nextBtn.classList.toggle("is-visible", isOverflowing);
  }

  // 左右三角ボタンのスクロール動作
  if (prevBtn && nextBtn) {
    prevBtn.addEventListener("click", () => {
      charListEl.scrollBy({ left: -140, behavior: "smooth" });
    });
    nextBtn.addEventListener("click", () => {
      charListEl.scrollBy({ left: 140, behavior: "smooth" });
    });
    window.addEventListener("resize", checkCharOverflow);
  }

    // 3. 選択中キャラクターのタブとフォルダ内コンテンツを描画
  function renderTabsAndBody() {
    const character = characters[currentCharIndex];
    const tabs = (character.tabs || []).slice(0, 4); // 最大4つまで制限
    const tabsContainer = document.getElementById("js-folder-tabs");
    const bodyContainer = document.getElementById("js-folder-body");

    tabsContainer.innerHTML = "";
    tabs.forEach((tab, index) => {
      const tabBtn = document.createElement("button");
      tabBtn.type = "button";
      tabBtn.role = "tab";
      tabBtn.className = `folder-tab hover-underline ${index === currentTabIndex ? "is-active" : ""}`;
      tabBtn.textContent = tab.label;

      tabBtn.addEventListener("click", () => {
        currentTabIndex = index;
        renderTabsAndBody();
      });

      tabsContainer.appendChild(tabBtn);
    });

    const activeTab = tabs[currentTabIndex];
    if (!activeTab) {
      bodyContainer.innerHTML = "";
      return;
    }

    // タブの種類によって中身を出し分け
    if (activeTab.type === "profile") {
      bodyContainer.innerHTML = `
        <div class="profile-panel" id="js-profile-panel">
          <!-- テキストエリア -->
          <div class="profile-panel__text-area">
            <h2 class="profile-panel__name">${character.name}</h2>
            <p class="profile-panel__subname">${character.subname}</p>
            <p class="profile-panel__desc">${character.description}</p>
          </div>

          <!-- 星装飾 -->
          <img src="${character.star}" alt="" class="profile-panel__stars" aria-hidden="true">

          <!-- 立ち絵 -->
          <img src="${character.fullImage}" alt="${character.name}" class="profile-panel__char-img">
        </div>
      `;

      // サイズ調整
      const profilePanel = document.getElementById("js-profile-panel");
      const adjustProfileHeight = () => {
        const bodyWidth = bodyContainer.clientWidth;
        if (bodyWidth > 0 && profilePanel) {
          profilePanel.style.height = `${bodyWidth - 26}px`;
        }
      };

      adjustProfileHeight();
      window.addEventListener("resize", adjustProfileHeight);
    } else {
      renderGridContent(bodyContainer, activeTab.images || []);
    }
  }

  renderCharacterIcons();
  renderTabsAndBody();
}

/**
 * 3列グリッド＋レトロOS風カスタムスクロールバーの共通描画関数
 * （Charactersページ・Worksページ共通で使用）
 */
function renderGridContent(container, images) {
  container.innerHTML = `
    <div class="grid-scroll-container">
      <div class="grid-scroll-area">
        <div class="gallery-grid"></div>
      </div>
      <div class="custom-scrollbar" aria-hidden="true">
        <button type="button" class="custom-scrollbar__btn custom-scrollbar__btn--up">
          <img src="images/common/icon_up_lime.png" alt="">
        </button>
        <div class="custom-scrollbar__track">
          <div class="custom-scrollbar__thumb"></div>
        </div>
        <button type="button" class="custom-scrollbar__btn custom-scrollbar__btn--down">
          <img src="images/common/icon_down_lime.png" alt="">
        </button>
      </div>
    </div>
  `;


  const gridEl = container.querySelector(".gallery-grid");

  // イラストがある分だけ左上から配置（9枚以下の場合、空枠は描画せず白背景のまま）
  images.forEach((imgData, idx) => {
    const itemBtn = document.createElement("button");
    itemBtn.type = "button";
    itemBtn.className = "gallery-grid__item";
    itemBtn.setAttribute("aria-label", `${imgData.alt || "イラスト"}を拡大表示`);
    itemBtn.innerHTML = `<img src="${imgData.src}" alt="${imgData.alt || ""}">`;

    itemBtn.addEventListener("click", () => {
      openImageModal(images, idx);
    });

    gridEl.appendChild(itemBtn);
  });

  // カスタムスクロールバーを再初期化
  if (typeof initCustomScrollbars === "function") {
    initCustomScrollbars();
  }
}

/**
 * 画像拡大モーダルの制御（◁ ▷ ）
 */
function initImageModal() {
  const modal = document.getElementById("js-image-modal");
  const overlay = document.getElementById("js-modal-overlay");
  const closeBtn = document.getElementById("js-modal-close");
  const prevBtn = document.getElementById("js-modal-prev");
  const nextBtn = document.getElementById("js-modal-next");

  if (!modal) return;

  const closeModal = () => modal.classList.remove("is-open");

  // closeBtn.addEventListener("click", closeModal);
  // overlay.addEventListener("click", closeModal);
  if (overlay) {
    overlay.addEventListener("click", closeModal);
  }

  prevBtn.addEventListener("click", () => {
    const { images, currentIndex } = window.galleryModalState;
    if (images.length === 0) return;
    window.galleryModalState.currentIndex = (currentIndex - 1 + images.length) % images.length;
    updateModalImage();
  });

  nextBtn.addEventListener("click", () => {
    const { images, currentIndex } = window.galleryModalState;
    if (images.length === 0) return;
    window.galleryModalState.currentIndex = (currentIndex + 1) % images.length;
    updateModalImage();
  });
}

function openImageModal(images, index) {
  const modal = document.getElementById("js-image-modal");
  if (!modal) return;
  window.galleryModalState.images = images;
  window.galleryModalState.currentIndex = index;
  updateModalImage();
  modal.classList.add("is-open");
}

function updateModalImage() {
  const modalImg = document.getElementById("js-modal-img");
  const { images, currentIndex } = window.galleryModalState;
  const current = images[currentIndex];
  if (modalImg && current) {
    modalImg.src = current.src;
    modalImg.alt = current.alt || "";
  }
}

function renderGridContent(container, images) {
  container.innerHTML = `
    <div class="grid-scroll-container">
      <div class="grid-scroll-area">
        <div class="gallery-grid"></div>
      </div>
      <div class="custom-scrollbar" aria-hidden="true">
        <button type="button" class="custom-scrollbar__btn custom-scrollbar__btn--up">
          <img src="images/common/icon_up_lime.png" alt="">
        </button>
        <div class="custom-scrollbar__track">
          <div class="custom-scrollbar__thumb"></div>
        </div>
        <button type="button" class="custom-scrollbar__btn custom-scrollbar__btn--down">
          <img src="images/common/icon_down_lime.png" alt="">
        </button>
      </div>
    </div>
  `;

  const scrollContainer = container.querySelector(".grid-scroll-container");
  const gridEl = container.querySelector(".gallery-grid");

  // 3×3の正方形9枚がちょうど収まる高さを自動計算して設定
  const adjustGridHeight = () => {
    const gridWidth = gridEl.clientWidth;
    if (gridWidth > 0) {
      // グリッド幅と同じ高さにすることで、縦にも正方形が3つちょうど収まる（上下padding 20pxを加算）
      scrollContainer.style.height = `${gridWidth + 20}px`;
    }
  };

  // イラストがある分だけ左上から配置（9枚以下の場合、空枠は描画せず白背景のまま）
  images.forEach((imgData, idx) => {
    const itemBtn = document.createElement("button");
    itemBtn.type = "button";
    itemBtn.className = "gallery-grid__item";
    itemBtn.setAttribute("aria-label", `${imgData.alt || "イラスト"}を拡大表示`);
    itemBtn.innerHTML = `<img src="${imgData.src}" alt="${imgData.alt || ""}">`;

    itemBtn.addEventListener("click", () => {
      openImageModal(images, idx);
    });

    gridEl.appendChild(itemBtn);
  });

  adjustGridHeight();
  window.addEventListener("resize", adjustGridHeight);

  // カスタムスクロールバーを再初期化
  if (typeof initCustomScrollbars === "function") {
    initCustomScrollbars();
  }
}

/**
 * Worksページの初期化と描画（最大4タブ・3×3グリッド・モーダル連動）
 */
function initWorksPage() {
  const worksTabs = (SITE_DATA.works || []).slice(0, 4); // 最大4つまで制限
  if (worksTabs.length === 0) return;

  let currentTabIndex = 0;
  const tabsContainer = document.getElementById("js-works-tabs");
  const bodyContainer = document.getElementById("js-works-body");

  function renderWorksTabsAndBody() {
    tabsContainer.innerHTML = "";

    worksTabs.forEach((tab, index) => {
      const tabBtn = document.createElement("button");
      tabBtn.type = "button";
      tabBtn.role = "tab";
      tabBtn.className = `folder-tab hover-underline ${index === currentTabIndex ? "is-active" : ""}`;
      tabBtn.textContent = tab.label;

      tabBtn.addEventListener("click", () => {
        currentTabIndex = index;
        renderWorksTabsAndBody();
      });

      tabsContainer.appendChild(tabBtn);
    });

    const activeTab = worksTabs[currentTabIndex];
    if (activeTab) {
      // Charactersページと共通の3×3グリッド描画関数を呼び出し
      renderGridContent(bodyContainer, activeTab.images || []);
    }
  }

  renderWorksTabsAndBody();
}
