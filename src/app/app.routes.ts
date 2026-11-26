import { authGuard } from './core/guards/auth-guard';
import { Routes } from '@angular/router';

import { Login } from './features/login/login';
import { ProductList } from './features/product-list/product-list';
import { ProductDetail } from './features/product-detail/product-detail';
import { ProductForm } from './features/product-form/product-form';

export const routes: Routes = [
  { path: 'login', component: Login },

{
  path: 'products',
  component: ProductList,
  canActivate: [authGuard]
},
{
  path: 'products/new',
  component: ProductForm,
  canActivate: [authGuard]
},
{
  path: 'products/:id/edit',
  component: ProductForm,
  canActivate: [authGuard]
},
{
  path: 'products/:id',
  component: ProductDetail,
  canActivate: [authGuard]
},
];
