package com.company.agency.user;

import com.company.agency.config.AppProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.regex.Pattern;

@Component
public class AdminSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);
    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AppProperties appProperties;

    public AdminSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder, AppProperties appProperties) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.appProperties = appProperties;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (userRepository.countByRole(Role.SUPER_ADMIN) > 0) {
            log.info("A SUPER_ADMIN account already exists; environment-based admin seeding skipped.");
            return;
        }

        String email = appProperties.getAdmin().getEmail();
        String password = appProperties.getAdmin().getPassword();
        String name = appProperties.getAdmin().getName();

        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            log.warn("No administrator was seeded because ADMIN_EMAIL and ADMIN_PASSWORD are not both configured.");
            return;
        }

        email = email.trim().toLowerCase(Locale.ROOT);
        if (!EMAIL.matcher(email).matches()) {
            throw new IllegalStateException("ADMIN_EMAIL is not a valid email address");
        }
        validatePassword(password);

        if (userRepository.existsByEmailIgnoreCase(email)) {
            log.warn("The configured ADMIN_EMAIL already belongs to a non-super-admin account; no account was changed.");
            return;
        }

        String displayName = (name == null || name.isBlank()) ? "Site Administrator" : name.trim();
        User admin = new User(email, passwordEncoder.encode(password), displayName, Role.SUPER_ADMIN);
        userRepository.save(admin);
        log.info("Initial SUPER_ADMIN account created for {}. Change the environment password after first login.", email);
    }

    private void validatePassword(String password) {
        boolean strong = password.length() >= 12
                && password.chars().anyMatch(Character::isUpperCase)
                && password.chars().anyMatch(Character::isLowerCase)
                && password.chars().anyMatch(Character::isDigit)
                && password.chars().anyMatch(c -> !Character.isLetterOrDigit(c));
        if (!strong) {
            throw new IllegalStateException(
                    "ADMIN_PASSWORD must be at least 12 characters and include upper case, lower case, a number and a symbol");
        }
    }
}
