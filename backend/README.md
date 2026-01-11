# 🏢 Apartment Management Project

## 📌 Introduction

**Apartment Management System** built with **NestJS** and **MySQL**, designed to manage apartments, tenants, and rental operations efficiently.
Uses **pnpm** for dependency management and optionally **Docker** for the database.

---

## 🛠 Prerequisites

- **Node.js** >= 22.x
- **pnpm or npm** >= 10.x
- **MySQL client** (for checking database)

---

## ⚡ Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/vnsbear/apartment-management.git
   cd apartment-management
   ```
2. Install dependencies:

   ```bash
   # Using pnpm
   pnpm install

   # Or using npm
   npm install

   # Or using yarn
   yarn install
   ```

---

## ⚙️ Configuration

- Create a **.env** file in the project root base on **.env.sample**

  ```bash
   DB_TYPE = mysql
   DB_HOST = 127.0.0.1
   DB_PORT = 3306
   DB_USERNAME = username
   DB_PASSWORD = password
   DB_NAME = dbname

   JWT_SECRET="secretKey"
  ```

- User **MySQL Server** or **Docker** for database

---

## ▶️ Running the Project

1.  **Development mode:**

    ```bash
    pnpm run start:dev
    #or
    nest start --watch
    ```

2.  **Build project:**

    ```bash
    pnpm run build
    #or
    nest build
    ```

3.  **Production mode:**
    ```bash
    pnpm run start:prod
    #or
    node dist/main
    ```

- Access backend at: http://localhost:3000

---

## 🗄 Database Migrations

1. **Generate a migration**

   ```bash
   pnpm run typeorm migration:generate -- -n MigrationName
   ```

2. **Run migrations:**

   ```bash
   pnpm run typeorm migration:run
   ```

3. **Revert last migration:**
   ```bash
   pnpm run typeorm migration:revert
   ```

---

## 📁 Project Structure

```bash
    src/
    ├─ common/   # Shared components like decorators, guards, filters, interceptors, pipes.
    ├─ config/   # Configuration files for environments, DB, API keys, app settings.
    ├─ module/   # Feature modules containing controllers, services, DTOs, entities.
    ├─ shared/   # Reusable modules/services used across multiple features.
    ├─ utils/    # Utility functions and helpers used throughout the app.
    ├─ app.module.ts # Root module importing other modules.
    ├─ main.ts       # Entry point, bootstraps the NestJS app.
```
