const express = require('express');

const app = express();
const PORT = process.env.PORT || 3003;

// Simulação de estoque em memória (em produção seria um banco de dados)
const estoque = new Map([
  [1, { produto_id: 1, nome: 'Notebook', quantidade: 50, reservado: 0 }],
  [2, { produto_id: 2, nome: 'Mouse', quantidade: 200, reservado: 0 }],
  [3, { produto_id: 3, nome: 'Teclado', quantidade: 150, reservado: 0 }],
  [4, { produto_id: 4, nome: 'Monitor', quantidade: 30, reservado: 0 }],
  [5, { produto_id: 5, nome: 'Webcam', quantidade: 80, reservado: 0 }]
]);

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
  res.json({ status: 'healthy', service: 'estoque' });
});

// Readiness check
app.get('/ready', (req, res) => {
  res.json({ status: 'ready', service: 'estoque' });
});

// Verificar estoque de um produto
app.get('/estoque/:produtoId', (req, res) => {
  const produtoId = parseInt(req.params.produtoId);
  const item = estoque.get(produtoId);
  
  if (!item) {
    return res.status(404).json({ error: 'Product not found' });
  }
  
  res.json({
    ...item,
    disponivel: item.quantidade - item.reservado
  });
});

// Listar todo o estoque
app.get('/estoque', (req, res) => {
  const items = Array.from(estoque.values()).map(item => ({
    ...item,
    disponivel: item.quantidade - item.reservado
  }));
  
  res.json(items);
});

// Reservar estoque
app.post('/estoque/reservar', (req, res) => {
  try {
    const { produto_id, quantidade } = req.body;
    
    if (!produto_id || !quantidade || quantidade <= 0) {
      return res.status(400).json({ 
        error: 'produto_id and valid quantidade are required' 
      });
    }
    
    const item = estoque.get(produto_id);
    
    if (!item) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    const disponivel = item.quantidade - item.reservado;
    
    if (disponivel < quantidade) {
      return res.status(409).json({ 
        error: 'Insufficient stock',
        disponivel,
        solicitado: quantidade
      });
    }
    
    // Realizar reserva
    item.reservado += quantidade;
    estoque.set(produto_id, item);
    
    console.log(`Reserva realizada: ${quantidade} unidades do produto ${produto_id}`);
    
    res.json({
      success: true,
      produto_id,
      quantidade_reservada: quantidade,
      disponivel_apos_reserva: item.quantidade - item.reservado,
      reserva_id: `RES-${Date.now()}-${produto_id}`
    });
  } catch (error) {
    console.error('Error reserving stock:', error);
    res.status(500).json({ error: 'Failed to reserve stock', details: error.message });
  }
});

// Liberar reserva (cancelamento)
app.post('/estoque/liberar', (req, res) => {
  try {
    const { produto_id, quantidade } = req.body;
    
    const item = estoque.get(produto_id);
    
    if (!item) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    item.reservado = Math.max(0, item.reservado - quantidade);
    estoque.set(produto_id, item);
    
    res.json({
      success: true,
      produto_id,
      quantidade_liberada: quantidade,
      disponivel: item.quantidade - item.reservado
    });
  } catch (error) {
    console.error('Error releasing stock:', error);
    res.status(500).json({ error: 'Failed to release stock', details: error.message });
  }
});

// Confirmar baixa no estoque
app.post('/estoque/baixar', (req, res) => {
  try {
    const { produto_id, quantidade } = req.body;
    
    const item = estoque.get(produto_id);
    
    if (!item) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    if (item.reservado < quantidade) {
      return res.status(400).json({ error: 'Insufficient reserved stock' });
    }
    
    item.quantidade -= quantidade;
    item.reservado -= quantidade;
    estoque.set(produto_id, item);
    
    console.log(`Baixa realizada: ${quantidade} unidades do produto ${produto_id}`);
    
    res.json({
      success: true,
      produto_id,
      quantidade_baixada: quantidade,
      estoque_atual: item.quantidade
    });
  } catch (error) {
    console.error('Error updating stock:', error);
    res.status(500).json({ error: 'Failed to update stock', details: error.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Estoque service running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});
