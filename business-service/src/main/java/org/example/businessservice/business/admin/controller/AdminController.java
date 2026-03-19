package org.example.businessservice.business.admin.controller;

import lombok.RequiredArgsConstructor;
import org.example.businessservice.business.admin.dto.*;
import org.example.businessservice.business.admin.service.AdminService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/stats")
    public ResponseEntity<AdminStatsDto> getStats() {
        return ResponseEntity.ok(adminService.getStats());
    }

    @GetMapping("/requests")
    public ResponseEntity<Page<AdminRequestDto>> getAllRequests(
            @PageableDefault(size = 20, sort = "id", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(adminService.getAllRequests(pageable));
    }

    @GetMapping("/requests/{id}")
    public ResponseEntity<AdminRequestDetailDto> getRequestById(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.getRequestDetail(id));
    }

    @PutMapping("/requests/{id}/cancel")
    public ResponseEntity<String> cancelRequest(@PathVariable Long id) {
        adminService.cancelRequest(id);
        return ResponseEntity.ok("Sifariş ləğv edildi");
    }

    @GetMapping("/payments")
    public ResponseEntity<List<AdminPaymentDto>> getAllPayments() {
        return ResponseEntity.ok(adminService.getAllPayments());
    }

    @GetMapping("/offers")
    public ResponseEntity<List<AdminOfferDto>> getAllOffers() {
        return ResponseEntity.ok(adminService.getAllOffers());
    }
}
