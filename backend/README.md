# 추억우체국 Spring Boot API

Java 21 / Spring Boot 4.1.1 / Gradle 8.14 / Spring Security / Spring Data JPA / Flyway.

## 실행

Windows PowerShell에서 이 폴더를 열고 실행합니다.

```powershell
.\gradlew.bat bootRun
```

또는 빌드된 실행 파일을 사용합니다.

```powershell
.\gradlew.bat test bootJar
java -jar build/libs/memory-post-office-api-1.0.0.jar
```

- 서버: `http://localhost:8080`
- 상태 확인: `http://localhost:8080/actuator/health`
- 기본 DB: `data/memorypost.mv.db`에 저장하는 H2 파일 DB. 서버를 다시 켜도 유지됩니다.
- Gradle Wrapper가 빌드 도구를 준비합니다. Java 21은 별도 설치가 필요합니다.
- 기본 바인딩은 `127.0.0.1`입니다. 휴대폰에서 연결할 때는 `SERVER_ADDRESS`와 앱의 `EXPO_PUBLIC_API_URL`을 해당 개발 환경에 맞게 설정하세요.
- 실제 계정이나 기본 관리자 계정을 자동으로 만들지 않습니다. 앱의 회원가입으로 생성합니다.

`.env.example`은 설정 목록입니다. Spring Boot가 이 파일을 자동으로 읽지는 않으므로 PowerShell의 `$env:변수명 = '값'` 또는 서버 실행 환경의 환경변수로 전달하세요. 로컬 실행과 소스 ZIP에는 결제·메일 자격 증명이 들어 있지 않습니다.

## 구현 범위

| 영역 | 동작 |
| --- | --- |
| 계정 | 회원가입, 이메일 로그인, 내 정보·이름 수정, 로그아웃, 로그인 토큰 만료·폐기 |
| 계정 찾기 | SMTP 설정 시 이메일 안내, 6자리 인증번호로 비밀번호 변경, 10분 유효·5회 제한·일회성 사용 |
| 인지활동 | 6개 영역, 꽃 그림·낱말·기억·모양·순서·회상 총 14개 예시 문항, 서버 채점, 개인별 기록 |
| 산책 | 시간·장소·제외 조건에 따른 예시 코스, 체험 시간 저장·목록 |
| 엽서 | 사용자별 작성·조회·수정·삭제, 페이지 조회, 수정 충돌 확인 |
| 요약 | 완료한 인지활동 수·산책 체험 수·엽서 수 |
| 이용권 | 서버 가격 설정, 주문 생성·개인별 목록·상세, 토스 승인 결과 검증, 30일 이용권 발급 |

비밀번호는 BCrypt(강도 12), 로그인 토큰은 SHA-256 해시로 DB에 저장합니다. 256비트 난수 토큰 원문은 발급 응답에서만 반환하며 기본 유효 기간은 12시간입니다. 사용자 번호는 로그인 토큰에서 결정합니다. 요청 본문의 사용자 번호로 저장 주체를 바꿀 수 없습니다. 활동·산책 저장과 주문 생성은 `requestId`로 재시도 중복을 방지합니다.

인증 요청은 단일 서버의 IP별 15분당 30회로 제한됩니다. 다중 서버 운영 환경에서는 공용 저장소를 쓰는 제한으로 교체해야 합니다. CORS는 명시한 출처만 허용하고, 쿠키 인증 없이 Authorization 헤더만 사용합니다.

## React Native 연결

상위 앱 폴더의 `src/services/api.ts`, `auth.ts`, `session.ts`, `data.ts`에서 호출합니다.

```text
EXPO_PUBLIC_API_URL=http://localhost:8080
```

웹과 iOS 시뮬레이터는 기본적으로 localhost, Android 에뮬레이터는 `10.0.2.2:8080`을 사용합니다. 실제 휴대폰에는 접근 가능한 서버 주소를 지정해야 합니다. 배포용 앱에는 HTTPS API 주소를 사용하세요. EXPO_PUBLIC 변수는 앱에 공개되므로 결제 시크릿 키나 DB 비밀번호를 넣으면 안 됩니다.

앱은 로그인한 사용자의 활동 결과·산책 체험·엽서를 저장합니다. 방문자 미리보기에서는 기존 예시 화면을 사용합니다. 로그인 토큰은 앱 메모리에만 유지하며 앱 재시작·웹 새로고침 후에는 다시 로그인합니다. 비밀번호를 단말에 저장하지 않습니다.

## PostgreSQL 설정

운영 프로필에서는 DB 접속 정보와 CORS 출처를 환경변수로 받습니다. 스키마는 Flyway가 관리하고 Hibernate는 검증만 합니다.

