package org.example.taskmanagementsystem.security;

import lombok.extern.slf4j.Slf4j;
import org.jspecify.annotations.NonNull;
import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import reactor.core.publisher.Mono;

import java.util.Collection;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Slf4j
public class KeycloakJwtAuthenticationConverter implements Converter<Jwt, Mono<AbstractAuthenticationToken>> {
    @Override
    public Mono<AbstractAuthenticationToken> convert(@NonNull Jwt jwt) {
        String username = jwt.getClaimAsString("preferred_username");
        log.info("Security: Processing JWT token for user '{}'", username);

        // Extract default Spring scopes
        JwtGrantedAuthoritiesConverter defaultAuthoritiesConverter = new JwtGrantedAuthoritiesConverter();
        Collection<GrantedAuthority> defaultAuthorities = defaultAuthoritiesConverter.convert(jwt);
        log.debug("Security: Default Spring authorities for '{}': {}", username, defaultAuthorities);

        // Extract Keycloak roles
        Map<String, Object> realmAccess = jwt.getClaim("realm_access");

        if (realmAccess == null) {
            log.warn("Security: No realm_access claim found in JWT for user '{}' - no roles will be assigned", username);
            return Mono.just(new JwtAuthenticationToken(jwt, defaultAuthorities, username));
        }

        Collection<GrantedAuthority> authorities = defaultAuthorities;

        if (realmAccess.get("roles") instanceof Collection<?> roles) {
            List<GrantedAuthority> mappedRoles = roles.stream()
                    .map(role -> new SimpleGrantedAuthority("ROLE_" + String.valueOf(role).toUpperCase()))
                    .collect(Collectors.toList());

            authorities = Stream.concat(authorities.stream(), mappedRoles.stream()).collect(Collectors.toSet());
        } else {
            log.warn("Security: realm_access.roles is missing or not a collection for user '{}'", username);
        }

        log.info("Security: Successfully authenticated user '{}' with authorities: {}", username,
                authorities.stream()
                        .map(GrantedAuthority::getAuthority)
                        .collect(Collectors.toList()));

        // Return the token with the combined authorities
        return Mono.just(new JwtAuthenticationToken(jwt, authorities, jwt.getClaimAsString("preferred_username")));
    }
}
