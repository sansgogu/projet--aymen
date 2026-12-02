package tn.covoitcampus.api.dto;

import java.math.BigDecimal;
import java.time.Instant;
import tn.covoitcampus.api.model.ExpenseCategory;
import tn.covoitcampus.api.model.RideExpense;

public record RideExpenseResponse(Long id, ExpenseCategory category, String description, BigDecimal amount, Instant createdAt) {
    public static RideExpenseResponse from(RideExpense expense) {
        return new RideExpenseResponse(expense.getId(), expense.getCategory(), expense.getDescription(), expense.getAmount(), expense.getCreatedAt());
    }
}
