
package com.jsp.hospital_management.service;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

	private final String secret;

	public JwtService(@Value("${jwt.secret}") String secret) {
		this.secret = secret;
	}

	private SecretKey getSigningKey() {

		byte[] keyBytes = secret.getBytes(StandardCharsets.UTF_8);

		if (keyBytes.length < 32) {
			throw new IllegalStateException("JWT secret must contain at least 32 bytes");
		}

		return Keys.hmacShaKeyFor(keyBytes);
	}

	public String generateToken(Long userId, String role) {

		long expirationTime = 24 * 60 * 60 * 1000;

		return Jwts.builder().subject(String.valueOf(userId)).claim("role", role).issuedAt(new Date())
				.expiration(new Date(System.currentTimeMillis() + expirationTime)).signWith(getSigningKey()).compact();
	}

	public Long extractUserId(String token) {

		String userId = Jwts.parser().verifyWith(getSigningKey()).build().parseSignedClaims(token).getPayload()
				.getSubject();

		return Long.valueOf(userId);
	}

	public boolean validateToken(String token) {

		try {
			Jwts.parser().verifyWith(getSigningKey()).build().parseSignedClaims(token);

			return true;

		} catch (Exception e) {
			return false;
		}
	}
}
