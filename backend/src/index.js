const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');
const { authMiddleware } = require('./auth');
const { startWorker } = require('./worker');
const { seed } = require('./seed');

const projectsRouter = require('./routes/projects');
const requirementsRouter = require('./routes/requirements');
const ticketsRouter = require('./routes/tickets');
const jobsRouter = require('./routes/jobs');
const dashboardRouter = require('./routes/dashboard');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(morgan('short'));
app.use(express.json());

// Swagger docs (no auth)
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health check (no auth)
app.get('/api/health', (req, res) => res.json({ status: 'ok', version: '2.0.0' }));

// Auth for all other API routes
app.use('/api', authMiddleware);

app.use('/api/projects', projectsRouter);
app.use('/api', requirementsRouter);
app.use('/api/tickets', ticketsRouter);
app.use('/api/jobs', jobsRouter);
app.use('/api/dashboard', dashboardRouter);

// Seed demo data
seed();

// Start background worker
startWorker();

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Kanban API running on http://0.0.0.0:${PORT}`);
  console.log(`Swagger docs: http://localhost:${PORT}/api/docs`);
});
