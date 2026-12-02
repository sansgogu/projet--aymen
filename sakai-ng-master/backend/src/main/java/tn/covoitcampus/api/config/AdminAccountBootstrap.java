package tn.covoitcampus.api.config;

import java.util.Locale;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tn.covoitcampus.api.model.AppUser;
import tn.covoitcampus.api.model.UserRole;
import tn.covoitcampus.api.repository.UserRepository;

@Component
public class AdminAccountBootstrap implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(AdminAccountBootstrap.class);
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final String email;
    private final String password;
    private final boolean forceReset;

    public AdminAccountBootstrap(UserRepository users, PasswordEncoder passwordEncoder,
                                 @Value("${ADMIN_BOOTSTRAP_EMAIL:}") String email,
                                 @Value("${ADMIN_BOOTSTRAP_PASSWORD:}") String password,
                                 @Value("${ADMIN_BOOTSTRAP_FORCE:false}") boolean forceReset) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.email = email;
        this.password = password;
        this.forceReset = forceReset;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (email.isBlank() && password.isBlank()) return;
        if (email.isBlank() || password.length() < 12 || password.length() > 72) {
            throw new IllegalStateException("Définis ADMIN_BOOTSTRAP_EMAIL et un ADMIN_BOOTSTRAP_PASSWORD de 12 à 72 caractères");
        }
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
        Optional<AppUser> existing = users.findByEmailIgnoreCase(normalizedEmail);
        if (existing.isPresent()) {
            if (!forceReset) {
                if (existing.get().getRole() != UserRole.ADMINISTRATEUR) {
                    throw new IllegalStateException("L’e-mail ADMIN_BOOTSTRAP_EMAIL existe déjà avec un autre rôle. Utilise une adresse libre ou définis ADMIN_BOOTSTRAP_FORCE=true pour promouvoir et réinitialiser ce compte.");
                }
                log.info("Le compte administrateur initial {} existe déjà. Définis ADMIN_BOOTSTRAP_FORCE=true pour réinitialiser son mot de passe.", normalizedEmail);
                return;
            }
            existing.get().resetAdminCredentials(passwordEncoder.encode(password));
            users.save(existing.get());
            log.info("Le compte {} a été promu/réinitialisé comme administrateur. Retire les variables ADMIN_BOOTSTRAP_* après ce démarrage.", normalizedEmail);
            return;
        }
        users.save(new AppUser("Administrateur", normalizedEmail, passwordEncoder.encode(password), null, "Administration", UserRole.ADMINISTRATEUR));
        log.info("Compte administrateur initial créé pour {}. Retire les variables ADMIN_BOOTSTRAP_* après cette première création.", normalizedEmail);
    }
}
