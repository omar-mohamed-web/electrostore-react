# ElectroStore (React version)

React front end (Vite) + the same PHP API and MySQL database as the plain HTML/CSS/JS version.

## A) Just run it (no Node needed) – XAMPP
1. Copy the **`dist`** folder to `C:\xampp\htdocs\` and rename it `electrostore-react`.
2. Start **Apache** and **MySQL** in XAMPP.
3. phpMyAdmin > Import > `electrostore-react\sql\database.sql`
4. Create the staff account:
   `C:\xampp\php\php.exe C:\xampp\htdocs\electrostore-react\sql\seed_staff.php`
5. Open `http://localhost/electrostore-react/` — ONE link for everyone. Sign in from `/#/login`: customers go back to the store, staff go to the dashboard (`/#/admin`) automatically.
   (The old `admin.html` link still works: it redirects to the dashboard / login page.)

Staff login: `staff@electrostore.com` / `Staff@123`.
Test card (simulated): `4242 4242 4242 4242`, any future date, any CVV (`...0002` is declined).

## B) Develop with VS Code + Node
```
npm install
php -S 127.0.0.1:8080 -t public        # terminal 1: PHP API (needs MySQL running + database imported)
npm run dev                            # terminal 2: React dev server -> http://localhost:5173
npm run build                          # rebuilds the dist/ folder
```
`vite.config.js` forwards `/api` calls from the dev server to PHP on port 8080.
If your MySQL user is not `root` with an empty password, edit `public/api/config.php`.

## Pages (hash routes, no server config needed)
```
/#/                  Home            /#/cart            Cart
/#/products          All products    /#/checkout        Checkout (login required)
/#/products/:id      Product page    /#/orders          My orders (login required)
/#/about, /#/contact                 /#/account         My account (login required)
/#/login             The single sign-in / register page (customers + staff)
/#/admin             Dashboard overview (staff only)  ->  /#/admin/catalog, /#/admin/orders
```

## Structure
```
index.html                  The only entry page (single-page app)
src/App.jsx                 Router: all routes + login protection (RequireAuth)
src/shared/                 api.js, validation.js, auth.jsx (session + roles), toast.jsx, base.css
src/store/                  Storefront: Layout, Header, Footer, StoreProvider (products/cart/orders),
                            style.css (design), i18n (English/Arabic + RTL), strings*.js
src/store/pages/            Home, Products, ProductDetail, Cart, Checkout, Orders, Account, About, Contact, Login
src/admin/                  Dashboard: AdminLayout (sidebar + routes), Overview, Catalog, OrdersTable, admin.css
public/api/, public/sql/    PHP API + database (unchanged)
public/admin.html           Redirect kept for the old staff link
dist/                       Ready-to-deploy build
```
