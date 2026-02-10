import {Component, HostListener} from '@angular/core';
import {BurgerComponent} from "../burgernav/burger.component";
import {NavComponent} from "../nav/nav.component";


@Component({
  selector: 'header-component',
    standalone: true,
    imports: [
        BurgerComponent,
        NavComponent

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
