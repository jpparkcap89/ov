# 온라인 영상관

YouTube와 구글 드라이브 영상을 모아 보는 사이트입니다. 주소: https://movie.cap89.com

- 화면: 이 저장소의 GitHub Pages (`main` 브랜치 최상위)
- 백엔드·데이터: Apps Script와 구글 시트 '동영상 저장소' (`backend/`)
- `config.js`의 `API_URL`을 비우면 체험 모드(브라우저 저장)로 동작합니다.

## 스크립트 속성 (Apps Script → 프로젝트 설정)

| 이름 | 용도 |
|---|---|
| `ADMIN_PASSWORD` | 영상 등록·관리 로그인 (필수) |
| `GEMINI_API_KEY` | 제목·소개·태그·분류 AI 초안 (선택, 없으면 키워드 규칙) |
| `GEMINI_MODEL` | 모델 이름 (선택) |

비밀번호와 키는 이 저장소에 넣지 않습니다. 백엔드 코드를 고친 뒤에는 **배포 → 배포 관리 → 수정 → 새 버전**으로 다시 배포해야 반영됩니다.

영상 파일을 사이트에서 올리면 `backend/Code.gs`의 `UPLOAD_FOLDER_ID` 드라이브 폴더(링크가 있는 모든 사용자 보기)에 저장됩니다. 이미 드라이브에 있는 영상을 주소로 넣을 때는 **링크가 있는 모든 사용자**에게 공유해야 방문자가 볼 수 있습니다.

'링크 저장소' 메뉴는 관리자로 로그인했을 때만 보이며, `config.js`의 `SAVER_URL`(mov.cap89.com, 저장소 jpparkcap89/movie)을 화면 안에 그대로 불러옵니다.

움직이는 부품: Lucian UX/UI Prompt #029, #039, #080, #228, #435, #454 (MIT License © 2026 Seokwoooo)
