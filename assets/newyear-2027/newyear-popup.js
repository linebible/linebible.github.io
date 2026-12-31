/* LineBible — 2027 새해 인사 팝업 동작
   · 노출 기간: 2026-12-31 00:00 ~ 2027-01-07 23:59:59 (KST) — 지나면 자동으로 뜨지 않음
   · 닫기: × 버튼 · 배경 클릭 · 닫기 버튼 · Esc
   · '오늘 하루 보지 않기' 체크 후 닫으면 그날(KST)은 다시 뜨지 않음
   · 한 탭(세션) 안에서 한 번 닫으면 다른 페이지로 옮겨도 다시 뜨지 않음                              */
(function () {
  var START = new Date('2026-12-31T00:00:00+09:00').getTime();
  var END = new Date('2027-01-07T23:59:59.999+09:00').getTime();
  var KEY_TODAY = 'linebible-ny2027-hide-date';
  var KEY_SESSION = 'linebible-ny2027-closed';

  var modal = document.getElementById('nyModal');
  if (!modal) return;

  function kstToday() {
    return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
  }
  function read(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function write(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  function readS(k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } }
  function writeS(k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) {} }

  var now = Date.now();
  if (now < START || now > END) return;                                  // 기간 밖 → 띄우지 않음
  if (read(KEY_TODAY) === kstToday()) return;                            // 오늘 하루 보지 않기
  if (readS(KEY_SESSION) === '1') return;                                // 이 탭에서 이미 닫음

  var lastFocus = document.activeElement;
  var prevOverflow = document.documentElement.style.overflow;
  var box = document.getElementById('nyToday');

  function open() {
    modal.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    var card = modal.querySelector('.ny-card');
    if (card) { card.setAttribute('tabindex', '-1'); try { card.focus({ preventScroll: true }); } catch (e) {} }
  }
  function close() {
    if (modal.hidden) return;
    if (box && box.checked) write(KEY_TODAY, kstToday());
    writeS(KEY_SESSION, '1');
    modal.classList.add('ny-closing');
    var done = function () {
      modal.hidden = true;
      modal.classList.remove('ny-closing');
      document.documentElement.style.overflow = prevOverflow;
      if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
    };
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) done(); else setTimeout(done, 280);
  }

  modal.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-ny-close]') : null;
    if (t) { e.preventDefault(); close(); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.key === 'Esc') close();
  });

  // GIF가 로드되기 전 하얀 판이 깜빡이지 않도록 이미지 로드를 기다렸다가 띄움(최대 0.6s)
  var img = modal.querySelector('.ny-arch img');
  var shown = false;
  function showOnce() { if (shown) return; shown = true; requestAnimationFrame(open); }
  if (img && img.complete) showOnce();
  else if (img) {
    img.addEventListener('load', showOnce, { once: true });
    img.addEventListener('error', showOnce, { once: true });
    setTimeout(showOnce, 600);
  } else showOnce();
})();
