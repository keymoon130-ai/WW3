# CLAUDE.md — WW3 작업 지침서

## 공통 규칙 (모든 작업에 적용)
- 언어: 나에게 보이는 모든 글은 한국어 해요체. 작업 중간 진행
  메시지, 질문, 오류 설명까지 전부. 영어는 코드·주석·커밋에만.
- 순서: 큰 작업은 계획 먼저 보고, 내가 "진행"이라고 하면 코드 수정.
  한 단계 끝나면 멈추고 보고. 다음 단계 내용 미리 하지 말 것.
- 측정: 화면·성능에 영향 있는 수정은 high와 medium 화질에서 평균·
  최악 프레임, 그리기 호출 수를 수정 후 1회 재서 보고. 수정 전 값은
  가장 최근 보고 값을 씀. 다른 테스트가 돌 때 재지 말 것.
  60fps(16.7ms)를 넘기면 줄이는 방법부터 제안.
- 웹 게임: 모델·텍스처·소리를 추가하면 미션별 첫 로딩 용량·시간,
  브라우저 메모리, 새 재질 첫 등장 끊김도 같이 보고.
- 텍스처는 전부 로딩 때(2026-12-26 사용자): 앞으로 만드는 모든
  미션은 모든 텍스처를 로딩 화면에서 올림. 게임 도중 새로 올라오는
  텍스처·병사 종류 0건이어야 완성(`tools/hitch.cjs`의 `late:` 줄).
- 회귀: 고친 코드를 쓰는 미션만 자동 플레이. 전체는 내가 요청할 때.
- 스크린샷: 항상 QUALITY=high, 캡션에 화질과 위치. 화면이 바뀌는
  수정은 같은 위치(SEED 고정) 수정 전·후 나란히. 원본과 다르게
  보이면 수정 때문인지 테스트 환경 때문인지 먼저 밝힐 것.
- 마우스 잠금: 자동 테스트에서는 진짜 pointer lock 금지(사용자의 실제
  마우스가 화면 왼쪽 위에 갇힘). 테스트 브라우저는 반드시
  `tools/_launch.cjs`의 `open()`으로 열기(게임 코드보다 먼저
  `fakePointerLock`을 넣음: 잠긴 것처럼만 동작). 직접 브라우저를 띄우면
  `page.addInitScript(fakePointerLock)`을 `goto` 전에. 내장 브라우저
  창이나 크롬으로 게임을 눌러 테스트하지 말 것. 게임 코드의 실제
  잠금은 그대로 둠.
- 비행: 비행 관련 수정 때마다 flyclip 뚫림 검사 0건 필수.
- 뚫림 금지·팝인 금지·고증 원칙은 모든 작업에서 유지.
- 보고 끝: 내 요청 항목별 체크표 + 커밋 해시(푸시까지).

---

이 저장소에서 일하는 Claude가 **매 세션 시작 시 읽는 파일**이에요.
사용자와 정한 규칙, 프로젝트 구조와 내부 동작, 핵심 API, 작업·테스트 절차, 현재 상태만 담았어요. **작업 이력·미션별 메모·대기 작업·기획·도구 상세는 `docs/`에 있어요 — 필요할 때 읽으세요**(§8 목록).
(2026-11, claude.ai 클라우드 세션에서 진행하던 작업을 사용자 PC의 Claude Code로 옮기면서 정리. 이후 바뀌는 규칙·결정은 이 파일에 계속 반영할 것.)

---

## 0. 세션 시작 체크리스트

1. 이 파일을 끝까지 읽는다.
2. `git pull`로 최신 상태를 받는다. `git status`가 깨끗한지 본다.
3. 사용자의 요청이 **"만들어/수정해/고쳐/해"(실행 지시)**인지, **"숙지해/생각해 봐/어때?/수정은 ㄴㄴ"(검토·보류)**인지 먼저 구분한다. 후자면 절대 코드를 고치지 않는다.
4. 작업 전에 한 문장으로 무엇을 할지 말하고 시작한다.
5. 끝나면 빌드 → 테스트 → 커밋 → 푸시 → 짧은 보고(+스크린샷 2~3장).

---

## 1. 사용자와의 약속 (최우선)

### 말투·보고
- **항상 한국어 해요체.** 반말 금지. 영어로 답하면 안 된다(영어로 답했다가 "왜 영어쓰냐"고 지적받음).
- 보고는 **짧고 구조적으로**: 표·목록·굵은 소제목. 긴 줄글은 싫어한다.
- 끝나면: ① 무엇을 고쳤는지(원인 한 줄 + 해결 한 줄), ② 확인한 방법(자동 플레이 클리어 여부 등), ③ 스크린샷 2~3장, ④ 남은 이슈가 있으면 한 줄.
- 과정 설명·변명은 최소화. "왜 오래 걸렸냐"고 물으면 솔직하고 짧게 원인을 말한다.
- 사용자는 **오래 기다리는 걸 싫어한다.** 몇 분 이상 걸릴 작업이면 시작할 때와 중간에 한 줄씩 진행 상황을 알린다.
- 사용자 메시지는 구어체·오타가 많다(예: "ㄴㄴ" = 아니/하지 마, "ㅇㅇ" = 응). 의도를 넉넉히 해석하되, 범위가 큰 일이 애매하면 짧게 확인한다.

