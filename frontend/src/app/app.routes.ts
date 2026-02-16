import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/pages/login/login.component';
import { RegisterComponent } from './features/auth/pages/register/register.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { CatalogComponent } from './features/books/pages/catalog/catalog.component';
import { authGuard } from './core/guards/auth.guard';
import {LoansComponent} from "./features/loans/pages/my-loans/loans.component";
import {NotFoundComponent} from "./shared/components/not-found/not-found.component";

export const routes: Routes = [

    { path: '', redirectTo: '/login', pathMatch: 'full' },
    {
        path: 'login',
        component: LoginComponent,
    },
    {
        path: 'register',
        component: RegisterComponent },
    {
        path: 'notFound',
        component: NotFoundComponent },
    {
        path: 'dashboard',
        component: DashboardComponent,
        canActivate: [authGuard]
    },
    {
        path: 'catalog',
        component: CatalogComponent,
        canActivate: [authGuard]
    },
    {
        path: 'my-loans',
        component: LoansComponent,
        canActivate: [authGuard]
    }
];
