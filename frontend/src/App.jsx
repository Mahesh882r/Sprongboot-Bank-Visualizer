import { useState, useEffect, useRef } from 'react';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';

function App() {
  const [tables, setTables] = useState([]); 
  const [tableName, setTableName] = useState('');
  const [columns, setColumns] = useState([]);
  const [columnsLoading, setColumnsLoading] = useState(false);
  
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [tableData, setTableData] = useState([]);
  const [chartData, setChartData] = useState([]);
  
  const [chartType, setChartType] = useState('bar'); 
  const [xAxisCol, setXAxisCol] = useState('');
  const [yAxisCol, setYAxisCol] = useState('');
  const [operation, setOperation] = useState('COUNT'); 

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [debugLog, setDebugLog] = useState([]);

  const xAxisRef = useRef('');
  const yAxisRef = useRef('');

  const API_URL = "http://localhost:8081/api/dashboard";
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  // Debug logger
  const addLog = (message, data = {}) => {
    const timestamp = new Date().toLocaleTimeString();
    const logEntry = `[${timestamp}] ${message}`;
    console.log(logEntry, data);
    setDebugLog(prev => [...prev, { time: timestamp, message, data }].slice(-20));
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    addLog('🚀 Fetching tables...');
    try {
      const response = await fetch(`${API_URL}/tables`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      addLog('✅ Tables loaded', { count: data.length, tables: data });
      setTables(data);
      if (data.length > 0) {
        setTableName(data[0]);
        addLog('📌 Default table set', { tableName: data[0] });
      }
    } catch (err) {
      addLog('❌ Failed to fetch tables', { error: err.message });
      console.error(err);
      setError("Failed to connect to backend. Ensure Spring Boot is running on localhost:8080");
    }
  };

  useEffect(() => {
    if (tableName) {
      addLog('🔄 Table changed, fetching columns', { tableName });
      fetchColumns();
    }
  }, [tableName]);

  const fetchColumns = async () => {
    setColumnsLoading(true);
    setError('');
    addLog('⏳ Starting column fetch', { tableName });
    
    try {
      const url = `${API_URL}/columns/${tableName}`;
      addLog('📡 Requesting', { url });
      
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const cols = await response.json();
      
      addLog('✅ Columns received', { count: cols.length, columns: cols });
      
      setColumns(cols);
      setChartData([]);
      setTableData([]);
      
      if (cols.length > 0) {
        setSelectedColumns(cols.slice(0, Math.min(5, cols.length)));
        
        const defaultX = cols.find(c => 
          c.toLowerCase().includes('time') || 
          c.toLowerCase().includes('date') || 
          c.toLowerCase().includes('day')
        ) || cols[0];
        
        const defaultY = cols.find(c => 
          c.toLowerCase().includes('amount') || 
          c.toLowerCase().includes('id') || 
          c.toLowerCase().includes('total')
        ) || (cols.length > 1 ? cols[1] : cols[0]);
        
        addLog('🎯 Selected default axes', { 
          defaultX, 
          defaultY,
          xAxisColBefore: xAxisCol,
          yAxisColBefore: yAxisCol 
        });
        
        // Update refs FIRST (synchronous)
        xAxisRef.current = defaultX;
        yAxisRef.current = defaultY;
        addLog('✍️ Refs updated', { 
          xAxisRef: xAxisRef.current, 
          yAxisRef: yAxisRef.current 
        });
        
        // Then update state (asynchronous)
        setXAxisCol(defaultX);
        setYAxisCol(defaultY);
        addLog('📝 State update queued', { defaultX, defaultY });
        
        // Wait for state to commit
        setTimeout(() => {
          addLog('⏰ Enabling button after timeout', { 
            xAxisCol,
            yAxisCol,
            xAxisRef: xAxisRef.current,
            yAxisRef: yAxisRef.current
          });
          setColumnsLoading(false);
        }, 250);
      } else {
        addLog('⚠️ No columns found');
        xAxisRef.current = '';
        yAxisRef.current = '';
        setSelectedColumns([]);
        setXAxisCol('');
        setYAxisCol('');
        setColumnsLoading(false);
      }
    } catch (err) {
      addLog('❌ Column fetch failed', { error: err.message });
      console.error("Error fetching columns:", err);
      setError("Error fetching columns: " + err.message);
      setColumnsLoading(false);
    }
  };

  useEffect(() => {
    xAxisRef.current = xAxisCol;
    addLog('🔄 xAxisCol state changed', { xAxisCol, ref: xAxisRef.current });
  }, [xAxisCol]);

  useEffect(() => {
    yAxisRef.current = yAxisCol;
    addLog('🔄 yAxisCol state changed', { yAxisCol, ref: yAxisRef.current });
  }, [yAxisCol]);

  const handleFetchData = async () => {
    addLog('🚀 FETCH DATA BUTTON CLICKED');
    
    // Capture all current values
    const currentXAxis = xAxisRef.current;
    const currentYAxis = yAxisRef.current;
    const stateXAxis = xAxisCol;
    const stateYAxis = yAxisCol;
    
    addLog('📊 Current values snapshot', {
      'xAxisCol (state)': stateXAxis,
      'yAxisCol (state)': stateYAxis,
      'xAxisRef.current': currentXAxis,
      'yAxisRef.current': currentYAxis,
      'tableName': tableName,
      'operation': operation,
      'selectedColumns': selectedColumns
    });
    
    // Validation
    if (!currentXAxis || currentXAxis.trim() === '') {
      const errorMsg = "❌ X-Axis column is empty!";
      addLog(errorMsg, { 
        currentXAxis, 
        stateXAxis,
        reason: 'Failed validation check'
      });
      setError("X-Axis column is not selected. Please wait for columns to load or select manually.");
      return;
    }
    
    if (!currentYAxis || currentYAxis.trim() === '') {
      const errorMsg = "❌ Y-Axis column is empty!";
      addLog(errorMsg, { 
        currentYAxis, 
        stateYAxis,
        reason: 'Failed validation check'
      });
      setError("Y-Axis column is not selected. Please wait for columns to load or select manually.");
      return;
    }
    
    if (selectedColumns.length === 0) {
      addLog('❌ No columns selected for table');
      setError("Please select at least one column for the data table.");
      return;
    }

    addLog('✅ Validation passed, starting data fetch');
    setLoading(true);
    setError('');
    setChartData([]); 
    
    // Fetch Table Data
    try {
      const tablePayload = { tableName, columns: selectedColumns };
      addLog('📤 Sending table request', tablePayload);
      
      const tableRes = await fetch(`${API_URL}/fetch-data`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tablePayload)
      });
      
      if (!tableRes.ok) {
        const errData = await tableRes.json().catch(() => ({}));
        throw new Error(errData.message || `HTTP error! status: ${tableRes.status}`);
      }
      
      const tableDataResult = await tableRes.json();
      addLog('✅ Table data loaded', { rows: tableDataResult.length });
      setTableData(tableDataResult);
    } catch (err) {
      addLog('⚠️ Table fetch failed', { error: err.message });
      console.warn("Table fetch failed:", err);
    }

    // Fetch Chart Data
    try {
      const chartPayload = {
        tableName, 
        xAxisColumn: currentXAxis,
        yAxisColumn: currentYAxis,
        operation
      };
      
      addLog('📤 SENDING CHART REQUEST', chartPayload);
      addLog('🔍 Payload details', {
        'typeof xAxisColumn': typeof chartPayload.xAxisColumn,
        'xAxisColumn length': chartPayload.xAxisColumn?.length,
        'xAxisColumn value': JSON.stringify(chartPayload.xAxisColumn),
        'is empty string?': chartPayload.xAxisColumn === '',
        'is null?': chartPayload.xAxisColumn === null,
        'is undefined?': chartPayload.xAxisColumn === undefined
      });
      
      const chartRes = await fetch(`${API_URL}/analytics/chart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(chartPayload)
      });
      
      addLog('📨 Chart response received', { 
        status: chartRes.status,
        ok: chartRes.ok 
      });
      
      if (!chartRes.ok) {
        const errText = await chartRes.text();
        addLog('❌ Chart request failed', { 
          status: chartRes.status,
          responseText: errText
        });
        
        let errData;
        try {
          errData = JSON.parse(errText);
        } catch {
          errData = { message: errText };
        }
        
        throw new Error(errData.message || errData.error || `Server Error (${chartRes.status})`);
      }
      
      const chartDataResult = await chartRes.json();
      addLog('✅ CHART DATA LOADED', { 
        dataPoints: chartDataResult.length,
        data: chartDataResult 
      });
      setChartData(chartDataResult);
    } catch (err) {
      addLog('❌ CHART ERROR', { 
        errorMessage: err.message,
        errorStack: err.stack 
      });
      console.error("Chart Error:", err);
      setError("Chart error: " + err.message);
    } finally {
      setLoading(false);
      addLog('🏁 Data fetch completed');
    }
  };

  const renderChart = () => {
    if (chartData.length === 0) {
      return <p className="text-center text-muted py-4">No data to display</p>;
    }
    
    const commonProps = { 
      data: chartData, 
      margin: { top: 5, right: 30, left: 20, bottom: 5 } 
    };

    switch (chartType) {
      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="label" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="value" stroke="#8884d8" strokeWidth={2} />
          </LineChart>
        );
      case 'pie':
        return (
          <PieChart>
            <Pie 
              data={chartData} 
              dataKey="value" 
              nameKey="label" 
              cx="50%" 
              cy="50%" 
              outerRadius={120} 
              fill="#8884d8" 
              label
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        );
      case 'bar':
      default:
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="label" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="value" fill="#82ca9d" />
          </BarChart>
        );
    }
  };

  const handleColumnToggle = (col) => {
    if (selectedColumns.includes(col)) {
      setSelectedColumns(selectedColumns.filter(c => c !== col));
    } else {
      setSelectedColumns([...selectedColumns, col]);
    }
  };

  const handleXAxisChange = (e) => {
    const value = e.target.value;
    addLog('🔧 X-Axis manually changed', { newValue: value });
    xAxisRef.current = value;
    setXAxisCol(value);
  };

  const handleYAxisChange = (e) => {
    const value = e.target.value;
    addLog('🔧 Y-Axis manually changed', { newValue: value });
    yAxisRef.current = value;
    setYAxisCol(value);
  };

  return (
    <div className="container mt-4 mb-5">
      <h2 className="text-center mb-4">🏦 Banking Data Analytics</h2>

      {error && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          <strong>Error:</strong> {error}
          <button 
            type="button" 
            className="btn-close" 
            onClick={() => setError('')}
            aria-label="Close"
          ></button>
        </div>
      )}

      {/* DEBUG PANEL */}
      <div className="card shadow-sm p-3 mb-4 bg-light">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h6 className="mb-0">🔍 Debug Console</h6>
          <button 
            className="btn btn-sm btn-outline-secondary"
            onClick={() => setDebugLog([])}
          >
            Clear
          </button>
        </div>
        <div 
          style={{ 
            maxHeight: '200px', 
            overflowY: 'auto', 
            fontSize: '0.75rem',
            fontFamily: 'monospace',
            backgroundColor: '#000',
            color: '#0f0',
            padding: '10px',
            borderRadius: '4px'
          }}
        >
          {debugLog.map((log, idx) => (
            <div key={idx} style={{ marginBottom: '4px' }}>
              <span style={{ color: '#888' }}>[{log.time}]</span> {log.message}
              {Object.keys(log.data).length > 0 && (
                <pre style={{ margin: '2px 0 0 20px', color: '#0ff' }}>
                  {JSON.stringify(log.data, null, 2)}
                </pre>
              )}
            </div>
          ))}
        </div>
        <div className="mt-2" style={{ fontSize: '0.85rem' }}>
          <strong>Current State:</strong>
          <div style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
            xAxisCol: "{xAxisCol}" | yAxisCol: "{yAxisCol}" | 
            xRef: "{xAxisRef.current}" | yRef: "{yAxisRef.current}"
          </div>
        </div>
      </div>

      <div className="card shadow-sm p-4 mb-4">
        <div className="row g-3">
          <div className="col-md-3">
            <label className="fw-bold">1. Select Table</label>
            <select 
              className="form-select" 
              value={tableName} 
              onChange={(e) => setTableName(e.target.value)}
              disabled={columnsLoading}
            >
              {tables.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="col-md-3">
            <label className="fw-bold">2. Chart Type</label>
            <select 
              className="form-select" 
              value={chartType} 
              onChange={(e) => setChartType(e.target.value)}
              disabled={columnsLoading}
            >
              <option value="bar">Bar Chart</option>
              <option value="line">Line Chart</option>
              <option value="pie">Pie Chart</option>
            </select>
          </div>

          <div className="col-md-2">
            <label className="fw-bold">X-Axis</label>
            <select 
              className="form-select" 
              value={xAxisCol || ''} 
              onChange={handleXAxisChange}
              disabled={columnsLoading || columns.length === 0}
            >
              {!xAxisCol && <option value="">Select X-Axis...</option>}
              {columns.map(col => <option key={col} value={col}>{col}</option>)}
            </select>
          </div>

          <div className="col-md-2">
            <label className="fw-bold">Operation</label>
            <select 
              className="form-select" 
              value={operation} 
              onChange={(e) => setOperation(e.target.value)}
              disabled={columnsLoading}
            >
              <option value="COUNT">Count</option>
              <option value="SUM">Sum</option>
              <option value="AVG">Average</option>
            </select>
          </div>

          <div className="col-md-2">
            <label className="fw-bold">Y-Axis</label>
            <select 
              className="form-select" 
              value={yAxisCol || ''} 
              onChange={handleYAxisChange}
              disabled={columnsLoading || columns.length === 0}
            >
              {!yAxisCol && <option value="">Select Y-Axis...</option>}
              {columns.map(col => <option key={col} value={col}>{col}</option>)}
            </select>
          </div>
        </div>

        <div className="mt-3">
          <label className="fw-bold">3. Select Columns</label>
          <div className="border p-2 rounded bg-light" style={{ maxHeight: '100px', overflowY: 'auto' }}>
            {columnsLoading ? (
              <div className="text-center text-muted py-2">
                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                Loading columns...
              </div>
            ) : columns.length === 0 ? (
              <div className="text-center text-muted py-2">No columns available</div>
            ) : (
              <div className="d-flex flex-wrap gap-2">
                {columns.map(col => (
                  <div key={col} className="form-check">
                    <input 
                      className="form-check-input" 
                      type="checkbox" 
                      id={`col-${col}`}
                      checked={selectedColumns.includes(col)} 
                      onChange={() => handleColumnToggle(col)}
                      disabled={columnsLoading}
                    />
                    <label className="form-check-label" htmlFor={`col-${col}`}>
                      {col}
                    </label>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
        <button 
          className="btn btn-primary mt-3 w-100" 
          onClick={handleFetchData} 
          disabled={
            loading || 
            columnsLoading || 
            !xAxisCol || 
            !yAxisCol || 
            columns.length === 0
          }
        >
          {columnsLoading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status"></span>
              Loading columns...
            </>
          ) : loading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status"></span>
              Processing...
            </>
          ) : (
            '📊 Fetch & Visualize Data'
          )}
        </button>
      </div>

      {chartData.length > 0 && (
        <div className="card shadow-sm p-4 mb-4">
          <h4 className="text-center mb-4">
            {operation} of {yAxisCol} by {xAxisCol}
          </h4>
          <div style={{ width: '100%', height: 400 }}>
            <ResponsiveContainer>{renderChart()}</ResponsiveContainer>
          </div>
        </div>
      )}

      {tableData.length > 0 && (
        <div className="card shadow-sm p-4">
          <h5 className="mb-3">
            Data Preview 
            <span className="badge bg-secondary ms-2">{tableData.length} rows</span>
          </h5>
          <div className="table-responsive" style={{maxHeight: '400px', overflowY: 'auto'}}>
            <table className="table table-bordered table-striped table-hover mb-0">
              <thead className="table-dark" style={{position: 'sticky', top: 0, zIndex: 10}}>
                <tr>{selectedColumns.map(col => <th key={col}>{col}</th>)}</tr>
              </thead>
              <tbody>
                {tableData.map((row, index) => (
                  <tr key={index}>
                    {selectedColumns.map(col => (
                      <td key={col}>{row[col] !== null && row[col] !== undefined ? row[col] : '-'}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;