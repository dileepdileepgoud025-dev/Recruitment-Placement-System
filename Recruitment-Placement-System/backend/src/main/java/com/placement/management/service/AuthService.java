
package com.placement.management.service;

import com.placement.management.entity.*;
import com.placement.management.repository.*;
import com.placement.management.security.JwtService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository users;
    private final RoleRepository roles;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthService(
            UserRepository users,
            RoleRepository roles,
            PasswordEncoder encoder,
            JwtService jwt) {
        this.users = users;
        this.roles = roles;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    @Transactional
    public String register(
            String fullName,
            String email,
            String password,
            String roleName) {

        if (users.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already registered");
        }

        String role = roleName == null
                ? "STUDENT"
                : roleName.trim().toUpperCase();

        if (!role.equals("STUDENT") && !role.equals("RECRUITER")) {
            throw new IllegalArgumentException(
                    "Only STUDENT or RECRUITER registration is allowed");
        }

        Role savedRole = roles.findByRoleName(role)
                .orElseGet(() -> {
                    Role r = new Role();
                    r.setRoleName(role);
                    return roles.save(r);
                });

        User user = new User();
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPassword(encoder.encode(password));
        user.setRole(savedRole);

        users.save(user);

        return "Registration successful";
    }

    @Transactional(readOnly = true)
    public LoginResult login(String email, String password) {

        User user = users.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("Invalid email or password"));

        if (!encoder.matches(password, user.getPassword())) {
            throw new IllegalArgumentException("Invalid email or password");
        }

        String token = jwt.generate(user.getEmail());
        String actualRole = user.getRole().getRoleName();

        return new LoginResult(token, actualRole, user.getEmail());
    }

    public record LoginResult(
            String token,
            String role,
            String email
    ) {}
}
