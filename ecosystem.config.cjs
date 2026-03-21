module.exports = {
  apps: [
    {
      name: 'fibbagent-3000',
      cwd: '.',
      script: 'node_modules/next/dist/bin/next',
      args: 'dev -p 3000',
      env: { NODE_ENV: 'development' }
    }
  ]
}
