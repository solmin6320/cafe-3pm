# 카페 '오후 세 시' 홈페이지

학교 정문 건너편 카페 '오후 세 시'의 홈페이지입니다. HTML/CSS/JavaScript와 Firebase(Firestore, Authentication, Hosting)로 만듭니다.

- [칸반 보드](https://github.com/users/solmin6320/projects/1)
- [의뢰 내용과 요구사항 (노션)](https://historical-boot-a49.notion.site/8-Firebase-4284d88b5e9f81ab9db8c8527ccaf900)

## 시작하기

Node.js를 설치한 뒤 실행합니다. 깃 훅도 함께 연결됩니다.

```bash
npm install
```

## 작업 흐름 (GitHub Flow)

`main`은 배포용입니다. 모든 변경은 이슈 브랜치에서 만들고 PR로 합칩니다.

| 단계 | 클로드 스킬 | 칸반 컬럼 |
|---|---|---|
| 내용 검토: 의뢰인 확인이나 내용 확정이 필요한 이슈 | `/start`가 미정 내용을 질문 | Pending Review → Todo |
| 이슈 시작: 선행 이슈 확인, 브랜치 생성 | `/start <이슈번호>` | Todo → In Progress |
| 검사: 요구사항, 테스트, 깃 훅, 코드, 보안 | `/check` | In Progress |
| PR 올리기 (`/check` 통과 후에만 가능) | `/pr` | In Progress → In Review |
| PR 병합 | 직접 | In Review → Done |

## 깃 훅

| 훅 | 하는 일 |
|---|---|
| `pre-commit` | `main` 직접 커밋 차단, 브랜치 이름 검사 |
| `pre-push` | `main` 직접 푸시 차단, 브랜치 이름 검사, 코드 검사와 테스트 실행 |

브랜치 이름은 `종류/이슈번호-설명`입니다. 예: `feat/5-menu`
종류: `feat` `fix` `docs` `style` `refactor` `test` `chore`
