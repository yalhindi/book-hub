import {inject, Injectable} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';


import {AuthResponse} from "../../models/auth-response.model";
import {RegisterDTO} from "../../models/register-dto.model";
import {LoginDto} from "../../models/login-dto.model";
import {routes} from "../../app.routes";
import {Router} from "@angular/router";

@Injectable({ providedIn: 'root' })
export class AuthService {
    private tokenKey = 'jwt_token';
    private userIdKey = 'user_id';
    private roleKey = 'user_role';

    private router = inject(Router);

    private currentUserSubject = new BehaviorSubject<any>(null);
    public currentUser$ = this.currentUserSubject.asObservable();


    constructor(private http: HttpClient) {
        // Recharge user au refresh page
        this.loadUserFromStorage();
    }

    login(loginDto: LoginDto): Observable<AuthResponse> {
        return this.http.post<AuthResponse>('/api/auth/login', loginDto)
            .pipe(tap(response => this.storeUserData(response)));
    }

    register(registerDto: RegisterDTO): Observable<AuthResponse> {
        return this.http.post<AuthResponse>('/api/auth/register', registerDto)
            .pipe(tap(response => this.storeUserData(response)));
    }

    private storeUserData(response: AuthResponse) {
        localStorage.setItem(this.tokenKey, response.token);
        localStorage.setItem(this.userIdKey, response.id.toString());
        localStorage.setItem(this.roleKey, response.role);

        this.currentUserSubject.next({
            id: response.id,
            role: response.role,
            token: response.token
        });
    }

    private loadUserFromStorage() {
        const token = localStorage.getItem(this.tokenKey);
        const id = localStorage.getItem(this.userIdKey);
        const role = localStorage.getItem(this.roleKey);

        if (token && id && role) {
            this.currentUserSubject.next({ id, role, token });
        }
    }

    isAuthenticated(): boolean {
        return !!localStorage.getItem(this.tokenKey);
    }

    getToken(): string | null {
        return localStorage.getItem(this.tokenKey);
    }

    getUserRoles(): string[] {
        const token = this.getToken();  // Récupération du token
        if (!token) return [];

        try {
            // Décode le JWT
            const payload = JSON.parse(atob(token.split('.')[1]));

            return payload.roles || payload.role ? [payload.role] : [];
        } catch (e) {
            console.error('Erreur décodage token:', e);
            return [];
        }
    }

    hasRole(requiredRoles: string[]): boolean {
        const userRoles = this.getUserRoles();
        return requiredRoles.some(role => userRoles.includes(role));
    }


    logout() {
        localStorage.removeItem(this.tokenKey);
        localStorage.removeItem(this.userIdKey);
        localStorage.removeItem(this.roleKey);
        this.currentUserSubject.next(null);
        this.router.navigate(['/login']);

    }
}
