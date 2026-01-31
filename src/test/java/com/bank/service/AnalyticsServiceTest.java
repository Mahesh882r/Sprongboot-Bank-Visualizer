package com.bank.service;

import com.bank.dto.ChartRequest;
import com.bank.dto.ChartResponse;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class AnalyticsServiceTest {

    @Mock
    private JdbcTemplate jdbcTemplate;

    @InjectMocks
    private AnalyticsService analyticsService;

    @Test
    void shouldCalculateSumCorrectly() {
        // 1. Arrange (Prepare the input data)
        ChartRequest request = new ChartRequest();
        request.setTableName("transactions");
        request.setXAxisColumn("category");
        request.setYAxisColumn("amount");
        request.setOperation("SUM");

        // Mock the database response so we don't need a real DB
        List<Map<String, Object>> mockDbResult = List.of(
            Map.of("label", "Food", "value", 100.50),
            Map.of("label", "Travel", "value", 200.00)
        );
        
        // Tell Mockito: "When queryForList is called with ANY SQL, return our mock result"
        when(jdbcTemplate.queryForList(anyString())).thenReturn(mockDbResult);

        // 2. Act (Run the method)
        List<ChartResponse> result = analyticsService.getAggregatedData(request);

        // 3. Assert (Verify the logic)
        assertThat(result).hasSize(2);
        assertThat(result.get(0).getLabel()).isEqualTo("Food");
        assertThat(result.get(0).getValue()).isEqualTo(100.50);
    }
}