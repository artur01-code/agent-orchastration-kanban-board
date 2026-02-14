const express = require('express');
const cors = require('cors');
const projectsRouter = require('./routes/projects');
const requirementsRouter = require('./routes/requirements');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/projects', projectsRouter);
app.use('/api', requirementsRouter);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.listen(PORT, () => {
  console.log(`Kanban backend running on port ${PORT}`);
});
