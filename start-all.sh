#!/bin/bash

echo "🚀 Starting all SecureCode Academy services..."
echo ""

# Kill any existing Node processes on our ports
echo "🧹 Cleaning up existing processes..."
for port in 4000 4001 4002 4003 4004; do
  pid=$(lsof -ti:$port 2>/dev/null)
  if [ ! -z "$pid" ]; then
    echo "   Killing process on port $port (PID: $pid)"
    kill -9 $pid 2>/dev/null
  fi
done

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🎯 Starting Backend Services"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

# Start Auth Service (Port 4000)
echo "🔐 Starting Auth Service on port 4000..."
cd services/auth-service && npm run dev > ../../logs/auth.log 2>&1 &
cd ../..

sleep 2

# Start Content Service (Port 4001)
echo "📚 Starting Content Service on port 4001..."
cd services/content-service && npm run dev > ../../logs/content.log 2>&1 &
cd ../..

sleep 2

# Start Gamification Service (Port 4002)
echo "🎮 Starting Gamification Service on port 4002..."
cd services/gamification-service && npm run dev > ../../logs/gamification.log 2>&1 &
cd ../..

sleep 2

# Start Challenge Service (Port 4003)
echo "🎯 Starting Challenge Service on port 4003..."
cd services/challenge-service && npm run dev > ../../logs/challenge.log 2>&1 &
cd ../..

sleep 2

# Start Analytics Service (Port 4004)
echo "📊 Starting Analytics Service on port 4004..."
cd services/analytics-service && npm run dev > ../../logs/analytics.log 2>&1 &
cd ../..

sleep 3

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ All services started!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📡 Service URLs:"
echo "   🔐 Auth Service:         http://localhost:4000"
echo "   📚 Content Service:      http://localhost:4001"
echo "   🎮 Gamification Service: http://localhost:4002"
echo "   🎯 Challenge Service:    http://localhost:4003"
echo "   📊 Analytics Service:    http://localhost:4004"
echo ""
echo "📋 Log files:"
echo "   • logs/auth.log"
echo "   • logs/content.log"
echo "   • logs/gamification.log"
echo "   • logs/challenge.log"
echo "   • logs/analytics.log"
echo ""
echo "🛑 To stop all services: ./stop-all.sh"
echo "📊 To view logs: tail -f logs/*.log"
