// 예약 화면을 휴대폰 크기(390x844)로 처음부터 '예약 접수'까지 눌러 보고 단계별 화면을 저장
// 사용: node flow-test.js <입실일 YYYY-MM-DD> [저장 폴더]   (mock.py 가 127.0.0.1:8765 에서 떠 있어야 함)
const p = require('puppeteer-core');
const [,, ci, out = '.'] = process.argv;
const w = ms => new Promise(r => setTimeout(r, ms));
const tap = (pg, sel) => pg.$eval(sel, e => e.click());  // 아래 고정 줄에 가려도 눌리게 직접 click
(async () => {
  const b = await p.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const pg = await b.newPage();
  await pg.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  pg.on('pageerror', e => console.log('PAGEERR', e.message));
  pg.on('dialog', d => { console.log('DIALOG', d.message().replace(/\n/g, ' | ')); d.accept(); });
  await pg.goto('http://127.0.0.1:8765/reserve.html', { waitUntil: 'networkidle0' });
  console.log('가로 넘침:', await pg.evaluate(() => document.documentElement.scrollWidth > innerWidth));
  await pg.screenshot({ path: `${out}/1-start.png` });
  await tap(pg, `.day[data-d="${ci}"]`); await w(800);
  await pg.screenshot({ path: `${out}/2-checkin.png` });
  await tap(pg, '[data-nights="1"]'); await w(1500);
  await pg.screenshot({ path: `${out}/3-rooms.png` });
  await tap(pg, '.room.can .room-info h4'); await w(1000);
  await pg.screenshot({ path: `${out}/4-picked.png` });
  await tap(pg, '#submit-btn'); await w(600);
  console.log('빈 이름 오류:', await pg.$eval('#submit-err', e => e.textContent));
  await pg.type('#f-name', '홍길동'); await pg.type('#f-phone', '01012345678');
  await tap(pg, '#ag-all');
  await pg.screenshot({ path: `${out}/5-info.png` });
  await tap(pg, '#submit-btn'); await w(1000);
  await pg.screenshot({ path: `${out}/6-done.png` });
  console.log('완료 화면:', await pg.$eval('#book-done', e => !e.hidden));
  await b.close();
})();
