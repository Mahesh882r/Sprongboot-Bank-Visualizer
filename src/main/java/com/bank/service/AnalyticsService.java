package com.bank.service;

import com.bank.dto.ChartRequest;
import com.bank.dto.ChartResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class AnalyticsService {
    @Autowired
    private JdbcTemplate jdbcTemplate;

    public List<ChartResponse> getAggregatedData(ChartRequest request) {
        System.out.println("Chart Request received for table: " + request.getTableName());
        
        String sql = buildDynamicQuery(request);
        System.out.println("Executing SQL: " + sql); 
        
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql);
        List<ChartResponse> response = new ArrayList<>();
        
        for (Map<String, Object> row : rows) {
            String label = String.valueOf(row.get("label"));
            Object value = row.get("value");
            response.add(new ChartResponse(label, value));
        }
        
        return response;
    }

    private String buildDynamicQuery(ChartRequest request) {
        String table = request.getTableName();
        String xCol = request.getXAxisColumn();
        String yCol = request.getYAxisColumn();
        String operation = (request.getOperation() != null) ? request.getOperation().toUpperCase() : "COUNT";

        // Guard clauses for null safety
        if (table == null || table.trim().isEmpty()) {
            throw new IllegalArgumentException("Table name cannot be empty.");
        }
        if (xCol == null || xCol.trim().isEmpty()) {
            throw new IllegalArgumentException("X-Axis column cannot be empty. Please select a column.");
        }
        if (yCol == null || yCol.trim().isEmpty()) {
            throw new IllegalArgumentException("Y-Axis column cannot be empty. Please select a column.");
        }

        // Regex validation
        if (!xCol.matches("^[a-zA-Z0-9_]+$") || !table.matches("^[a-zA-Z0-9_]+$")) {
            throw new IllegalArgumentException("Invalid characters detected in table or column name.");
        }

        // Smart date casting
        String selectLabel = xCol;
        String groupBy = xCol;
        if (xCol.endsWith("time") || xCol.endsWith("date") || xCol.equals("created_at")) {
             selectLabel = "CAST(" + xCol + " AS DATE)";
             groupBy = "CAST(" + xCol + " AS DATE)";
        }

        // Operation logic
        String aggFunc = "COUNT(*)";
        if ("SUM".equals(operation)) {
            aggFunc = "SUM(" + yCol + ")";
        } else if ("AVG".equals(operation)) {
            aggFunc = "AVG(" + yCol + ")";
        }

        return "SELECT " + selectLabel + " AS label, " + aggFunc + " AS value " +
               "FROM " + table + " " +
               "GROUP BY " + groupBy + " " +
               "ORDER BY label ASC LIMIT 50";
    }
}