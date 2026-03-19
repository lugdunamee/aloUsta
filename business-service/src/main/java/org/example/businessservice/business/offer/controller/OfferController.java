package org.example.businessservice.business.offer.controller;

import lombok.RequiredArgsConstructor;
import lombok.NonNull;
import org.example.businessservice.business.offer.dto.OfferResponseDto;
import org.example.businessservice.business.offer.service.OfferService;
import org.example.businessservice.business.offer.dto.OfferRequestDto;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/offers")
@RequiredArgsConstructor
public class OfferController {

    private final OfferService offerService;

    @PostMapping("/send/{requestId}")
    public @NonNull ResponseEntity<@NonNull String> sendOffer(
            @PathVariable @NonNull Long requestId,
            @RequestHeader("X-User-Id") @NonNull Long masterId,
            @RequestBody @NonNull OfferRequestDto dto) {

        return ResponseEntity.ok(offerService.createOffer(requestId, masterId, dto));
    }

    @GetMapping("/request/{requestId}")
    public ResponseEntity<@NonNull List<OfferResponseDto>> getOffersByRequest(@PathVariable @NonNull Long requestId) {
        return ResponseEntity.ok(offerService.getOffersByRequestId(requestId));
    }

    @PatchMapping("/accept/{offerId}")
    public ResponseEntity<@NonNull String> acceptOffer(
            @PathVariable @NonNull Long offerId,
            @RequestHeader("X-User-Id") @NonNull Long userId) { // Добавили проверку пользователя

        offerService.acceptOffer(offerId, userId);
        return ResponseEntity.ok("Ödəniş uğurla başa çatdı! Usta ilə əlaqə saxlaya bilərsiniz.");
    }
    @GetMapping("/my")
    public ResponseEntity<List<OfferResponseDto>> getMyOffers(
            @RequestHeader("X-User-Id") @NonNull Long masterId) {
        // В сервисе нужно будет создать этот метод
        return ResponseEntity.ok(offerService.getOffersByMasterId(masterId));
    }
}