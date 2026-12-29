# ---- Build stage: compile the Spring Boot jar with JDK 21 ----
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Cache dependencies first (best-effort; never fail the build on this step)
COPY pom.xml .
RUN mvn -B -q -DskipTests dependency:go-offline || true

# Build the application (tests skipped: they need a live database)
COPY src ./src
RUN mvn -B -DskipTests clean package

# ---- Runtime stage: small JRE image ----
FROM eclipse-temurin:21-jre
WORKDIR /app

# Copy the single executable jar produced above
COPY --from=build /app/target/*.jar app.jar

# Render injects $PORT; Spring reads it via server.port=${PORT:8080}
ENV PORT=8080
EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
