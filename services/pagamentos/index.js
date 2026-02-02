const express = require('express');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(express.json());

// Middleware de logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      duration: `${duration}ms`
    }));
  });
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'pagamentos' });
});

// Readiness check
app.get('/ready', (req, res) => {
  res.json({ status: 'ready', service: 'pagamentos' });
});

// Simular processamento de pagamento
app.post('/pagamentos', async (req, res) => {
  try {
    const { pedido_id, valor, metodo } = req.body;
    
    if (!pedido_id || !valor || !metodo) {
      return res.status(400).json({ 
        error: 'pedido_id, valor and metodo are required' 
      });
    }
    
    // Simular chamada a gateway de pagamento externo
    await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 500));
    
    // Simular aprovação/recusa (90% aprovação)
    const aprovado = Math.random() > 0.1;
    
    const pagamento = {
      id: Date.now(),
      pedido_id,
      valor,
      metodo,
      status: aprovado ? 'aprovado' : 'recusado',
      transaction_id: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString()
    };
    
    console.log(`Pagamento ${pagamento.status}: ${pagamento.id}`);
    
    res.status(aprovado ? 200 : 402).json(pagamento);
  } catch (error) {
    console.error('Error processing payment:', error);
    res.status(500).json({ error: 'Failed to process payment', details: error.message });
  }
});

// Verificar status de pagamento
app.get('/pagamentos/:id', (req, res) => {
  const { id } = req.params;
  
  // Simulação - em produção seria consulta ao gateway
  res.json({
    id,
    status: 'aprovado',
    checked_at: new Date().toISOString()
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Pagamentos service running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});
