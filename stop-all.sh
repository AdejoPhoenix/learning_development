#!/bin/bash

echo "🛑 Stopping all SecureCode Academy services..."
echo ""

# Kill processes on our ports
for port in 4000 4001 4002 4003 4004; do
  pid=$(lsof -ti:$port 2>/dev/null)
  if [ ! -z "$pid" ]; then
    echo "   Stopping service on port $port (PID: $pid)"
    kill -9 $pid 2>/dev/null
  fi
done

echo ""
echo "✅ All services stopped!"
