# scouter

- 개발 시작: 26.01.21

## API 코드 생성

Orval은 [저장된 OpenAPI 명세](schema.json)에서 서류 코멘트 조회·등록의 Zod 스키마와 타입, 요청 함수, TanStack Query 옵션과 훅을 생성합니다.

### 실행

Node.js 22.18 이상과 pnpm 11.5.2를 사용합니다. 처음에는 저장소 루트에서 `pnpm install --frozen-lockfile`로 의존성을 설치합니다.

```sh
# 서버 명세가 변경됐을 때만 실행
pnpm --filter @yourssu-inhouse/scouter fetch-schema

# 저장된 명세로 코드 생성
pnpm --filter @yourssu-inhouse/scouter api:generate
```

변경된 명세와 [생성 파일](src/apis/documents/generated/)을 함께 커밋합니다. 생성 도구나 [설정](orval.config.ts)을 바꿨다면 관련 설정과 lockfile 변경도 포함합니다.

### 스카우터에서 관리하는 부분

- **등록 요청**은 생성된 스키마로 검사합니다. 문항 ID와 답글의 부모 ID는 정수여야 합니다.
- **조회·수정 응답**의 ID는 기존처럼 소수도 허용합니다. 작성 시각(`createdAt`)은 생략할 수 있고, 값이 있으면 UTC 형식으로 검사합니다. 부모 ID가 생략되거나 `null`이면 화면에는 `null`을 전달합니다. 명세를 갱신할 때 이 [응답 호환 규칙](src/apis/documents/schema.ts)도 확인합니다.
- **인증과 전송**은 기존 `api`가 맡습니다. Orval이 넘겨준 조회 스키마로 [generatedRequest](src/apis/generatedRequest.ts)가 응답을 검사하므로 형식이 다르면 기존 오류 처리기에 `ZodError`가 전달됩니다. 본문 없는 등록 성공 응답(`201`)은 JSON으로 읽지 않습니다.
- **화면**은 생성된 옵션을 사용합니다. 조회와 등록 후 갱신에 같은 [지원자별 캐시 키](src/apis/documents/commentsQueryOptions.ts)를 쓰고, 목록을 갱신하는 시점과 알림 문구는 앱에서 정합니다.

현재 [생성 설정](orval.config.ts)은 등록 성공 응답의 `Location` 헤더에 빠진 문자열 자료형을 보완합니다. 서버 명세에 자료형이 추가되면 이 보정을 제거할 수 있습니다.

### 검증

```sh
pnpm --filter @yourssu-inhouse/scouter exec tsc -b --pretty false
pnpm --filter @yourssu-inhouse/scouter check:lint
pnpm --filter @yourssu-inhouse/scouter check:format
pnpm --filter @yourssu-inhouse/scouter test:api
```

같은 명세로 다시 생성했을 때는 생성 파일에 추가 변경이 없어야 합니다. [API 테스트](scripts/comment-api.test.ts)는 모의 응답으로 조회·수정의 호환성, 등록 요청과 빈 응답 처리, 지원자별 캐시 키를 확인합니다.

### 참고

- 생성된 요청 함수와 Query 훅의 구조는 [Orval 공식 React Query 예시](https://orval.dev/docs/guides/react-query/)에서 볼 수 있습니다.
- [플렉스의 React Query 전환 사례](https://flex.team/blog/2025/12/17/reactquery)는 생성 훅 안에 캐시 키를 감췄을 때 목록 갱신을 추적하기 어려웠던 경험과, 생성 범위를 요청 함수와 모델로 줄인 이유를 설명합니다.
