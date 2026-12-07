package com.brewflow.brewflow.dto;

import java.time.LocalDate;

public record DailyMovementAnalytics(
        LocalDate date,
        Long stockIn,
        Long stockOut
) {}