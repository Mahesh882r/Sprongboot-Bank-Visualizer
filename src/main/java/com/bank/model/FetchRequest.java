package com.bank.model;

import java.util.List;

public class FetchRequest {
    private String tableName;
    private List<String> columns;

    // Getters
    public String getTableName() { return tableName; }
    public List<String> getColumns() { return columns; }

    // Setters
    public void setTableName(String tableName) { this.tableName = tableName; }
    public void setColumns(List<String> columns) { this.columns = columns; }
}