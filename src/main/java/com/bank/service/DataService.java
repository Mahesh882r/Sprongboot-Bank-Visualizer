package com.bank.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class DataService {
    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private DataSource dataSource;

    public List<String> getAllTables() throws SQLException {
        List<String> tableNames = new ArrayList<>();
        
        try (Connection connection = dataSource.getConnection()) {
            DatabaseMetaData metaData = connection.getMetaData();
            ResultSet tables = metaData.getTables(null, null, "%", new String[]{"TABLE"});
            
            while (tables.next()) {
                String tableName = tables.getString("TABLE_NAME");
                // Filter out system tables
                if (!tableName.startsWith("pg_") && !tableName.startsWith("sql_")) {
                     tableNames.add(tableName);
                }
            }
        }
        
        return tableNames;
    }

    public List<String> getTableColumns(String tableName) {
        String sql = "SELECT column_name FROM information_schema.columns WHERE table_name = ?";
        return jdbcTemplate.queryForList(sql, String.class, tableName);
    }

    public List<Map<String, Object>> getDynamicData(String tableName, List<String> columns) {
        String columnList = String.join(", ", columns);
        String sql = "SELECT " + columnList + " FROM " + tableName + " LIMIT 100"; 
        return jdbcTemplate.queryForList(sql);
    }
}