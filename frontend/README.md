# BookHub – Frontend

> *Documentation specific to the Angular Client. For the global project overview, see the root README.*

**Frontend** for the BookHub application. This is a Single Page Application (SPA) built with **Angular 19**, providing a responsive interface for library management (User Dashboard, Admin Panel, Book Catalog).

## Technical Stack

* **Angular 19**
* **Language:** TypeScript
* **Styling:** SCSS / CSS
* **Architecture:** Standalone Components, Signals, Reactive Forms
* **Tools:** Angular CLI, RxJS

## Configuration
The application is configured to automatically use `proxy.conf.json` to redirect API calls to the backend server (default: http://localhost:8080) during development.

## Getting Started

### Installation
Install the project dependencies (required before running the app):

```bash
npm install
```

### Development Server
To start the application (the API proxy is enabled automatically):

```bash
ng serve
```
The application will be available at: http://localhost:4200/

### Code Scaffolding
To generate a new component using Angular CLI:

```bash
ng generate component component-name
```

### Build
To build the project for production (artifacts will be stored in dist/):

```bash
ng build
```

### Tests
To execute unit tests via Karma:

```bash
ng test
```










