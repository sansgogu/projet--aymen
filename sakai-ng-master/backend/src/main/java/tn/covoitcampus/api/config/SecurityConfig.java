package tn.covoitcampus.api.config;
import tn.covoitcampus.api.security.JwtAuthenticationFilter;
import tn.covoitcampus.api.security.AppUserDetailsService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
@Configuration @EnableWebSecurity @EnableMethodSecurity
public class SecurityConfig {
 @Bean PasswordEncoder passwordEncoder(){return new BCryptPasswordEncoder();}
 @Bean DaoAuthenticationProvider authenticationProvider(AppUserDetailsService users,PasswordEncoder encoder){DaoAuthenticationProvider p=new DaoAuthenticationProvider(users);p.setPasswordEncoder(encoder);return p;}
 @Bean AuthenticationManager authenticationManager(AuthenticationConfiguration config)throws Exception{return config.getAuthenticationManager();}
 @Bean SecurityFilterChain securityFilterChain(HttpSecurity http,JwtAuthenticationFilter jwt,DaoAuthenticationProvider provider)throws Exception{
  return http.csrf(csrf->csrf.disable()).cors(cors->{}).sessionManagement(s->s.sessionCreationPolicy(SessionCreationPolicy.STATELESS)).authenticationProvider(provider)
   .authorizeHttpRequests(auth->auth
    .requestMatchers(HttpMethod.POST,"/api/auth/signup","/api/auth/signin").permitAll()
    .requestMatchers("/actuator/health","/v3/api-docs/**","/swagger-ui/**").permitAll()
    .requestMatchers(HttpMethod.GET,"/api/rides/mine").hasRole("CONDUCTEUR")
    .requestMatchers(HttpMethod.GET,"/api/rides/**").permitAll()
    .requestMatchers(HttpMethod.POST,"/api/rides/*/bookings").hasRole("PASSAGER")
    .requestMatchers(HttpMethod.POST,"/api/rides").hasRole("CONDUCTEUR")
    .requestMatchers(HttpMethod.PUT,"/api/rides/**").hasRole("CONDUCTEUR")
    .requestMatchers(HttpMethod.DELETE,"/api/rides/**").hasAnyRole("CONDUCTEUR","ADMINISTRATEUR")
    .requestMatchers(HttpMethod.GET,"/api/bookings/passenger/**").hasAnyRole("PASSAGER","ADMINISTRATEUR")
    .requestMatchers(HttpMethod.GET,"/api/bookings/driver/**").hasAnyRole("CONDUCTEUR","ADMINISTRATEUR")
    .requestMatchers("/api/bookings/**").hasAnyRole("PASSAGER","CONDUCTEUR","ADMINISTRATEUR")
    .requestMatchers("/api/vehicles/**").hasRole("CONDUCTEUR")
    .requestMatchers("/api/statistics/me").hasRole("CONDUCTEUR")
    .requestMatchers("/api/statistics/global").hasRole("ADMINISTRATEUR")
    .requestMatchers("/api/favorites/**").hasRole("PASSAGER")
    .requestMatchers("/api/recurring-rides/**").hasRole("CONDUCTEUR")
    .requestMatchers(HttpMethod.GET,"/api/reports/admin").hasRole("ADMINISTRATEUR")
    .requestMatchers(HttpMethod.PATCH,"/api/reports/**").hasRole("ADMINISTRATEUR")
    .requestMatchers("/api/reports/**").hasAnyRole("PASSAGER","CONDUCTEUR","ADMINISTRATEUR")
    .requestMatchers("/api/cost-sharing/**").hasAnyRole("PASSAGER","CONDUCTEUR","ADMINISTRATEUR")
    .requestMatchers(HttpMethod.GET,"/api/campuses/admin").hasRole("ADMINISTRATEUR")
    .requestMatchers(HttpMethod.POST,"/api/campuses").hasRole("ADMINISTRATEUR")
    .requestMatchers(HttpMethod.PUT,"/api/campuses/**").hasRole("ADMINISTRATEUR")
    .requestMatchers(HttpMethod.PATCH,"/api/campuses/**").hasRole("ADMINISTRATEUR")
    .requestMatchers(HttpMethod.GET,"/api/campuses").hasAnyRole("PASSAGER","CONDUCTEUR","ADMINISTRATEUR")
    .requestMatchers("/api/users/**").hasRole("ADMINISTRATEUR")
    .anyRequest().authenticated())
   .addFilterBefore(jwt,UsernamePasswordAuthenticationFilter.class).build();
 }
}
