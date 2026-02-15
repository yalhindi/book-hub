import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { CatalogComponent } from './components/catalog/catalog.component';
import { authGuard } from './core/guards/auth.guard';
import {LoansComponent} from "./components/loans/loans.component";
import {NotFoundComponent} from "./components/not-found/not-found.component";

export const routes: Routes = [

    { path: '', redirectTo: '/login', pathMatch: 'full' },
    {
        path: 'login',
        component: LoginComponent,
        canActivate: [authGuard]
    },
    { path: 'register', component: RegisterComponent },
    { path: 'notFound', component: NotFoundComponent },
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
        path: 'loans',
        component: LoansComponent,
        canActivate: [authGuard]
    }
];
