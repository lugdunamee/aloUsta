package org.example.springboot3xv2.security.service.admin.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AdminUserDto {
    private Long id;
    private String username;
    private String email;
    private String firstName;
    private String lastName;
    private String phoneNumber;
    private String role;
    private boolean isVerified;
    // MasterProfile fields (null for customers)
    private String category;
    private String serviceArea;
    private String address;
}
