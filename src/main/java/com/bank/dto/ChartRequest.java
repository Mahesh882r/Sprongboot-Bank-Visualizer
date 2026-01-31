package com.bank.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class ChartRequest {

    // @JsonProperty forces Jackson to map the JSON key "tableName" to this variable
    @JsonProperty("tableName")
    private String tableName;

    @JsonProperty("xAxisColumn")
    private String xAxisColumn;

    @JsonProperty("yAxisColumn")
    private String yAxisColumn;

    @JsonProperty("operation")
    private String operation;
    
    // Optional fields
    @JsonProperty("timeGranularity")
    private String timeGranularity;
    
    @JsonProperty("startDate")
    private String startDate;
    
    @JsonProperty("endDate")
    private String endDate;

    // --- GETTERS ---
    public String getTableName() { return tableName; }
    public String getXAxisColumn() { return xAxisColumn; }
    public String getYAxisColumn() { return yAxisColumn; }
    public String getOperation() { return operation; }
    public String getTimeGranularity() { return timeGranularity; }
    public String getStartDate() { return startDate; }
    public String getEndDate() { return endDate; }

    // --- SETTERS ---
    public void setTableName(String tableName) { this.tableName = tableName; }
    public void setXAxisColumn(String xAxisColumn) { this.xAxisColumn = xAxisColumn; }
    public void setYAxisColumn(String yAxisColumn) { this.yAxisColumn = yAxisColumn; }
    public void setOperation(String operation) { this.operation = operation; }
    public void setTimeGranularity(String timeGranularity) { this.timeGranularity = timeGranularity; }
    public void setStartDate(String startDate) { this.startDate = startDate; }
    public void setEndDate(String endDate) { this.endDate = endDate; }
}