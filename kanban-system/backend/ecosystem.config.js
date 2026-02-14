module.exports = {
  apps: [{
    name: 'kanban-board',
    script: 'src/index.js',
    cwd: '/data/.openclaw/workspace/agent-orchastration-kanban-board/kanban-system/backend',
    env: {
      NODE_ENV: 'production',
      PORT: 3001
    },
    autorestart: true,
    max_restarts: 10,
    watch: false
  }]
};
