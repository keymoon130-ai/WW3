# WW3 배경음 목록 (Suno 제작용)

내장 합성 음악(메인화면 화음과 같은 소리)은 게임 안에서 껐어요. 아래 곡을 만들어 주시면 `src/media/`에 넣고 장면에 연결할게요.
- 형식: mp3. 길이는 1곡 2~3분(반복 재생돼요).
- 처음과 끝이 자연스럽게 이어지게(루프) 만들면 좋아요.
- 보컬은 없음(연주곡). 있으면 대사가 묻혀요.

| # | 파일 이름 | 쓰는 곳 | 분위기 · Suno 프롬프트 힌트 |
|---|---|---|---|
| 1 | `title.mp3` | 메인 화면 | ✅ 완료 (사용자 제작 「mainsong」, 2026-12-19) |
| 2 | `combat-low.mp3` | 전투 중 낮은 긴장(이동·수색) | 📁 파일만 있음, 아직 미연결 (사용자 제작 「Oscarmike」, 2026-12-19) |
| 3 | `combat-high.mp3` | 전투 중 높은 긴장(대규모 교전) | 📁 파일만 있음, 아직 미연결 (사용자 제작, 2026-12-19) |
| 4 | `sad.mp3` | (「잿빛 도시」 언덕에는 자리를 만들어 둠: 먼지가 걷히는 순간 시작) 패배·상실 장면(회령, 서울 함락 엔딩, 평양 등) | 피아노 + 첼로 솔로, 느리고 절제된 슬픔. 신파 아님 |
| 5 | `stealth.mp3` | 잠입 미션(늑대의 이름·공백) | 아주 조용한 저음 드론, 가끔 금속성 효과음, 긴장감 |
| 6 | `m1-bridge.mp3` | 배수진: 다리 폭파 직전~폭파 | 점점 고조되는 스트링 + 타악기, 마지막에 터지는 클라이맥스 |
| 7 | `m5-winter.mp3` | 철의 겨울: 고개 방어선 | 차갑고 무거운 저음 브라스, 눈보라 같은 패드, 느린 행진 |
| 8 | `m7-fall.mp3` | 남쪽으로: 서울 철수 전투 | 절박한 추격 느낌, 빠른 스트링 + 사이렌 같은 신스 |
| 9 | `m9-hatch.mp3` | 인천 상륙 해치 | ✅ 완료 (사용자 제작 「Hatch Opens」, 2026-12-19) |
| 10 | `m9b-landing.mp3` | 고성 상륙: 해안 돌격 | ✅ 완료 (사용자 제작 「amphibious landing」, 2026-12-19) |
| 11 | `m10a-rise.mp3` | 수도: 방음터널 출구 반격 | 지금은 CC0 곡 사용 중. 바꾸고 싶으면 "반격 시작" 느낌의 거대한 상승 |
| 12 | `m10-north.mp3` | 북쪽으로: 헬기 비행·경부선 | 헬기 로터 리듬과 맞는 빠른 타악기 + 일렉 기타 약간, 질주감 |
| 13 | `m10-flag.mp3` | 북쪽으로: 광화문 태극기 게양 | 장엄하고 벅찬 오케스트라, 한국적 선율(대금·해금) 조금 |
| 14 | `m10b-pyongyang.mp3` | 평양: 대동강 → 평양역 | 무겁고 긴박한 행진, 낮은 남성 허밍(가사 없음) |
| 15 | `m11-*.mp3` 6곡 | 해빙: 장면마다 한 곡 | 아래 「해빙 6곡」 |
| 16 | `credits.mp3` | 에필로그·크레딧 | ✅ 완료 (사용자 제작 「Theend」, 2026-12-19) |

우선순위를 매기면 **1 → 3 → 2 → 4 → 12** 순서로 만들어 주시면 게임 전체 분위기가 가장 빨리 바뀌어요.

---

## Suno 넣는 법 (공통)
- **Custom** 모드, **Instrumental 켜기**. 아래 영어를 **Style**에 그대로 붙여 넣기.
- **Exclude styles**에는 항상: `vocals, choir lyrics, pop, EDM drop, dubstep, happy, cheesy, chiptune`
- 두세 번 뽑아서, 앞 5초 안에 분위기가 잡히고 중간에 갑자기 멈추지 않는 것을 고르기.
- 파일 이름만 아래대로 바꿔서 주면 됨. 1곡에 3~5MB.

## 해빙 6곡
한 미션처럼 들리도록 전부 D단조, 같은 악기(첼로·낮은 브라스·큰 북).

**1. `m11-wait.mp3`** — 포격 아래 엎드려 대기. 대사가 많아서 아주 조용하게. 1분 30초~2분.
```
Dark cinematic war underscore, D minor, 70 bpm, very quiet and tense, low cello drone, muted heartbeat bass drum, distant metallic scrapes, one lonely solo cello phrase, slowly tightening strings, dawn before the attack, no melody in front, sparse, realistic modern military film score, seamless loop
```

**2. `m11-charge.mp3`** — ✅ 완료 (사용자 제작, Suno, 2026-12-26). 방향: 신나는 승리가 아니라 **거의 끝난 상황에서 의지 하나로 뛰는** 느낌. 다른 곡도 이 결에 맞추기.
- 통한 Style: 신스 저음 맥박 + 느리고 큰 북 + 낮은 호른의 긴 선율. `racing string ostinato` 같은 빠른 현악은 비발디처럼 나와서 금지, Exclude에 `baroque, classical, fast violins, staccato strings`.
```
Modern hybrid military blockbuster score, D minor, 78 bpm half-time feel, throbbing distorted analog synth bass pulse in eighth notes, massive slow cinematic drums, low French horns and trombones playing a simple long-note heroic theme, wide sustained strings as warm chords only, overdriven electric guitar swells, gritty, heavy, emotional, desperate last stand, soldiers running through fire on sheer willpower, slow burning build to an overwhelming brass climax, goosebumps, instrumental
```

