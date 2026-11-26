# ShopEasy – Product Catalog Application

A responsive product catalog application built using **Angular 22** and **SCSS**, featuring authentication, product browsing, search, filtering, pagination, and product management.

## Features

- User login and logout with token-based authentication.
- Protected routes using an authentication guard.
- Product listing with pagination.
- Debounced product search and category filtering.
- Product details with images and product information.
- Add, edit, and delete products.
- Form validation with success and error messages.
- HTTP authentication and error interceptors.
- Global loading indicator.
- URL query parameters for search, category, and pagination.
- Unit tests for ProductService.

## Technologies Used

- Angular 22
- TypeScript
- SCSS
- RxJS
- Angular Signals
- Angular Reactive Forms
- DummyJSON API

## How to Run

1. Clone the repository:

   ```bash
   git clone https://github.com/siyaa10/shop-easy.git
   ```

2. Navigate to the project folder:

   ```bash
   cd shop-easy
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the application:

   ```bash
   ng serve
   ```

5. Open `http://localhost:4200/` in your browser.

## Test Credentials

- Username: `emilys`
- Password: `emilyspass`

## API

This application uses the [DummyJSON API](https://dummyjson.com/) for authentication and product data.

**Note:** DummyJSON simulates product creation, updates, and deletion. These changes are not permanently stored on the server.

## Project Status

The required application features and bonus features have been implemented and tested. ProductService unit tests are included.

## Repository

[ShopEasy – GitHub](https://github.com/siyaa10/shop-easy)