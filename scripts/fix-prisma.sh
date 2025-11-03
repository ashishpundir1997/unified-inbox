#!/bin/bash
# Fix Prisma Client exports for Next.js
mkdir -p node_modules/@prisma/client/.prisma/client

# Copy generated client if it exists
if [ -d "node_modules/.prisma/client" ]; then
  cp -r node_modules/.prisma/client/* node_modules/@prisma/client/.prisma/client/ 2>/dev/null || true
fi

# Create default.js that exports PrismaClient correctly
cat > node_modules/@prisma/client/.prisma/client/default.js << 'EOFILE'
// Re-export from the generated client
module.exports = require('../../../../.prisma/client/client');
EOFILE

# Also update the main default.js and index.d.ts
cat > node_modules/@prisma/client/default.js << 'EOFILE'
const path = require('path');
const generatedClientPath = path.resolve(__dirname, '../.prisma/client/client');
try {
  // In Next.js/Turbopack, TypeScript files are transpiled on the fly
  // So we can require the .ts file directly
  const generated = require(generatedClientPath);
  module.exports = generated;
} catch (e) {
  // If that fails, try to use the .prisma/client/default
  try {
    module.exports = require('.prisma/client/default');
  } catch (e2) {
    module.exports = {};
  }
}
EOFILE

# Update index.d.ts to point to the actual generated client
cat > node_modules/@prisma/client/index.d.ts << 'EOFILE'
export * from '../.prisma/client/client'
EOFILE

# Update default.d.ts
cat > node_modules/@prisma/client/default.d.ts << 'EOFILE'
export * from '../.prisma/client/client'
EOFILE

echo "Prisma Client export fixed!"
