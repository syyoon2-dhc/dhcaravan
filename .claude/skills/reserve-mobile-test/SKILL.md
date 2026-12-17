---
name: reserve-mobile-test
description: 동해카라반 손님 예약 화면(reserve.html)을 고친 뒤, 실서버 공개 데이터로 시험용 서버를 띄워 휴대폰 크기로 처음부터 예약 접수까지 눌러 보고 화면을 캡처하는 절차. 「예약 화면 고쳐」「예약이 어렵다」「휴대폰에서 확인」「어르신도 쉽게」 같은 요청 뒤 확인할 때 쓴다.
---

# 예약 화면 휴대폰 시험

진짜 `server.py` 는 띄우지 않는다 (예약 worker 가 손님 문자·텔레그램을 보낼 수 있음).
대신 `mock.py` 가 사이트 파일을 그대로 보여 주고 `/api/public/*` 만 흉내 낸다.
예약 접수(reserve)도 가짜 응답이라 실서버에 예약이 생기지 않는다.

## 순서 (Bash 도구, 작업 폴더는 세션 scratchpad = `$S`)

1. 실서버 공개 GET 응답을 받아 둔다 (읽기 전용, 회사망은 `--ssl-no-revoke` 필요)
   ```bash
   B=https://dhc.tail2b0b5e.ts.net/api/public; mkdir -p $S/fx
   curl -s --ssl-no-revoke "$B/info" -o $S/fx/info.json
   for m in <이번 달> <다음 달> <다다음 달>; do curl -s --ssl-no-revoke "$B/calendar?month=$m" -o $S/fx/cal-$m.json; done
   curl -s --ssl-no-revoke "$B/search?checkin=<입실>&checkout=<퇴실>" -o $S/fx/search.json
   ```
2. puppeteer-core 설치: `cd $S && npm i --silent puppeteer-core@23` (크롬은 `C:/Program Files/Google/Chrome/Application/chrome.exe`)
3. 시험 서버: `python .claude/skills/reserve-mobile-test/mock.py D:/AI/dhc/site $S/fx 8765` 를 **백그라운드**로 실행
4. 흐름 시험: `cd $S && node D:/AI/dhc/site/.claude/skills/reserve-mobile-test/flow-test.js <입실일> $S`
   - 확인할 출력: `가로 넘침: false`, PAGEERR 없음, `완료 화면: true`
   - 저장된 1~6 png 를 Read 로 열어 눈으로 확인 (특히 달력 토요일 칸이 화면 안에 있는지)
5. PC 화면도 필요하면 viewport 1280x900 으로 한 장 더
6. 끝나면 백그라운드 시험 서버를 TaskStop 으로 끈다

## 주의
- `flow-test.js` 는 `$S` 의 node_modules 를 쓰므로 반드시 `cd $S` 후 실행.
- 클릭은 `$eval(e => e.click())` 로 한다. puppeteer 의 click 은 아래 고정 줄(#bar)에 가려 엉뚱한 버튼이 눌린다.
- 달력 칸이 넓어지는 문제는 `.cal` 의 `minmax(0,1fr)` 로 막아 두었다 — 칸 안 문구를 바꿀 때 가로 넘침을 꼭 다시 볼 것.
- 손님은 70대도 있다: 글씨·버튼 크기는 파일 끝 '어르신도 쉽게' CSS 블록에서 조정하고, 쉬운 말(도착하는 날/떠나는 날)을 유지한다.
