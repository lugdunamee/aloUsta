package org.example.springboot3xv2.security.service.dao.entity;

import jakarta.persistence.*;
import lombok.*;

@Setter
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "master_profiles")
public class MasterProfile {

    @Id
    private Long userId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;
    private String address;
    private String category; // Santexnik, Elektrik и т.д.
    private String serviceArea; // Bakı, Sumqayıt
}