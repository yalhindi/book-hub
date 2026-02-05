import { Component } from '@angular/core';
import {NgIf} from "@angular/common";
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from "@angular/forms";

@Component({
  selector: 'register',
    imports: [
        NgIf,
        ReactiveFormsModule
    ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {
    submitted = false;
    title = 'Inscription';
    registerForm = new FormGroup(
        {
            lastname : new FormControl('', [Validators.required, Validators.maxLength(100)]),
            firstname : new FormControl('', [Validators.required, Validators.maxLength(100)]),
            phone : new FormControl('', [Validators.pattern(/^0[0-9]((\s[0-9]{2}){4}|[0-9]{8})$/)]),
            email: new FormControl('', [Validators.required, Validators.email, Validators.maxLength(255)]),
            password: new FormControl('', [Validators.required, Validators.minLength(10)]),
        }
    )
    onSubmit() {
        this.submitted = true;

        if (this.registerForm.valid) {
            console.log('formulaire valide', this.registerForm.value.email);
        } else {
            console.log('formulaire invalide');
        }
    }
}

