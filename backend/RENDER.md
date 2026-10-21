# Render 길찾기 서버

2026-10-21 배포 주소: **https://memory-post-office-routing.onrender.com**

- [서버 설정 상태](https://memory-post-office-routing.onrender.com/api/v1/walk-routing/status)
- [Render 서비스 관리](https://dashboard.render.com/web/srv-dbc0341srm7s7395p5i0)
- [Blueprint 관리](https://dashboard.render.com/blueprint/exs-dbc02trbc2fs73app4q0)

실제 HTTPS 주소로 TMAP 방문·회피 경로 검증을 통과했습니다. 무료 플랜이고 자동 코드 배포는 꺼져 있습니다. 소스 변경 후 서비스의 Manual Deploy로 새 커밋을 배포합니다. Blueprint 파일 변경은 별도로 동기화될 수 있습니다.

`render.yaml`은 Singapore 리전의 무료 Docker 웹 서비스를 정의합니다. TMAP 앱키는 Render 환경변수 `TMAP_APP_KEY`에 별도로 입력합니다. `.env`나 개인 데이터는 Docker 빌드 컨텍스트와 Git에 포함하지 않습니다.

이 서비스는 DB 없이 실행하는 `RoutingApplication`입니다. 공개 경로는 `/actuator/health`, `/api/v1/walk-routing/status`, `/api/v1/walk-routing/pedestrian`뿐입니다. 로그인·계정·결제 API와 로컬 DB는 배포하지 않습니다. 앱의 **메인 화면 미리보기 → 산책하기**에서 사용합니다. 전체 계정 서버는 기존 `bootJar`와 PostgreSQL 설정으로 별도 배포할 수 있습니다.

## 배포 설정

- Runtime: Docker
- Root Directory: `backend`
- Dockerfile: `./Dockerfile`, Context: `.`
- Instance: Free, Region: Singapore
- Health check: `/actuator/health`
- Auto deploy: Off
- `SERVER_ADDRESS=0.0.0.0`, `PORT=10000`, `WALK_ROUTING_ENABLED=true`
- `TMAP_APP_KEY`: 로컬 `backend/.env`의 키를 Render 환경변수로 저장
- `CORS_ORIGINS`: 웹 앱을 추가할 때 해당 HTTPS 출처만 지정. 네이티브 앱은 불필요

`./gradlew test bootRoutingJar`로 검사하고 빌드합니다. Docker는 `eclipse-temurin:21`의 JDK로 빌드한 뒤 JRE와 비특권 사용자로 실행합니다. 이미지에 환경 파일, 기존 DB, Git 이력을 복사하지 않습니다. 작은 I/O 중심 서비스의 무료 공유 CPU 시작 지연을 줄이도록 JVM의 `-XX:TieredStopAtLevel=1`을 사용합니다. 이는 최대 JIT 처리량보다 빠른 시작을 우선하는 설정입니다.

무료 서비스는 15분 동안 요청이 없으면 중지되고 다음 요청에서 다시 시작하며, 첫 응답이 늦어질 수 있습니다. 기존 배포의 실제 재시작 로그에서는 프로세스 시작 후 약 99초, JVM 시작 최적화 후 이번 배포에서는 약 46초가 걸렸습니다. 네트워크·플랫폼 대기 시간은 별도이며 매번 같은 시간을 보장하지 않습니다. 앱은 위치를 보내기 전 상태 조회를 최대 120초 기다리고, 연결 후 GPS와 경로 탐색을 별도 60초로 제한합니다. 상태 GET 한 번은 10초로 제한하고, 응답 정지·연결 끊김·일시적인 HTML 시작 화면/502/503/504는 2초 뒤 새 연결로 재시도합니다. 전체 연결 제한 120초는 유지합니다. 좌표 POST는 자동 반복하지 않습니다. 무료 시간·트래픽·빌드 한도는 같은 Render 워크스페이스의 다른 서비스와 공유됩니다.

APK를 빌드할 때 아래 HTTPS 주소를 사용합니다. 기존 LAN용 1.0.2 APK에는 새 주소가 자동 반영되지 않습니다. `ALLOW_LOCAL_API_HTTP`는 설정하지 않습니다.

```bash
EXPO_PUBLIC_API_URL=https://memory-post-office-routing.onrender.com npx expo prebuild --platform android --no-install
cd android
EXPO_PUBLIC_API_URL=https://memory-post-office-routing.onrender.com ./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a,armeabi-v7a --max-workers=4
```

공식 문서: [Render Docker](https://render.com/docs/docker), [무료 서비스 제한](https://render.com/docs/free).
