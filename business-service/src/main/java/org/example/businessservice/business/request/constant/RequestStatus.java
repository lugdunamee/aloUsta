package org.example.businessservice.business.request.constant;
public enum RequestStatus {
    OPEN,         // Заявка открыта (но предложений еще нет)
    OFFERED,      // Мастер прислал оффер (нужно для 2-го шага прогресс-бара)
    IN_PROGRESS,  // Мастер принял заказ (уже есть в твоем коде)
    COMPLETED,    // Работа выполнена
    CANCELLED     // Отменено
}