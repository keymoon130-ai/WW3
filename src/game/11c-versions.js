/* ---------------- the exhibition (opens once every campaign mission has been finished, or in admin mode): every mission as it was, side by side ----------------
   Three rooms a mission: the demo of 3 November, the version before its last big change, and today's. The old ones are whole builds of their own in dist/
   (tools/keep-old.py), opened at the mission by #m=<id>; the pictures are dist/versions/<id>-<0|1|2>.jpg. None of it is fetched until it is opened here.
   w: what it was like, b: against the version before, a: what the next one did. When a mission is remade again: move its middle entry on */
const VER_FILES = { demo: ['old-demo', '데모', '2026.11.03'], d23: ['old-1223', '이전', '2026.12.23'], d28: ['before-remake', '이전', '2026.12.28'], now: [null, '최신', '지금'] };
const VERS = [
  { id: 'p', v: [
    { f: 'demo', w: '최민석 병장과 초소를 지키며 쌍안경으로 강 건너를 봐요. 다리를 지키는 일은 「배수진」이라는 다른 미션이었어요.', a: '이야기는 그대로 두고 사람과 초소가 자세해져요.' },
    { f: 'd28', w: '흐름은 데모와 같아요. 쌍안경 관측 뒤 전쟁이 시작돼요.', b: '각진 사람이 옷 주름과 얼굴이 있는 사람으로 바뀌었어요.', a: '라면, 달리기, 다리, 트럭이 한 미션으로 이어져요.' },
    { f: 'now', w: '박도현과 라면을 먹다가 포격을 맞고, 다리까지 뛰어가 직접 무너뜨린 뒤 트럭에 매달려 떠나요.', b: '「배수진」을 합쳤어요. 다리를 버티며 지키는 대신 포격 속을 달리고, 판처파우스트 한 발로 끝내요.' }] },
  { id: 'm2', v: [
    { f: 'demo', w: '제목이 「잿빛 여섯 시간」이었어요. 회령 광장에서 몰려오는 적을 버텨 내는 미션이에요.', a: '같은 광장 전투를 더 다듬은 모습으로 이어 가요.' },
    { f: 'd23', w: '여전히 광장을 지키고, 마지막 공세를 버티면 끝나요.', b: '목표와 순서는 거의 같아요. 건물 창과 벽, 차량이 자세해졌어요.', a: '광장이 통째로 사라지고 옥상에서 시작해요.' },
    { f: 'now', w: '옥상 저격 → 백화점 → 기우는 건물에서 미끄러짐 → 우체국 → 트럭 탈출로 도시를 가로질러요.', b: '한곳에서 버티기가 계속 움직이는 탈출이 됐어요. 제목도 「잿빛 도시」로 바뀌었어요.' }] },
  { id: 'm4', v: [
    { f: 'demo', w: '강태현과 우리 분대가 폐공장에 들어가 문서를 훔치고 트럭으로 문을 뚫고 나와요.', a: '흐름은 같고 밤 풍경과 총이 다듬어져요.' },
    { f: 'd23', w: '데모와 같은 순서예요. 지휘실에서 문서를 챙겨 트럭에 타요.', b: '목표는 그대로예요. 총과 사람의 움직임이 나아졌어요.', a: '주인공이 미 해병 에단 콜로 바뀌어요.' },
    { f: 'now', w: '길리슈트를 입은 해병 셋이 탐조등 밑을 기고, 판자 틈으로 볼코프를 엿봐요. 끝에는 치누크로 탈출해요.', b: '총싸움이 숨죽이는 잠입이 됐어요. 공장도 새로 지었어요.' }] },
  { id: 'm5', v: [
    { f: 'demo', w: '고개 참호를 지키며 유도미사일로 전차를 잡아요. 폐광산 탈출은 「공백」이라는 다른 미션이었어요.', a: '두 미션으로 나뉜 채 이어져요.' },
    { f: 'd23', w: '방어, 유도미사일, 포격, 후퇴 순서예요. 「공백」은 아직 따로 있어요.', b: '순서는 데모와 같아요. 눈 덮인 고개와 무기가 다듬어졌어요.', a: '「공백」이 합쳐지고 눈사태가 생겨요.' },
    { f: 'now', w: '전차가 머리 위로 참호를 넘고, 산이 무너지고, 다친 강태현을 업고 갱도를 빠져나가요.', b: '버티는 미션이 쫓기는 미션이 됐어요. 강태현이 다치는 장면도 여기서 생겼어요.' }] },
  { id: 'm7', v: [
    { f: 'demo', w: 'K21을 타고 버스 행렬을 지키다가, 노량진역에서 열차로 평택에 가요.', a: '열차가 헬기로 바뀌고 용산역이 생겨요.' },
    { f: 'd23', w: 'K808, 서울역 광장, 헬기 비행, 용산역 레펠, 노량진의 치누크까지 여덟 구간이에요.', b: '세 구간이 여덟 구간으로 늘었어요. 불붙은 장갑차에서 기어 나오는 장면도 생겼어요.', a: '흐름은 그대로, 보이는 것만 새로워져요.' },
    { f: 'now', w: '이전 버전과 같은 흐름이에요. 리메이크는 아직이에요.', b: '사람과 차량, 전투기 모델, 대사가 바뀌었어요.' }] },
  { id: 'm8', v: [
    { f: 'demo', w: '평택 기지에서 마이어스 대령의 브리핑을 들어요. 강태현이 배웅하러 와요.', a: '분대원에게 말을 걸 수 있게 돼요.' },
    { f: 'd23', w: '기지를 걸으며 분대원들과 이야기하고 브리핑을 들어요.', b: '보기만 하던 기지에 할 일이 생겼어요.', a: '실제 캠프 험프리스 모양으로 새로 지어요.' },
    { f: 'now', w: '치누크를 타고 도착해 일하는 사람 약 110명 사이를 지나고, 의자에 앉아 브리핑을 들은 뒤 대열과 출동해요.', b: '항공사진대로 지은 기지예요. 도착부터 출동까지 전부 내 눈으로 봐요.' }] },
  { id: 'm9', v: [
    { f: 'demo', w: '바다에서 방벽 앞에 내려, 전차가 길을 뚫을 때까지 버티고 항만으로 들어가요.', a: '항만이 용유도 해변과 공항으로 바뀌어요.' },
    { f: 'd23', w: '해변에 내린 뒤 K808로 공항 남쪽 도로와 청라하늘대교를 달리고, 폭탄을 해체해요.', b: '무대가 실제 인천 지형이 됐어요. 다리 위 폭탄 해체도 생겼어요.', a: '차로 달리던 공항을 헬기와 발로 지나가요.' },
    { f: 'now', w: '헬기로 공항에 들어가 제2터미널 안에서 싸우고, 수송기 두 대를 떨어뜨린 뒤 다리로 가요.', b: '도로 구간이 빠지고 터미널 전투와 수송기 추락이 들어갔어요.' }] },
  { id: 'm9h', v: [
    { f: 'demo', m: 'm9b', w: '상륙장갑차로 모래언덕에 내려 해안포를 함포로 부수고, 다리에서 적 기갑을 막아요.', a: '모래언덕 대신 거진 마을이 생겨요.' },
    { f: 'd23', m: 'm9b', w: '상륙정으로 방파제에 닿아 마을 골목을 지나고, 7번 국도 고가를 폭파해요.', b: '마을 시가전과 고가 폭파가 새로 생겼어요.', a: '배 대신 블랙호크로 상륙해요.' },
    { f: 'now', w: '블랙호크를 타고 가다 맞아 비상 착륙하고, 해변을 돌파해 마을로 들어가요.', b: '시작이 상륙정에서 헬기로 바뀌었어요. 마을부터는 이전 버전을 이어받았어요.' }] },
  { id: 'm10a', v: [
    { f: 'demo', w: '경인고속도로에서 매복을 뚫고 요금소 전차를 공습으로 잡아요. 한강 앞에서 멈춰요.', a: '고속도로 뒤에 국회대로가 붙어요.' },
    { f: 'd23', w: '해치 기관총으로 달리고, 램프 전차를 공습한 뒤 국회대로로 여의도까지 가요.', b: '네 구간이 여섯 구간이 되고, 무너진 터널을 기어 나와 엎드린 채 눈앞의 전투를 보는 장면이 생겼어요.', a: '윤하린이 터널에서 전사하고, 끝이 국회로 바뀌어요.' },
    { f: 'now', w: '무너진 터널에서 윤하린을 잃고, 그 장교를 쫓아 국회 안을 지나 옥상에서 돔을 밝혀요.', b: '여의도와 국회의사당 안팎이 새로 생겼어요. 이야기의 중심도 길에서 사람으로 옮겨 갔어요.' }] },
  { id: 'm10', v: [
    { f: 'demo', w: '헬기에서 한강대교부터 광화문까지 길을 열어요. 헬기 이름은 "수리온", "독수리"였어요.', a: '문 옆 미니건과 단독 비행이 생겨요.' },
    { f: 'd23', w: '우리 헬기만 경부선을 따라 날고, 서울역에서 대열과 만난 뒤 광화문에 내려 시민을 구하고 태극기를 올려요.', b: '대피소와 기념관의 태극기가 생겼어요. 비행도 직접 선회하며 쏘는 느낌으로 바뀌었어요.', a: '흐름은 그대로, 보이는 것만 새로워져요.' },
    { f: 'now', w: '이전 버전과 같은 흐름이에요. 리메이크는 아직이에요.', b: '사람 모델과 헬기 움직임이 바뀌었고, 전사한 윤하린의 무전을 다른 분대원이 맡아요.' }] },
  { id: 'm10b', v: [
    { f: 'demo', w: '대동강을 건너 부교가 놓일 때까지 버티고, 다연장과 전차를 차례로 없애며 평양역으로 가요.', a: '순서를 거의 그대로 이어 가요.' },
    { f: 'd23', w: '데모와 같은 다섯 구간이에요. 전차와 장갑차 수를 채우면 진행돼요.', b: '목표는 같아요. 도시와 폭발, 병사의 움직임이 다듬어졌어요.', a: '숫자 채우기가 모두 사라져요.' },
    { f: 'now', w: '직접 노를 젓다 물에 빠지고, 아파트 벽을 뚫으며 올라가고, 시계탑이 쓰러진 역에 태극기를 올려요.', b: '버티기와 숫자 세기 대신 장면마다 하는 일이 달라졌어요.' }] },
  { id: 'm10c', v: [
    { none: '데모', d: '2026.11.03', w: '이때는 없던 미션이에요. 평양 다음이 바로 「해빙」이었어요.' },
    { none: '이전', d: '2026.12.23', w: '아직 없어요. 사흘 뒤인 12월 26일에 새로 생겼어요.' },
    { f: 'now', w: '러시아군 통신장교 소콜로프가 되어, 볼코프의 사령부에서 진실을 담은 전문을 보내요.', b: '적의 눈으로 보는 첫 미션이에요. 「해빙」에서 쳐들어가는 바로 그 건물이 무대예요.' }] },
  { id: 'm11', v: [
    { f: 'demo', w: '주인공이 한지운이에요. 로켓으로 볼코프의 전차를 세우고 올라타 끝을 낸 뒤 부교를 지켜요.', a: '주인공이 서한준으로 바뀌어요.' },
    { f: 'd23', w: '데모와 같은 순서예요. 이번에는 서한준이 한지운에게 로켓을 받아요.', b: '로켓을 주고받는 두 사람의 자리가 바뀌었어요.', a: '로켓 대신 달리는 전차에 매달려요.' },
    { f: 'now', w: '강변 돌격 뒤 흔들리는 부교에서 전차에 매달리고, 가라앉는 전차와 부교 위에서 볼코프와 맨손으로 싸워요.', b: '멀리서 쏘던 결말이 눈앞의 결투가 됐어요. 강태현이 남는 마지막도 다시 만들었어요.' }] },
  { id: 'ep', v: [
    { f: 'demo', w: '1년 뒤 다시 지은 초소예요. 한지운과 리선우가 찾아오고, 마지막 보고를 해요.', a: '같은 이야기를 지켜 가요.' },
    { f: 'd23', w: '흐름과 목표가 데모와 같아요.', b: '초소와 눈 내리는 밤이 조금 더 또렷해졌어요.', a: '사람의 얼굴과 옷이 새로워져요.' },
    { f: 'now', w: '세 버전 내내 뼈대가 그대로인 미션이에요. "이상 무"로 끝나요.', b: '사람 모델이 바뀌어 표정과 몸짓이 보여요.' }] },
];
SCREENS.push('museum');
let VER_I = 0;
const verOn = () => !!G.admin || VERS.every((x) => progress[x.id]);
/* admin mode goes along to the old build and back, and is not handed to anyone who came without it */
function verLeave(url) { try { if (G.admin) sessionStorage.setItem('ww3_adm', '1'); else sessionStorage.removeItem('ww3_adm'); } catch (e) {} location.href = url; }
function verOpen(id) { const i = VERS.findIndex((x) => x.id === id || x.v.some((q) => q.m === id)); if (!verOn()) return; VER_I = i < 0 ? 0 : i; if ($('museum').hidden) openScreen('museum'); verFill(); }
function verFill() {
  const E = VERS[VER_I], mi = MISSIONS.findIndex((m) => m.id === E.id), M = MISSIONS[mi], box = $('verRooms'); $('verTitle').textContent = M.title; $('verNo').textContent = `${VER_I + 1} / ${VERS.length}`; box.innerHTML = '';
  E.v.forEach((v, k) => {
    const [file, name, date] = v.none ? [null, v.none, v.d] : VER_FILES[v.f], c = document.createElement('article'); c.className = 'ver' + (v.f === 'now' ? ' on' : '');
    c.innerHTML = `<div class="ver-t"><b>${name}</b><span>${date}</span></div><div class="ver-p"></div><h4>이 버전에선</h4><p>${v.w}</p>${v.b ? `<h4>전 버전과 달라진 점</h4><p>${v.b}</p>` : ''}${v.a ? `<h4>다음 버전에서는</h4><p>${v.a}</p>` : ''}`; const p = c.querySelector('.ver-p');
    if (v.none) p.textContent = '아직 없던 미션'; else { p.style.backgroundImage = `url(versions/${E.id}-${k}.jpg)`; const b = document.createElement('button'); b.className = 'go'; b.textContent = '이 버전 해 보기'; b.onclick = () => { SFX.uiOk(); if (file) verLeave(`${file}.html#m=${v.m || E.id}`); else { initAudio(); startMission(mi); } }; c.appendChild(b); }
    box.appendChild(c);
  });
}
function verStep(d) { VER_I = (VER_I + d + VERS.length) % VERS.length; SFX.uiMove(); verFill(); }
/* back from an old build: to the room it was opened from */
function verReturn() { let id = null; try { if (sessionStorage.getItem('ww3_adm')) G.admin = true; sessionStorage.removeItem('ww3_adm'); id = sessionStorage.getItem('ww3_ver'); sessionStorage.removeItem('ww3_ver'); } catch (e) {} if (id) verOpen(id); }
