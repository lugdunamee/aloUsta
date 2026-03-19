package org.example.businessservice.business.offer.service;

import lombok.RequiredArgsConstructor;
import lombok.NonNull;
import lombok.extern.slf4j.Slf4j;
import org.example.businessservice.business.offer.dao.entity.Offer;
import org.example.businessservice.business.offer.dao.repository.OfferRepository;
import org.example.businessservice.business.offer.dto.OfferAcceptedEvent;
import org.example.businessservice.business.offer.dto.OfferRequestDto;
import org.example.businessservice.business.offer.dto.OfferResponseDto;
import org.example.businessservice.business.offer.mapper.OfferMapper;
import org.example.businessservice.business.payment.entity.PaymentTransaction; // Убедись, что путь к Entity верный
import org.example.businessservice.business.payment.repo.PaymentTransactionRepository;
import org.example.businessservice.business.request.entity.ServiceRequest;
import org.example.businessservice.business.request.repository.ServiceRequestRepository;
import org.example.businessservice.business.request.constant.RequestStatus;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class OfferService {

    private final OfferRepository offerRepository;
    private final ServiceRequestRepository requestRepository;
    private final OfferMapper offerMapper;
    private final RabbitTemplate rabbitTemplate;
    private final PaymentTransactionRepository paymentRepository;

    @Transactional
    public void acceptOffer(Long offerId, Long currentUserId) {
        // 1. Находим оффер
        Offer offer = offerRepository.findByIdWithRequest(offerId)
                .orElseThrow(() -> new IllegalArgumentException("Təklif tapılmadı."));

        ServiceRequest request = offer.getRequest();

        // 2. Проверка прав и статуса
        if (!request.getUserId().equals(currentUserId)) {
            log.error("Security Alert: User {} tried to accept offer for someone else's request {}", currentUserId, request.getId());
            throw new IllegalStateException("Sizin bu əməliyyatı etmək üçün icazəniz yoxdur.");
        }

        if (request.getStatus() != RequestStatus.OPEN) {
            throw new IllegalStateException("Bu sifariş artıq icradadır və ya bağlanıb.");
        }

        // 3. Симуляция оплаты
        BigDecimal commissionFee = new BigDecimal("25.00");
        if (!callBankApi(commissionFee, currentUserId, offerId)) {
            throw new RuntimeException("Ödəniş baş tutmadı.");
        }

        // 4. СОХРАНЕНИЕ ТРАНЗАКЦИИ (Вот этот кусок ты пропустил)
        PaymentTransaction transaction = PaymentTransaction.builder()
                .requestId(request.getId())
                .offerId(offer.getId())
                .customerId(currentUserId)
                .masterId(offer.getMasterId())
                .amount(commissionFee)
                .status("SUCCESS")
                .build();
        paymentRepository.save(transaction);

        // 5. Обновление статусов
        offer.setIsAccepted(true);
        request.setStatus(RequestStatus.IN_PROGRESS);

        offerRepository.save(offer);
        requestRepository.save(request);

        log.info("Sifariş {} ödənildi (TX ID: {}). Usta {} təsdiqləndi.", request.getId(), transaction.getId(), offer.getMasterId());

        // 6. Уведомление в RabbitMQ
        sendAcceptedNotification(offer, request);
    }

    private void sendAcceptedNotification(Offer offer, ServiceRequest request) {
        OfferAcceptedEvent event = OfferAcceptedEvent.builder()
                .offerId(offer.getId())
                .masterId(offer.getMasterId())
                .requestId(request.getId())
                .customerId(request.getUserId())
                .message("Təbriklər! Sizin #" + request.getId() + " saylı sifariş üzrə təklifiniz qəbul edildi.")
                .build();

        rabbitTemplate.convertAndSend("offer.exchange", "offer.accepted.key", event);
        log.info("Usta {} üçün bildiriş RabbitMQ-ya gönderildi", offer.getMasterId());
    }

    private boolean callBankApi(BigDecimal amount, Long userId, Long offerId) {
        log.info("Bank API: Məbləğ {} AZN, İstifadəçi {}, Offer {}", amount, userId, offerId);
        return true;
    }

    @Transactional(readOnly = true)
    public List<OfferResponseDto> getOffersByRequestId(Long requestId) {
        return offerMapper.toDtoList(offerRepository.findAllByRequestId(requestId));
    }

    @Transactional
    public @NonNull String createOffer(@NonNull Long requestId, @NonNull Long masterId, @NonNull OfferRequestDto dto) {
        if (offerRepository.existsByRequestIdAndMasterId(requestId, masterId)) {
            throw new IllegalArgumentException("Siz artıq bu sifarişə təklif göndərmisiniz.");
        }

        ServiceRequest request = requestRepository.findById(requestId)
                .orElseThrow(() -> new IllegalArgumentException("Sifariş tapılmadı."));

        Offer offer = Offer.builder()
                .request(request)
                .masterId(masterId)
                .price(dto.getPrice())
                .comment(dto.getComment())
                .proposedDate(dto.getProposedDate()) // ЭТОГО НЕ БЫЛО
                .proposedTime(dto.getProposedTime())
                .isAccepted(false)
                .build();

        Offer saved = offerRepository.save(offer);
        request.setOfferCount(request.getOfferCount() + 1);
        requestRepository.save(request);
        return "Təklifiniz uğurla göndərildi. ID: " + saved.getId();
    }
    @Transactional(readOnly = true)
    public List<OfferResponseDto> getOffersByMasterId(Long masterId) {
        log.info("Fetching offers for masterId: {}", masterId);
        List<Offer> offers = offerRepository.findAllByMasterId(masterId);

        return offers.stream().map(offer -> new OfferResponseDto(
                offer.getId(),                // 1. id
                offer.getMasterId(),          // 2. masterId
                offer.getComment(),           // 3. message (тот же коммент)
                offer.getIsAccepted(),        // 4. isAccepted
                offer.getRequest().getId(),   // 5. requestId
                offer.getComment(),           // 6. comment
                offer.getProposedDate(),      // 7. proposedDate
                offer.getProposedTime(),      // 8. proposedTime
                offer.getPrice()     // proposedTime // Теперь точно попадет в DTO
        )).collect(java.util.stream.Collectors.toList());
    }
}