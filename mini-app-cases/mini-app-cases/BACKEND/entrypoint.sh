#!/bin/sh
echo "Running Prisma migrations..."
npx prisma migrate deploy
echo "Running seed..."
npx prisma db seed || echo "Seed failed, continuing..."
echo "Starting application..."
node dist/src/main.js
