const fs = require('fs')
const path = require('path')
const { execSync } = require('child_process')

const root = process.cwd()
const apiDir = path.join(root, 'pages', 'api')
const backupDir = path.join(root, '.next-api-backup')

function restoreApi() {
  if (fs.existsSync(backupDir) && !fs.existsSync(apiDir)) {
    fs.renameSync(backupDir, apiDir)
  }
}

try {
  // Next.js static export (output: 'export') cannot include pages/api routes
  if (fs.existsSync(apiDir)) {
    if (fs.existsSync(backupDir)) {
      fs.rmSync(backupDir, { recursive: true, force: true })
    }
    fs.renameSync(apiDir, backupDir)
  }

  execSync('npx next build', {
    stdio: 'inherit',
    env: {
      ...process.env,
      CAPACITOR_BUILD: 'true',
      NEXT_PUBLIC_STATIC_APP: process.env.NEXT_PUBLIC_STATIC_APP || 'true',
    },
  })
} finally {
  restoreApi()
}

const syncArg = process.argv.includes('--sync')
if (syncArg) {
  execSync('npx cap sync', { stdio: 'inherit' })
}
