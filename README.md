# 인터랙티브 자기소개 페이지 (GitHub Pages)

이 프로젝트는 `resc863`의 GitHub 프로필 데이터를 이용해 기여 그래프와 리포지토리 목록을 보여주는 정적 웹 페이지입니다.

## 주요 기능
- 최근 1년 GitHub 기여 그래프 표시 (공식 SVG 임베드)
- GitHub REST API를 통해 리포지토리 목록 로드
- 검색(이름/설명), 정렬(업데이트/스타/이름) 지원
- 라이트/다크 모드 토글 및 로컬 저장소에 테마 유지

## 로컬에서 미리보기 (선택)
PowerShell에서 간단한 서버를 띄워 미리볼 수 있습니다.

```powershell
# Python이 있다면
python -m http.server 5500

# 또는 Node.js가 있다면 (전역 설치 필요 없음)
npx serve -l 5500
```

브라우저에서 http://localhost:5500 (또는 출력된 주소)로 접속하세요.

## GitHub Pages 배포
1) 리포지토리를 GitHub에 푸시합니다.
2) GitHub 리포지토리 Settings → Pages로 이동합니다.
3) Build and deployment에서 Source를 "Deploy from a branch"로 설정합니다.
4) Branch를 `main`(또는 기본 브랜치) / `/root`로 설정하고 Save 합니다.
5) 제공된 URL로 접속하면 페이지가 배포됩니다.

- 사용자 페이지(`username.github.io`) 리포지토리를 사용하면 루트에 그대로 배치하면 됩니다.
- 프로젝트 페이지를 쓰는 경우, Pages가 생성한 URL 경로 하위에서 동작합니다(상대 경로 사용이라 추가 설정 불필요).

## 주의사항
- GitHub API 무인증 호출은 IP당 제한(대략 60회/시간)이 있습니다. 과도한 새로고침 시 잠시 실패할 수 있습니다.
- 토픽 정보는 GitHub API 정책에 따라 일부 리포지토리에서 표시되지 않을 수 있습니다.

---
© resc863 · GitHub Pages