### 제작 권한
- **기능은 먼저 제안하고, 사용자가 만들라고 할 때까지 만들지 않는다.** ("제작 허가 전까지 임의로 제작 금지")
- 단, 사용자가 구체적으로 "~해", "~하게 해", "수정해", "고쳐"라고 지시하면 그건 허가다. 세부 구현 선택(속도 값, 배치 등)은 알아서 정하고 보고 때 밝힌다.
- 지시 범위를 넘는 변경(예: 요청 안 한 연출 삭제·추가)은 하지 말고, 꼭 필요하면 보고에 "말씀 안 하셨지만 바꾼 것"으로 분명히 적는다.
- "숙지해 놔", "일단 이것만 숙지", "수정은 ㄴㄴ" → 코드 수정 금지. 이해한 내용을 요약해 답하고 이 파일의 현황(§9)에 적어 둔다.

### 품질 원칙
- **추구미 = 콜오브듀티 모던워페어식 "미친 블록버스터 스케일"** (2026-11-30 사용자). 대규모 파괴 세트피스, 배경의 거대한 전투, 영화 같은 순간, 강한 타격감이 먼저다. 특정 게임의 미션·캐릭터·아트를 그대로 베끼지 말고 그 결의 **오리지널 연출**로 만든다.
- **고증은 적당히.** 지명·장비·부대 이름은 실제를 쓰고 말이 안 되는 건 피하되, 고증 때문에 멋진 연출을 포기하지는 않는다.
- **템포 우선**: 적을 다 잡아야 진행되는 식으로 막지 않는다(분대장 시간제 자동 전진, 매복 자동 정리는 유지).
- **물체를 뚫고 지나가는 버그는 절대 용납하지 않는다.** 차량이 컨테이너·벽·표지판 기둥·건물을 통과, 사람이 벽·계단을 통과, 문 슬랩이 지붕을 뚫음 등. 배치·경로·충돌로 반드시 막는다.
- 허공에서 갑자기 나타나기(팝인), 순간이동 같은 "게임스러운 가짜 연출"도 지양한다(§9-3 참고).
- 미션은 **반드시 끝까지 진행 가능**해야 한다(목표가 막혀 진행 불가 = 최악의 버그).

### 사용자 10원칙 (2026-12-02, 사용자가 직접 정리 — 모든 작업의 기준)
1. 콜오브듀티(모던워페어)를 추구한다. 2. 현실성을 챙긴다. 3. 멋있고 중요하면 토큰·시간이 많이 들어도 스케일을 크게, 더 자세히 만든다. 4. **몰입감은 작은 요소에서 나온다**: 한국에서 싸우고 있다는 몰입감을 위해서라면 작은 것도 제대로 만든다. 5. 멋을 추구한다. 6. 고증은 적당히(블록버스터 연출을 위한 오류는 허용, 말도 안 되는 건 금지 — 예: 호위함이 바짝 붙어 있다가 우리가 오면 갑자기 가속). 7. 요청이 오면 사용자가 바라는 바를 정확히 추론해 최고의 결과물을 낸다. 8. 바라는 바가 불분명하면 정확한 묘사·시퀀스와 함께 질문한다. 9. 다른 방법이 더 몰입감 있다고 판단되면 바로 말한다. 10. 실제 자료를 최대한 참고한다.
- 구체 지적(같은 날): **"띡" 바뀌는 것은 전부 모션으로**(탑승·하차는 문·램프 열고 실제로 들어가고 나옴, 상륙정 램프 끝까지), **이병인데 분대원이 나를 따라오면 안 됨**(분대장이 앞장), 아군이 두 걸음 가고 멈추는 이동 금지(교대 약진), 다른 분대 아군이 병풍이면 안 됨(실제로 교전·사살), 헬기·차량 대열은 줄 맞추지 말고 한 대씩 미묘하게 다르게, 차량 제자리 휙 회전 금지(K2는 궤도가 떨리며 제자리 선회, 바퀴형은 회전 반경), 주요 장면이 싱거우면 안 됨(하면서 감탄이 나와야 함), 터널 출구 장면처럼 중요한 건 가깝게·비정렬로.
- **모션 디테일 원칙 (2026-12-07 사용자 "모션이 진짜 중요하다, 띡띡 움직이면 만화영화 느낌")**: 정해진 위치로 미끄러지듯 옮기거나 자세가 한 프레임에 바뀌는 것 금지. 모든 동작에 ① 예비 동작(움직이기 전 시선·몸이 먼저 돌아감, 무게 옮기기) ② 무게감 있는 가감속(ease, 출발·정지 때 한두 걸음) ③ 2차 움직임(총·장비·머리·팔이 늦게 따라오고 흔들림) ④ 손·발 접촉(잡는 손이 실제로 물체에 닿음, 발이 미끄러지지 않음) ⑤ 사람마다 다른 타이밍·속도(동시에 똑같이 움직이지 않음) ⑥ 끝난 뒤 정착(숨 고르기, 자세 고쳐 잡기). 대화 중에도 가만히 서 있지 않고 몸짓·시선이 대사와 맞물림. 군중·분대 모두 해당.

### 커밋·배포
- 고칠 때마다 **빌드 → 테스트 → `git add -A` → 커밋 → `git push`**. 푸시 안 된 변경을 남기지 않는다.
- 커밋 메시지는 영어로 무엇을 왜 바꿨는지 한 줄(+필요시 본문). 
- `shots/`는 `.gitignore` 대상(테스트 스크린샷). `dist/`는 `WW3.html`, `index.html`, `media/`만 커밋된다.
- Cloudflare가 GitHub 푸시를 받아 자동 배포한다(§2).

---

## 2. 프로젝트 개요

