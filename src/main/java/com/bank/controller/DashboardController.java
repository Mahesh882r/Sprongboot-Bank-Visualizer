package com.bank.controller;

import com.bank.dto.ChartRequest;
import com.bank.dto.ChartResponse;
import com.bank.model.FetchRequest;
import com.bank.service.AnalyticsService;
import com.bank.service.DataService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.sql.SQLException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
    @Autowired
    private DataService dataService;
    
    @Autowired
    private AnalyticsService analyticsService;

    @GetMapping("/tables")
    public List<String> getAllTables() throws SQLException {
        return dataService.getAllTables();
    }

    @GetMapping("/columns/{tableName}")
    public List<String> getColumns(@PathVariable String tableName) {
        return dataService.getTableColumns(tableName);
    }

    @PostMapping("/fetch-data")
    public List<Map<String, Object>> fetchData(@RequestBody FetchRequest request) {
        return dataService.getDynamicData(request.getTableName(), request.getColumns());
    }

    @PostMapping("/analytics/chart")
    public List<ChartResponse> getChartData(@RequestBody ChartRequest request) {
        return analyticsService.getAggregatedData(request);
    }
}