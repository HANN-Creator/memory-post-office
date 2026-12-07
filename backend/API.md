# API 계약

기본 경로: `http://localhost:8080/api/v1`

인증이 필요한 요청은 `Authorization: Bearer <accessToken>` 헤더를 사용합니다. JSON 요청에는 `Content-Type: application/json`을 넣습니다. 날짜는 ISO 8601 UTC로 반환합니다.

## 엔드포인트

| 메서드 | 경로 | 인증 | 설명 |
| --- | --- | --- | --- |
| POST | /auth/signup | 없음 | 회원가입, 로그인 토큰 발급 (201) |
| POST | /auth/login | 없음 | 이메일·비밀번호 로그인 |
| POST | /auth/kakao/native | 없음 | Android 카카오 SDK 액세스 토큰 검증 후 앱 세션 발급 |
| POST | /auth/kakao/start | 없음 | 웹·iOS·Android 대체 경로의 카카오 브라우저 인증 시작 |
| GET | /auth/kakao/callback | 없음 | 카카오 브라우저 인증 콜백 |
| POST | /auth/kakao/finish | 없음 | 브라우저 인증 완료 후 앱 세션 발급 |
| POST | /auth/logout | 필요 | 현재 토큰 폐기 (204) |
| POST | /auth/recovery | 없음 | 계정 찾기 메일 (202, 미설정 시 503) |
| POST | /auth/password/reset | 없음 | 6자리 코드로 비밀번호 변경 |
| GET | /me | 필요 | 내 회원 정보 |
| PUT | /me | 필요 | 이름 변경, 본문 `{ "name": "새 이름" }` |
| GET | /me/summary | 필요 | 활동·체험 개수 |
| GET | /activities | 없음 | 여섯 활동 영역 |
| GET | /activities/exercises | 없음 | 신규 13개 문항, 정답·해설 제외 |
| GET | /activities/exercises/picture-match-v1 | 없음 | 꽃 그림 예시 문제 |
| POST | /activity-attempts | 필요 | 답안 제출·서버 채점·저장 (201) |
| GET | /activity-attempts | 필요 | 내 답안 기록 |
| GET | /activity-attempts/latest-by-activity | 필요 | 여섯 영역별 가장 최근 활동 기록 |
| GET | /walk-courses | 없음 | 예시 코스 검색 |
| GET | /walk-routing/status | 없음 | TMAP 경로 중계 설정 유무 |
| POST | /walk-routing/pedestrian | 없음 | TMAP 보행 경로 조회·GeoJSON 반환 |
| POST | /walk-records | 필요 | 산책 체험 기록 저장 (201) |
| GET | /walk-records | 필요 | 내 산책 체험 기록 |
| GET | /membership/plans | 없음 | 상품·가격·결제 준비 여부 |
| GET | /membership | 필요 | 현재 이용권 상태·만료일 |
| POST | /payments/orders | 필요 | 서버 가격으로 주문 생성 (201) |
| GET | /payments/orders | 필요 | 내 주문 목록, 페이지 조회 |
| GET | /payments/orders/{id} | 필요 | 내 주문 상태 |
| POST | /payments/confirm | 필요 | PG 결과 확인·이용권 발급 |

목록은 `?page=0&size=20`으로 조회합니다. size는 1~50이며 `{ "items": [], "page": 0, "hasNext": false }` 형태입니다. 타인의 주문 ID는 404를 반환합니다.

## 계정

회원가입:

```json
{"name":"테스트 사용자","username":"memoryuser","email":"example@example.invalid","password":"Example-Password9"}
```

로그인:

```json
{"identifier":"memoryuser","password":"Example-Password9"}
```

성공 응답은 `accessToken`, `tokenType: "Bearer"`, `expiresAt`, `user: { id, name, username, email, createdAt }`를 포함합니다. 비밀번호·비밀번호 해시·토큰 해시는 응답하지 않습니다. 아이디는 영문으로 시작하는 4~20자의 영문·숫자·밑줄이며 대소문자를 구분하지 않습니다. 기존 계정처럼 아이디가 없는 경우에는 이메일로 로그인할 수 있습니다. 이메일은 공백 제거와 소문자 정규화를 적용합니다. 비밀번호는 8~64자, UTF-8 기준 최대 72바이트입니다.

Android SDK 로그인은 `POST /auth/kakao/native`에 `{ "accessToken": "카카오 SDK 액세스 토큰" }`을 보냅니다. 서버가 카카오의 토큰 정보 API에서 사용자 ID, 만료 시간, `KAKAO_APP_ID`를 확인하고 사용자 정보 API의 ID까지 대조한 후 같은 형식의 앱 세션을 반환합니다. 카카오 액세스 토큰을 앱 로그인 토큰처럼 다른 API에 보내지 않습니다.

계정 찾기:

```json
{"mode":"password","email":"example@example.invalid"}
```

mode는 `identifier` 또는 `password`입니다. 비밀번호 모드의 응답 `challengeId`와 이메일로 받은 코드로 재설정합니다.

```json
{"challengeId":"응답의 UUID","code":"123456","password":"New-Password9"}
```

## 인지활동과 산책

답안 저장. correct나 점수는 클라이언트가 지정하지 않습니다.

```json
{"requestId":"새 UUID","exerciseId":"picture-match-v1","answer":"coral"}
```

기존 `picture-match-v1`의 answer는 `yellow`, `coral`, `blue` 중 하나입니다. 다른 문항의 선택형 answer는 공개 문항의 choices.id, 순서형은 모든 choices.id를 고른 순서대로 쉼표로 이어 보냅니다(예: `wet,soap,rinse,dry`). 회상형은 공백이 아닌 최대 2,000자의 이야기입니다. 허용되지 않은 보기·중복 카드·빠진 카드는 400입니다.