- **WW3 (World War 3)** — three.js 단일 HTML 현대전 FPS. 콜오브듀티 스타일 싱글 캠페인.
- 설정: 2032년, 통일 한국 vs 중·러 연합군, 3차 세계대전. 주인공 **서한준 이병**(제12국경수비대).
- 저장소: GitHub `keymoon130-ai/WW3`, 브랜치 `main`.
- 배포: **Cloudflare Workers** — 루트 `wrangler.jsonc`(Worker 이름 `index`)가 `dist/`를 정적 사이트로 내보낸다. 사이트 루트는 `dist/index.html`(= `WW3.html`).
- 과거 공유 수단: claude.ai 아티팩트(`dist/artifact.html`, 샘플 `dist/sample_artifact.html`). Claude Code에서는 Cloudflare 사이트가 기본.
- 사용자 PC: Windows, **RTX 5060**. 브라우저에서 바로 플레이 확인 가능.

### 등장인물 (대사 화자 이름 그대로 사용)
| 화자 | 역할 |
|---|---|
| 서한준 (이병→상병) | 플레이어 |
| 박도현 중위 | 소대장, 분대 리더 (`S.sq.park`) |
| 강태현 상사 | 고참 부사관 (1막 중심) |
| 한지운 하사 (후반 중사) | 분대원 (`S.sq.han`), 거친 말투 |
| 윤하린 중사 | 분대원 (`S.sq.yoon`), 통신·보고. 「수도」에서 전사 |
| 리선우 병장 (후반 하사) | 북한 출신 분대원 (`S.sq.lee`), 북한 말투("~입네다", "~라우") |
| 최민석 병장, 문재혁 중사 | 1~2막 조연 |
| 에단 콜 하사, 레예스 상병, 로페즈 중위, 마이어스 대령 | 미 해병 (고성 미션 등) |
| 볼코프 대령 | 적 지휘관 (무전) |
| 호출부호 | 헬기 이름을 호출부호로 쓰지 않는다. 헬기 편대 = 헬릭스 2(1번기 2-1, 2번기 2-2 …), 치누크 = 바이슨 3-1 |
| 무전 화자 | 사령부, 상황실, 함포 통제, 항공 통제, 수도방위사령부 등 |

### 캠페인 (startMission 인덱스 = manifest 순서)
| # | id | 제목 | 일시 · 장소 | 파일 |
|---|---|---|---|---|
| 0 | p | 프롤로그 「0시」 | 2031.12.31 두만강 제3초소 | act1/p-prologue.js |
| 1 | m1 | 배수진 | 2032.01.01 두만강 국경 다리 | act1/m1.js |
| 2 | m2 | 잿빛 도시 | 01.02 회령 시가지 → 남쪽 언덕 (철수) | act1/m2-world.js(맵), m2-roof.js(옥상·신호탄), m2-mall.js(백화점·기울기), m2-out.js(우체국·트럭), m2.js(진행) |
| 3 | m4 | 늑대의 이름 (잠입) | 01.05 무산 인근 적 전방 지휘소 (미 해병 셋: 에단 콜) | act1/m4-world.js(맵), m4-ghillie.js(길리슈트), m4-hall.js(공장 안·엿듣기), m4-sneak.js(잠입), m4-caught.js(들켰을 때), m4-rush.js(교신이 끊기면 본부가 몰려나옴), m4-take.js(제압·문서), m4-out.js(공장 돌파·치누크 탈출), m4.js(진행) |
| 4 | m5 | 철의 겨울 (옛 「공백」을 합침, 2026-12-26) | 01.07 무산 고개 참호선 → 눈사태 → 폐광산 → 구조 헬기 | act1/m5-world.js(참호·산), m5-slide.js(전차·눈사태), m5-mine.js(갱도·업기), m5.js(진행) |
| 5 | m7 | 남쪽으로 | 02.11 서울 세종대로 → 노량진역 (철수) | act2/m7.js, m7-systems.js, m7-noryangjin.js |
| 6 | m8 | 잠룡 | 03.10 평택 캠프 험프리스(원래 있던 주한미군 기지에 증원군·한국군 집결) | act2/m8-base.js(맵), m8-life.js(도착·일하는 사람들), m8-go.js(브리핑·출동), m8.js(진행) |
| 7 | m9 | 작전명 쌍룡-인천 | 03.15 용유도 해변 상륙 → 인천공항 → 청라하늘대교 → 청라 | act3/m9-world.js(맵), m9-yongyu.js(진행) |
| 8 | m9h | 작전명 쌍룡-고성 | 03.15 강원 고성 거진 (미 해병: 블랙호크 헬기 상륙 → 마을 시가전 → 7번 국도 고가 폭파). 헬기 상륙만 자기 것이고 맵·뒤 페이즈는 m9b 것을 씀 | act3/m9h-heli.js, m9h-beach.js, m9h-wreck.js + m9b-world.js(맵), m9b-goseong.js(진행) |
| 9 | m10a | 수도 | 03.20 경인고속도로 서인천IC → 신월IC → 국회대로 → 여의도 국회의사당 (윤하린 전사: 이 뒤 미션에는 안 나옴, 공용 무전은 `YOON()`) | act3/m10a-capital.js(맵·진행), m10a-column.js(대열·램프), m10a-yoon.js(터널), m10a-chase.js(추격·국회), m10a-yeouido.js(여의도 길·건물, OSM), m10a-assembly.js·hall.js(국회 겉·안), m10a-lawn.js(정문·잔디밭), m10a-inside.js(안 전투), m10a-roof.js(옥상·점등), m10a-sun.js(노을·폭풍·비) |
| 10 | m10 | 북쪽으로 | 03.28 노량진역 → 한강대교 → 용산 → 경부선 → 서울역 → 숭례문 → 광화문 | act3/m10-north.js, m10-door.js, m10-plan.js, m10-shelter.js |
| 11 | m10b | 평양 | 04.03 대동강 도하 → 대로 → 아파트 벽 뚫기 → 평양역 | act3/m10b-world.js·m10b-square.js(맵·시계탑), m10b-river.js(도하·강둑), m10b-apt.js(대로·아파트), m10b-air.js(블랙호크·아파치·하인드·폭격·깃발 뒤 헬기), m10b-station.js(광장·역), m10b-pyongyang.js(진행) |
| 12 | m10c | 마지막 전문 | 04.07 밤 볼코프 사령부 (주인공이 다름: 러시아군 통신장교 알렉세이 소콜로프. 「해빙」에서 쳐들어가는 바로 그 건물 `hqBuild({calm:true})`) | act3/m10c-world.js(마당·사람·송신탑·단말기), m10c-telegram.js(진행) |
| 13 | m11 | 해빙 | 04.09 두만강 국경 다리 터 | act3/m11-thaw.js |
| 14 | ep | 에필로그 「이상 무」 | 2032.12.31 재건된 제3초소 | act3/ep-epilogue.js |
| 시안 | m9b | 쌍룡-고성 · 상륙정 상륙 (이전 본편, 2026-12-24부터 시안 칸. m9h가 이 미션 위에 만들어져 있으니 지우면 안 됨) | 03.15 강원 고성 거진 | act3/m9b-goseong.js |
| 15 | hg | (숨김) 샘플 「한강대로 1:1」 | 그래픽 샘플 | missions/sample.js |

