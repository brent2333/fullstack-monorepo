# Full-Stack JS Application

A modern full-stack application with NextJS frontend, NestJS backend, PostgreSQL database, and OAuth authentication with OTP.

## Architecture

- **Frontend**: NextJS with ShadCN UI components
- **Backend**: NestJS REST API
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: OAuth + OTP + JWT tokens
- **Deployment**: Railway

## Quick Start

1. Clone the repository
2. Copy `.env.example` to `.env` and fill in your values
3. Install dependencies: `npm run install:all`
4. Start development: `npm run dev`

## Deployment

This application is configured for Railway deployment. Connect your repository to Railway and it will automatically deploy.

## Project Structure

```
├── frontend/          # NextJS application
├── backend/           # NestJS API
├── package.json       # Root package.json with workspace scripts
├── railway.json       # Railway deployment configuration
└── .env.example       # Environment variables template
```