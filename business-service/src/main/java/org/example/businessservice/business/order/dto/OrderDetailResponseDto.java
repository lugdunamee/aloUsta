package org.example.businessservice.business.order.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class OrderDetailResponseDto {
    // Данные из таблицы Orders
    private Long orderId;
    private String orderDetails;
    private String status;
    private int statusIndex; // Чтобы фронт понимал уровень прогресс-бара

    // Данные из таблицы Offers (база Business)
    private String price;
    private String proposedDate;
    private String proposedTime;

    // Данные из таблицы Users (база Security)
    private Long masterId;
    private String masterName; // Склеиваем first_name + last_name
    private String masterPhone;
    private String masterRating;
    private String address;
    private String categoryName;
}