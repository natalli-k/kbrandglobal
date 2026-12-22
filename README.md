# kbrandglobal.com

K-BRAND GLOBAL 홈페이지와 관리자 페이지입니다. Next.js로 만들었고 Vercel에서 돌아갑니다.

- 홈페이지: https://kbrandglobal.com
- 관리자: https://kbrandglobal.com/admin

## 글·사진·영상 고치기

`/admin`에서 등록된 구글 계정으로 로그인해 고치고 **저장하고 공개**를 누릅니다. 배포는 필요 없습니다.
두 사람이 동시에 고치면 나중에 저장한 쪽에 안내가 뜨고, 먼저 저장한 내용은 지워지지 않습니다.

## 코드 고치고 배포하기

```bash
git clone https://github.com/natalli-k/kbrandglobal.git
cd kbrandglobal
npm install
cp .env.example .env.local   # 값 채우기
npm run dev                  # http://localhost:3000
```

1. 새 브랜치에서 고칩니다.
2. `npm test`, `npm run typecheck`, `npm run build`를 돌립니다.
3. 브랜치를 올리고 PR을 만들면 Vercel이 미리보기 주소를 댓글로 답니다.
4. PR을 `main`에 합치면 1~2분 뒤 kbrandglobal.com에 나갑니다.

되돌리려면 GitHub에서 그 PR의 **Revert**를 누르고 합칩니다.

로컬에서는 저장 내용이 `.data` 폴더에만 남고 실제 사이트는 바뀌지 않습니다. 사진 올리기는 Vercel Blob이 연결된 곳에서만 됩니다.

## Vercel 환경 변수

| 이름 | 내용 |
| --- | --- |
| `GOOGLE_CLIENT_ID` | 구글 로그인용 클라이언트 ID |
| `ADMIN_EMAILS` | 관리자 구글 메일, 쉼표로 구분. 빼면 로그인 중이던 사람도 바로 막힙니다 |
| `SESSION_SECRET` | 선택. 비워 두면 Blob 토큰에서 자동으로 만듭니다. 직접 정하려면 32자 이상(`openssl rand -hex 32`). 바꾸면 모두 로그아웃됩니다 |

사진과 글은 연결된 Vercel Blob(공개) 저장소 `kbrandglobal-blob`에 저장됩니다. 위 값은 Production에 이미 들어 있고, 바꾸려면 Vercel 팀 소유자(대표님)가 고칩니다. 환경 변수를 바꾸면 다시 배포해야 적용됩니다.

## 구글 로그인

Google Cloud Console의 OAuth 클라이언트(웹 애플리케이션)에서 **승인된 JavaScript 원본**에 `https://kbrandglobal.com`과 `http://localhost:3000`을 넣습니다. 클라이언트 보안 비밀번호는 쓰지 않습니다. 미리보기 주소에서는 구글 로그인이 되지 않습니다.

## 지켜 주세요

- 비밀번호, 토큰, 관리자 메일은 코드에 넣지 않습니다.
- 실제 제품 라벨과 로고는 AI로 그리지 않고 직접 찍은 사진을 씁니다.
- 확인하지 않은 효능, 수치, 인증 표시는 올리지 않습니다.
