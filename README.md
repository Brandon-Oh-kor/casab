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
│   ├── img/                # 프로젝트 사진 (WebP + JPEG, 640·800·1280·1600·1920·2560px)
│   └── logo/               # CASA B 로고·심볼·파비콘
└── README.md
```

- 외부 의존성은 Google Fonts(Cormorant Garamond · Noto Sans KR) 하나뿐이며, 로드되지 않아도 시스템 폰트로 표시됩니다.
- 모든 경로가 상대 경로라 `/casab/` 하위 경로와 `casab.kr` 루트 도메인 양쪽에서 동일하게 동작합니다.

## 문의 폼

서버가 없는 정적 사이트이므로, 폼을 제출하면 방문자의 메일 앱에 `obj8068@gmail.com` 앞으로 정리된 메일이 열립니다. 별도 백엔드가 필요해지면 Formspree·Google Forms 등으로 교체할 수 있습니다.

## 사진

- 2025~2026년에 완공한 현장 8곳의 사진을 '현장 기록(Site Archive)' 카드 그리드에 모두 모았습니다: 양재 파빌리온 나동(27평), 강북 래미안트리베라2차(42평), 고래힐, 상도동 단독주택, 잠실 파크리오, 마포 서강지에스, 본동 삼성래미안, 이촌 코오롱아파트.
- 카드는 연도(2025 / 2026)로 걸러 볼 수 있고, 카드를 누르면 해당 현장의 사진이 라이트박스 슬라이드로 열립니다.
- 히어로 슬라이드는 6장으로, 양재 파빌리온 · 고래힐 · 상도동 단독주택 · 래미안트리베라2차 · 잠실 파크리오 · 마포 서강지에스의 대표 사진을 골고루 섞었습니다.
- '설계 제안(3D Render)' 섹션은 시공 전 3D 설계안입니다. 완공 사진과 헷갈리지 않도록 별도 섹션과 `3D 설계안` 배지로 구분했고, 구리 인창2차 e편한세상과 방이 코오롱 두 현장을 담았습니다.
- 고객 실명·동호수·정확한 주소는 사이트에 넣지 않았고, 단지명과 지역·평형 수준으로만 표기했습니다. 사진 파일의 EXIF(촬영 위치 등)도 모두 제거했습니다.
- 사진은 WebP(800px 카드용, 1600px 라이트박스용)로 최적화되어 있어 전체 용량이 작습니다.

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
