package tn.covoitcampus.api.repository;
import tn.covoitcampus.api.model.AppUser;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
public interface UserRepository extends JpaRepository<AppUser,Long>{boolean existsByEmailIgnoreCase(String email);Optional<AppUser> findByEmailIgnoreCase(String email);long countByRole(tn.covoitcampus.api.model.UserRole role);java.util.List<AppUser> findAllByOrderByCreatedAtDesc();}
