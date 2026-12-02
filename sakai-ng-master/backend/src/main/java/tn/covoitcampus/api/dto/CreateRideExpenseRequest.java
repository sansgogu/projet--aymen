package tn.covoitcampus.api.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import tn.covoitcampus.api.model.ExpenseCategory;

public record CreateRideExpenseRequest(
    @NotNull ExpenseCategory category,
    @NotBlank @Size(max = 120) String description,
    @NotNull @DecimalMin("0.01") @Digits(integer = 8, fraction = 2) BigDecimal amount
) {}
