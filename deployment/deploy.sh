#!/bin/bash

# Production Deployment Script
# This script automates the deployment process with safety checks

set -e

echo "🚀 Starting Production Deployment Process..."
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

# Check if on main branch
echo "Checking Git branch..."
CURRENT_BRANCH=$(git branch --show-current)
if [ "$CURRENT_BRANCH" != "main" ]; then
    print_error "Not on main branch. Current branch: $CURRENT_BRANCH"
    echo "Please switch to main branch: git checkout main"
    exit 1
fi
print_success "On main branch"

# Check for uncommitted changes
echo "Checking for uncommitted changes..."
if [ -n "$(git status --porcelain)" ]; then
    print_error "Uncommitted changes detected"
    git status --short
    echo "Please commit or stash changes before deploying"
    exit 1
fi
print_success "No uncommitted changes"

# Pull latest changes
echo "Pulling latest changes..."
git pull origin main
print_success "Up to date with remote"

# Install dependencies
echo "Installing dependencies..."
npm ci
print_success "Dependencies installed"

# Run type check
echo "Running TypeScript type check..."
if npm run type-check; then
    print_success "Type check passed"
else
    print_error "Type check failed"
    exit 1
fi

# Run linter
echo "Running ESLint..."
if npm run lint; then
    print_success "Linting passed"
else
    print_error "Linting failed"
    exit 1
fi

# Run build
echo "Building application..."
if npm run build; then
    print_success "Build successful"
else
    print_error "Build failed"
    exit 1
fi

# Run tests (optional - comment out if too slow)
# echo "Running tests..."
# if npm run test:e2e; then
#     print_success "Tests passed"
# else
#     print_error "Tests failed"
#     exit 1
# fi

# Confirm deployment
echo ""
echo "========================================="
echo "Ready to deploy to production"
echo "========================================="
echo "Branch: $CURRENT_BRANCH"
echo "Commit: $(git log -1 --oneline)"
echo ""
read -p "Deploy to production? (yes/no): " CONFIRM

if [ "$CONFIRM" != "yes" ]; then
    print_warning "Deployment cancelled"
    exit 0
fi

# Deploy to Vercel
echo ""
echo "Deploying to Vercel..."
if command -v vercel &> /dev/null; then
    vercel --prod
    print_success "Deployment complete!"
else
    print_warning "Vercel CLI not found"
    echo "Install with: npm install -g vercel"
    echo "Or push to main branch to trigger automatic deployment"
    
    read -p "Push to main branch? (yes/no): " PUSH_CONFIRM
    if [ "$PUSH_CONFIRM" = "yes" ]; then
        git push origin main
        print_success "Pushed to main. Vercel will deploy automatically."
    fi
fi

echo ""
echo "========================================="
echo "Deployment Process Complete"
echo "========================================="
echo ""
echo "Next steps:"
echo "1. Monitor deployment in Vercel Dashboard"
echo "2. Run smoke tests on production"
echo "3. Check monitoring dashboards"
echo "4. Verify critical flows"
echo ""
print_success "Done!"
