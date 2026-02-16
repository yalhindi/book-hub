import {Component, inject} from '@angular/core';
import {RouterLink, RouterLinkActive} from "@angular/router";
import {AuthService} from "../../../core/services/auth.service";

@Component({
  selector: 'app-nav',
    imports: [
        RouterLink,
        RouterLinkActive
    ],
  templateUrl: './nav.component.html',
  styleUrl: './nav.component.scss'
})
export class NavComponent {
    public authService = inject(AuthService);

    logout() {
        this.authService.logout();
    }
}
