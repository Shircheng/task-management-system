# Build stage
FROM maven:3.9.6-eclipse-temurin-21 AS build
WORKDIR /task-management-system
COPY pom.xml .
COPY src ./src
RUN mvn clean package -DskipTests

# Run stage
FROM eclipse-temurin:21-jre
WORKDIR /task-management-system
COPY --from=build /task-management-system/target/*.jar task-management-system.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "task-management-system.jar"]