**3. `m11-chase.mp3`** — 끊어지는 부교에서 볼코프의 전차를 쫓아 매달리기까지. 2~3분.
```
High speed cinematic chase score, D minor, 160 bpm, frantic violin ostinato, galloping percussion, metallic industrial hits like steel being struck, growling analog bass, rising brass stabs, constant acceleration, danger over a collapsing bridge, no slow section, seamless loop
```

**4. `m11-duel.mp3`** — 가라앉는 포탑 안, 이어지는 갑판 위 대치. 노래보다 압박에 가깝게. 2분.
```
Claustrophobic dark ambient score, D minor, 60 bpm, deep sub bass drone, slow irregular heartbeat drum, bowed metal, groaning hull textures, dissonant high strings held very quietly, two exhausted men fighting to the death, brutal and raw, minimal, no melody, no big drums, seamless loop
```

**5. `m11-kang.mp3`** — 강태현이 혼자 부교에 남는 장면. 여기가 미션의 심장. 2분 30초~3분.
```
Heartbreaking cinematic war elegy, D minor, 66 bpm, begins with solo cello alone, then soft piano, Korean haegeum playing a restrained sorrowful melody, strings slowly growing to a wide noble climax near the end, a sergeant staying behind so his men can live, dignified, not sentimental, organic orchestra
```

**6. `m11-snow.mp3`** — 폭발 뒤 무전에 답이 없고, 사월에 눈이 오는 끝 장면. 1분 30초~2분.
```
Very quiet aftermath score, D minor resolving to D major at the end, 54 bpm, sparse felt piano with long silences, one distant haegeum note, soft breath-like string pad, snow falling on a river after the battle, empty, tender, fading to nothing
```

**일부러 음악을 비우는 곳**: 지휘본부 안(폭약을 찾기 전의 정적, 폭발 뒤 귀울림), 볼코프를 때리는 순간(주먹 소리와 숨소리만).

## 다른 미션 (장면이 바뀔 때마다 나눔)
연결은 파일을 받은 뒤에 함. ★ = 먼저 만들면 효과가 큰 곡. 위 표의 5·6·7·8·12·13·14번은 이 프롬프트로 만들면 됨.

| 미션 | 파일 | 장면 | Style |
|---|---|---|---|
| 배수진 | `m1-bridge.mp3` | 다리 폭파 직전~폭파 | `Cinematic war score, C minor, 110 bpm, ticking low strings, slowly growing drums and brass, last defenders waiting to blow a bridge, unstoppable crescendo to one enormous climax` |
| 잿빛 도시 | `m2-flares.mp3` ★ | 빨간 신호탄~널빤지 | `Sudden dread turning to panic, E minor, 135 bpm, deep horn blasts, alarm-like brass, racing strings, heavy war drums, a city overrun at once, escape under shelling, seamless loop` |
| 늑대의 이름 | `stealth.mp3` | 잠입 | `Minimal stealth ambient, A minor, 60 bpm, low drone, faint metallic ticks, muted pulse, cold winter night, tension without release, very quiet, seamless loop` |
| 늑대의 이름 | `m4-out.mp3` | 들킨 뒤 돌파·탈출 | `Aggressive modern special forces action score, A minor, 145 bpm, tight electronic pulse, hard percussion, distorted bass, short string stabs, breakout, seamless loop` |
| 철의 겨울 | `m5-winter.mp3` | 참호 방어 | `Frozen heavy war march, G minor, 80 bpm, low brass, slow massive drums, icy string pad like a blizzard, exhausted soldiers holding a mountain pass, seamless loop` |
| 철의 겨울 | `m5-mine.mp3` | 눈사태 뒤 폐광 | `Lonely underground ambient, G minor, 55 bpm, solo cello, dripping echoes, deep cave drone, a fragile thread of hope, quiet, seamless loop` |
| 남쪽으로 | `m7-fall.mp3` ★ | 서울 철수 | `Desperate retreat from a burning capital, D minor, 130 bpm, urgent strings, siren-like synth, broken drums, grief under the action, large cinematic scale, seamless loop` |
| 잠룡 | `m8-ready.mp3` | 기지 집결~출동 | `Rising military resolve, D major with minor shadows, 95 bpm, snare rolls, warm low brass, steady strings, a huge army getting ready, restrained pride, seamless loop` |
| 북쪽으로 | `m10-north.mp3` ★ | 헬기 비행·경부선 | `Unstoppable counterattack, E minor, 128 bpm, percussion like helicopter rotors, driving strings, gritty electric guitar low in the mix, wide brass theme, seamless loop` |
| 북쪽으로 | `m10-flag.mp3` | 광화문 태극기 | `Majestic emotional orchestra, D major, 72 bpm, Korean daegeum and haegeum over warm strings, slow swell to a proud tearful climax, a flag raised over a ruined city` |
| 평양 | `m10b-pyongyang.mp3` | 도하~아파트 | `Grim urban assault march, C minor, 118 bpm, deep wordless male humming, heavy drums, grinding low strings, industrial hits, seamless loop` |
| 마지막 전문 | `m10c-telegram.mp3` | 러시아 통신장교의 밤 | `Bleak Russian chamber score, B minor, 58 bpm, solo viola, detuned piano, faint radio static texture, guilt and fear, quiet, no climax` |