---

## 3. 빌드와 폴더 구조

### 빌드
```bash
npm install                      # three (+ 테스트용 playwright)
npx playwright install chromium  # 처음 한 번
python build.py                  # (Windows) / python3 build.py
```
산출물: `dist/WW3.html`, `dist/index.html`(같은 파일), `dist/artifact.html`(영상 base64 포함), `dist/sample_artifact.html`, `dist/media/`.

- `build.py`는 `src/manifest.txt`의 순서대로 `src/`의 JS를 이어 붙여 `shell.html`에 넣는다.
- **모든 파일이 하나의 스크립트(모듈) 범위를 공유**한다. import 없음. **파일 순서 = 로드 순서.** 새 파일은 반드시 manifest에 추가(빠지면 빌드 경고).
- 함수 선언은 호이스팅되므로 다른 파일 함수 호출은 자유롭지만, **최상위에서 바로 실행되는 코드**(const 초기화 등)는 순서를 지켜야 한다.
- 빌드 마지막에 `node --check`로 합친 스크립트를 문법 검사하고, 오류 위치를 `src/<파일>:줄`로 알려 준다.
- three.js 본체는 CDN(jsDelivr)에서 불러온다(테스트 도구는 로컬 사본으로 대체).

### ⚠ 반복된 실수
- **코드 줄 중간에 `//` 주석을 넣으면 그 뒤 코드가 전부 주석이 된다.** 실제로 빌드를 여러 번 깨뜨렸다. 코드 뒤 설명은 `/* ... */`, 또는 줄의 맨 끝에만 `//`.
- 긴 한 줄 코드가 많다. Edit 시 old_string이 유일한지 확인.

