# CRM
An ERP for construction related businesses.


## Table of Contents

- [CRM](#project-name)
  - [Table of Contents](#table-of-contents)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [API](#api)
  - [Stopping the Application](#stopping-the-application)
  - [Folder Structure](#folder-structure)

## Prerequisites

Before you begin, ensure you have the following installed:

- [Docker](https://www.docker.com/get-started)
- [Docker Compose](https://docs.docker.com/compose/install/)
- [Node.js](https://nodejs.org/) (which includes npm)
- [Go](https://golang.org/dl/)

## Installation

Clone the repository:

```bash
  git clone https://github.com/AI2B-uk/crm-template
  cd crm-template
```

## API

To set up the API, first, create a Docker container or use a local Postgres installation.

```bash
$ docker run --name some-postgres -e POSTGRES_PASSWORD=mysecretpassword -d postgres
```

Here are the `.env` variables you need.

```bash
DB_PORT
DB_NAME
DB_HOST
DB_USER
ENVIRONMENT
BASE_URL
DB_PASSWORD
ACCESS_TOKEN_PRIVATE_KEY (needs to be base64 encoded)
ACCESS_TOKEN_PUBLIC_KEY (needs to be base64 encoded)
SMTP_EMAIL
SMTP_PASSWORD
SMTP_HOST
SMTP_PORT
SMTP_USERNAME
```

Then, run the API,

```bash
$ cd api
$ go get ./...
$ air (requires [Air](https://github.com/air-verse/air) to be installed globally)
```

## Frontend

To run the frontend,

```bash
cd web
npm install
cd ..
```

Here are the `.env` variables you need.

```bash
VITE_BASE_URL
```

## Alternative way to run all the apps services

Run the `.deploy.sh` file at the root of the project to spin up the containers.

```bash
$ sh ./deploy.sh
```

Stopping the Application

```bash
$ docker-compose down
``` 