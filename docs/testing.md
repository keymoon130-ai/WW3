# 테스트 (원문)

> CLAUDE.md에서 옮긴 원문 그대로예요(2026-12-19). 내용은 바꾸지 않았어요.

## 7. 테스트

PC의 GPU(RTX 5060)로 돌린다. (클라우드에선 GPU가 없어 `SOFTGL=1` 소프트웨어 렌더링이라 매우 느렸다.)

```bash
npm run build
LIST='[10]' node tools/autoplay.cjs          # 미션 10(수도) 자동 플레이 → "mode":"done" 이면 클리어
LIST='["m9","m9b"]' node tools/autoplay.cjs   # id로도 됨. PH=2 로 특정 페이즈부터
MI=11 PH=4 SHOTS=tools/examples/shots.js node tools/shots.cjs   # 조건 시점 스크린샷 → shots/*.png
SHOW=1 ...        # 브라우저 창을 띄워서 보기
QUALITY=high ...  # 고품질 설정
```
(Windows PowerShell에서는 `$env:LIST='[11]'; node tools/autoplay.cjs` 형식)

- **autoplay**: 봇이 미션을 끝까지 플레이하고 자막 로그와 오류를 출력. 클리어 시 `mode: "done"`. `mode: "play"`로 끝나면 어딘가에서 막힌 것 → 마지막 자막·페이즈로 위치를 찾는다.
- **shots**: `SHOTS` 파일의 각 항목 `{ name, when: '게임 안에서 평가할 조건식', cam: '[ex,ey,ez,tx,ty,tz]를 반환하는 식' 또는 null(플레이어 시점), fov }`. 조건이 될 때까지 봇으로 빨리감기 후 촬영.
  - 옵션: `CHUNK`(조건 검사 사이 스텝, 기본 120), `FAST`(G.time이 FAST 전까진 600스텝씩), `PRE`(로드 직후 실행할 JS), `WALL`(제한 시간 초).
  - 게임 안에서 `console.log('PROBE ...')`로 찍은 줄은 로그에 남는다 → 숫자 검증(위치, 겹침, 명중 지점 등)에 쓴다.
- 테스트 범위: 작업 중엔 해당 미션만. **공용 코드(engine·entities·game) 수정 시 관련 미션 여러 개 회귀 테스트.** (예: 차량 코드 → m7, m9, m10a, m10b / AI 이동 → 계단·지하가 있는 m7, m10)
- **비행 기체 뚫림 검사 (2026-12-16 사용자 규칙)**: 헬기·전투기·수송기·비행 경로·건물 높이 지도(`SKY`)·`hgTop`을 건드리는 수정은 매번 `PRE=tools/examples/flyclip-pre.js`로 비행 있는 미션(m7·m9·m9b·m10a·m10·m10b·m5·m2·p·m8)을 자동 플레이해 **`PROBE FLYCLIP` 0건**을 확인하고, `FLYEMERG`(긴급 회피) 건수·위치를 보고한다.
- 마우스 잠금: `open()`이 `fakePointerLock`으로 가짜 잠금을 넣음(`document.pointerLockElement`·`pointerlockchange`는 진짜처럼 동작, 실제 커서는 안 잡음). 다른 방법으로 브라우저를 띄우지 말 것.
- 함정: `page.evaluate` 안에서 Node의 `process` 사용 금지(인자로 넘길 것). `startMission`을 evaluate 안에서 await 하면 멈춘다(도구가 처리함).
- 사용자에게 보내는 스크린샷은 2~3장. 여러 장이면 PIL 등으로 격자 한 장으로 합쳐도 좋다.
- **스크린샷 규칙 (2026-12-16 사용자)**: ① 사용자에게 보내는 스크린샷은 항상 `QUALITY=high`로 찍고 캡션에 화질을 적는다. ② 화면이 바뀌는 수정이면 같은 위치에서 수정 전·후를 나란히 보여 준다(`SEED=7 NOBOT=1`로 같은 지도·같은 진행, 이전 빌드는 `git archive <커밋>`을 임시 폴더에 풀어 빌드해 `dist/WW3_xx.html`로 두고 `FILE=`로 지정 — `tools/examples/cmp-shots.js`). ③ 원본과 다르게 보이는 부분이 있으면 그게 수정 때문인지 테스트 환경 때문인지(난수 소비가 달라져 진행이 갈림, 봇, 시간 등) 먼저 밝힌다.
- `SEED=n`(`_launch.cjs`): Math.random을 고정해 **같은 지도(배치·건물·간판)**. 전투 진행은 같은 빌드라도 매번 갈라진다(인천 해변 20초 시점 난수 호출 수가 같은 빌드 두 번에 218,190 / 193,337, 남은 적 64 / 70) — 실제 시간으로 흐르는 부분(셰이더 비동기 컴파일, 촬영 대기, 타이머)이 진행에 섞이기 때문. 그러니 전·후 비교에서 병사 자세·사건 위치가 다른 건 테스트 환경 탓이다.
- 가장 확실한 확인은 사용자가 `dist/WW3.html`(또는 Cloudflare 사이트)을 직접 플레이하는 것.

- **멈춤 재기**: `NOLOG=1 SEED=7 QUALITY=high LIST='["m7"]' node tools/hitch.cjs` — 미션 전체를 그리며 돌려 40 ms 넘는 멈춤, 로딩 시간, 메모리를 기록(다른 테스트와 같이 돌리지 말 것). `(black)`은 암전 뒤라 안 보이는 멈춤. 에필로그는 `play`로 끝나는 게 정상. 맨 아래 `late:`는 로딩 화면 뒤에 새로 올라온 텍스처(`tex`)·병사 종류(`sol`)·무거운 모델(`mk`)의 이름과 시각이다. **모든 미션 `textures 0`이 규칙**(2026-12-26). `(black)`은 로딩 직후 암전 동안.

## 모션 작업대 도구 (`tools/motion.cjs`, 2026-12-29)
- `MODE=check node tools/motion.cjs`: 1/120초마다 손과 물체의 틈·겹침·관절 튐 검사. `FROM`·`TO`로 나눠 동시에 돌리면 빠름.
- `MODE=snd OUT=shots/x.wav`: 장면의 소리표(`clip.snd`)를 WAV로. 영상에 ffmpeg로 입힘.
- `MODE=sheet AT="0.5,1.3" CAM=0,2 COLS=2 OUT=shots/x.png`: 연속 사진(카메라 0 내 눈, 1 오른쪽, 2 맞은편, 3 위, 4 손끝).
- `MODE=film K=0.3 FROM=1.2 TO=2.9 CAM=0 OUT=shots/x.mp4`: 영상(K 속도). ffmpeg 필요. `CLIP=번호`로 장면 고름(`MB.list`).
