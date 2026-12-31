/* ==========================================================================
   共通JavaScript（メニュー開閉・カスタムスクロールバー制御）
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initNavigationToggle();
  initCustomScrollbars();
  initProtectedEmail();
});

/**
 * パンくずリスト右端の（▽ / △）ボタンによるナビゲーション開閉処理
 */
// function initNavigationToggle() {
//   const toggleBtn = document.getElementById("js-nav-toggle");
//   const navMenu = document.getElementById("js-global-nav");

//   if (!toggleBtn || !navMenu) return;

//   toggleBtn.addEventListener("click", () => {
//     const isOpen = navMenu.classList.toggle("is-open");
//     // 開閉状態に応じて三角の向きとアクセシビリティ属性を切り替え
//     toggleBtn.textContent = isOpen ? "△" : "▽";
//     toggleBtn.setAttribute("aria-expanded", isOpen);
//   });
// }
function initNavigationToggle() {
  const toggleBtn = document.getElementById("js-nav-toggle");
  const toggleImg = document.getElementById("js-nav-toggle-img");
  const navMenu = document.getElementById("js-global-nav");

  if (!toggleBtn || !navMenu) return;

  toggleBtn.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("is-open");
    // 開閉状態に応じて画像パスを切り替え
    if (toggleImg) {
      toggleImg.src = isOpen
        ? "images/common/icon_up_blue.png"
        : "images/common/icon_down_blue.png";
    }
    toggleBtn.setAttribute("aria-expanded", isOpen);
  });
}


/**
 * レトロOS風カスタムスクロールバーの連動処理
 * （ホイール操作・つまみのドラッグ操作・トラッククリックに対応）
 */
function initCustomScrollbars() {
  const containers = document.querySelectorAll(".grid-scroll-container");

  containers.forEach((container) => {
    const scrollArea = container.querySelector(".grid-scroll-area");
    const scrollbar = container.querySelector(".custom-scrollbar");
    const track = container.querySelector(".custom-scrollbar__track");
    const thumb = container.querySelector(".custom-scrollbar__thumb");
    const btnUp = container.querySelector(".custom-scrollbar__btn--up");
    const btnDown = container.querySelector(".custom-scrollbar__btn--down");

    if (!scrollArea || !thumb || !track) return;

    // つまみの高さと位置を更新する関数
    const updateThumb = () => {
      const { scrollTop, scrollHeight, clientHeight } = scrollArea;
      // スクロール不要（9枚以下など）の場合
      if (scrollHeight <= clientHeight) {
        thumb.style.height = "100%";
        thumb.style.top = "0px";
        return;
      }
      const thumbRatio = clientHeight / scrollHeight;
      const thumbHeight = Math.max(thumbRatio * 100, 15); // 最小高さ15%を確保
      const maxScrollTop = scrollHeight - clientHeight;
      const scrollRatio = scrollTop / maxScrollTop;
      const maxThumbTop = 100 - thumbHeight;

      thumb.style.height = `${thumbHeight}%`;
      thumb.style.top = `${scrollRatio * maxThumbTop}%`;
    };

    // スクロールイベントでつまみを移動
    scrollArea.addEventListener("scroll", updateThumb);
    window.addEventListener("resize", updateThumb);

    // 1. スクロールバー上でのマウスホイール操作
    if (scrollbar) {
      scrollbar.addEventListener("wheel", (e) => {
        e.preventDefault();
        scrollArea.scrollTop += e.deltaY;
      }, { passive: false });
    }

    // 2. つまみ（thumb）のドラッグ操作（マウス・タッチ対応）
    let isDragging = false;
    let startY = 0;
    let startScrollTop = 0;

    const onDragStart = (clientY) => {
      const { scrollHeight, clientHeight } = scrollArea;
      if (scrollHeight <= clientHeight) return; // スクロール不要時は無効

      isDragging = true;
      startY = clientY;
      startScrollTop = scrollArea.scrollTop;
      thumb.classList.add("is-dragging");
      document.body.style.userSelect = "none"; // ドラッグ中の文字選択を防止
    };

    const onDragMove = (clientY) => {
      if (!isDragging) return;
      const deltaY = clientY - startY;
      const trackHeight = track.clientHeight;
      const thumbHeight = thumb.offsetHeight;
      const maxThumbTravel = trackHeight - thumbHeight;

      if (maxThumbTravel <= 0) return;

      const maxScrollTop = scrollArea.scrollHeight - scrollArea.clientHeight;
      const scrollAmount = (deltaY / maxThumbTravel) * maxScrollTop;
      scrollArea.scrollTop = startScrollTop + scrollAmount;
    };

    const onDragEnd = () => {
      if (!isDragging) return;
      isDragging = false;
      thumb.classList.remove("is-dragging");
      document.body.style.userSelect = "";
    };

    // マウスでのドラッグイベント
    thumb.addEventListener("mousedown", (e) => {
      e.preventDefault();
      onDragStart(e.clientY);
    });
    window.addEventListener("mousemove", (e) => onDragMove(e.clientY));
    window.addEventListener("mouseup", onDragEnd);

    // スマホ・タブレットでのタッチドラッグイベント
    thumb.addEventListener("touchstart", (e) => {
      if (e.touches.length > 0) {
        onDragStart(e.touches[0].clientY);
      }
    }, { passive: true });
    window.addEventListener("touchmove", (e) => {
      if (isDragging && e.touches.length > 0) {
        e.preventDefault();
        onDragMove(e.touches[0].clientY);
      }
    }, { passive: false });
    window.addEventListener("touchend", onDragEnd);

    // 3. トラック（背景バー）の空き部分をクリックしたときのジャンプ移動
    track.addEventListener("click", (e) => {
      if (e.target === thumb) return; // つまみ自体のクリックは除外
      const rect = track.getBoundingClientRect();
      const clickY = e.clientY - rect.top;
      const ratio = clickY / rect.height;
      const maxScrollTop = scrollArea.scrollHeight - scrollArea.clientHeight;
      scrollArea.scrollTo({ top: ratio * maxScrollTop, behavior: "smooth" });
    });

    // 上ボタン（△）クリックで上へスクロール
    if (btnUp) {
      btnUp.addEventListener("click", () => {
        scrollArea.scrollBy({ top: -100, behavior: "smooth" });
      });
    }

    // 下ボタン（▽）クリックで下へスクロール
    if (btnDown) {
      btnDown.addEventListener("click", () => {
        scrollArea.scrollBy({ top: 100, behavior: "smooth" });
      });
    }

    // 初期表示時の計算
    scrollArea.updateCustomScrollbar = updateThumb;
    updateThumb();
  });
  
}

function initProtectedEmail() {
  const emailLink = document.getElementById("js-email-link");
  const emailText = document.getElementById("js-email-text");

  if (!emailLink || !emailText) return;

  const user = "lcaramel.0003";
  const domain = "gmail.com";
  const address = `${user}@${domain}`;

  emailLink.href = `mailto:${address}`;
  emailText.textContent = address;
}
