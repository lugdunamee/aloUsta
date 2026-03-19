package org.example.businessservice.business.admin.service;

import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.example.businessservice.business.admin.dto.*;
import org.example.businessservice.business.offer.dao.repository.OfferRepository;
import org.example.businessservice.business.payment.repo.PaymentTransactionRepository;
import org.example.businessservice.business.request.constant.RequestStatus;
import org.example.businessservice.business.request.entity.ServiceRequest;
import org.example.businessservice.business.request.repository.ServiceRequestRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminService {

    private final ServiceRequestRepository requestRepository;
    private final OfferRepository offerRepository;
    private final PaymentTransactionRepository paymentRepository;

    // ─── DASHBOARD STATS ──────────────────────────────────────────
    @Transactional(readOnly = true)
    public AdminStatsDto getStats() {
        long active    = requestRepository.findAllByStatus(RequestStatus.IN_PROGRESS).size();
        long completed = requestRepository.findAllByStatus(RequestStatus.COMPLETED).size();
        long pending   = requestRepository.findAllByStatus(RequestStatus.OPEN).size();
        long cancelled = requestRepository.findAllByStatus(RequestStatus.CANCELLED).size();

        // Считаем дневную выручку по транзакциям SUCCESS за сегодня
        BigDecimal dailyRevenue = paymentRepository.findAll().stream()
                .filter(p -> "SUCCESS".equals(p.getStatus()))
                .filter(p -> p.getCreatedAt() != null &&
                        p.getCreatedAt().toLocalDate().equals(java.time.LocalDate.now()))
                .map(p -> p.getAmount() != null ? p.getAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal commission = dailyRevenue.multiply(new BigDecimal("0.20"))
                .setScale(2, RoundingMode.HALF_UP);

        long total = requestRepository.count();

        return AdminStatsDto.builder()
                .activeOrders(active)
                .completedOrders(completed)
                .pendingOrders(pending)
                .cancelledOrders(cancelled)
                .dailyRevenue(dailyRevenue)
                .dailyCommission(commission)
                .totalUsers(total)
                .build();
    }

    // ─── REQUESTS (заказы) ────────────────────────────────────────
    @Transactional(readOnly = true)
    public Page<@NonNull  AdminRequestDto> getAllRequests(Pageable pageable) {
        return requestRepository.findAll(pageable).map(r -> AdminRequestDto.builder()
                .id(r.getId())
                .title(r.getTitle())
                .description(r.getDescription())
                .address(r.getAddress())
                .status(r.getStatus() != null ? r.getStatus().name() : "UNKNOWN")
                .userId(r.getUserId())
                .offerCount(r.getOfferCount() != null ? r.getOfferCount() : 0)
                .preferredDate(r.getPreferredDate())
                .preferredTime(r.getPreferredTime())
                .build());
    }

    @Transactional(readOnly = true)
    public AdminRequestDetailDto getRequestDetail(Long id) {
        ServiceRequest r = requestRepository.findByIdWithImages(id)
                .orElseThrow(() -> new IllegalArgumentException("Sifariş tapılmadı: " + id));

        List<AdminOfferDto> offers = offerRepository.findAllByRequestId(id).stream()
                .map(o -> AdminOfferDto.builder()
                        .id(o.getId())
                        .masterId(o.getMasterId())
                        .requestId(id)
                        .price(o.getPrice())
                        .comment(o.getComment())
                        .proposedDate(o.getProposedDate())
                        .proposedTime(o.getProposedTime())
                        .isAccepted(o.getIsAccepted())
                        .build())
                .collect(Collectors.toList());

        return AdminRequestDetailDto.builder()
                .id(r.getId())
                .title(r.getTitle())
                .description(r.getDescription())
                .address(r.getAddress())
                .status(r.getStatus() != null ? r.getStatus().name() : "UNKNOWN")
                .userId(r.getUserId())
                .preferredDate(r.getPreferredDate())
                .preferredTime(r.getPreferredTime())
                .imageUrls(r.getImageUrls())
                .offerCount(r.getOfferCount() != null ? r.getOfferCount() : 0)
                .offers(offers)
                .build();
    }

    @Transactional
    public void cancelRequest(Long id) {
        ServiceRequest r = requestRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Sifariş tapılmadı: " + id));
        r.setStatus(RequestStatus.CANCELLED);
        requestRepository.save(r);
        log.info("Admin cancelled request ID: {}", id);
    }

    // ─── PAYMENTS ─────────────────────────────────────────────────
    @Transactional(readOnly = true)
    public List<AdminPaymentDto> getAllPayments() {
        return paymentRepository.findAll().stream()
                .map(p -> AdminPaymentDto.builder()
                        .id(p.getId())
                        .requestId(p.getRequestId())
                        .offerId(p.getOfferId())
                        .customerId(p.getCustomerId())
                        .masterId(p.getMasterId())
                        .amount(p.getAmount())
                        .status(p.getStatus())
                        .createdAt(p.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    // ─── OFFERS ───────────────────────────────────────────────────
    @Transactional(readOnly = true)
    public List<AdminOfferDto> getAllOffers() {
        return offerRepository.findAll().stream()
                .map(o -> AdminOfferDto.builder()
                        .id(o.getId())
                        .masterId(o.getMasterId())
                        .requestId(o.getRequest() != null ? o.getRequest().getId() : null)
                        .price(o.getPrice())
                        .comment(o.getComment())
                        .proposedDate(o.getProposedDate())
                        .proposedTime(o.getProposedTime())
                        .isAccepted(o.getIsAccepted())
                        .build())
                .collect(Collectors.toList());
    }
}
