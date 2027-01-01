# StarFinder AR · 별자리 탐색 & 은하수 촬영 가이드

GPS와 스마트폰 센서(자이로·가속도·지자기)를 활용해 하늘에 별자리와 은하수를 표시하고, 은하수 최적 촬영 시간·NPF 룰 셔터스피드 계산·적색 야간 모드를 제공하는 **오프라인 우선(Offline-first) PWA**입니다.

## 주요 기능
- **AR 카메라 / 가상 하늘 탐색**: 별자리 선·이름(한글), 주요 항성, 행성, 달(실시간 위상), Messier 성운·성단·은하수 중심부 표시
- **센서 융합 및 진북 보정**: 쿼터니언 기반 방향 센서(천정 짐벌락 방지), WMM2025 편각 자동 보정, 나침반 수동 미세 보정
- **은하수 촬영 플래너**: 은하수 중심부 고도 곡선, 천문박명·월출입·조명률, 최적 촬영 창 자동 도출, 인터랙티브 시간 슬라이더 및 `여름 성수기` 미리보기
- **NPF · 500 룰 계산기**: 스마트폰/풀프레임/APS-C/MFT 프리셋, 초점거리·조리개·픽셀 피치 조절 → 별 흐름 없는 최대 셔터스피드 및 ISO/WB 가이드
- **적색 야간 모드(Red Light UI)**: 암순응 보호용 적색 인터페이스
- **촬영 체크리스트 & 오프라인 지원**: `localStorage` 자동 저장, Service Worker 캐싱

## GitHub Pages 배포 방법 (핸드폰에서 실행하기)
이 앱은 빌드 과정이 없는 순수 정적 웹 앱이므로 GitHub Pages로 바로 무료 HTTPS 배포할 수 있습니다.

1. GitHub에서 새 저장소(Repository)를 **Public**으로 생성합니다 (예: `star-explorer`).
2. 저장소 페이지에서 **Add file → Upload files**를 눌러 이 폴더 안의 파일과 하위 폴더(`index.html`, `styles.css`, `sw.js`, `manifest.webmanifest`, `.nojekyll`, `js/`, `icons/`)를 모두 업로드하고 **Commit changes**를 누릅니다.
3. 저장소 상단 **Settings → Pages**로 이동합니다.
4. **Build and deployment → Source**를 `Deploy from a branch`, **Branch**를 `main` / `/ (root)`로 선택하고 **Save**를 누릅니다.
5. 약 1~2분 뒤 표시되는 주소(`https://<아이디>.github.io/<저장소명>/`)를 핸드폰 Safari/Chrome으로 엽니다.
6. 브라우저 메뉴에서 **홈 화면에 추가**를 누르면 통신이 끊기는 관측지에서도 오프라인 앱처럼 사용할 수 있습니다.

## PC 로컬 실행 (Windows PowerShell)
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\serve.ps1 -Port 8080
```
브라우저에서 `http://localhost:8080` 접속
