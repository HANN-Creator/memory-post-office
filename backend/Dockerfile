FROM eclipse-temurin:21-jdk-jammy AS build
WORKDIR /build
COPY gradlew build.gradle settings.gradle ./
COPY gradle ./gradle
COPY src ./src
RUN chmod +x gradlew && ./gradlew --no-daemon --max-workers=2 bootRoutingJar

FROM eclipse-temurin:21-jre-jammy
RUN groupadd --system app && useradd --system --gid app --home-dir /app app
WORKDIR /app
COPY --from=build --chown=app:app /build/build/libs/memory-post-office-routing.jar ./app.jar
USER app
ENV SERVER_ADDRESS=0.0.0.0 PORT=10000
# This small, I/O-bound service favors fast wake-up on the free shared CPU over
# peak JIT throughput. Avoid expensive tier-4 compilation during Spring startup.
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=60 -XX:+ExitOnOutOfMemoryError -XX:TieredStopAtLevel=1"
EXPOSE 10000
ENTRYPOINT ["java", "-jar", "app.jar"]