### 폴더
| 경로 | 내용 |
|---|---|
| `src/shell.html` | HTML 껍데기: 메뉴·HUD 마크업, CSS (`#hud`, `#fade`, `#skipUI`, `#binocFx` 등) |
| `src/engine/01-core.js` | `v3`, `rand`, `pick`, `clamp`, `lerp`, `smooth`, `store`(localStorage 래퍼) 등 |
| `src/engine/02-renderer.js` | 렌더러·후처리, `renderFrame` |
| `src/engine/03-lights-sky.js` | 조명·하늘, 조명 풀(`holdLight/releaseLight`) |
| `src/engine/04-materials.js` | 절차적 텍스처 `tex(name)`(캔버스로 그림), 재질 `mat(key, o)`, `MATS`, `TX`, `undither` |
| `src/engine/04b-art.js` | **아트 오버라이드**(작업실 값 적용): `ART_BAKED`, `ART`, 모델 부품 번호 매기기 |
| `src/engine/05-state-collision.js` | 게임 상태 `G`, 충돌체 `addCollider`, `moveCircle`, `floorAt`, `probeFree`, `rayWorld` |
| `src/engine/06b-smoke-ribbon.js` | 연기 꼬리·비행운: 이어진 띠 `ribbon(키, 위치, 옵션)`, `ribbonAB(a, b, 옵션)`. 날아가는 것의 연기는 덩어리 말고 이걸로 |
| `src/engine/06~08` | 파티클·FX, 지형(`buildTerrain`, `buildMountains`), 오디오(`SFX`, `AU`) |
| `src/entities/02a-body.js` | 사람 만드는 도구: 고리를 이어 옷·몸을 빚는 `lfRings`/`lfGeo`, 둥근 장비 `sboxG`, 군복 천 `clothMat`, 얼굴 `headGeo`·`faceCell`(한 장짜리 얼굴 그림), 철모 `helmGeo` |
| `src/entities/02-soldier-mesh.js` | 병사 메시 `makeSoldierMesh(style, o)`. 관절별 메시는 `solSkin`이 몇 덩어리로 합침: 몸 색을 바꿀 땐 메시별 재질 말고 `solChar`처럼 전용 재질. 민간인 옷은 `o.look`(puffer·coat·jacket·suit). 새 종류를 미션 도중 처음 쓰면 09-squad-director.js의 로딩 목록(`kinds`)에 추가 |
| `src/entities/03-actor.js` | 병사 AI `Actor` (아군·적·민간인) |
| `src/entities/04-vehicle.js` | 차량 `Vehicle` (지상·항공, 경로 주행, 우회, 사격). 아군 `tank`는 기본이 K2(다른 차는 `k2: false`) |
| `src/entities/05-projectiles.js` | 투사체 `Proj`, 폭발 `explode` |
| `src/models/` | 모델 빌더(`makeTankMesh`, `makeK2Mesh`, `makeHeliMesh`, `makeJetMesh` …), `mk()`·`mergeLocal()` |
| `src/world/props.js` | 공용 소품: `building`, `roadStrip`, `addBox`, `carProp`, `tankWreck`, `signBoard`, `waterPlane`, `MT.*` 재질 |
| `src/world/gunship.js` | 공격 헬기 연출: `gsNew`(비행·탐조등·기총·로켓), `gsRkt`, 위협적인 로켓 소리 `gsRoar` |
| `src/world/wake.js`, `ridges.js` | 배 물살 `shipWake`, 해안 뒤 산 `coastRidges`(고성) |
| `src/world/seoul/01~09` | 서울 맵: 한강, 노선, 한강대로 1:1(`RT`, `rtAt`), 랜드마크, 도시 조립 `hgCity`, 헬기 탑승, 서울역, 63빌딩, 노량진역(`NY`) |
| `src/game/01` | 무기 정의 `WEAPONS`, 플레이어 `P` |
| `src/game/04` | 입력·플레이어 이동 |
| `src/game/05` | 사격·피해, LD-1 표적지시기(`fireDesignator`, `navalSalvo`, `navalFlight`, `desigSupport`) |
| `src/game/06` | HUD, 자막(2단: 무전 최대 2개 쌓임 / 대사는 교체), 압박(`pressure`) |
| `src/game/07-scripting.js` | 미션 스크립트 API `S` (§5) |
| `src/game/09b-warm.js` | 로딩 때 미리 올리기: `warmLate`, 미션의 `warm(W)`·`warmMen` |
| `src/game/09-squad-director.js` | 미션 시작(`startMission`), 미션 카드, 인트로 영상, 분대 반응 |
| `src/game/12~13` | 메인 루프, 작전 지도·브리핑(`runBrief`), 영상 재생(`runVideo`) |
| `src/game/14-workshop.js` | **작업실**(관리자 F2), 모델 빌더 래핑, 관리자 모드 토글 |
| `src/missions/` | 미션 파일. 각 파일에 맵 빌드 함수 + `defMission({...})` |
| `src/media/` | 영상 등 (빌드 시 `dist/media/`로 복사, 아티팩트에는 base64) |
| `tools/` | 자동 테스트(§7) |

---

## 4. 엔진 핵심 규칙

### 좌표·방향
- y가 위. 지면 높이는 `G.groundAt(x, z)`.
- `yaw = 0`이면 **-z 방향**을 본다. -z를 보고 있을 때 오른쪽이 +x.
- 대부분의 미션은 진행 방향이 -z(예: 경인고속도로는 서→동이 -z, 도로 중심 x=0, 차로 x=±8).
- 서울 한강대로 맵은 **실제 1:1 좌표**(`RT`, `rtAt`). 절대 임의로 바꾸지 않는다.
- **서울 건물 배치는 고정**(2026-12-23 사용자): 배치 코드는 `fixedDice('이름', fn)` 안에서 `rand`/`rnd`/`pick`으로만 뽑는다(`Math.random()` 직접 사용 금지 — 고정이 안 됨). 건물 높이는 `hzH(x, z, rnd())`(02b-heights.js 구역 표)로 정한다: 혼자 솟는 건물 금지.

### 충돌
- 충돌체는 **축 정렬 박스(AABB)만**: `addCollider(x0,y0,z0,x1,y1,z1,{})`. `addBox(..., {rotY})`로 회전 박스를 만들면 충돌체는 회전된 박스를 감싸는 큰 AABB가 된다 → 회전 박스는 보통 `collide: false`.
- 사람 이동 `moveCircle(pos, dx, dz, rad, feetY, height, maxPush)`: 발 높이+0.55 이하 박스는 넘어간다(계단), 머리 위 박스는 무시.
- `floorAt(x, z, y)` = max(지형, y+0.6 이하의 충돌체 윗면).
- 지하 공간: `G.groundAt` 오버라이드 + 위를 덮는 뚜껑 충돌체(예: 광화문역 대피소).
- AI 앞길 검사 `probeFree`: 앞으로 쏘는 검사선이 오를 수 있는 계단은 막힘으로 보지 않는다(경사 약 0.62까지).

