import {Component, inject, OnInit} from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { LibrarianDashboardComponent } from './librarian-dashboard/librarian-dashboard.component';
import {HeaderComponent} from "../header/header.component";
// import { ReaderDashboardComponent } from '../reader-dashboard/reader-dashboard.component'; // Pour plus tard !

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, LibrarianDashboardComponent, HeaderComponent],
    templateUrl: './dashboard.component.html',
    styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
    userRole: string | null = null;

    constructor(private authService: AuthService) {}

    ngOnInit(): void {
        // On s'abonne au BehaviorSubject pour connaître le rôle en temps réel
        this.authService.currentUser$.subscribe(user => {
            if (user) {
                this.userRole = user.role;
            }
        });
    }

    logoutButton(): void {
        this.authService.logout();
         console.log('logout')
    }
}