package org.example.springboot3xv2.security.service.dao.entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.SuperBuilder;
import org.example.springboot3xv2.security.service.dao.constant.Roles;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

@EqualsAndHashCode(callSuper = true)
@Setter
@Getter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "users")
@Entity

public class User extends BaseEntity implements UserDetails {
    // Внутри класса User.java
    @OneToOne(mappedBy = "user", cascade = CascadeType.ALL)
    private MasterProfile masterProfile;
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    // Добавь это в User.java
    @Column
    private String address;
    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private Roles role; // CUSTOMER, MASTER или ADMIN

    @Column(nullable = false, unique = true, name = "user_name")
    private String username;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(unique = true)
    private String phoneNumber;

    @Column
    private String password;

    @Column
    private String firstName; // Добавили имя

    @Column
    private String lastName;  // Добавили фамилию

    @Column
    private java.time.LocalDate birthDate; // Дата рождения (для проверки возраста)

    @Column(nullable = false)
    private boolean isVerified = false;

    @Transient
    private String token;

    @Override
    public @NonNull Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override public String getPassword() { return this.password; }
    @Override public @NonNull String getUsername() { return this.username; }


    @Override public boolean isEnabled() { return this.isVerified; }
}