#!/bin/bash

# OWASP ZAP Security Scan Script
# This script runs OWASP ZAP in Docker to scan the application

set -e

echo "Starting OWASP ZAP Security Scan..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "Error: Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if application is running
if ! curl -s http://localhost:3000 > /dev/null; then
    echo "Error: Application is not running on http://localhost:3000"
    echo "Please start the application first with: npm start"
    exit 1
fi

# Create reports directory
mkdir -p security/zap-reports

# Load environment variables
if [ -f .env.test ]; then
    export $(cat .env.test | grep -v '^#' | xargs)
fi

# Run ZAP Docker container
echo "Running ZAP scan..."
docker run --rm \
    --network="host" \
    -v "$(pwd)/security:/zap/wrk:rw" \
    -e TEST_COORDINATOR_EMAIL="${TEST_COORDINATOR_EMAIL}" \
    -e TEST_COORDINATOR_PASSWORD="${TEST_COORDINATOR_PASSWORD}" \
    ghcr.io/zaproxy/zaproxy:stable \
    zap-baseline.py \
    -t http://localhost:3000 \
    -r zap-reports/zap-baseline-report.html \
    -J zap-reports/zap-baseline-report.json \
    -w zap-reports/zap-baseline-report.md \
    -c owasp-zap-config.yaml \
    -I

echo "ZAP scan complete!"
echo "Reports saved to security/zap-reports/"
echo ""
echo "View HTML report: open security/zap-reports/zap-baseline-report.html"
