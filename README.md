# 까사비 CASA B — 스튜디오 웹사이트

Studio. 까사비(CASA B)의 공식 사이트입니다. 주거 인테리어 스튜디오의 소개, 완공 프로젝트, 상담 문의를 담은 **단일 페이지 정적 사이트**로, GitHub Pages에서 바로 호스팅됩니다.

- 라이브(배포 후): https://brandon-oh-kor.github.io/casab/ — 저장소 생성 후 첫 push와 함께 공개됩니다.
- 저장소: https://github.com/Brandon-Oh-kor/casab

## 구성

```
casab-site/
├── index.html              # 전체 페이지 (히어로 · Studio · About us · Project · Process · Contact · Q&A)
├── favicon.ico
├── assets/
│   ├── css/style.css
│   ├── js/main.js          # 히어로 슬라이드, 스크롤 리빌, 라이트박스, 문의 메일 링크
│   ├── img/                # 프로젝트 사진 (WebP + JPEG, 640·1280·1920·2560px)
│   └── logo/               # CASA B 로고·심볼·파비콘
└── README.md
```

- 외부 의존성은 Google Fonts(Cormorant Garamond · Noto Sans KR) 하나뿐이며, 로드되지 않아도 시스템 폰트로 표시됩니다.
- 모든 경로가 상대 경로라 `/casab/` 하위 경로와 `casab.kr` 루트 도메인 양쪽에서 동일하게 동작합니다.

## 문의 폼

서버가 없는 정적 사이트이므로, 폼을 제출하면 방문자의 메일 앱에 `obj8068@naver.com` 앞으로 정리된 메일이 열립니다. 별도 백엔드가 필요해지면 Formspree·Google Forms 등으로 교체할 수 있습니다.

## 사진

- 양재 파빌리온 나동(27평), 강북 래미안트리베라2차(42평) 완공 사진만 사용했습니다.
- 그 외 현장 사진과 개인 주소는 사이트에 포함하지 않았습니다.

## 나중에 `casab.kr` 연결하기

1. GitHub 저장소 → Settings → Pages → Custom domain에 `casab.kr` 입력 후 Save (루트에 `CNAME` 파일이 자동 생성됩니다).
2. 도메인 등록업체 DNS에서
   - `A` 레코드: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `www` CNAME: `brandon-oh-kor.github.io`
3. DNS 전파 후 Pages 설정에서 **Enforce HTTPS**를 켭니다.

## 수정하기

`index.html`의 문구를 직접 고치거나, 큰 변경은 Pickle에 요청하면 됩니다. 커밋 후 `main` 브랜치에 push하면 1~2분 안에 사이트에 반영됩니다.

---

© Studio. 까사비 (CASA B). All rights reserved.