### 차량 (`Vehicle`)
- **차량은 정적 충돌체와 물리적으로 부딪치지 않는다**(경로를 따라 움직임). → 경로·배치로 벽 통과를 막아야 한다.
- 우회(`planDetour`)는 `wallOn()`으로 우회 경로가 벽·컨테이너·건물을 지나는지 검사하고 그쪽으로 안 간다. 양쪽 다 막히면 기다린다.
- 주요 옵션: `team`, `armed`, `invuln`, `speed`, `reload`, `range`, `accurate`, `yieldPeople`(보행자 양보), `noDetour`, `rpg`, `sam`, `k808`, `hp`.
- 경로: `v.path = [v3, ...]`, `v.pi`(현재 인덱스), `v.stopped`. `S.armorPush([...], { lead })`는 플레이어보다 `lead`m 이상 앞서면 기다린다(`lead: 1e9`이면 안 기다림).
- **헬기 비행은 전부 고성 방식 하나**(2026-12-26 사용자): 자세·흔들림은 `heliFeel(H, p, dt, {calm, down})`(실제 움직임에서 잰 가속도로 기움), 타고 있을 때 시야는 `heliView(pitch, yaw, roll)`. 새 헬기 코드도 이걸 쓰고 따로 만들지 말 것. 경로는 `m7Fly`·`flyPath`·`flyAuto`·`ghCurve`, 스크립트로 한 점까지 보낼 때는 `heliGo`.
- 탑승: `P.ride = { obj: v.m.root, off: [x, y, z] }`. 해치 기관총은 `S.give('k21mg')` 등.
- 가감속·회전 반경 속도 제한·측면 긁힘 처리·상호 양보(vid 순)가 이미 있다.

### 병사 AI (`Actor`)
- 아군·적·민간인 공통. `follow`(리더 따라가기, 이동하며 사격), `goal`, `goTo`(민간인 목적지), `o.speed`.
- 리더가 `S.lead`의 `fight` 단계에 있으면 적이 정리될 때까지 멈춘다. 멈추지 않게 하려면 `fight` 대신 `run` + `until`.
- 분대원: `S.sq.park / han / lee / yoon` (미션에 따라 다름). `hero: true`는 영웅 판정(쉽게 안 죽음).

### 재질·텍스처
- 텍스처는 전부 캔버스로 그리는 절차적 텍스처(`tex('concrete')` 등). 이미지 파일 없음.
- `mat(key, {map, color, rough, metal, emissive, ei, ...})`은 키로 캐시된다. **같은 키로 다른 설정을 주면 첫 설정이 남는다** → 새 설정이면 새 키.
- 금속성이 높으면 어두운 환경에서 거의 검게 보인다(63빌딩이 안 보였던 원인). 금색 등은 metal 낮게 + emissive 약간.

### 끊김 방지 (2026-12-23)
- **게임 중에 조명 수를 바꾸지 않는다**(`new PointLight`를 도중에 넣거나 빼면 모든 재질을 다시 만들어 1~2초 멈춤). 미션 시작 때 `reserveLamps(n)`(미션별 수 `LAMPS`)로 잡아 두고 `hostLamp(...)`로 빌려 쓴다. 어둡게 할 때는 `userData.I = 0`.
- 텍스처·셰이더는 로딩 화면에서 미리 준비한다(`src/game/09b-warm.js`). 도중에 처음 나오는 것은 `defMission`의 `warm(W) { W.mat(재질); W.tex(텍스처); W.obj(모델); W.truck(적군 차, 불탐); }`와 `warmMen: [[종류, 옵션]]`에 적고, 지나가는 항공기는 `AIR_STOCK`(00-shared-landings.js)에 대수를 적는다. 그림을 새로 그리는 재질은 이름 붙은 함수(`t9NoMat`처럼)로 만들어 `warm`에서도 부를 수 있게 한다. 확인: `LIST='["id"]' node tools/hitch.cjs` → `late: textures 0`.
- **화질**: 플레이어가 고른 값은 `SET.gfx`(기본 `auto`), 게임이 읽는 실제 값은 `SET.quality`. 바꿀 때는 `gfxSet`/`gfxApply`(11b-auto-quality.js). 테스트 도구는 `QUALITY=`로 고정됨. 설정 항목은 11-menus.js의 `OPTS` 표에 추가하고, 메뉴 크기는 `rem`만 쓴다.
- 매 순간 다시 그리는 화면(단말기 등)은 `canvasTex` 말고 `getContext('2d', { willReadFrequently: true })`로 만든 캔버스를 쓴다(안 그러면 도중에 0.15초 멈춤).
- 손을 세계의 물체에 붙일 때는 손 모양 `hold`(`HANDS.hold2 = { R, L }`), 키보드는 `type`(`HANDS.key`). 손은 화각이 다른 카메라(`vmCam`)로 그려서 그 비율을 곱해야 맞는다.
- 움직이는 탈것 안 컷신 카메라는 `G.cut.follow`(매 프레임 객실 좌표로 계산).

### 모델
- 모델 빌더는 `mk(parent, geo, mat, x,y,z, rx,ry,rz)`로 부품을 쌓고 `mergeLocal()`로 같은 재질끼리 합친다(드로콜 절약).
- `14-workshop.js`에서 모든 빌더를 `artWrapModel`로 감싼다. 빌드 중 추가되는 모든 객체에 순서대로 부품 번호(pid)가 붙고, 합쳐지기 직전 작업실 오버라이드가 적용된다.

### 게임 상태 플래그 (자주 쓰는 것)
`G.mode`('menu'/'play'), `G.paused`, `G.cut`(컷신 중), `G.ffwd`(건너뛰기 빨리감기), `G.testMode`(자동 플레이), `G.admin`, `G.phaseI`, `G.time`, `G.hitMul`(받는 피해 배수), `G.shakeK`(화면 떨림 배수: 미션의 `shakeK`, 기본 1. 세야 하는 미션은 그대로 둠), `G.menMul`, `G.armorHold`, `G.strikeMode`('air'/'arty'), `G.airMode`, `G.navalShip`/`G.navalGun`, `G.navalCd`, `G.wsNoMerge`, `G.noWade`(물에 못 들어가게: `true`나 `(x, z) => 막을지`), `G.updaters`(매 프레임 함수 목록, `true` 반환 시 제거), `G.actors`, `G.vehicles`, `G.colliders`.

---

