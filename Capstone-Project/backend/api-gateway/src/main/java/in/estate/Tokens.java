package in.estate;

import java.nio.file.*;
import java.security.interfaces.RSAPublicKey;
import java.time.*;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.security.converter.RsaKeyConverters;
import org.springframework.security.oauth2.core.*;
import org.springframework.security.oauth2.jwt.*;

@Configuration
class Tokens {
    @Bean
    RSAPublicKey publicKey(@Value("${ESTATE_JWT_PUBLIC_KEY_PATH}") String file) throws Exception {
        try (var input = Files.newInputStream(Path.of(file))) {
            return RsaKeyConverters.x509().convert(input);
        }
    }

    @Bean
    ReactiveJwtDecoder decoder(RSAPublicKey key, @Value("${ESTATE_JWT_ISSUER}") String issuer,
                       @Value("${ESTATE_JWT_AUDIENCE}") String audience) {
        var decoder = NimbusReactiveJwtDecoder.withPublicKey(key).build();
        decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<Jwt>(
            new JwtTimestampValidator(Duration.ZERO), new JwtIssuerValidator(issuer),
            jwt -> jwt.getExpiresAt() != null && jwt.getIssuedAt() != null
                && jwt.getAudience() != null && jwt.getAudience().contains(audience)
                && jwt.getSubject() != null && jwt.getSubject().matches("[1-9][0-9]{0,17}")
                && Arrays.asList("ADMIN","CUSTOMER","AGENT").contains(jwt.getClaimAsString("role"))
                ? OAuth2TokenValidatorResult.success()
                : OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token"))));
        return decoder;
    }
}
