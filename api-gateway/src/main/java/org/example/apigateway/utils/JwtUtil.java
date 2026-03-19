package org.example.apigateway.utils;

import io.jsonwebtoken.Claims;
import java.util.function.Function;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Value;
import java.security.Key;

@RequiredArgsConstructor
@Slf4j
@Component
public class JwtUtil {

    @Value("${jwt.secret:${JWT_SECRET:}}")
    private String jwtSecret;

    public void validateToken(String token) {
      try {
          Jwts.parserBuilder()
                  .setSigningKey(getSigningKey())
                  .build()
                  .parseClaimsJws(token);
      }
      catch  (Exception e) {
          log.error("❌ [JWT] Ошибка валидации токена: {}", e.getMessage());
            throw e; // Пробрось исключение, чтобы AuthenticationFilter его увидел
        }
    }

    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(jwtSecret.getBytes());
    }
    public Long extractUserId(String  token) {
        return extractClaim(token, claims -> claims.get("userId", Long.class));
    }

    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

}