## 5. 미션 스크립트 API (`S`)

미션은 `defMission({ id, act, num, title, dateText, place, who, foe, loadout, bounds, introVideo, build(), phases: [{ setup(S), async run(S) }] })`.

| 분류 | API |
|---|---|
| 대사·자막 | `S.say(화자, 대사, {dur})`(대기), `S.sayBg`(안 기다림), `S.radio`(무전 레인), `S.chat`, `S.banter([[화자, 대사, {gap, laugh}], ...])`(분대원 드립: 앞 대사가 위에 남고 고개를 돌려 봄. 끝날 때까지 미션 카드는 기다림) |
| 목표·표시 | `S.obj('목표')`, `S.mark`, `S.timer`, `S.stopTimer` |
| 시간 흐름 | `S.wait(초)`, `S.later(초, fn)`, `S.every(초, fn)` → `S.stop(핸들)`, `S.until(조건)`(Promise), `S.tween` |
| 연출 | `S.cut(async)`(컷신, 길게 Space로 건너뛰기), `S.cam(pos, look, dur, ease)`(현재 카메라에서 블렌드), `S.camFov`, `S.fade(값, 초)`, `S.black`, `S.white`, `S.shake`, `S.blur`, `S.slowmo`, `S.music('sad' 등)`, `musicLoad(파일)`(build에서)·`musicCue(파일, 초)`(그 지점에서 바로 시작하는 함수를 돌려줌: 장면에 맞춰 곡을 넘길 때), `S.env(...)`, `S.credits` |
| 이동·도착 | `S.player(x, z, yaw)`, `S.reach(위치, 반경)`, `S.use(위치, 라벨)`(F 상호작용), `S.lead(key, 경로)`, `S.stopLead`, `S.route` |
| 전투 | `S.pressure(...)`(적 지속 투입), `S.wave`, `S.killAll`, `S.threat('heli', {...})`, `S.arty`, `S.explode`, `S.armorPush`, `S.allyBMP` |
| 장비 | `S.give('무기')`, `S.pickupWeapon`, `S.ammoCrate`, `S.nvg`, `S.flashlight` |
| 저장 | `S.checkpoint`, `S.cp`, `S.cpGet` |
| 기타 | `S.fail(사유)`, `S.station`, `S.clock`, `S.rebuild` |

- `S.lead('park', [[x, z, {run, crouch, fight:'ave', leave, until, say:[화자, 대사], bg}], ...])`.
- 영상 인트로: `introVideo: { file: 'm7-intro.mp4', black, fade, hold }` → 미션 카드보다 먼저 재생.
- **숫자 키 = 4칸** (2026-12-01): `wSlot(id)` — 1 소총·거치 기관총(거치 우선), 2 권총·저격총, 3 발사기(RPG/대전차미사일/K-SAM/로켓 포드), 4 표적지시기·쌍안경. 같은 칸에 둘이면 그 숫자를 다시 눌러 번갈아(`selectSlot`). **발사기는 한 번에 하나만**: `giveWeapon`이 새 발사기를 주면 다른 발사기는 자동 반납. 남쪽으로 = RPG만(공격 헬기는 아군 비호가 격추. 단 한강대교 K808 구간은 해치 미니건으로 직접 격추, 2026-12-21), 수도 = 걸을 땐 RPG, K808 해치에 타면 K-SAM으로 바꿔 듦, 철의 겨울 = 대전차미사일 받으면 RPG 반납. 힌트 문구의 키 번호도 이 규칙대로.
- 무기 id: `rifle`(K-34), `usrifle`(M-27), `pistol`, `rpg`, `atgm`, `binoc`, `desig`(LD-1), `sniper`, `sam`(K-SAM), `m134`, `km19`, `heligl`, `doorgun`, `hrocket`, `k21mg`(K808 해치 M134 미니건), `acvmg`, `aa`.

---

### 미션 카드 (2026-12-01 사용자 지시)
- 미션 시작 때 화면을 멈추고 띄우지 않는다. **게임 중 오버레이**로 타이핑되며 뜨고 사라짐(조작·화면 안 멈춤). `G.cardShown`으로 미션당 1번(체크포인트 재시작이면 안 뜸).
- **모든 미션: 시작 암전(검은 화면)이 걷히고 4초 뒤** (2026-12-08 사용자 "최소 4초 뒤", `cardAt: 'manual'` 미션은 제외) (`autoCard`: 영상·지도 브리핑이 끝나고 `#fade`가 0.15 아래로 내려가면, 컷신 중이어도). 2026-12-01 사용자 "모든 미션 다 검은 화면 끝났을 때" — 바로 전에 정했던 미션별 시점(잠룡 지도 후 2초, 인천 해치·전투기, 고성 해안 달리기, 북쪽으로 한강대교)은 이 규칙으로 대체됨. `S.missionCard(지연)`은 남아 있지만 지금은 쓰지 않음.
- 테스트 도구는 CSS 암전 전환이 실제 시간으로 흘러 카드가 늦게 잡힐 수 있다(실제 플레이는 정상).
- **예외: 인천(m9)** = `cardAt: 'manual'`, 서한준이 ACV 해치를 열고 밖을 볼 때 `S.missionCard(0.8)` (2026-12-01 사용자).

---

## 6. 관리자 모드 · 작업실 · 미디어 (요약 — 원문 `docs/tools.md`)
- **Ctrl+O+P** 관리자 모드(화면 안내 없음). **T** 다음 구간, **F3** 체크포인트 이동 패널(페이즈·`jumps`), **F2** 작업실(모델·재질·텍스처 → localStorage `ww3_art`, "값 복사" JSON은 `src/engine/04b-art.js`의 `ART_BAKED`에).
- 미디어: `src/media/`에 넣고 빌드(사이트는 `media/`, 아티팩트는 16MB 한도 안에서 base64). `runVideo`, `S.music('파일.mp3')`.

