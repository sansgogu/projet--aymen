package tn.covoitcampus.api.security;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import java.security.Key;
import java.time.Instant;
import java.util.Date;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
@Service
public class JwtService {
 private final Key key; private final long expirationMillis;
 public JwtService(@Value("${app.jwt.secret}") String base64Secret,@Value("${app.jwt.expiration-ms}") long expirationMillis){this.key=Keys.hmacShaKeyFor(Decoders.BASE64.decode(base64Secret));this.expirationMillis=expirationMillis;}
 public String generate(AuthPrincipal principal){Instant now=Instant.now();return Jwts.builder().subject(principal.email()).claim("userId",principal.id()).issuedAt(Date.from(now)).expiration(Date.from(now.plusMillis(expirationMillis))).signWith(key).compact();}
 public Claims parse(String token){return Jwts.parser().verifyWith((javax.crypto.SecretKey)key).build().parseSignedClaims(token).getPayload();}
 public long expirationMillis(){return expirationMillis;}
}