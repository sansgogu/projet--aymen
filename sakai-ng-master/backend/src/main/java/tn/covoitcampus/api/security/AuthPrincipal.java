package tn.covoitcampus.api.security;
import java.util.Collection;
import java.util.List;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import tn.covoitcampus.api.model.AppUser;
import tn.covoitcampus.api.model.UserRole;
public record AuthPrincipal(Long id,String email,String password,Collection<? extends GrantedAuthority> authorities) implements UserDetails {
 public static AuthPrincipal from(AppUser user){return new AuthPrincipal(user.getId(),user.getEmail(),user.getPasswordHash(),List.of(new SimpleGrantedAuthority("ROLE_"+user.getRole().name())));}
 public UserRole role(){return UserRole.valueOf(authorities.iterator().next().getAuthority().substring("ROLE_".length()));}
 @Override public Collection<? extends GrantedAuthority> getAuthorities(){return authorities;}
 @Override public String getPassword(){return password;}
 @Override public String getUsername(){return email;}
 @Override public boolean isAccountNonExpired(){return true;}
 @Override public boolean isAccountNonLocked(){return true;}
 @Override public boolean isCredentialsNonExpired(){return true;}
 @Override public boolean isEnabled(){return password!=null&&!password.isBlank();}
}