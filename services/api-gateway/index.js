const express = require('express');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Middleware de logging
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}s`
    }));
  });
  
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'api-gateway' });
});

// Readiness check
app.get('/ready', (req, res) => {
  res.json({ status: 'ready', service: 'api-gateway' });
});

// Rotas de pedidos
app.post('/api/pedidos', async (req, res) => {
  try {
    const pedidosUrl = process.env.PEDIDOS_SERVICE_URL || 'http://pedidos:3001';
    const response = await axios.post(`${pedidosUrl}/pedidos`, req.body, {
      timeout: 5000
    });
    res.json(response.data);
  } catch (error) {
    console.error('Error creating order:', error.message);
    res.status(500).json({ error: 'Failed to create order', details: error.message });
  }
});

app.get('/api/pedidos/:id', async (req, res) => {
  try {
    const pedidosUrl = process.env.PEDIDOS_SERVICE_URL || 'http://pedidos:3001';
    const response = await axios.get(`${pedidosUrl}/pedidos/${req.params.id}`, {
      timeout: 5000
    });
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching order:', error.message);
    res.status(error.response?.status || 500).json({ 
      error: 'Failed to fetch order', 
      details: error.message 
    });
  }
});

// Rotas de pagamentos
app.post('/api/pagamentos', async (req, res) => {
  try {
    const pagamentosUrl = process.env.PAGAMENTOS_SERVICE_URL || 'http://pagamentos:3002';
    const response = await axios.post(`${pagamentosUrl}/pagamentos`, req.body, {
      timeout: 5000
    });
    res.json(response.data);
  } catch (error) {
    console.error('Error processing payment:', error.message);
    res.status(500).json({ error: 'Failed to process payment', details: error.message });
  }
});

// Rotas de estoque
app.get('/api/estoque/:produtoId', async (req, res) => {
  try {
    const estoqueUrl = process.env.ESTOQUE_SERVICE_URL || 'http://estoque:3003';
    const response = await axios.get(`${estoqueUrl}/estoque/${req.params.produtoId}`, {
      timeout: 5000
    });
    res.json(response.data);
  } catch (error) {
    console.error('Error checking stock:', error.message);
    res.status(error.response?.status || 500).json({ 
      error: 'Failed to check stock', 
      details: error.message 
    });
  }
});

app.post('/api/estoque/reservar', async (req, res) => {
  try {
    const estoqueUrl = process.env.ESTOQUE_SERVICE_URL || 'http://estoque:3003';
    const response = await axios.post(`${estoqueUrl}/estoque/reservar`, req.body, {
      timeout: 5000
    });
    res.json(response.data);
  } catch (error) {
    console.error('Error reserving stock:', error.message);
    res.status(500).json({ error: 'Failed to reserve stock', details: error.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`API Gateway running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});
