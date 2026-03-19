package org.example.businessservice.business.request.utils;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Component
public class JwtUtils {

    // Спринг сам подставит сюда значение из jwt.secret в properties
    @Value("${jwt.secret}")
    private String jwtSecret;
    public boolean isTokenValid(String token, String username) {
        String extractedUsername = extractusername(token);
        return (extractedUsername != null && extractedUsername.equals(username));
    }

    // Спринг сам подставит значение из jwt.expiration
    @Value("${jwt.expiration}")
    private long jwtExpirationMs;

    public String generateToken(String username ,Long userId) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", userId);
        return Jwts.builder()
                .setClaims(claims)
                .setSubject(username)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + jwtExpirationMs))
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    public Long extractUserId(String token) {
        try {
            return Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody()
                    .get("userId", Long.class); // Извлекаем по ключу "userId"
        } catch (Exception e) {
            System.out.println("JWT Error (extractUserId): " + e.getMessage());
            return null;
        }
    }
    private Key getSigningKey() {
        // Теперь используется ключ из твоего файла настроек
        byte[] keyBytes = this.jwtSecret.getBytes();
        return Keys.hmacShaKeyFor(keyBytes);
    }

    public String extractusername(String token) {
        try {
            return Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody()
                    .getSubject();
        } catch (Exception e) {
            // Если токен невалиден, просто возвращаем null, и фильтр не авторизует пользователя
            System.out.println("JWT Error: " + e.getMessage());
            return null;
        }
    }}
