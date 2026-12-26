# 까사비 CASA B — 스튜디오 웹사이트

Studio. 까사비(CASA B)의 공식 사이트입니다. 주거 인테리어 스튜디오의 소개, 완공 프로젝트, 상담 문의를 담은 **단일 페이지 정적 사이트**로, GitHub Pages에서 바로 호스팅됩니다.

- 라이브: https://casab.kr/ (2026-12-27 `casab.kr` 연결. 이전 주소 https://brandon-oh-kor.github.io/casab/ 는 새 주소로 리디렉션됩니다.)
- 저장소: https://github.com/Brandon-Oh-kor/casab

## 구성

```
casab-site/
├── index.html              # 전체 페이지 (히어로 · Studio · About us · Project · Process · 공사비 계산기 · 견적 신청 · Q&A)
├── favicon.ico
├── assets/
│   ├── css/style.css
│   ├── js/main.js          # 히어로 슬라이드, 스크롤 리빌, 라이트박스
│   ├── js/estimate.js      # 예상 공사비 계산기(#calculator), 3단계 견적 신청 폼(#contact)
│   ├── img/                # 프로젝트 사진 (WebP + JPEG, 640·800·1280·1600·1920·2560px)
│   └── logo/               # CASA B 로고·심볼·파비콘
└── README.md
```

- 외부 의존성은 Google Fonts(Cormorant Garamond · Noto Sans KR) 하나뿐이며, 로드되지 않아도 시스템 폰트로 표시됩니다.
- 모든 경로가 상대 경로라 `/casab/` 하위 경로와 `casab.kr` 루트 도메인 양쪽에서 동일하게 동작합니다.

## 예상 공사비 계산기 · 견적 신청 폼

- `#calculator`는 주거 형태·분양평수(15~70평)·마감 등급(베이직 140 / 스탠다드 185 / 프리미엄 240만 원/평 선)과 공정별 선택(철거·목공·전기·바닥·주방·욕실·추가 옵션)을 반영해 예상 공사비 범위(±10%, VAT 별도)와 공정별 내역을 보여줍니다. 실제 시공 예시 프리셋 3개(이촌 25평 · 잠실 32평 · 본동 42평)가 있습니다. 실측 전 가견적입니다.
- `[내역 복사]`는 계산 요약을 클립보드로 복사하고, `[이 내역으로 견적 신청]`은 요약을 `#contact`의 3단계 견적 신청 폼(01 공간 정보 → 02 일정 및 현장 → 03 연락처 · 접수)에 첨부합니다.
- 폼 제출은 Web3Forms(`https://api.web3forms.com/submit`, `assets/js/estimate.js`의 `WEB3FORMS_ACCESS_KEY` 사용 — 클라이언트에 공개해도 되는 공개 키)로 JSON 전송되며, 수신 메일은 `obj8068@gmail.com`으로 갑니다. 연락처에 이메일을 적은 경우 그 주소를 회신 주소(`replyto`)로 자동 지정합니다. 네트워크 오류나 전송 실패 시 `mailto:obj8068@gmail.com` 버튼으로 같은 내용을 메일 앱에서 보낼 수 있습니다. (무료 플랜 월 250건 한도. Web3Forms는 서버 없이 브라우저에서 바로 호출하는 방식이라 Cloudflare 차단을 받지 않습니다.)

## 사진

- 2025년에 완공한 현장 6곳의 사진을 '현장 기록(Site Archive)' 카드 그리드에 모두 모았습니다: 양재 파빌리온 나동(27평), 강북 래미안트리베라2차(42평), 잠실 파크리오, 마포 서강지에스, 본동 삼성래미안, 이촌 코오롱아파트.
- 카드는 연도로 걸러 볼 수 있고, 카드를 누르면 해당 현장의 사진이 라이트박스 슬라이드로 열립니다.
- 히어로 슬라이드는 4장으로, 양재 파빌리온 · 래미안트리베라2차 · 잠실 파크리오 · 마포 서강지에스의 대표 사진을 골고루 섞었습니다.
- '설계 제안(3D Render)' 섹션은 시공 전 3D 설계안입니다. 완공 사진과 헷갈리지 않도록 별도 섹션과 `3D 설계안` 배지로 구분했고, 방이 코오롱 현장을 담았습니다.
- 고객 실명·동호수·정확한 주소는 사이트에 넣지 않았고, 단지명과 지역·평형 수준으로만 표기했습니다. 사진 파일의 EXIF(촬영 위치 등)도 모두 제거했습니다.
- 사진은 WebP(800px 카드용, 1600px 라이트박스용)로 최적화되어 있어 전체 용량이 작습니다.

## `casab.kr` 도메인 연결 (2026-12-27 완료)

1. 루트 `CNAME` 파일에 `casab.kr`을 두어 GitHub Pages Custom domain에 연결했습니다.
2. 가비아 DNS 관리툴에 기록을 저장했습니다.
   - `A` 레코드(`@`): `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (TTL 600)
   - `www` CNAME: `brandon-oh-kor.github.io.` (TTL 600)
3. 인증서 발급 후 `https://casab.kr`과 `https://www.casab.kr` 모두 동작합니다(`https://www.casab.kr` → `https://casab.kr/` 리디렉트). 도메인을 바꾸면 GitHub이 **Enforce HTTPS**를 자동으로 풀기 때문에 Settings → Pages에서 다시 체크해야 하며, 그 전까지는 `http://casab.kr/`이 http로 열립니다.
4. 문의 이메일은 아직 `obj8068@gmail.com`입니다. `casab.kr` 메일 수신 서버를 연결하기 전에는 `contact@casab.kr` 같은 도메인 주소를 쓰지 않습니다.

## 수정하기

`index.html`의 문구를 직접 고치거나, 큰 변경은 Pickle에 요청하면 됩니다. 커밋 후 `main` 브랜치에 push하면 1~2분 안에 사이트에 반영됩니다.

---

© Studio. 까사비 (CASA B). All rights reserved.
