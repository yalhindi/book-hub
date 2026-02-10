import {Component, HostListener} from '@angular/core';
import {BurgerComponent} from "../burgernav/burger.component";
import {NavComponent} from "../nav/nav.component";
import {NgIf} from "@angular/common";


@Component({
  selector: 'header-component',
    standalone: true,
    imports: [
        BurgerComponent,
        NavComponent,
        NgIf

    ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
    isDesktop = window.innerWidth > 992;

    @HostListener('window:resize', ['$event'])
    onResize(event: any) {
        this.isDesktop = window.innerWidth > 992;
    }

}
