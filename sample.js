// 체험 모드용 예시 영상 (공개 YouTube 영상). GAS를 연결하면 쓰이지 않습니다.
window.SAMPLE = {
  categories: [
    { name: '수업·학습', emoji: '📚', keywords: '수업,학습,교과,국어,수학,사회,과학,영어,초등,학년,단원,탐구,실험,태양계,science,solar,lesson' },
    { name: '연수·강의', emoji: '🎓', keywords: '연수,강의,특강,워크숍,세미나,교원,교사,컨설팅,lecture,training,workshop' },
    { name: 'AI·코딩', emoji: '🤖', keywords: 'ai,인공지능,코딩,프로그래밍,앱스 스크립트,gemini,제미나이,claude,클로드,챗봇,신경망,로봇,coding,code,programming,neural,learning,python' },
    { name: '디지털 도구', emoji: '🧰', keywords: '구글,워크스페이스,클래스룸,크롬북,스프레드시트,시트,설문,캔바,패들렛,사용법,매뉴얼,google,workspace,chromebook,tutorial' },
    { name: '학교 행사', emoji: '🎉', keywords: '입학,졸업,운동회,학예회,축제,체험학습,행사,발표회,방송,동아리' },
    { name: '감상·예술', emoji: '🎬', keywords: '영화,애니메이션,음악,미술,뮤지컬,연주,감상,단편,film,movie,music,animation' },
    { name: '안내·홍보', emoji: '📢', keywords: '안내,홍보,소개,공지,설명회,캠페인,안전' },
    { name: '기타', emoji: '📁', keywords: '' },
  ],
  videos: [
    { id: 's1', source: 'youtube', videoId: 'WhWc3b3KhnY', title: '봄(Spring) — 블렌더 오픈 무비', desc: '블렌더 스튜디오가 공개한 단편 애니메이션입니다.', tags: ['애니메이션', '단편영화', '감상'], category: '감상·예술', author: 'Blender Studio', createdAt: '2026-12-31' },
    { id: 's2', source: 'youtube', videoId: 'libKVRa01L8', title: '태양계 기초(Solar System 101)', desc: '내셔널지오그래픽의 태양계 소개 영상입니다. 영어로 진행됩니다.', tags: ['과학', '태양계', '영어영상'], category: '수업·학습', author: 'National Geographic', createdAt: '2026-12-30' },
    { id: 's3', source: 'youtube', videoId: 'aircAruvnKk', title: '신경망이란 무엇인가? (딥러닝 1장)', desc: '3Blue1Brown 딥러닝 시리즈의 첫 번째 영상입니다. 영어로 진행됩니다.', tags: ['인공지능', '딥러닝', '신경망'], category: 'AI·코딩', author: '3Blue1Brown', createdAt: '2026-12-29' },
    { id: 's4', source: 'youtube', videoId: 'nKIu9yen5nc', title: '대부분의 학교가 가르치지 않는 것', desc: '코딩 교육의 필요성을 이야기하는 짧은 캠페인 영상입니다. 영어로 진행됩니다.', tags: ['코딩교육', '캠페인', '영어영상'], category: 'AI·코딩', author: 'CodeAI', createdAt: '2026-12-28' },
    { id: 's5', source: 'youtube', videoId: 'SkVqJ1SGeL0', title: '카미난데스 3: 야미고스', desc: '블렌더에서 공개한 카미난데스 시리즈의 세 번째 단편 애니메이션입니다.', tags: ['애니메이션', '단편영화'], category: '감상·예술', author: 'Blender', createdAt: '2026-12-27' },
    { id: 's6', source: 'youtube', videoId: '_cMxraX_5RE', title: '스프라이트 프라이트 — 블렌더 오픈 무비', desc: '블렌더 스튜디오가 공개한 단편 애니메이션입니다.', tags: ['애니메이션', '단편영화', '감상'], category: '감상·예술', author: 'Blender Studio', createdAt: '2026-12-26' },
  ],
};
