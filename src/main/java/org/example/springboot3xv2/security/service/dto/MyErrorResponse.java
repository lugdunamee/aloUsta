package org.example.springboot3xv2.security.service.dto;
import lombok.*;
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class MyErrorResponse {

  private int status;
    private  String message;
    private  String path;
    private long timestamp;
}