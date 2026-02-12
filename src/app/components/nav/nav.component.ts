import {Component, inject} from '@angular/core';
import {RouterLink, RouterLinkActive} from "@angular/router";
import {NgIf} from "@angular/common";
import {AuthService} from "../../core/services/auth.service";

@Component({
  selector: 'app-nav',
    imports: [
        RouterLink,
        RouterLinkActive,
        NgIf
    ],
  templateUrl: './nav.component.html',
  styleUrl: './nav.component.scss'
})
export class NavComponent {
    authService = inject(AuthService);
}