---

## 7. 테스트 (요약 — 원문·옵션 전체 `docs/testing.md`)
```bash
python build.py
LIST='["m9","m9b"]' node tools/autoplay.cjs       # "mode":"done" = 클리어 (PH=n 페이즈부터, PRE=스크립트)
MI=11 PH=4 SHOTS=tools/examples/shots.js node tools/shots.cjs   # 조건 시점 스크린샷 (QUALITY=high, SEED=7, NOBOT=1, FILE=)
```
- PowerShell: `$env:LIST='[11]'; node tools/autoplay.cjs`. 미션 번호는 §2 캠페인 표(식은 밥상 삭제로 당겨짐).
- 비행 뚫림 검사: `PRE=tools/examples/flyclip-pre.js`로 비행 미션(m7·m9·m9b·m10a·m10·m10b·m5·m2·p·m8) → `PROBE FLYCLIP` 0건, `FLYEMERG` 보고.
- 함정: `page.evaluate` 안에서 `process` 금지, `startMission` await 금지. 자동 플레이 봇은 적을 즉사시킴(사격 판정 확인엔 NOBOT). 자동 플레이는 영상·소리를 건너뜀.

---

## 8. 작업 이력·상세 문서 → `docs/` (필요할 때 읽기)
| 파일 | 내용 |
|---|---|
| `docs/history.md` | 날짜별 작업 이력 전체(최근 → 과거) + 2026-12-02~03 묶음 기록 |
| `docs/missions/README.md` | 미션별로 관련 이력 항목 찾아보기 |
| `docs/missions/m9.md` | 인천 6·8차 세부 메모 |
| `docs/backlog.md` | 9-1 분대원 연기(대기), 9-2 아직 안 고친 피드백 |
| `docs/plans.md` | 9-4 MW식 8단계 계획·보완 지시, F. 확정 기획(강태현 톤·혁명·장악 등) |
| `docs/tools.md`, `docs/testing.md` | §6·§7 원문 |
- 새 작업 이력은 `docs/history.md` 맨 위에 추가하고, CLAUDE.md에는 규칙·구조·API가 바뀔 때만 반영.

---

## 9. 현재 현황 · 다음 할 일 (2026-12-15 정리)

- 9-4 MW식 8단계 **전부 완료**(2026-12-18). 남은 것: 평양 대로·북쪽으로 비행 구간에 하늘 전장 붙이기.
- 대기: 9-1 분대원 연기(장면 확정 필요), 9-2 남은 피드백 → `docs/backlog.md`. 「혁명」·「장악」 기획 → `docs/plans.md`.
- BGM: `BGM_LIST.md` (완료 1·9·10·16, 파일만 2·3, `sad.mp3`는 사용자가 받는 중).

### 9-3. 알려진 한계·결정 사항
- 63빌딩은 금색 직육면체 유지(사용자 결정). 수도 페이즈 5 거리는 압축(신월IC→여의도 약 1.3km). 병사 팔다리 회전은 애니메이션이 덮어써서 작업실 회전 편집이 안 먹음.
- 경인고속도로(수도) 모델링은 사용자 실제 사진/로드뷰를 받으면 그 기준으로 다시 맞추기. 부천IC~신월IC 기존 구간은 지우지 말 것.
- **3인칭 컷신은 이제 최대한 넣지 않음**(2026-12-27 사용자): 새로 만드는 중요한 장면은 플레이어 눈(1인칭)으로 보여 준다.
- 비현실 요소 원칙(유지): 시야 한복판 허공 생성·순간이동 탑승 금지, 차량·플레이어·NPC 관성, 경인고속도로에서 적이 뒤에서 추격하는 구도 금지, 1막 철수 때 한강대교 구간엔 적 배치 금지(지상 적. 남쪽으로 다리 위 공중의 적 공격헬기는 2026-12-21 사용자 지시로 허용). 건드리지 말 것: 스토리, 무전, 한강대로 1:1 좌표, 미니멀 HUD, 전체 배속, 전투 밸런스.
- 인천 경로(용유도 → 공항 남쪽 → 영종 → 청라하늘대교 → 청라)·연출은 구현 완료(m9-world.js, m9-yongyu.js). 공통: 함포·포탄·미사일(플레이어 것 제외)은 짙은 연기 꼬리.

---

## 10. 자주 쓰는 작업 패턴

- **차량이 뭘 뚫는지 찾기**: autoplay/shots에 PROBE 스크립트를 넣어 매 프레임 차량 OBB와 높은 충돌체(컨테이너·벽)의 겹침을 검사·로그. 원인은 대개 우회 경로나 비켜서기 목표 위치.
- **진행 불가 찾기**: autoplay 결과가 `mode: "play"`로 끝나면 마지막 자막과 `phase`로 구간을 특정 → 그 구간 목표 조건을 PROBE로 확인.
- **명중/시야 확인**: `rayWorld(from, dir, len)`으로 시야선·탄도 검사.
- **팝인 줄이기**: 적 생성 위치를 `hiddenFromView(pos)`가 참인 곳으로.
- **페이즈 전환 시 이전 차량 정리**: `v.remove()`, 분대 `S.sq[k].remove()`.
- **미션 도중 안개 조절**: 컷신에서 `scene.fog.density`를 잠깐 낮추고 끝나면 복구.
