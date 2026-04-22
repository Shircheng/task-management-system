package org.example.taskmanagementsystem;

import org.example.taskmanagementsystem.kafka.TaskEvent;
import org.example.taskmanagementsystem.model.Task;
import org.example.taskmanagementsystem.repository.TaskRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webtestclient.autoconfigure.AutoConfigureWebTestClient;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.test.web.reactive.server.SecurityMockServerConfigurers;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.reactive.server.WebTestClient;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.springframework.security.test.web.reactive.server.SecurityMockServerConfigurers.mockJwt;

@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.MOCK,
        properties = {
                "spring.kafka.bootstrap-servers=localhost:9092",
                "spring.kafka.admin.properties.bootstrap.servers=localhost:9092",
                "spring.kafka.admin.auto-create=false",
                "spring.kafka.listener.auto-startup=false",
                "spring.mongodb.uri=mongodb://localhost:27017/task-management",
                "spring.security.oauth2.resourceserver.jwt.issuer-uri=http://localhost:8443/realms/internship-task-realm"
        })
@AutoConfigureWebTestClient
public class SecurityIntegrationTest {
    @Autowired
    private WebTestClient webTestClient;

    @Autowired
    private TaskRepository taskRepository;

    @MockitoBean
    private KafkaTemplate<String, TaskEvent> kafkaTemplate;

    @BeforeEach
    void setUpDatabase() {
        // Clean up before each test to ensure a clean slate
        taskRepository.deleteAll().block();

        // Create and save the task that the tests will look for
        Task mockTask = new Task();
        mockTask.setTaskId("TASK-0001");
        mockTask.setTitle("Test Task");
        mockTask.setCreatedBy("alice");

        taskRepository.save(mockTask).block();
    }

    // --- HELPER METHODS TO MOCK KEYCLOAK TOKENS ---

    private SecurityMockServerConfigurers.JwtMutator asUser1() {
        return mockJwt()
                .jwt(jwt -> jwt
                        .claim("sub", "alice")
                        .claim("preferred_username", "alice")
                )
                .authorities(new SimpleGrantedAuthority("ROLE_USER"));
    }

    private SecurityMockServerConfigurers.JwtMutator asUser2() {
        return mockJwt()
                .jwt(jwt -> jwt
                        .claim("sub", "bob")
                        .claim("preferred_username", "bob")
                )
                .authorities(new SimpleGrantedAuthority("ROLE_USER"));
    }

    private SecurityMockServerConfigurers.JwtMutator asUser3() {
        return mockJwt()
                .jwt(jwt -> jwt
                        .claim("sub", "nsc")
                        .claim("preferred_username", "nsc")
                );
    }

    private SecurityMockServerConfigurers.JwtMutator asAdmin() {
        return mockJwt()
                .jwt(jwt -> jwt
                        .claim("sub", "admin")
                        .claim("preferred_username", "admin")
                        .claim("realm_access", Map.of("roles", List.of("ADMIN")))
                )
                .authorities(new SimpleGrantedAuthority("ROLE_ADMIN"));
    }

    // --- TEST CASES ---

    @Test
    void givenUnauthenticatedRequest_whenGetAllTasks_thenReturns401Unauthorized() {
        webTestClient.get().uri("/api/tasks")
                .exchange()
                .expectStatus().isUnauthorized();
    }

    @Test
    void givenAuthenticatedUserWithoutRole_whenGetAllTasks_thenReturns403Forbidden() {
        webTestClient
                .mutateWith(asUser3()) // no authorities
                .get().uri("/api/tasks")
                .exchange()
                .expectStatus().isForbidden();
    }

    @Test
    void givenAuthenticatedUserWithUserRole_whenGetAllTasks_thenReturns200Ok() {
        webTestClient
                .mutateWith(asUser1())
                .get().uri("/api/tasks")
                .exchange()
                .expectStatus().isOk();
    }

    @Test
    void givenAuthenticatedUserWithAdminRole_whenGetAllTasks_thenReturns200Ok() {
        webTestClient
                .mutateWith(asAdmin())
                .get().uri("/api/tasks")
                .exchange()
                .expectStatus().isOk();
    }

    @Test
    void givenAuthenticatedUserWithUserRole_whenCreateTask_thenReturns202Accepted() {
        String newTaskJson = """
                {
                  "title": "Prepare internship report",
                  "description": "Complete weekly internship summary",
                  "priority": "HIGH",
                  "dueDate": "%s"
                }
                """.formatted(LocalDate.now().toString());

        webTestClient
                .mutateWith(asUser1())
                .post().uri("/api/tasks")
                .header("Content-Type", "application/json")
                .bodyValue(newTaskJson)
                .exchange()
                .expectStatus().isAccepted();
    }

    @Test
    void givenAuthenticatedUserWithUserRole_whenUserGetTheirOwnTask_thenReturns200Ok() {
        // Assume TASK-0001 was created by user1.
        // We log in as user1 and attempt to get the task details.
        webTestClient
                .mutateWith(asUser1())
                .get().uri("/api/tasks/TASK-0001")
                .exchange()
                .expectStatus().isOk();
    }

    @Test
    void givenAuthenticatedUserWithUserRole_whenUserDeleteAnotherUsersTask_thenReturns403Forbidden() {
        // Assume TASK-0001 was created by user1.
        // We log in as user2 and attempt to delete it.
        webTestClient
                .mutateWith(asUser2())
                .delete().uri("/api/tasks/TASK-0001")
                .exchange()
                .expectStatus().isForbidden();
    }

    @Test
    void givenAuthenticatedUserWithAdminRole_whenAdminDeleteAnyTask_thenReturns202Accepted() {
        // We log in as admin1 and attempt to delete it.
        webTestClient
                .mutateWith(asAdmin())
                .delete().uri("/api/tasks/TASK-0001")
                .exchange()
                .expectStatus().isAccepted();
    }

    @Test
    void givenAuthenticatedUserWithoutRole_whenUserDeleteAnyTask_thenReturns403Forbidden() {
        // We log in as user3 and attempt to delete it.
        webTestClient
                .mutateWith(asUser3())
                .delete().uri("/api/tasks/TASK-0001")
                .exchange()
                .expectStatus().isForbidden();
    }

    @Test
    void givenAuthenticatedUserWithUserRole_whenUserEditTheirOwnTask_thenReturns202Accepted() {
        String updateJson = """
                {
                  "title": "Updated Title",
                  "description": "Updated description"
                }
                """;

        webTestClient
                .mutateWith(asUser1())
                .put().uri("/api/tasks/TASK-0001")
                .header("Content-Type", "application/json")
                .bodyValue(updateJson)
                .exchange()
                .expectStatus().isAccepted();
    }

    @Test
    void givenAuthenticatedUserWithUserRole_whenUserEditAnotherUsersTask_thenReturns403Forbidden() {
        String updateJson = """
                {
                  "title": "Updated Title",
                  "description": "Updated description"
                }
                """;

        webTestClient
                .mutateWith(asUser2())
                .put().uri("/api/tasks/TASK-0001")
                .header("Content-Type", "application/json")
                .bodyValue(updateJson)
                .exchange()
                .expectStatus().isForbidden();
    }
}
