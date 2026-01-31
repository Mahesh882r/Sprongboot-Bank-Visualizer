package com.bank.dto;

public class ChartResponse {
    private String label;
    private Object value;

    public ChartResponse(String label, Object value) {
        this.label = label;
        this.value = value;
    }

    // Getters
    public String getLabel() { return label; }
    public Object getValue() { return value; }

    // Setters
    public void setLabel(String label) { this.label = label; }
    public void setValue(Object value) { this.value = value; }
}