같은 requestId로 같은 요청을 다시 보내면 기존 기록을 반환합니다. 같은 requestId로 답을 바꾸면 409입니다. 다시 풀기는 새 requestId를 사용합니다. 응답에는 기존 필드 외에 `title`, `feedback`, `scored`가 있습니다. 회상형은 `scored=false`이므로 정답/오답으로 표시하지 않습니다. `correct=true`는 이 경우 글을 남겼다는 완료 표시입니다.

코스 검색:

```text
GET /walk-courses?minutes=30&visits=park,postoffice&avoids=stairs
```

- minutes: 15, 30, 45 (기본 30), ±5분 안의 예시 코스
- visits: park, postoffice, flowers — 선택한 장소를 모두 포함
- avoids: stairs, slope, crowded — 선택한 조건을 모두 제외
- 응답: `{ "mode": "DEMO", "courses": [...] }`

체험 저장:

```json
{"requestId":"새 UUID","courseId":"park","durationSeconds":120}
```

시간은 0~86400초입니다. 응답의 mode는 항상 DEMO입니다. GPS나 실제 걸음 수를 저장하는 API가 아닙니다.

## 실제 보행 경로

`GET /walk-routing/status`:

```json
{"provider":"tmap","available":false}
```

`available`은 서버의 기능 활성화와 키 설정 유무만 나타냅니다. 키 인증·할당량·실제 경로 조회 성공 여부를 뜻하지 않습니다.

`POST /walk-routing/pedestrian`:

```json
{
  "start":{"latitude":37.8813,"longitude":127.7298},
  "end":{"latitude":37.8850,"longitude":127.7350},
  "waypoints":[],
  "option":0
}
```

- 국내 좌표 범위: 위도 32~40, 경도 124~132. `waypoints` 배열은 필수이며 0~5개입니다. 출발·경유·도착 사이 직선 거리 합은 5m~10km입니다.
- `option`: 0 추천, 4 추천·대로 우선, 10 최단, 30 최단·계단 제외. 사용자 지정 장소 이름이나 앱키는 요청하지 않습니다.
- 성공 응답은 TMAP `FeatureCollection` GeoJSON이며 `Cache-Control: no-store`입니다. 선 좌표는 `[경도, 위도]`, 출발 Point의 `totalTime`은 초, `totalDistance`는 미터입니다. 앱은 선 연결·출발/도착/경유지 일치·단위를 확인한 뒤 사용합니다.
- 이 API는 한 구간을 중계합니다. 왕복 후보 구성, 모든 방문 핀 경유, 시간 ±5분과 × 주변 50m 제외, 우회 재조회는 앱의 `roadRoutes.ts`에서 수행합니다. 서버 응답 자체가 회피 검사를 완료한 코스라는 뜻은 아닙니다.
- 요청 제한: IP당 분당 30회, 서버 전체 분당 120회, 공급자 동시 요청 4개. 좌표는 DB에 저장하지 않습니다. 실제 경로를 `/walk-records`의 예시 코스 ID로 저장하지 않습니다.

| 상태 | code | 의미 |
| --- | --- | --- |
| 400 | INVALID_REQUEST | 좌표·경유지·옵션 등 입력 오류 |
| 422 | WALK_ROUTE_NOT_FOUND | 지점을 잇는 경로를 찾지 못함 |
| 429 | WALK_ROUTING_BUSY | 앱 서버 또는 공급자 요청 제한 |
| 502 | WALK_PROVIDER_AUTH | 공급자 키 인증·권한 실패 |
| 502 | WALK_PROVIDER_UNAVAILABLE | 공급자 실패·시간 초과·응답 오류 |
| 503 | WALK_ROUTING_NOT_CONFIGURED | 기능 비활성화 또는 앱키 없음 |

## 결제

이용권 가격과 PG 설정이 모두 완료된 경우에만 주문을 만들 수 있습니다.

```json
{"requestId":"새 UUID","planId":"monthly"}
```

응답: `id`, `orderName`, `amount`, `currency`, `status`, `clientKey`, `createdAt`, `paidAt`. 상태는 승인 전 `PENDING`, 승인 후 `PAID`입니다. 앱 결제 SDK에서 서버가 반환한 주문 ID·금액을 그대로 사용해야 합니다. 카드번호나 CVC를 이 API로 보내지 않습니다.

결제 SDK의 인증 완료 후 서버 승인:

```json
{"orderId":"주문 UUID","paymentKey":"PG가 발급한 결제 키","amount":9900}
```

위 금액은 요청 형식 예시입니다. 상품 가격은 `MONTHLY_PRICE_KRW`로 정하며 기본값은 미정입니다. 서버는 저장된 금액과 PG의 승인 결과를 모두 확인합니다. 성공 상태는 PAID입니다. 현재 기본 설정은 결제 비활성화이며 실제 PG 결제를 수행하지 않았습니다.

## 오류

```json
{"code":"INVALID_CREDENTIALS","message":"이메일 주소와 비밀번호를 다시 확인해 주세요.","fields":{}}
```

400 입력 오류, 401 로그인 필요, 403 접근 거부, 404 내 정보에서 찾을 수 없음, 409 중복·수정 충돌, 429 인증 요청 제한, 502 PG 승인 미확인, 503 외부 서비스 미설정. 원본 비밀번호나 결제 시크릿을 로그에 기록하지 마세요.