```powershell
$env:SPRING_PROFILES_ACTIVE = 'prod'
$env:DB_URL = 'jdbc:postgresql://localhost:5432/memorypost'
$env:DB_USERNAME = 'memorypost'
$env:DB_PASSWORD = '<별도로 설정한 DB 비밀번호>'
$env:CORS_ORIGINS = 'https://app.example.com'
.\gradlew.bat bootRun
```

PostgreSQL 드라이버와 마이그레이션 설정은 포함되어 있습니다. 이 작업에서는 H2를 사용해 실행·통합 테스트했으며 실제 PostgreSQL 서버 연결은 별도 확인이 필요합니다.

## 이메일 설정

`MAIL_ENABLED=true`, `MAIL_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`를 서버에 설정합니다. 기본 전송은 인증과 필수 STARTTLS를 사용합니다. 설정 전에는 계정 찾기가 503과 준비 안내를 반환하며 메일을 보냈다고 처리하지 않습니다.

현재 회원가입 자체에 이메일 소유 확인 단계는 없습니다. 비밀번호 재설정 후에는 기존 로그인 토큰을 모두 폐기합니다. SMTP가 꺼져 있을 때는 메일 연결이 서버 상태 검사에 영향을 주지 않습니다.

## 결제 설정과 범위

토스페이먼츠 서버 어댑터를 포함했습니다. 다른 PG를 선택하면 `PaymentGateway` 구현을 교체할 수 있습니다.

- `PAYMENTS_ENABLED=true`
- `MONTHLY_PRICE_KRW`: 결정한 30일 이용권 가격, 100~1,000,000원
- `TOSS_SECRET_KEY`: 서버 전용 시크릿 키
- `TOSS_CLIENT_KEY`: 동일한 환경의 공개 클라이언트 키

기본값은 비활성화이며 가격도 미정입니다. 주문 금액은 서버에서 정하고, 승인 전에 소유자·금액을 확인합니다. PG의 주문 번호·결제 키·총액·통화·DONE 상태를 다시 검사한 뒤 이용권을 발급합니다. 동일 주문 재승인은 이용 기간을 중복 연장하지 않습니다. 네트워크 오류 시에는 새로운 주문을 만들기 전에 같은 주문의 상태를 확인해야 합니다.

**이번에 결제한 내역은 없습니다.** 자동 테스트는 외부 PG를 호출하지 않는 테스트 어댑터로 검증했습니다. 앱의 결제 SDK/결제창, 실제 PG 샌드박스 결제, 웹훅·취소·환불·자동결제는 아직 연결하지 않았습니다. 현재 앱에서는 이용권 상태와 가격 안내만 표시합니다. 실제 결제 제공 전에는 이 흐름까지 완성해야 합니다.

## 데이터의 현재 성격

- 산책 지도·거리·예상 시간은 설계용 예시입니다. 저장되는 `mode`는 서버가 항상 `DEMO`로 지정합니다. 저장 시간은 앱이 보고한 체험 시간이며 GPS·걸음 수·실제 보행 경로의 증거가 아닙니다.
- 인지활동은 기존 꽃 그림 1개와 추가한 예시 문항 13개입니다. `catalog/exercises.json`을 Expo와 공유하며 서버에서도 허용된 답·순서를 검증합니다. 회상 글은 최대 2,000자이며 `scored=false`로 표시합니다. 원본 ZIP의 PDF를 변환한 것은 아닙니다.
- 엽서 그림은 앱에 포함된 세 가지 배경을 선택합니다. 사진 업로드는 포함하지 않습니다.
- 날씨, 우표 적립, GPS, 걸음 수 측정은 별도 연동 대상입니다.

## 검증

```powershell
.\gradlew.bat test bootJar
```

`ApiIntegrationTests`와 `RateLimitTests`는 실제 HTTP 포트를 열고 인증·만료·로그아웃, 비밀번호 저장, CORS, 입력 검증, 동시 재시도, 사용자 간 접근 차단, 엽서 수정 충돌, 비밀번호 재설정 제한, 결제 금액 변조와 중복 발급을 확인합니다. 테스트 DB는 매번 분리된 H2 메모리 DB입니다. DB 파일·토큰·로그·환경변수 파일은 배포 ZIP에 포함하지 않습니다.

API 요청 예시는 [API.md](API.md)를 참고하세요.

## 참고한 공식 문서

- [Spring Boot 시스템 요구사항](https://docs.spring.io/spring-boot/system-requirements.html)
- [Spring Security 비밀번호 저장](https://docs.spring.io/spring-security/reference/7.0/features/authentication/password-storage.html)
- [토스페이먼츠 결제 승인](https://docs.tosspayments.com/reference#결제-승인)
- [토스페이먼츠 인증·멱등키](https://docs.tosspayments.com/reference/using-api/authorization)
