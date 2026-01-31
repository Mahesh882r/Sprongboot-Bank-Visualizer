package com.bank.controller;

import com.bank.dto.ChartRequest;
import com.bank.service.AnalyticsService;
import com.bank.service.DataService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(DashboardController.class)
public class DashboardControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private DataService dataService;      // Mock the service dependency
    
    @MockBean
    private AnalyticsService analyticsService; // Mock the analytics dependency

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void shouldReturn200WhenFetchingChart() throws Exception {
        // Create a valid request object
        ChartRequest request = new ChartRequest();
        request.setTableName("sales");
        request.setXAxisColumn("date");
        request.setYAxisColumn("revenue");

        // Perform a POST request to your endpoint
        mockMvc.perform(post("/api/dashboard/analytics/chart")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request))) // Convert object to JSON
                .andExpect(status().isOk()); // Expect HTTP 200 OK
    }
}